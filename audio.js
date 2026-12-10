const SOURCES = {
  pistol: ["./sons/pistol-1.wav", "./sons/pistol-2.wav"],
  rifle: ["./sons/rifle-1.wav", "./sons/rifle-2.wav", "./sons/rifle-3.wav"],
  shotgun: ["./sons/shotgun-1.wav", "./sons/shotgun-2.wav"],
  sniper: ["./sons/sniper-1.wav", "./sons/sniper-2.wav"],
  machine: ["./sons/machinegun-heavy.wav"],
  vehicleMg: ["./sons/machinegun-vehicle.wav", "./sons/machinegun-heavy.wav"],
  autocannon: ["./sons/autocannon.mp3"],
  cannon: ["./sons/tank-cannon-near.mp3"],
  rocket: ["./sons/rocket-launch.mp3"],
};

const PROFILES = {
  pistol:     { gain: 0.66, clip: 0.55, gap: 85,  pitch: 0.035 },
  rifle:      { gain: 0.62, clip: 0.72, gap: 50,  pitch: 0.025 },
  shotgun:    { gain: 0.72, clip: 0.78, gap: 130, pitch: 0.025 },
  sniper:     { gain: 0.78, clip: 1.18, gap: 220, pitch: 0.02 },
  machine:    { gain: 0.48, clip: 0.28, gap: 80,  pitch: 0.03 },
  vehicleMg:  { gain: 0.56, clip: 0.32, gap: 90,  pitch: 0.025 },
  autocannon: { gain: 0.64, clip: 0.62, gap: 150, pitch: 0.018 },
  cannon:     { gain: 0.84, clip: 1.0,  gap: 900, pitch: 0.012 },
  rocket:     { gain: 0.72, clip: 1.35, gap: 180, pitch: 0.02 },
};

const DEFAULT_CONFIG = {
  enabled: true,
  replaceNative: true,
  masterVolume: 0.78,
  falloffMeters: 115,
  minimumDistanceGain: 0.1,
  panRangeMeters: 55,
  maxVoicesPerGroup: 8,
};

export default async function setup() {
  const config = await readConfig();
  const buffers = new Map();
  const loaded = new Set();
  const lastPlayed = new Map();
  const activeVoices = new Map();
  const patches = new Map();
  let context = null;
  let compressor = null;
  let interval = 0;
  let cachedView = null;
  let cachedViewAt = -Infinity;
  let disposed = false;

  function getContext() {
    if (context) return context;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return null;
    try {
      context = new Audio();
      compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 12;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;
      compressor.connect(context.destination);
      return context;
    } catch (error) {
      console.warn("[tirs réalistes] Audio indisponible", error);
      return null;
    }
  }

  const debloquerAudio = () => {
    const ctx = getContext();
    if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  };
  window.addEventListener("pointerdown", debloquerAudio, true);
  window.addEventListener("keydown", debloquerAudio, true);
  getContext();

  async function readConfig() {
    try {
      const response = await fetch(new URL("./config.json", import.meta.url), { cache: "no-store" });
      if (!response.ok) return { ...DEFAULT_CONFIG };
      const data = await response.json();
      return {
        ...DEFAULT_CONFIG,
        ...data,
        masterVolume: clamp(data.masterVolume, 0, 1, DEFAULT_CONFIG.masterVolume),
        falloffMeters: clamp(data.falloffMeters, 20, 500, DEFAULT_CONFIG.falloffMeters),
        minimumDistanceGain: clamp(data.minimumDistanceGain, 0, 0.6, DEFAULT_CONFIG.minimumDistanceGain),
        panRangeMeters: clamp(data.panRangeMeters, 10, 250, DEFAULT_CONFIG.panRangeMeters),
        maxVoicesPerGroup: Math.round(clamp(data.maxVoicesPerGroup, 1, 24, DEFAULT_CONFIG.maxVoicesPerGroup)),
      };
    } catch (_) {
      return { ...DEFAULT_CONFIG };
    }
  }

  async function preload() {
    const ctx = getContext();
    if (!ctx) return;
    for (const [group, paths] of Object.entries(SOURCES)) {
      if (disposed) return;
      const clips = await Promise.all(paths.map(async (path) => {
        try {
          const response = await fetch(new URL(path, import.meta.url));
          if (!response.ok) return null;
          return await ctx.decodeAudioData(await response.arrayBuffer());
        } catch (error) {
          console.warn(`[tirs réalistes] Son ignoré : ${path}`, error);
          return null;
        }
      }));
      if (disposed) return;
      const valid = clips.filter(Boolean);
      if (valid.length) {
        buffers.set(group, valid);
        loaded.add(group);
      }
    }
    publishDebug();
  }

  function classify(weaponKey, unit) {
    const key = String(weaponKey || unit?.weaponKey || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!key) return null;
    if (/rocket|missile|launcher/.test(key)) return "rocket";
    if (/autocannon|vtwinac|quadaa|antiaircraft|antiair/.test(key)) return "autocannon";
    if (/cannon|howitzer|spg|siege/.test(key)) return "cannon";
    if (/vmg|rotary|minigun|gatling|mgvehicle/.test(key) || key === "aa") return "vehicleMg";
    if (/shotgun/.test(key)) return "shotgun";
    if (/sniper|marksman/.test(key)) return "sniper";
    if (/pistol|sidearm|hsidearm|revolver/.test(key)) return "pistol";
    if (/rifle|carbine|assault|battle/.test(key)) return "rifle";
    if (/machinegun|heavy.?mg|\bmg\b/.test(key) || key === "mg") return unit?.isVehicle ? "vehicleMg" : "machine";
    if (/smg|dgun/.test(key)) return unit?.isVehicle ? "vehicleMg" : "machine";
    if (unit?.isVehicle && /aa|autocannon/.test(key)) return "autocannon";
    return null;
  }

  function viewPosition(game) {
    const now = performance.now();
    if (now - cachedViewAt < 180) return cachedView;
    cachedViewAt = now;
    try {
      const pr = game?.pr;
      const canvas = pr?.canvas;
      if (!canvas || typeof pr.screenToGround !== "function") return (cachedView = null);
      const rect = canvas.getBoundingClientRect();
      const x = rect.width / 2;
      const y = rect.height / 2;
      const center = pr.screenToGround(x, y);
      const right = pr.screenToGround(x + Math.min(80, rect.width * 0.08), y);
      if (!center || !right) return (cachedView = null);
      const dx = right.x - center.x;
      const dz = right.z - center.z;
      const length = Math.hypot(dx, dz) || 1;
      return (cachedView = { center, right: { x: dx / length, z: dz / length } });
    } catch (_) {
      return (cachedView = null);
    }
  }

  function spatial(game, pos) {
    const view = viewPosition(game);
    if (!view || !Number.isFinite(pos?.x) || !Number.isFinite(pos?.z)) return { gain: 1, pan: 0 };
    const dx = pos.x - view.center.x;
    const dz = pos.z - view.center.z;
    const distance = Math.hypot(dx, dz);
    const gain = Math.max(config.minimumDistanceGain, 1 - distance / config.falloffMeters);
    const side = dx * view.right.x + dz * view.right.z;
    const pan = Math.max(-1, Math.min(1, side / config.panRangeMeters));
    return { gain, pan };
  }

  function play(group, game, pos) {
    const ctx = getContext();
    const clips = buffers.get(group);
    const profile = PROFILES[group];
    if (!ctx || !clips?.length || !profile) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
      return false;
    }

    const now = performance.now();
    if (now - (lastPlayed.get(group) ?? -Infinity) < profile.gap) return true;
    if ((activeVoices.get(group) || 0) >= config.maxVoicesPerGroup) return true;
    lastPlayed.set(group, now);

    const buffer = clips[Math.floor(Math.random() * clips.length)];
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner?.();
    const place = spatial(game, pos);
    const variation = (Math.random() * 2 - 1) * profile.pitch;
    const duration = Math.min(profile.clip, buffer.duration);
    const volume = Math.max(0, Math.min(1, config.masterVolume * profile.gain * place.gain));

    source.buffer = buffer;
    source.playbackRate.value = 1 + variation;
    gain.gain.value = volume;
    source.connect(gain);
    if (pan) {
      pan.pan.value = place.pan;
      gain.connect(pan);
      pan.connect(compressor || ctx.destination);
    } else {
      gain.connect(compressor || ctx.destination);
    }

    activeVoices.set(group, (activeVoices.get(group) || 0) + 1);
    source.onended = () => activeVoices.set(group, Math.max(0, (activeVoices.get(group) || 1) - 1));
    try {
      source.start(ctx.currentTime, 0, duration);
      return true;
    } catch (_) {
      activeVoices.set(group, Math.max(0, (activeVoices.get(group) || 1) - 1));
      return false;
    }
  }

  function wrapSound(sound) {
    if (!sound || typeof sound.shot !== "function") return;
    const existing = patches.get(sound);
    if (existing?.wrapper === sound.shot) return;
    const original = sound.shot;
    const wrapper = function (weaponKey, pos, unit, ...rest) {
      if (disposed) return original.call(this, weaponKey, pos, unit, ...rest);
      const group = config.enabled ? classify(weaponKey, unit) : null;
      if (!group || !loaded.has(group)) return original.call(this, weaponKey, pos, unit, ...rest);
      const handled = play(group, globalThis.__game, pos);
      if (!handled) return original.call(this, weaponKey, pos, unit, ...rest);
      if (config.replaceNative) return true;
      return original.call(this, weaponKey, pos, unit, ...rest);
    };
    try {
      sound.shot = wrapper;
      if (sound.shot === wrapper) patches.set(sound, { original, wrapper });
    } catch (_) {}
  }

  function patchGame() {
    wrapSound(globalThis.__game?.sound);
  }

  function publishDebug() {
    globalThis.__tirsRealistes = {
      version: "0.1.0",
      enabled: config.enabled,
      replaceNative: config.replaceNative,
      loadedGroups: Array.from(loaded),
      groups: Object.keys(SOURCES),
    };
  }

  patchGame();
  interval = setInterval(patchGame, 700);
  publishDebug();
  preload();

  return () => {
    disposed = true;
    clearInterval(interval);
    window.removeEventListener("pointerdown", debloquerAudio, true);
    window.removeEventListener("keydown", debloquerAudio, true);
    for (const [sound, patch] of patches) {
      try {
        if (sound.shot === patch.wrapper) sound.shot = patch.original;
      } catch (_) {}
    }
    if (globalThis.__tirsRealistes) delete globalThis.__tirsRealistes;
    if (context && context.state !== "closed") context.close().catch(() => {});
  };
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

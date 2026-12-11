// Sons d'armes réalistes — Dropnauts
// Remplace le son de tir du jeu (sound.shot) par des échantillons enregistrés,
// pour les Dropnauts, les ennemis et les véhicules de combat.

const VERSION = "0.2.0";

// Fichiers audio par catégorie. Un fichier absent est simplement ignoré.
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

// Fichiers qui contiennent une rafale : position (s) du début de chaque coup.
// Chaque tir joue un seul coup pris au hasard, au lieu du début de la rafale
// (machinegun-vehicle.wav commence par 0,5 s de quasi-silence).
const DEBUTS = {
  "machinegun-vehicle.wav": [0.485, 0.58, 0.67, 0.75, 0.82, 0.89, 0.955, 1.02, 1.09, 1.16,
    1.23, 1.295, 1.36, 1.425, 1.49, 1.555, 1.625, 1.69, 1.755, 1.82, 1.88, 1.945, 2.01, 2.075],
  "machinegun-heavy.wav": [0, 0.172, 0.347, 0.522, 0.697, 0.877, 1.052, 1.227, 1.402],
};

// Catégorie de secours si les fichiers d'une catégorie manquent.
const SECOURS = {
  vehicleMg: "machine",
  machine: "vehicleMg",
  sniper: "rifle",
  autocannon: "cannon",
};

// gain : volume relatif · clip : durée max jouée (s) · gap : délai mini entre deux tirs
// d'une même arme (ms) · pitch : variation aléatoire de hauteur · reach : portée d'écoute
// (multiplie la portée de la caméra, comme le jeu le fait pour les armes lourdes).
const PROFILES = {
  pistol:     { gain: 0.66, clip: 0.55, gap: 85,  pitch: 0.035, reach: 1.1 },
  smg:        { gain: 0.5,  clip: 0.32, gap: 45,  pitch: 0.03,  reach: 1.1 },
  rifle:      { gain: 0.62, clip: 0.72, gap: 50,  pitch: 0.025, reach: 1.1 },
  shotgun:    { gain: 0.72, clip: 0.78, gap: 130, pitch: 0.025, reach: 1.1 },
  sniper:     { gain: 0.78, clip: 1.18, gap: 220, pitch: 0.02,  reach: 1.4 },
  machine:    { gain: 0.5,  clip: 0.17, gap: 70,  pitch: 0.03,  reach: 1.1 },
  vehicleMg:  { gain: 0.56, clip: 0.1,  gap: 60,  pitch: 0.025, reach: 1.2 },
  autocannon: { gain: 0.64, clip: 0.62, gap: 140, pitch: 0.018, reach: 1.8 },
  cannon:     { gain: 0.84, clip: 1.4,  gap: 700, pitch: 0.012, reach: 1.8 },
  rocket:     { gain: 0.72, clip: 1.35, gap: 180, pitch: 0.02,  reach: 1.8 },
};

// Armes d'infanterie (clé du jeu → [catégorie de fichiers, profil, hauteur]).
// Les armes absentes (énergie, lance-flammes, lance-grenades, mortier, corps à corps)
// gardent le son du jeu.
const INFANTERIE = {
  // armes de poing
  pistol: ["pistol", "pistol", 1], sidearm: ["pistol", "pistol", 1],
  hPistol: ["pistol", "pistol", 1.04], hSidearm: ["pistol", "pistol", 1.04],
  lawPistol: ["pistol", "pistol", 1], colonistPistol: ["pistol", "pistol", 1.06],
  revolver: ["pistol", "pistol", 0.9],
  // pistolets-mitrailleurs : son de fusil plus court et plus aigu
  smg: ["rifle", "smg", 1.14], hSmg: ["rifle", "smg", 1.16], lawSmg: ["rifle", "smg", 1.14],
  machinePistol: ["rifle", "smg", 1.2], pdw: ["rifle", "smg", 1.12],
  // fusils d'assaut
  rifle: ["rifle", "rifle", 1], carbine: ["rifle", "rifle", 1.05], bullpup: ["rifle", "rifle", 1.03],
  hRifle: ["rifle", "rifle", 0.97], militiaRifle: ["rifle", "rifle", 0.98],
  armyRifle: ["rifle", "rifle", 1], battleRifle: ["rifle", "rifle", 0.9],
  // tireurs
  marksman: ["sniper", "sniper", 1.08], dmr: ["sniper", "sniper", 1.05],
  hMarksman: ["sniper", "sniper", 1.06], antiMateriel: ["sniper", "sniper", 0.82],
  // fusils à pompe
  shotgun: ["shotgun", "shotgun", 1], hShotgun: ["shotgun", "shotgun", 1],
  autoShotgun: ["shotgun", "shotgun", 1.06], doubleBarrel: ["shotgun", "shotgun", 0.94],
  // mitrailleuses
  mg: ["machine", "machine", 1], lmg: ["machine", "machine", 1.04],
  hMg: ["machine", "machine", 1], hmg: ["machine", "machine", 0.88],
  flakGun: ["autocannon", "autocannon", 1.12],
  // roquettes et missiles
  rpg: ["rocket", "rocket", 1], rpg1: ["rocket", "rocket", 1.04], hRocket: ["rocket", "rocket", 1],
  aaRocket: ["rocket", "rocket", 1.08], atMissile: ["rocket", "rocket", 0.95],
  recoilless: ["rocket", "rocket", 0.88], thermobaric: ["rocket", "rocket", 0.92],
};

// Armes de véhicules (clé « sound » du jeu).
const VEHICULES = {
  mg: ["vehicleMg", "vehicleMg", 1],
  vmg: ["vehicleMg", "vehicleMg", 0.96],
  smg: ["vehicleMg", "vehicleMg", 1.12],
  autocannon: ["autocannon", "autocannon", 1],
  aa: ["autocannon", "autocannon", 1.15],
  cannon: ["cannon", "cannon", 1],
  spg: ["cannon", "cannon", 0.84],
  rocket: ["rocket", "rocket", 1],
};

// Taille de chargeur utilisée par le jeu pour jouer le son de rechargement.
const CHARGEUR = { rifle: 30, smg: 32, pistol: 15, machine: 100, sniper: 10, shotgun: 7,
  vehicleMg: 200, autocannon: 40, cannon: 8, rocket: 1 };

const DEFAULT_CONFIG = {
  enabled: true,
  replaceNative: true,
  masterVolume: 0.78,
  falloffMeters: 115,
  minimumDistanceGain: 0,
  panRangeMeters: 55,
  maxVoicesPerGroup: 8,
};

export default async function setup() {
  const config = await readConfig();
  const buffers = new Map();
  const loaded = new Set();
  const lastPlayed = new Map();
  const activeVoices = new Map();
  const tirs = new WeakMap();
  const patches = new Map();
  let ownContext = null;
  let output = null;
  let outputCtx = null;
  let interval = 0;
  let disposed = false;
  let reglages = { volume: 1, lu: -Infinity };

  // --- Contexte audio : celui du jeu si possible (même déverrouillage, même horloge).
  function getContext() {
    const gameCtx = globalThis.__game?.sound?.ctx;
    const ctx = gameCtx || ownContext || makeOwnContext();
    if (ctx && outputCtx !== ctx) buildOutput(ctx);
    return ctx;
  }

  function makeOwnContext() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return null;
    try {
      ownContext = new Audio();
      return ownContext;
    } catch (error) {
      console.warn("[tirs réalistes] Audio indisponible", error);
      return null;
    }
  }

  function buildOutput(ctx) {
    try {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 3;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      comp.connect(ctx.destination);
      output = comp;
      outputCtx = ctx;
    } catch (_) {
      output = ctx.destination;
      outputCtx = ctx;
    }
  }

  const debloquerAudio = () => {
    const ctx = getContext();
    if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  };
  window.addEventListener("pointerdown", debloquerAudio, true);
  window.addEventListener("keydown", debloquerAudio, true);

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

  // --- Réglages audio du jeu (Options › Son) : volume général × effets, et sourdine.
  function volumeJeu() {
    const now = performance.now();
    if (now - reglages.lu < 1000) return reglages.volume;
    reglages.lu = now;
    try {
      const a = JSON.parse(localStorage.getItem("megaship.audio") || "null");
      if (a) {
        const master = Number.isFinite(a.master) ? a.master : 1;
        const sfx = Number.isFinite(a.sfx) ? a.sfx : 1;
        reglages.volume = a.muted ? 0 : Math.max(0, Math.min(1, master * sfx / 0.64));
      }
    } catch (_) {}
    return reglages.volume;
  }

  // Le jeu coupe les sons de combat hors de la vue tactique (vaisseau, menus).
  function vueTactique() {
    const d = globalThis.__director;
    if (!d || (!d.tr && !d.active)) return true;
    const nom = (d.tr ? d.tr.to?.name : d.active?.name) || "ship";
    return nom === "tactical";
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
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
          const debuts = DEBUTS[path.split("/").pop()];
          if (debuts) buffer._debuts = debuts.filter((t) => t < buffer.duration - 0.05);
          return buffer;
        } catch (_) {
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
    if (!loaded.size) {
      console.warn("[tirs réalistes] Aucun fichier son trouvé dans le dossier sons/ : les sons du jeu sont conservés.");
    }
    publishDebug();
  }

  // --- Quelle arme tire ? Renvoie { files, profile, rate, cls } ou null (son du jeu).
  function classify(weaponKey, unit) {
    const key = String(weaponKey || "");
    if (!key) return null;
    // Un véhicule appelle shot(n.sound, this.pos, this) : la clé n'est pas son weaponKey.
    const infantry = unit?.weaponKey === key || key === "pistol" || key === "launcher";
    let entry = infantry ? INFANTERIE[key] : VEHICULES[key] || INFANTERIE[key];
    // Arme spéciale d'un soldat (lance-roquettes, pistolet) : utiliser l'arme réelle.
    if (!entry && key === "launcher" && unit?.weaponKey) entry = INFANTERIE[unit.weaponKey];
    if (!entry) return null;
    let [files, profile, rate] = entry;
    if (!loaded.has(files)) {
      const alt = SECOURS[files];
      if (!alt || !loaded.has(alt)) return null;
      files = alt;
    }
    return { files, profile, rate, cls: profile };
  }

  // --- Position d'écoute : la caméra du jeu (même calcul que le moteur audio du jeu).
  function ecouteur(game) {
    const rig = game?.pr?.rig;
    if (rig && Number.isFinite(rig.x) && Number.isFinite(rig.z)) {
      return { x: rig.x, z: rig.z, yaw: rig.yaw || 0, range: Math.max(40, (rig.zoom || 50) * 1.3) };
    }
    return null;
  }

  function spatial(game, pos, reach) {
    const L = ecouteur(game);
    if (!L || !Number.isFinite(pos?.x) || !Number.isFinite(pos?.z)) return { gain: 1, pan: 0, far: 0 };
    const dx = pos.x - L.x;
    const dz = pos.z - L.z;
    const distance = Math.hypot(dx, dz);
    // Portée : la plus grande entre celle de la caméra et le réglage falloffMeters.
    const portee = Math.max(L.range, config.falloffMeters * 0.6) * reach;
    const o = Math.min(1, distance / portee);
    let gain = (1 - o) * (1 - o) * 0.85 + (1 - o) * 0.15;
    if (o < 1) gain = Math.max(config.minimumDistanceGain, gain);
    const cx = Math.cos(L.yaw);
    const cz = -Math.sin(L.yaw);
    const pan = Math.max(-0.85, Math.min(0.85, (dx * cx + dz * cz) / config.panRangeMeters));
    return { gain, pan, far: o };
  }

  function play(choix, game, pos, unit) {
    const ctx = getContext();
    const clips = buffers.get(choix.files);
    const profile = PROFILES[choix.profile];
    if (!ctx || !clips?.length || !profile || !output) return false;
    if (ctx.state !== "running") {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return false;
    }

    // Délai mini par arme (chaque tireur a sa cadence) et limite de voix par catégorie.
    const now = performance.now();
    const cle = unit && typeof unit === "object" ? unit : choix.profile;
    const parTireur = lastPlayed.get(cle) ?? -Infinity;
    if (now - parTireur < profile.gap) return true;
    if ((activeVoices.get(choix.profile) || 0) >= config.maxVoicesPerGroup) return true;

    const place = spatial(game, pos, profile.reach);
    const volume = config.masterVolume * profile.gain * place.gain * volumeJeu();
    if (volume < 0.01) return true; // trop loin ou son coupé : rien à jouer
    lastPlayed.set(cle, now);

    const buffer = clips[Math.floor(Math.random() * clips.length)];
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filtre = ctx.createBiquadFilter();
    const pan = ctx.createStereoPanner?.();
    const variation = (Math.random() * 2 - 1) * profile.pitch;
    const rate = choix.rate * (1 + variation);
    const debuts = buffer._debuts;
    const offset = debuts?.length ? debuts[Math.floor(Math.random() * debuts.length)] : 0;
    const duration = Math.min(profile.clip, (buffer.duration - offset) / rate);
    const t0 = ctx.currentTime;

    source.buffer = buffer;
    source.playbackRate.value = rate;
    // Les tirs lointains perdent leurs aigus.
    filtre.type = "lowpass";
    filtre.frequency.value = 16000 * (1 - place.far * 0.8) + 900;
    filtre.Q.value = 0.5;
    // Enveloppe : fondu de sortie pour éviter le « clic » quand l'échantillon est coupé.
    const fondu = Math.min(0.08, duration * 0.3);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.setValueAtTime(volume, t0 + duration - fondu);
    gain.gain.linearRampToValueAtTime(0.0001, t0 + duration);

    source.connect(filtre);
    filtre.connect(gain);
    if (pan) {
      pan.pan.value = place.pan;
      gain.connect(pan);
      pan.connect(output);
    } else {
      gain.connect(output);
    }

    activeVoices.set(choix.profile, (activeVoices.get(choix.profile) || 0) + 1);
    source.onended = () => {
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      try { source.disconnect(); filtre.disconnect(); gain.disconnect(); pan?.disconnect(); } catch (_) {}
    };
    try {
      source.start(t0, offset, duration * rate + 0.02);
      return true;
    } catch (_) {
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      return false;
    }
  }

  // Le son natif joue aussi le rechargement : on le reproduit quand on le remplace.
  function rechargement(sound, choix, unit, pos) {
    if (!unit || typeof unit !== "object" || unit.ammo) return;
    const n = (tirs.get(unit) || 0) + 1;
    tirs.set(unit, n);
    const taille = CHARGEUR[choix.profile === "smg" ? "smg" : choix.files] || 30;
    if (n % taille === 0) {
      try { sound.reload?.(pos); } catch (_) {}
    }
  }

  function wrapSound(sound) {
    if (!sound || typeof sound.shot !== "function") return;
    const existing = patches.get(sound);
    if (existing?.wrapper === sound.shot) return;
    const original = sound.shot;
    const wrapper = function (weaponKey, pos, unit, ...rest) {
      if (disposed || !config.enabled) return original.call(this, weaponKey, pos, unit, ...rest);
      const choix = classify(weaponKey, unit);
      if (!choix) return original.call(this, weaponKey, pos, unit, ...rest);
      if (!vueTactique()) return original.call(this, weaponKey, pos, unit, ...rest);
      const handled = play(choix, globalThis.__game, pos, unit);
      if (!handled || !config.replaceNative) return original.call(this, weaponKey, pos, unit, ...rest);
      // Son natif remplacé : garder les effets que le jeu y rattache (bruit entendu
      // par l'IA, statistiques) et le son de rechargement.
      try { this.onShot?.(weaponKey, pos); } catch (_) {}
      rechargement(this, choix, unit, pos);
      return true;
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
      version: VERSION,
      enabled: config.enabled,
      replaceNative: config.replaceNative,
      loadedGroups: Array.from(loaded),
      missingGroups: Object.keys(SOURCES).filter((g) => !loaded.has(g)),
      classify: (key, unit) => classify(key, unit),
    };
  }

  patchGame();
  interval = setInterval(patchGame, 700);
  publishDebug();
  // Attendre que le jeu ait créé son contexte audio, pour décoder les sons dedans.
  (async () => {
    for (let i = 0; i < 40 && !globalThis.__game?.sound?.ctx && !disposed; i++) {
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!disposed) preload();
  })();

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
    try { if (output && output !== outputCtx?.destination) output.disconnect(); } catch (_) {}
    if (ownContext && ownContext.state !== "closed") ownContext.close().catch(() => {});
  };
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

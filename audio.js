// Sons d'armes réalistes — Dropnauts
// Remplace le son de tir du jeu (sound.shot) par des échantillons enregistrés,
// pour les Dropnauts, les ennemis et les véhicules de combat.

const VERSION = "0.5.0";

// Fichiers audio par catégorie. Un fichier absent est simplement ignoré.
// Coups proches : pack CC0 d'origine + « The Free Firearm Sound Library » (vraies armes enregistrées, CC0).
const SOURCES = {
  pistol: ["./sons/pistol-1.wav", "./sons/pistol-2.wav", "./sons/proche/pistol-1a.mp3", "./sons/proche/pistol-1b.mp3", "./sons/proche/pistol-1c.mp3", "./sons/proche/pistol-2a.mp3", "./sons/proche/pistol-2b.mp3", "./sons/proche/pistol-3a.mp3", "./sons/proche/pistol-3b.mp3", "./sons/proche/pistol-snake22a.mp3"],
  revolver: ["./sons/proche/revolver-1a.mp3", "./sons/proche/revolver-1b.mp3"],
  smg: ["./sons/proche/smg-1a.mp3", "./sons/proche/smg-1b.mp3", "./sons/proche/smg-1c.mp3", "./sons/proche/smg-2a.mp3", "./sons/proche/smg-2b.mp3", "./sons/proche/smg-2c.mp3"],
  rifle: ["./sons/rifle-1.wav", "./sons/rifle-2.wav", "./sons/rifle-3.wav", "./sons/proche/rifle-1a.mp3", "./sons/proche/rifle-1b.mp3", "./sons/proche/rifle-2a.mp3", "./sons/proche/rifle-2b.mp3", "./sons/proche/rifle-2c.mp3", "./sons/proche/rifle-3a.mp3", "./sons/proche/rifle-3b.mp3", "./sons/proche/rifle-3c.mp3", "./sons/proche/rifle-snake556a.mp3", "./sons/proche/rifle-snake762a.mp3"],
  shotgun: ["./sons/shotgun-1.wav", "./sons/shotgun-2.wav", "./sons/proche/shotgun-1a.mp3", "./sons/proche/shotgun-1b.mp3", "./sons/proche/shotgun-2a.mp3", "./sons/proche/shotgun-2b.mp3", "./sons/proche/shotgun-3a.mp3", "./sons/proche/shotgun-3b.mp3", "./sons/proche/shotgun-4a.mp3", "./sons/proche/shotgun-4b.mp3"],
  sniper: ["./sons/sniper-1.wav", "./sons/sniper-2.wav", "./sons/proche/sniper-1a.mp3", "./sons/proche/sniper-1b.mp3", "./sons/proche/sniper-2a.mp3", "./sons/proche/sniper-2b.mp3", "./sons/proche/sniper-2c.mp3", "./sons/proche/sniper-3a.mp3", "./sons/proche/sniper-3b.mp3", "./sons/proche/sniper-4a.mp3", "./sons/proche/sniper-4b.mp3", "./sons/proche/sniper-snake54ra.mp3", "./sons/proche/sniper-snake54rdta.mp3"],
  machine: ["./sons/machinegun-heavy.wav"],
  vehicleMg: ["./sons/machinegun-vehicle.wav", "./sons/machinegun-heavy.wav"],
  autocannon: ["./sons/autocannon.mp3"],
  cannon: ["./sons/tank-cannon-near.mp3"],
  rocket: ["./sons/rocket-launch.mp3"],
};

// Bruits mécaniques et rechargements enregistrés sur de vraies armes (« Snake's Authentic Gun Sounds », F8 Studios).
const MECA = ["culasse-mosin", "culasse-308", "culasse-22", "culasse-ar", "pompe-1", "pompe-2", "cartouche",
  "recharge-ar", "recharge-ak", "recharge-308", "recharge-verrou", "recharge-pistolet", "recharge-pistolet-2",
  "recharge-coup-unique", "armement-ar", "armement-ak"];
// arme du jeu → séquence de rechargement [[son, délai (s)], …]
const RECHARGES = (() => {
  const r = {};
  const pose = (keys, seq) => { for (const k of keys) r[k] = seq; };
  pose(["rifle", "carbine", "bullpup", "armyRifle", "battleRifle"], [["recharge-ar", 0]]);
  pose(["hRifle", "militiaRifle", "mg", "lmg", "hMg"], [["recharge-ak", 0]]);
  pose(["hmg"], [["recharge-ak", 0], ["armement-ak", 2.6]]);
  pose(["marksman", "dmr", "hMarksman"], [["recharge-308", 0]]);
  pose(["antiMateriel"], [["recharge-verrou", 0], ["culasse-mosin", 2.4]]);
  pose(["pistol", "sidearm", "hPistol", "hSidearm", "lawPistol", "colonistPistol"], [["recharge-pistolet", 0]]);
  pose(["smg", "hSmg", "lawSmg", "machinePistol", "pdw"], [["recharge-pistolet-2", 0]]);
  pose(["shotgun", "hShotgun", "autoShotgun"], [["cartouche", 0], ["cartouche", 0.55], ["cartouche", 1.1], ["cartouche", 1.65], ["pompe-1", 2.3]]);
  pose(["doubleBarrel", "revolver"], [["recharge-coup-unique", 0]]);
  return r;
})();

// Mêmes armes enregistrées à moyenne distance : utilisées pour les tirs lointains (vrai son de loin).
const LOINTAINS = {
  pistol: ["./sons/loin/pistol-1a.mp3", "./sons/loin/pistol-1b.mp3", "./sons/loin/pistol-2a.mp3", "./sons/loin/pistol-2b.mp3", "./sons/loin/pistol-3a.mp3", "./sons/loin/pistol-3b.mp3"],
  revolver: ["./sons/loin/revolver-1a.mp3", "./sons/loin/revolver-1b.mp3"],
  smg: ["./sons/loin/smg-1a.mp3", "./sons/loin/smg-1b.mp3", "./sons/loin/smg-2a.mp3", "./sons/loin/smg-2b.mp3"],
  rifle: ["./sons/loin/rifle-1a.mp3", "./sons/loin/rifle-1b.mp3", "./sons/loin/rifle-2a.mp3", "./sons/loin/rifle-2b.mp3", "./sons/loin/rifle-3a.mp3", "./sons/loin/rifle-3b.mp3"],
  shotgun: ["./sons/loin/shotgun-1a.mp3", "./sons/loin/shotgun-1b.mp3", "./sons/loin/shotgun-2a.mp3", "./sons/loin/shotgun-2b.mp3", "./sons/loin/shotgun-3a.mp3", "./sons/loin/shotgun-3b.mp3", "./sons/loin/shotgun-4a.mp3", "./sons/loin/shotgun-4b.mp3"],
  sniper: ["./sons/loin/sniper-1a.mp3", "./sons/loin/sniper-1b.mp3", "./sons/loin/sniper-2a.mp3", "./sons/loin/sniper-2b.mp3", "./sons/loin/sniper-3a.mp3", "./sons/loin/sniper-3b.mp3", "./sons/loin/sniper-4a.mp3", "./sons/loin/sniper-4b.mp3"],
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
  smg: "rifle",
  revolver: "pistol",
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
  smg:        { gain: 0.52, clip: 0.4,  gap: 45,  pitch: 0.03,  reach: 1.1 },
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
  revolver: ["revolver", "pistol", 1],
  // pistolets-mitrailleurs : son de fusil plus court et plus aigu
  smg: ["smg", "smg", 1], hSmg: ["smg", "smg", 1.03], lawSmg: ["smg", "smg", 1],
  machinePistol: ["smg", "smg", 1.08], pdw: ["smg", "smg", 1.04],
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
const CHARGEUR = { rifle: 30, smg: 32, pistol: 15, revolver: 6, machine: 100, sniper: 10, shotgun: 7,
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

// Couches du moteur audio du jeu gardées quand on remplace le coup de départ :
// queue lointaine (écho qui roule), claquement sur les murs selon le lieu, claquement des balles.
const QUEUE = {
  pistol: "gun_far_small", smg: "gun_far_small", rifle: "gun_far_rifle", sniper: "gun_far_rifle",
  shotgun: "gun_far_heavy", machine: "gun_far_heavy", vehicleMg: "gun_far_heavy",
  autocannon: "gun_far_boom", cannon: "gun_far_boom", rocket: "gun_far_boom",
};
const LOURDS = new Set(["sniper", "shotgun", "machine", "vehicleMg", "autocannon", "cannon", "rocket"]);
const SUPERSONIQUES = new Set(["rifle", "sniper", "machine", "vehicleMg"]);
const JEU = { queue: { from: 0.25, to: 0.85, reach: 1.7, vol: 0.85 }, slap: { minV: 0.4, gap: 90, vol: 0.5, heavy: 0.68,
  delay: { gun_slap_indoor: 0.012, gun_slap_urban: 0.045, gun_slap_open: 0.09 } }, crack: { r: 3, minFrom: 6, speed: 850 } };
const VITESSE_SON = 343;   // m/s : un tir ou une explosion lointaine s'entend après l'avoir vu

const NOMS = {
  pistol: "Pistolets", smg: "Pistolets-mitrailleurs", rifle: "Fusils d'assaut", shotgun: "Fusils à pompe",
  sniper: "Fusils de précision", machine: "Mitrailleuses", vehicleMg: "Mitrailleuses de véhicule",
  autocannon: "Autocanons / antiaérien", cannon: "Canons de char / obusiers", rocket: "Roquettes / missiles",
};

const REGLAGES_DEFAUT = {
  actif: true, remplacer: true, volume: 1,
  echo: true, claquements: true, retard: true, culasse: true, rechargements: true, explosions: true,
  groupes: Object.fromEntries(Object.keys(NOMS).map((k) => [k, 1])),
};
const CLE_REGLAGES = "tirs-realistes.reglages";

export default async function setup() {
  const config = await readConfig();
  const R = lireReglages();
  const buffers = new Map();
  const lointains = new Map();
  const mecas = new Map();
  const loaded = new Set();
  const lastPlayed = new Map();
  const activeVoices = new Map();
  const tirs = new WeakMap();
  const patches = new Map();
  let ownContext = null, output = null, outputCtx = null, reverbs = null;
  let interval = 0, disposed = false;
  let reglagesJeu = { volume: 1, lu: -Infinity };
  // fonctions du moteur audio du jeu (trouvées par leur forme dans le module du jeu)
  const MOTEUR = { jouer: null, ecoute: null };

  function lireReglages() {
    try {
      const r = JSON.parse(localStorage.getItem(CLE_REGLAGES) || "null");
      if (r && typeof r === "object") return { ...REGLAGES_DEFAUT, ...r, groupes: { ...REGLAGES_DEFAUT.groupes, ...(r.groupes || {}) } };
    } catch (_) {}
    return { ...REGLAGES_DEFAUT, actif: config.enabled !== false, remplacer: config.replaceNative !== false, groupes: { ...REGLAGES_DEFAUT.groupes } };
  }
  function sauver() { try { localStorage.setItem(CLE_REGLAGES, JSON.stringify(R)); } catch (_) {} }

  async function trouverMoteur() {
    try {
      const urls = performance.getEntriesByType("resource").map((e) => e.name);
      const url = urls.find((n) => /\/assets\/boot-[^/?#]+\.js$/.test(n));
      if (!url) return;
      const M = await import(url);
      for (const v of Object.values(M)) {
        if (typeof v === "function" && !MOTEUR.jouer) {
          const src = String(v);
          if (/^function \w*\(\w+,\{x:\w+,z:\w+,vol:\w+=1,pitch:\w+=1,far:\w+=1,wet:/.test(src.slice(0, 90)) || (/\.clips\.get\(/.test(src) && /createBufferSource/.test(src) && /playbackRate/.test(src) && src.length < 1500)) MOTEUR.jouer = v;
        }
        else if (v && typeof v === "object" && !MOTEUR.ecoute && "range" in v && "yaw" in v && "space" in v && "x" in v && "z" in v) MOTEUR.ecoute = v;
      }
    } catch (_) {}
    publishDebug();
  }
  const jouerJeu = (nom, opts) => { try { return MOTEUR.jouer ? !!MOTEUR.jouer(nom, opts) : false; } catch (_) { return false; } };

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
    try { ownContext = new Audio(); return ownContext; } catch (_) { return null; }
  }
  function buildOutput(ctx) {
    try {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.18;
      comp.connect(ctx.destination);
      output = comp;
    } catch (_) { output = ctx.destination; }
    outputCtx = ctx;
    reverbs = construireReverbs(ctx);
  }

  // Réverbérations synthétiques selon le lieu où se trouve la caméra.
  function reponse(ctx, duree, decroissance, premieres) {
    const n = Math.max(1, Math.floor(ctx.sampleRate * duree));
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decroissance);
      for (const [t, g] of premieres) {   // premières réflexions (murs, façades)
        const i = Math.floor((t + (c ? 0.004 : 0)) * ctx.sampleRate);
        if (i < n) d[i] += g * (Math.random() < 0.5 ? -1 : 1);
      }
    }
    return b;
  }
  function construireReverbs(ctx) {
    const out = {};
    const defs = {
      indoor: { duree: 0.7, dec: 3.5, prem: [[0.008, 0.6], [0.017, 0.45], [0.026, 0.3]], wet: 0.35, lp: 5000 },
      urban: { duree: 1.6, dec: 3, prem: [[0.045, 0.5], [0.08, 0.35], [0.13, 0.25], [0.21, 0.15]], wet: 0.28, lp: 4200 },
      open: { duree: 2.4, dec: 4.5, prem: [[0.09, 0.25], [0.35, 0.12]], wet: 0.16, lp: 2600 },
    };
    try {
      for (const [k, d] of Object.entries(defs)) {
        const conv = ctx.createConvolver();
        conv.buffer = reponse(ctx, d.duree, d.dec, d.prem);
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = d.lp;
        conv.connect(lp); lp.connect(output);
        out[k] = { entree: conv, wet: d.wet };
      }
    } catch (_) { return null; }
    return out;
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
        ...DEFAULT_CONFIG, ...data,
        masterVolume: clamp(data.masterVolume, 0, 1, DEFAULT_CONFIG.masterVolume),
        falloffMeters: clamp(data.falloffMeters, 20, 500, DEFAULT_CONFIG.falloffMeters),
        minimumDistanceGain: clamp(data.minimumDistanceGain, 0, 0.6, DEFAULT_CONFIG.minimumDistanceGain),
        panRangeMeters: clamp(data.panRangeMeters, 10, 250, DEFAULT_CONFIG.panRangeMeters),
        maxVoicesPerGroup: Math.round(clamp(data.maxVoicesPerGroup, 1, 24, DEFAULT_CONFIG.maxVoicesPerGroup)),
      };
    } catch (_) { return { ...DEFAULT_CONFIG }; }
  }

  // --- Réglages audio du jeu (Options › Son) : volume général × effets, et sourdine.
  function volumeJeu() {
    const now = performance.now();
    if (now - reglagesJeu.lu < 1000) return reglagesJeu.volume;
    reglagesJeu.lu = now;
    try {
      const a = JSON.parse(localStorage.getItem("megaship.audio") || "null");
      if (a) {
        const master = Number.isFinite(a.master) ? a.master : 1;
        const sfx = Number.isFinite(a.sfx) ? a.sfx : 1;
        reglagesJeu.volume = a.muted ? 0 : Math.max(0, Math.min(1, master * sfx / 0.64));
      }
    } catch (_) {}
    return reglagesJeu.volume;
  }
  function vueTactique() {
    const d = globalThis.__director;
    if (!d || (!d.tr && !d.active)) return true;
    return ((d.tr ? d.tr.to?.name : d.active?.name) || "ship") === "tactical";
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
        } catch (_) { return null; }
      }));
      if (disposed) return;
      const valid = clips.filter(Boolean);
      if (valid.length) { buffers.set(group, valid); loaded.add(group); }
    }
    for (const [group, paths] of Object.entries(LOINTAINS)) {
      if (disposed) return;
      const clips = (await Promise.all(paths.map(async (path) => {
        try { const r = await fetch(new URL(path, import.meta.url)); return r.ok ? await ctx.decodeAudioData(await r.arrayBuffer()) : null; } catch (_) { return null; }
      }))).filter(Boolean);
      if (clips.length) lointains.set(group, clips);
    }
    await Promise.all(MECA.map(async (nom) => {
      try { const r = await fetch(new URL("./sons/meca/" + nom + ".mp3", import.meta.url)); if (r.ok) mecas.set(nom, await ctx.decodeAudioData(await r.arrayBuffer())); } catch (_) {}
    }));
    if (!loaded.size) console.warn("[tirs réalistes] Aucun fichier son trouvé dans sons/ : les sons du jeu sont conservés.");
    publishDebug();
  }

  function classify(weaponKey, unit) {
    const key = String(weaponKey || "");
    if (!key) return null;
    const infantry = unit?.weaponKey === key || key === "pistol" || key === "launcher";
    let entry = infantry ? INFANTERIE[key] : VEHICULES[key] || INFANTERIE[key];
    if (!entry && key === "launcher" && unit?.weaponKey) entry = INFANTERIE[unit.weaponKey];
    if (!entry) return null;
    let [files, profile, rate] = entry;
    if (!loaded.has(files)) {
      const alt = SECOURS[files];
      if (!alt || !loaded.has(alt)) return null;
      files = alt;
    }
    return { files, profile, rate, key };
  }

  function ecouteur(game) {
    const E = MOTEUR.ecoute;
    if (E && Number.isFinite(E.x)) return { x: E.x, z: E.z, yaw: E.yaw || 0, range: E.range || 70, space: E.space || "open" };
    const rig = game?.pr?.rig;
    if (rig && Number.isFinite(rig.x)) return { x: rig.x, z: rig.z, yaw: rig.yaw || 0, range: Math.max(40, (rig.zoom || 50) * 1.3), space: "open" };
    return null;
  }
  // même courbe d'atténuation que le jeu
  const attenuation = (L, x, z, far) => {
    if (!L || !Number.isFinite(x)) return 1;
    const o = Math.hypot(x - L.x, z - L.z) / (L.range * far);
    return o >= 1 ? 0 : (1 - o) * (1 - o) * 0.85 + (1 - o) * 0.15;
  };

  function play(choix, game, pos, unit) {
    const ctx = getContext();
    const clips = buffers.get(choix.files);
    const profile = PROFILES[choix.profile];
    if (!ctx || !clips?.length || !profile || !output) return false;
    if (ctx.state !== "running") { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return false; }

    const now = performance.now();
    const cle = unit && typeof unit === "object" ? unit : choix.profile;
    if (now - (lastPlayed.get(cle) ?? -Infinity) < profile.gap) return true;
    if ((activeVoices.get(choix.profile) || 0) >= config.maxVoicesPerGroup) return true;

    const L = ecouteur(game);
    const x = pos?.x, z = pos?.z, ok = L && Number.isFinite(x) && Number.isFinite(z);
    const distance = ok ? Math.hypot(x - L.x, z - L.z) : 0;
    const portee = ok ? Math.max(L.range, config.falloffMeters * 0.6) * profile.reach : 1;
    const loin = ok ? Math.min(1, distance / portee) : 0;
    // part « lointaine » : comme le jeu, la queue grossit et le coup sec s'efface avec la distance
    const partLoin = ok ? Math.max(0, Math.min(1, (distance / (L.range * profile.reach) - JEU.queue.from) / (JEU.queue.to - JEU.queue.from))) : 0;
    let gain = ok ? Math.max(loin < 1 ? config.minimumDistanceGain : 0, attenuation(L, x, z, profile.reach * Math.max(1, portee / (L.range * profile.reach)))) : 1;
    const volume = config.masterVolume * R.volume * (R.groupes[choix.profile] ?? 1) * profile.gain * gain * (1 - 0.7 * partLoin) * volumeJeu();
    const retard = R.retard && distance > 25 ? distance / VITESSE_SON : 0;
    lastPlayed.set(cle, now);

    // couches du jeu : écho lointain + claquement sur les murs (selon le lieu)
    if (R.echo && ok) {
      const queue = QUEUE[choix.profile];
      const vraiLoin = lointains.get(choix.files);
      if (partLoin > 0.05 && vraiLoin?.length) jouerLoin(ctx, vraiLoin, partLoin, L, x, z, profile, choix, retard);
      else if (partLoin > 0.05 && queue) jouerJeu(queue, { x, z, vol: JEU.queue.vol * partLoin * R.volume * (R.groupes[choix.profile] ?? 1), far: profile.reach * JEU.queue.reach, wet: 0.3, offset: retard });
      const k = attenuation(L, x, z, profile.reach);
      if (k > JEU.slap.minV && now - (lastPlayed.get("slap") ?? -1e9) > JEU.slap.gap) {
        const nom = "gun_slap_" + (L.space === "building" || L.space === "ship" || L.space === "cave" ? "indoor" : L.space === "street" ? "urban" : "open");
        lastPlayed.set("slap", now);
        jouerJeu(nom, { x, z, vol: (LOURDS.has(choix.profile) ? JEU.slap.heavy : JEU.slap.vol) * R.volume, far: profile.reach, wet: 0.04, offset: (JEU.slap.delay[nom] || 0) + retard });
      }
    }
    if (volume < 0.01) return true;

    const buffer = clips[Math.floor(Math.random() * clips.length)];
    const source = ctx.createBufferSource();
    const g = ctx.createGain();
    const filtre = ctx.createBiquadFilter();
    const pan = ctx.createStereoPanner?.();
    const rate = choix.rate * (1 + (Math.random() * 2 - 1) * profile.pitch);
    const debuts = buffer._debuts;
    const offset = debuts?.length ? debuts[Math.floor(Math.random() * debuts.length)] : 0;
    const duration = Math.min(profile.clip, (buffer.duration - offset) / rate);
    const t0 = ctx.currentTime + retard;

    source.buffer = buffer;
    source.playbackRate.value = rate;
    filtre.type = "lowpass";
    filtre.frequency.value = 16000 * (1 - loin * 0.82) + 900;
    filtre.Q.value = 0.5;
    const fondu = Math.min(0.08, duration * 0.3);
    g.gain.setValueAtTime(volume, t0);
    g.gain.setValueAtTime(volume, t0 + Math.max(0, duration - fondu));
    g.gain.linearRampToValueAtTime(0.0001, t0 + duration);
    source.connect(filtre);
    filtre.connect(g);
    const sortie = pan || g;
    if (pan) {
      const cx = Math.cos(L?.yaw || 0), cz = -Math.sin(L?.yaw || 0);
      pan.pan.value = ok ? Math.max(-0.85, Math.min(0.85, ((x - L.x) * cx + (z - L.z) * cz) / config.panRangeMeters)) : 0;
      g.connect(pan);
    }
    sortie.connect(output);
    // réverbération du lieu (plus présente pour les tirs lointains)
    let envoi = null;
    if (R.echo && reverbs) {
      const rv = reverbs[L?.space === "building" || L?.space === "ship" || L?.space === "cave" ? "indoor" : L?.space === "street" ? "urban" : "open"];
      if (rv) { envoi = ctx.createGain(); envoi.gain.value = rv.wet * (0.6 + loin); sortie.connect(envoi); envoi.connect(rv.entree); }
    }

    activeVoices.set(choix.profile, (activeVoices.get(choix.profile) || 0) + 1);
    source.onended = () => {
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      setTimeout(() => { try { source.disconnect(); filtre.disconnect(); g.disconnect(); pan?.disconnect(); envoi?.disconnect(); } catch (_) {} }, 2500);
    };
    try { source.start(t0, offset, duration * rate + 0.02); } catch (_) {
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      return false;
    }
    return true;
  }

  // Vrai enregistrement « à moyenne distance » de la même arme, mélangé selon la distance.
  function jouerLoin(ctx, clips, part, L, x, z, profile, choix, retard) {
    const buffer = clips[Math.floor(Math.random() * clips.length)];
    const k = attenuation(L, x, z, profile.reach * JEU.queue.reach);
    const vol = 0.9 * part * k * config.masterVolume * R.volume * (R.groupes[choix.profile] ?? 1) * profile.gain * volumeJeu();
    if (vol < 0.01) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), pan = ctx.createStereoPanner?.();
    src.buffer = buffer;
    src.playbackRate.value = choix.rate * (1 + (Math.random() * 2 - 1) * profile.pitch);
    g.gain.value = vol;
    src.connect(g);
    if (pan) {
      const cx = Math.cos(L.yaw || 0), cz = -Math.sin(L.yaw || 0);
      pan.pan.value = Math.max(-0.85, Math.min(0.85, ((x - L.x) * cx + (z - L.z) * cz) / config.panRangeMeters));
      g.connect(pan); pan.connect(output);
    } else g.connect(output);
    src.onended = () => setTimeout(() => { try { src.disconnect(); g.disconnect(); pan?.disconnect(); } catch (_) {} }, 500);
    try { src.start(ctx.currentTime + retard); } catch (_) {}
  }

  // Claquement supersonique d'une balle qui passe près de la caméra (son du jeu).
  function claquement(sound, choix, pos, unit, hx, hz) {
    if (!R.claquements || !SUPERSONIQUES.has(choix.profile) || typeof sound.crack !== "function") return;
    const L = ecouteur(globalThis.__game); if (!L || !Number.isFinite(pos?.x)) return;
    if (!Number.isFinite(hx) || !Number.isFinite(hz)) { const t = unit?.target?.pos; hx = t?.x; hz = t?.z; }
    if (!Number.isFinite(hx) || !Number.isFinite(hz)) return;
    const dx = hx - pos.x, dz = hz - pos.z, l2 = dx * dx + dz * dz;
    if (!(l2 > 1e-6)) return;
    const c = ((L.x - pos.x) * dx + (L.z - pos.z) * dz) / l2;
    if (c <= 0) return;
    const d = Math.min(1, c), px = pos.x + dx * d, pz = pos.z + dz * d;
    const along = Math.sqrt(l2) * d, ecart = Math.hypot(L.x - px, L.z - pz);
    if (ecart < JEU.crack.r && along > JEU.crack.minFrom) {
      try { sound.crack(px, pz, along / JEU.crack.speed); } catch (_) {}
      if (ecart < 1.5) try { sound.whizz?.(px, pz); } catch (_) {}
    }
  }

  // Bruit mécanique enregistré (culasse, pompe, rechargement), placé dans l'espace comme le jeu (portée courte).
  function jouerMeca(nom, pos, delai = 0, vol = 1) {
    const ctx = getContext(), buffer = mecas.get(nom);
    if (!ctx || !buffer || !output || ctx.state !== "running") return false;
    const L = ecouteur(globalThis.__game);
    const ok = L && Number.isFinite(pos?.x) && Number.isFinite(pos?.z);
    const k = ok ? attenuation(L, pos.x, pos.z, 0.55) : 1;
    const v = 0.75 * vol * k * config.masterVolume * R.volume * volumeJeu();
    if (v < 0.01) return true;
    const src = ctx.createBufferSource(), g = ctx.createGain(), pan = ctx.createStereoPanner?.();
    src.buffer = buffer;
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    g.gain.value = v;
    src.connect(g);
    if (pan && ok) {
      const cx = Math.cos(L.yaw || 0), cz = -Math.sin(L.yaw || 0);
      pan.pan.value = Math.max(-0.85, Math.min(0.85, ((pos.x - L.x) * cx + (pos.z - L.z) * cz) / config.panRangeMeters));
      g.connect(pan); pan.connect(output);
    } else g.connect(output);
    src.onended = () => setTimeout(() => { try { src.disconnect(); g.disconnect(); pan?.disconnect(); } catch (_) {} }, 300);
    try { src.start(ctx.currentTime + delai); } catch (_) { return false; }
    return true;
  }

  // Culasse du fusil de précision / pompe du fusil à pompe après le coup.
  function mecanique(choix, pos) {
    if (!R.culasse || !pos) return;
    const p = { x: pos.x, z: pos.z };
    if (choix.profile === "sniper" && /^(antiMateriel|marksman|hMarksman)$/.test(choix.key)) {
      const nom = choix.key === "antiMateriel" ? "culasse-mosin" : "culasse-308";
      if (!jouerMeca(nom, p, 0.45, 0.9)) {
        jouerJeu("click", { ...p, vol: 0.55, pitch: 0.72, far: 0.45, wet: 0.05, offset: 0.5 });
        jouerJeu("click", { ...p, vol: 0.5, pitch: 0.58, far: 0.45, wet: 0.05, offset: 0.78 });
      }
    } else if (choix.profile === "shotgun" && !/^(autoShotgun|doubleBarrel)$/.test(choix.key)) {
      if (!jouerMeca(Math.random() < 0.6 ? "pompe-1" : "pompe-2", p, 0.32, 1)) {
        jouerJeu("click", { ...p, vol: 0.5, pitch: 0.48, far: 0.45, wet: 0.05, offset: 0.38 });
        jouerJeu("click", { ...p, vol: 0.55, pitch: 0.42, far: 0.45, wet: 0.05, offset: 0.6 });
      }
    }
  }

  // Rechargement propre à chaque arme. Renvoie true si on l'a joué (le son générique du jeu est alors évité).
  function jouerRecharge(unit, pos) {
    if (!R.actif || !R.rechargements || !pos) return false;
    const cle = unit?.sidearm ? "pistol" : unit?.weaponKey;
    const seq = cle && RECHARGES[cle];
    if (!seq || !seq.every(([n]) => mecas.has(n))) return false;
    if (!vueTactique()) return true;
    const p = { x: pos.x, z: pos.z };
    for (const [nom, d] of seq) jouerMeca(nom, p, d, 1);
    return true;
  }

  function rechargement(sound, choix, unit, pos) {
    if (!unit || typeof unit !== "object" || unit.ammo) return;
    const n = (tirs.get(unit) || 0) + 1;
    tirs.set(unit, n);
    const taille = CHARGEUR[choix.profile === "smg" ? "smg" : choix.files] || 30;
    if (n % taille === 0) { if (!jouerRecharge(unit, pos)) try { sound.reload?.(pos); } catch (_) {} }
  }

  function wrapSound(sound) {
    if (!sound || typeof sound.shot !== "function") return;
    const existing = patches.get(sound);
    if (existing?.wrapper === sound.shot) return;
    const original = sound.shot;
    const wrapper = function (weaponKey, pos, unit, hx, hz, ...rest) {
      const natif = () => original.call(this, weaponKey, pos, unit, hx, hz, ...rest);
      if (disposed || !R.actif) return natif();
      const choix = classify(weaponKey, unit);
      if (!choix || !vueTactique()) return natif();
      if (!R.remplacer) { natif(); play(choix, globalThis.__game, pos, unit); return true; }
      const handled = play(choix, globalThis.__game, pos, unit);
      if (!handled) return natif();
      try { this.onShot?.(weaponKey, pos); } catch (_) {}
      claquement(this, choix, pos, unit, hx, hz);
      mecanique(choix, pos);
      rechargement(this, choix, unit, pos);
      return true;
    };
    try { sound.shot = wrapper; if (sound.shot === wrapper) patches.set(sound, { original, wrapper, nom: "shot" }); } catch (_) {}

    // rechargements : son enregistré propre à l'arme à la place du son générique
    if (typeof sound.reloadOf === "function" && !sound.reloadOf.__tirs) {
      const rOrig = sound.reloadOf;
      const reloadOf = function (unit, ...rest) {
        try { if (unit?.pos && jouerRecharge(unit, unit.pos)) return; } catch (_) {}
        return rOrig.call(this, unit, ...rest);
      };
      reloadOf.__tirs = true;
      try { sound.reloadOf = reloadOf; patches.set({ r: sound }, { original: rOrig, wrapper: reloadOf, nom: "reloadOf", sound }); } catch (_) {}
    }

    // explosions lointaines : on voit l'éclair avant d'entendre le bruit
    if (typeof sound.boom === "function" && !sound.boom.__tirs) {
      const boomOrig = sound.boom;
      const boom = function (pos, puissance, ...rest) {
        const L = R.actif && R.explosions && R.retard ? ecouteur(globalThis.__game) : null;
        const d = L && Number.isFinite(pos?.x) ? Math.hypot(pos.x - L.x, pos.z - L.z) : 0;
        if (d > 30) { const self = this, p = { x: pos.x, y: pos.y, z: pos.z }; setTimeout(() => { if (!disposed) try { boomOrig.call(self, p, puissance, ...rest); } catch (_) {} }, (d / VITESSE_SON) * 1000); return; }
        return boomOrig.call(this, pos, puissance, ...rest);
      };
      boom.__tirs = true;
      try { sound.boom = boom; patches.set({ s: sound }, { original: boomOrig, wrapper: boom, nom: "boom", sound }); } catch (_) {}
    }
  }

  function patchGame() { wrapSound(globalThis.__game?.sound); }

  // ============ MENU DE RÉGLAGES (F4) ============
  const panneau = document.createElement("div");
  panneau.id = "tirs-realistes-menu";
  panneau.style.cssText = "position:fixed;top:70px;right:20px;width:330px;max-height:80vh;overflow:auto;z-index:100000;display:none;background:rgba(14,17,20,.96);border:1px solid #c9a227;color:#e6e2cf;font:13px 'Barlow Condensed','Arial Narrow',sans-serif;padding:12px 14px;box-shadow:0 8px 30px rgba(0,0,0,.5)";
  document.body.appendChild(panneau);
  const inter = (cle, label, aide) => `<label style="display:flex;align-items:center;gap:8px;margin:5px 0;cursor:pointer" title="${aide || ""}"><input type="checkbox" data-r="${cle}" ${R[cle] ? "checked" : ""}> ${label}</label>`;
  const curseur = (cle, label, val) => `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between"><span>${label}</span><b data-v="${cle}">${Math.round(val * 100)} %</b></div><input type="range" min="0" max="150" step="5" value="${Math.round(val * 100)}" data-g="${cle}" style="width:100%"></div>`;
  function dessinerMenu() {
    const charges = loaded.size + "/" + Object.keys(SOURCES).length;
    panneau.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:16px;letter-spacing:1px;color:#e4b21e">SONS D'ARMES RÉALISTES</b><span style="opacity:.6">v${VERSION} · F4</span></div>
      <div style="opacity:.65;margin-bottom:6px">Échantillons chargés : ${charges}${MOTEUR.jouer ? "" : " · moteur du jeu introuvable (écho et culasse désactivés)"}</div>
      ${inter("actif", "Mod activé")}
      ${inter("remplacer", "Remplacer les sons du jeu", "Décoché : les échantillons s'ajoutent aux sons du jeu")}
      ${inter("echo", "Écho et réverbération selon le lieu", "Ville, intérieur, terrain dégagé + écho lointain")}
      ${inter("claquements", "Claquement des balles près de la caméra")}
      ${inter("retard", "Son en retard avec la distance", "Un tir ou une explosion à 300 m s'entend ~1 s après")}
      ${inter("culasse", "Culasse du sniper / pompe du fusil à pompe (vrais enregistrements)")}
      ${inter("rechargements", "Rechargements enregistrés propres à chaque arme")}
      ${inter("explosions", "Explosions lointaines retardées")}
      <div style="border-top:1px solid #3a3a30;margin:8px 0"></div>
      ${curseur("_volume", "Volume général", R.volume)}
      ${Object.entries(NOMS).map(([k, n]) => curseur(k, n, R.groupes[k] ?? 1)).join("")}
      <button data-reset style="margin-top:8px;width:100%;background:#2a2a22;color:#e6e2cf;border:1px solid #5a5440;padding:5px;cursor:pointer">Réglages par défaut</button>`;
  }
  panneau.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.dataset.r) { R[t.dataset.r] = t.checked; sauver(); }
  });
  panneau.addEventListener("input", (ev) => {
    const t = ev.target, k = t.dataset.g; if (!k) return;
    const v = Number(t.value) / 100;
    if (k === "_volume") R.volume = v; else R.groupes[k] = v;
    const b = panneau.querySelector(`[data-v="${k}"]`); if (b) b.textContent = Math.round(v * 100) + " %";
    sauver();
  });
  panneau.addEventListener("click", (ev) => {
    if (!ev.target.closest("[data-reset]")) return;
    Object.assign(R, JSON.parse(JSON.stringify(REGLAGES_DEFAUT)));
    sauver(); dessinerMenu();
  });
  for (const t of ["keydown", "keyup", "keypress", "wheel", "pointerdown", "mousedown"]) panneau.addEventListener(t, (e) => e.stopPropagation());
  const touche = (e) => {
    if (e.key !== "F4" || e.repeat) return;
    e.preventDefault(); e.stopPropagation();
    if (panneau.style.display === "none") { dessinerMenu(); panneau.style.display = "block"; } else panneau.style.display = "none";
  };
  window.addEventListener("keydown", touche, true);

  function publishDebug() {
    globalThis.__tirsRealistes = {
      version: VERSION, reglages: R, moteurJeu: !!MOTEUR.jouer, ecouteJeu: !!MOTEUR.ecoute,
      loadedGroups: Array.from(loaded), lointains: Array.from(lointains.keys()), mecas: Array.from(mecas.keys()), missingGroups: Object.keys(SOURCES).filter((g) => !loaded.has(g)),
      classify: (key, unit) => classify(key, unit),
    };
  }

  patchGame();
  interval = setInterval(patchGame, 700);
  publishDebug();
  trouverMoteur();
  (async () => {
    for (let i = 0; i < 40 && !globalThis.__game?.sound?.ctx && !disposed; i++) await new Promise((r) => setTimeout(r, 250));
    if (!disposed) preload();
  })();

  return () => {
    disposed = true;
    clearInterval(interval);
    window.removeEventListener("pointerdown", debloquerAudio, true);
    window.removeEventListener("keydown", debloquerAudio, true);
    window.removeEventListener("keydown", touche, true);
    panneau.remove();
    for (const [cle, patch] of patches) {
      const sound = patch.sound || cle, nom = patch.nom || "shot";
      try { if (sound[nom] === patch.wrapper) sound[nom] = patch.original; } catch (_) {}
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

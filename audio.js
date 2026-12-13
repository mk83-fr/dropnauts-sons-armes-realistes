// Sons d'armes réalistes — Dropnauts
// Remplace le son de tir du jeu (sound.shot) par des échantillons enregistrés,
// pour les Dropnauts, les ennemis et les véhicules de combat.

const VERSION = "0.7.1";
import { creerEffets, FICHIERS } from "./effets.js?v=0.7.1";
import { fabriquer, moteursReels, FICHIERS_MOTEURS } from "./generer.js?v=0.7.1";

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
  lanceur: "Lance-grenades / mortiers", explosion: "Explosions", impact: "Impacts et ricochets", douille: "Douilles",
  grenade: "Grenades à main", moteur: "Moteurs de véhicules",
};
const ENERGIE = new Set(["pulseRifle", "plasma", "railgun", "ddBeam", "arcThrower", "flamer"]);
const RUDIMENTAIRES = /bandit|scrap|slaver|reaver|raider/i;   // vieilles armes : elles s'enrayent parfois
// sons du jeu remplacés par nos sons fabriqués : nom du son du jeu → [recette, réglage]
const CLIPS = {
  wpn_flameLoop: ["flammeBoucle", "flammes"], wpn_flamer: ["flammeTir", "flammes"],
  wpn_plasma: ["plasmaTir", "energie"], wpn_pulseRifle: ["pulseTir", "energie"], wpn_railgun: ["railTir", "energie"],
  wpn_railCharge: ["railCharge", "energie"], wpn_arcThrower: ["arcTir", "energie"], wpn_arcLoop: ["arcBoucle", "energie"],
  wpn_ddBeam: ["rayonTir", "energie"], wpn_plasmaHum: ["plasmaBoucle", "energie"], wpn_rocketFlight: ["roquetteBoucle", "roquettesVol"],
};
// moteurs : fichier du jeu → recette (une boucle par famille ; le jeu choisit la famille selon le véhicule)
const MOTEURS = { truck_engine: "moteurCamion", apc_engine: "moteurApc", tank_engine: "moteurChar", bike_engine: "moteurMoto", walker_servo: "servoMarcheur" };
const MAX_VOIX = 40;          // sons du mod joués en même temps, au-delà les plus faibles sont sautés
const RAFALE = new Set(["machine", "vehicleMg", "smg", "rifle"]);

const REGLAGES_DEFAUT = {
  actif: true, remplacer: true, volume: 1,
  echo: true, claquements: true, retard: true, culasse: true, rechargements: true, explosions: true,
  explosionsReelles: true, lanceurs: true, sifflements: true, douilles: true, impacts: true, gore: true,
  assourdissement: true, occlusion: true, finRafale: true, variete: true, limiteVoix: true,
  flammes: true, energie: true, grenades: true, clicVide: true, silencieux: true, crackLointain: true, roquettesVol: true,
  protections: true, terrain: true, meteo: true, casque3D: false, moteurs: true, tourelles: true,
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
  const NB = {};                 // nouveaux échantillons (explosions, impacts)
  let FX = null, voixTotales = 0, routeJeu = false;
  const sifflements = [];        // obus en approche (coupés à l'impact)
  const derniersTirs = [];       // pour le calibre des douilles
  const rafales = new WeakMap(); // fin de rafale par unité
  let GEN = null;                // sons fabriqués au chargement
  const originaux = new Map();   // sons du jeu remplacés (pour les rendre si on décoche)
  const boucles = new Map();     // roquettes et boules de plasma en vol (avec effet Doppler)
  // fonctions du moteur audio du jeu (trouvées par leur forme dans le module du jeu)
  const MOTEUR = { jouer: null, ecoute: null, mix: null, batiments: null, banque: null };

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
        if (v && typeof v === "object" && !MOTEUR.mix && "muffle" in v && "out" in v && "bus" in v && v.muffle?.frequency) MOTEUR.mix = v;
        if (v && typeof v === "object" && !MOTEUR.banque && v.clips instanceof Map && "voices" in v && "ctx" in v) MOTEUR.banque = v;
      }
      relierSortie();
      const ug = urls.find((n) => /\/assets\/garrison-occupy-[^/?#]+\.js$/.test(n));
      if (ug) { const G = await import(ug); if (typeof G.buildings === "function") MOTEUR.batiments = G.buildings; }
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
    FX = creerEffets(ctx);
    routeJeu = false; relierSortie();
  }
  // nos sons entrent dans le bus « effets » du jeu : réglages de volume, pause, sourdine et étouffement communs
  function relierSortie() {
    const M = MOTEUR.mix, sfx = M?.bus?.sfx;
    if (routeJeu || !output || !sfx || M.ctx !== outputCtx || output === outputCtx?.destination) return;
    try { output.disconnect(); output.connect(sfx); routeJeu = true; } catch (_) { try { output.connect(outputCtx.destination); } catch (__) {} }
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
      cave: { duree: 3.2, dec: 2.2, prem: [[0.023, 0.55], [0.041, 0.45], [0.067, 0.4], [0.093, 0.3]], wet: 0.45, lp: 2200 },
      foret: { duree: 1.1, dec: 5, prem: [[0.03, 0.15], [0.05, 0.12], [0.08, 0.1]], wet: 0.14, lp: 1800 },
      montagne: { duree: 3.6, dec: 3.5, prem: [[0.35, 0.5], [0.72, 0.35], [1.15, 0.22], [1.7, 0.12]], wet: 0.3, lp: 2000 },
      neige: { duree: 0.9, dec: 6, prem: [[0.12, 0.08]], wet: 0.06, lp: 1500 },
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
    if (routeJeu) return 1 / 0.64;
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
    await Promise.all(Object.entries(FICHIERS).map(async ([cle, paths]) => {
      const l = (await Promise.all(paths.map(async (path) => {
        try { const r = await fetch(new URL(path, import.meta.url)); return r.ok ? await ctx.decodeAudioData(await r.arrayBuffer()) : null; } catch (_) { return null; }
      }))).filter(Boolean);
      if (l.length) NB[cle] = l;
    }));
    try { GEN = await fabriquer(ctx.sampleRate); appliquerClips(); } catch (err) { console.warn("[tirs réalistes] synthèse", err); }
    // MOTEURS : vrais enregistrements (Nayckron, qubodup, dklon) à la place des moteurs fabriqués
    try {
      const BM = {};
      await Promise.all(Object.entries(FICHIERS_MOTEURS).map(async ([k, path]) => { try { const r = await fetch(new URL(path, import.meta.url)); if (r.ok) BM[k] = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (_) {} }));
      const reels = await moteursReels(ctx.sampleRate, BM, GEN);
      if (GEN) for (const [k, v] of Object.entries(reels)) GEN[k] = v;
      const tampons = MOTEUR.mix?.buffers;
      if (tampons instanceof Map) for (const f of Object.keys(MOTEURS)) { const c = [...tampons.keys()].find((k) => k.endsWith("/" + f + ".mp3")); if (c && tampons.get(c)?._tirs) tampons.delete(c); }   // forcer la mise à jour
      appliquerClips();
    } catch (err) { console.warn("[tirs réalistes] moteurs", err); }
    if (!loaded.size) console.warn("[tirs réalistes] Aucun fichier son trouvé dans sons/ : les sons du jeu sont conservés.");
    publishDebug();
  }

  function classify(weaponKey, unit) {
    const key = String(weaponKey || "");
    if (!key) return null;
    const infantry = unit?.weaponKey === key || key === "pistol" || key === "launcher";
    let entry = infantry ? INFANTERIE[key] : VEHICULES[key] || INFANTERIE[key];
    if (key === "launcher" && unit?.weaponKey) entry = INFANTERIE[unit.weaponKey]?.[0] === "rocket" ? INFANTERIE[unit.weaponKey] : null;
    // lance-grenades et mortiers (tir en cloche) : sons synthétisés par effets.js
    if (!entry && R.lanceurs && (key === "launcher" || unit?.w?.lob || /mortar|grenad|^u?gl$|^agl$|gunLauncher/i.test(key)))
      return { files: null, profile: "lanceur", rate: 1, key, mortier: /mortar/i.test(key) || /mortar/i.test(unit?.weaponKey || "") };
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

  // ===== OCCLUSION : un bâtiment entre la source et la caméra rend le son plus sourd =====
  const OCC = { liste: null, lu: -1e9, cellules: new Map(), cache: new Map() };
  const dansRect = (b, x, z) => { const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c - dz * s) <= b.w / 2 && Math.abs(dx * s + dz * c) <= b.d / 2; };
  function batiments() {
    const now = performance.now();
    if (now - OCC.lu < 1500) return OCC.cellules;
    OCC.lu = now; OCC.cellules = new Map(); OCC.cache.clear();
    let l = []; try { l = MOTEUR.batiments?.(globalThis.__game) || []; } catch (_) {}
    for (const b of l) {
      if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.w) || !Number.isFinite(b.d)) continue;
      const r = Math.hypot(b.w, b.d) / 2;
      for (let cx = Math.floor((b.x - r) / 16); cx <= Math.floor((b.x + r) / 16); cx++)
        for (let cz = Math.floor((b.z - r) / 16); cz <= Math.floor((b.z + r) / 16); cz++) {
          const k = cx * 65536 + cz; let c = OCC.cellules.get(k); if (!c) OCC.cellules.set(k, c = []); c.push(b);
        }
    }
    return OCC.cellules;
  }
  function occlus(L, x, z) {
    if (!R.occlusion || !L || !MOTEUR.batiments || !Number.isFinite(x)) return false;
    const d = Math.hypot(x - L.x, z - L.z); if (d < 6) return false;
    const cle = Math.round(x / 2) + ":" + Math.round(z / 2) + ":" + Math.round(L.x / 4) + ":" + Math.round(L.z / 4);
    const c0 = OCC.cache.get(cle); if (c0 && performance.now() - c0.t < 600) return c0.v;
    const cel = batiments(); let v = false;
    const n = Math.min(60, Math.ceil(d / 2));
    for (let i = 1; i < n && !v; i++) {
      const px = x + (L.x - x) * i / n, pz = z + (L.z - z) * i / n;
      const liste = cel.get(Math.floor(px / 16) * 65536 + Math.floor(pz / 16)); if (!liste) continue;
      for (const b of liste) if (dansRect(b, px, pz) && !dansRect(b, L.x, L.z) && !dansRect(b, x, z)) { v = true; break; }
    }
    if (OCC.cache.size > 400) OCC.cache.clear();
    OCC.cache.set(cle, { v, t: performance.now() });
    return v;
  }
  // ÉCHO SELON LE TERRAIN : grotte, forêt, montagne/canyon, neige, en plus d'intérieur/ville/dégagé
  const TERRAIN = { v: "open", t: -1e9 };
  const lieu = (L) => {
    if (L?.space === "cave") return R.terrain ? "cave" : "indoor";
    if (L?.space === "building" || L?.space === "ship") return "indoor";
    if (L?.space === "street") return "urban";
    if (!R.terrain) return "open";
    const now = performance.now();
    if (now - TERRAIN.t > 1000) {
      TERRAIN.t = now; const g = globalThis.__game;
      const mots = [g?.site?.sub, g?.site?.biome, g?.site?.type, g?.planet?.biome, g?.planet?.sub, g?.planet?.kind].filter(Boolean).join(" ").toLowerCase();
      TERRAIN.v = (g?.atmos?.snow > 0.35 || /frozen|snow|ice|tundra|arctic|glacier/.test(mots)) ? "neige"
        : /canyon|crevasse|mountain|cliff|ravine|highland|gorge|mesa/.test(mots) ? "montagne"
        : /forest|jungle|wood|temperate|swamp|grass|bloom|marsh/.test(mots) ? "foret" : "open";
    }
    return TERRAIN.v;
  };
  // MÉTÉO : pluie, neige et tempête étouffent et couvrent les sons lointains
  function meteo(k) {
    if (!R.meteo || !(k > 0.15)) return { lp: 1, v: 1 };
    const a = globalThis.__game?.atmos; if (!a) return { lp: 1, v: 1 };
    const pluie = +a.wet || 0, neige = +a.snow || 0, tempete = +a.stormCut || 0;
    return { lp: Math.max(0.35, 1 - (0.4 * pluie + 0.5 * neige + 0.3 * tempete) * k), v: Math.max(0.4, 1 - (0.25 * pluie + 0.3 * neige + 0.35 * tempete) * k) };
  }
  // SON 3D AU CASQUE : devant, derrière et côtés (HRTF) ; sinon gauche/droite classique
  function placer(ctx, L, x, z) {
    const ok = L && Number.isFinite(x) && Number.isFinite(z);
    if (R.casque3D && ok && ctx.createPanner) {
      const p = ctx.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "linear"; p.rolloffFactor = 0; p.refDistance = 1; p.maxDistance = 10000;
      let fx = 0, fz = 1;
      const cam = globalThis.__game?.pr?.camera;
      if (cam?.getWorldDirection) { const d = cam.getWorldDirection(new cam.position.constructor()); const l = Math.hypot(d.x, d.z); if (l > 1e-3) { fx = d.x / l; fz = d.z / l; } }
      else { fx = Math.sin(L.yaw || 0); fz = Math.cos(L.yaw || 0); }
      const dx = x - L.x, dz = z - L.z, avant = dx * fx + dz * fz, droite = dx * -fz + dz * fx;
      const n = Math.hypot(avant, droite) || 1, r = Math.min(1, n / 8);
      p.positionX.value = droite / n * r * 2; p.positionY.value = 0; p.positionZ.value = -avant / n * r * 2;
      return p;
    }
    const pan = ctx.createStereoPanner?.(); if (!pan) return null;
    const cx = Math.cos(L?.yaw || 0), cz = -Math.sin(L?.yaw || 0);
    pan.pan.value = ok ? Math.max(-0.85, Math.min(0.85, ((x - L.x) * cx + (z - L.z) * cz) / config.panRangeMeters)) : 0;
    return pan;
  }

  // voie spatiale d'un nouvel effet : volume selon la distance, côté, lieu, retard du son, occlusion.
  // far : portée relative (comme le jeu) · groupe : curseur de volume · prio : jamais sauté par la limite de voix
  function voie(pos, { far = 1, groupe = "explosion", dur = 3, retardOk = true, vol = 1, prio = false, wet = 1 } = {}) {
    const ctx = getContext();
    if (!ctx || !output || !FX || ctx.state !== "running") return null;
    const L = ecouteur(globalThis.__game);
    const x = pos?.x, z = pos?.z, ok = L && Number.isFinite(x) && Number.isFinite(z);
    const distance = ok ? Math.hypot(x - L.x, z - L.z) : 0;
    const k = ok ? Math.min(1, distance / (L.range * far)) : 0;
    const att = ok ? attenuation(L, x, z, far) : 1;
    const occ = ok && occlus(L, x, z);
    const mt = meteo(k);
    const v = vol * att * mt.v * (occ ? 0.55 : 1) * config.masterVolume * R.volume * (R.groupes[groupe] ?? 1) * volumeJeu();
    if (v < 0.008) return null;
    if (R.limiteVoix && !prio && voixTotales >= MAX_VOIX && v < 0.3) return null;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), pan = ok ? placer(ctx, L, x, z) : null;
    g.gain.value = v; lp.type = "lowpass"; lp.frequency.value = (occ ? 1000 : 16000 * (1 - k * 0.82) + 900) * mt.lp; lp.Q.value = 0.5;
    g.connect(lp);
    let sortie = lp;
    if (pan) { lp.connect(pan); sortie = pan; }
    sortie.connect(output);
    let envoi = null;
    if (R.echo && reverbs) { const rv = reverbs[lieu(L)]; if (rv) { envoi = ctx.createGain(); envoi.gain.value = rv.wet * wet * (0.6 + k) * (occ ? 1.5 : 1) * (routeJeu ? 0.6 : 1); sortie.connect(envoi); envoi.connect(rv.entree); } }
    voixTotales++;
    setTimeout(() => { voixTotales = Math.max(0, voixTotales - 1); try { g.disconnect(); lp.disconnect(); pan?.disconnect(); envoi?.disconnect(); } catch (_) {} }, (dur + 1.5) * 1000);
    const retard = R.retard && retardOk && distance > 25 ? distance / VITESSE_SON : 0;
    return { n: g, t: ctx.currentTime + retard, k, distance, L, occ };
  }

  // ===== ASSOURDISSEMENT : explosion toute proche, tout s'étouffe et l'oreille siffle =====
  let finAssourdi = 0;
  function assourdir(t, force) {
    if (!R.assourdissement || !FX) return;
    const ctx = getContext(); if (!ctx) return;
    const f = MOTEUR.mix?.muffle?.frequency;
    if (f && MOTEUR.mix.ctx === ctx) {
      try {
        f.cancelScheduledValues(t); f.setValueAtTime(Math.max(300, f.value), t);
        f.exponentialRampToValueAtTime(330, t + 0.04);
        f.setValueAtTime(330, t + 0.5 + force);
        f.setTargetAtTime(20000, t + 0.5 + force, 1.1 + force * 0.6);
      } catch (_) {}
    }
    if (performance.now() < finAssourdi) return;          // un seul sifflement à la fois
    finAssourdi = performance.now() + (2.5 + 3.5 * force) * 1000;
    const dest = ctx.createGain(); dest.gain.value = config.masterVolume * R.volume * (routeJeu ? 0.62 : 1);
    dest.connect(MOTEUR.mix?.hold?.master && MOTEUR.mix.ctx === ctx ? MOTEUR.mix.hold.master : output);   // le sifflement n'est pas étouffé
    const e = FX.acouphene(dest, t + 0.05, { force });
    setTimeout(() => { try { dest.disconnect(); } catch (_) {} }, (e - ctx.currentTime + 1) * 1000);
  }

  // ===== EXPLOSIONS réelles =====
  function exploser(pos, puissance = 1, lourde = false) {
    if (!R.actif || !R.explosionsReelles || !NB.grenadeProche || !vueTactique()) return false;
    const v = voie(pos, { far: 2.2, groupe: "explosion", dur: lourde ? 6 : 4.5, vol: 1.15 * Math.min(1.4, 0.7 + 0.3 * puissance), prio: true, wet: 1.2 });
    if (!v) return true;                                   // trop loin : rien à entendre
    FX.explosion(v.n, v.t, NB, { k: v.k, puissance, lourde });
    if (v.k < 0.3 && !v.occ) FX.debris(v.n, v.t, NB, { quantite: (lourde ? 1.2 : 0.7) * (1 - v.k), metal: lourde });
    // coupe les obus en approche à cet endroit
    for (const w of sifflements) if (Math.hypot(w.x - pos.x, w.z - pos.z) < 18) try { w.g.gain.cancelScheduledValues(v.t); w.g.gain.setTargetAtTime(0.0001, v.t, 0.02); } catch (_) {}
    if (v.distance < (lourde ? 16 : 11) * Math.sqrt(puissance)) assourdir(v.t, Math.max(0.3, Math.min(1, 1 - v.distance / (lourde ? 18 : 12)) * (lourde ? 1 : 0.6)));
    return true;
  }
  function siffler(pos, type) {
    if (!R.actif || !R.sifflements || !vueTactique()) return false;
    const dur = type === "mortier" ? 1.5 : 2.0;
    const v = voie(pos, { far: 1.6, groupe: "explosion", dur, retardOk: false, prio: true, wet: 0.6 });
    if (!v) return true;
    const g = getContext().createGain(); g.connect(v.n);
    FX.sifflement(g, v.t, { dur, type });
    const w = { x: pos.x, z: pos.z, g }; sifflements.push(w);
    setTimeout(() => { const i = sifflements.indexOf(w); if (i >= 0) sifflements.splice(i, 1); try { g.disconnect(); } catch (_) {} }, (dur + 1) * 1000);
    return true;
  }

  function play(choix, game, pos, unit) {
    if (choix.profile === "lanceur") return lancer(choix, pos);
    const ctx = getContext();
    const clips = buffers.get(choix.files);
    const profile = PROFILES[choix.profile];
    if (!ctx || !clips?.length || !profile || !output) return false;
    if (ctx.state !== "running") { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return false; }

    const now = performance.now();
    const cle = unit && typeof unit === "object" ? unit : choix.profile;
    if (now - (lastPlayed.get(cle) ?? -Infinity) < profile.gap) return true;
    if ((activeVoices.get(choix.profile) || 0) >= config.maxVoicesPerGroup) return true;
    if (R.limiteVoix && voixTotales >= MAX_VOIX * 1.5) return true;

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
    if (R.limiteVoix && voixTotales >= MAX_VOIX && volume < 0.15) return true;   // trop de sons : les tirs lointains sont sautés
    const occ = ok && occlus(L, x, z);
    noterTir(choix, pos, unit, L);

    const buffer = R.variete && FX ? FX.choisir(clips) : clips[Math.floor(Math.random() * clips.length)];
    const source = ctx.createBufferSource();
    const g = ctx.createGain();
    const filtre = ctx.createBiquadFilter();
    const pan = placer(ctx, L, x, z);
    const mt = meteo(loin);
    const rate = choix.rate * (1 + (Math.random() * 2 - 1) * profile.pitch);
    const debuts = buffer._debuts;
    const offset = debuts?.length ? debuts[Math.floor(Math.random() * debuts.length)] : 0;
    const duration = Math.min(profile.clip, (buffer.duration - offset) / rate);
    const t0 = ctx.currentTime + retard;

    source.buffer = buffer;
    source.playbackRate.value = rate;
    filtre.type = "lowpass";
    filtre.frequency.value = (occ ? 1100 : 16000 * (1 - loin * 0.82) + 900) * mt.lp;
    filtre.Q.value = 0.5;
    const fondu = Math.min(0.08, duration * 0.3);
    const vol = volume * mt.v * (occ ? 0.55 : 1) * (R.variete ? Math.pow(10, (Math.random() * 2.4 - 1.2) / 20) : 1);
    g.gain.setValueAtTime(vol, t0);
    g.gain.setValueAtTime(vol, t0 + Math.max(0, duration - fondu));
    g.gain.linearRampToValueAtTime(0.0001, t0 + duration);
    source.connect(filtre);
    filtre.connect(g);
    const sortie = pan || g;
    if (pan) g.connect(pan);
    sortie.connect(output);
    // réverbération du lieu (plus présente pour les tirs lointains)
    let envoi = null;
    if (R.echo && reverbs) {
      const rv = reverbs[lieu(L)];
      if (rv) { envoi = ctx.createGain(); envoi.gain.value = rv.wet * (0.6 + loin) * (occ ? 1.5 : 1) * (routeJeu ? 0.6 : 1); sortie.connect(envoi); envoi.connect(rv.entree); }
    }

    activeVoices.set(choix.profile, (activeVoices.get(choix.profile) || 0) + 1);
    voixTotales++;
    source.onended = () => {
      voixTotales = Math.max(0, voixTotales - 1);
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      setTimeout(() => { try { source.disconnect(); filtre.disconnect(); g.disconnect(); pan?.disconnect(); envoi?.disconnect(); } catch (_) {} }, 2500);
    };
    try { source.start(t0, offset, duration * rate + 0.02); } catch (_) {
      voixTotales = Math.max(0, voixTotales - 1);
      activeVoices.set(choix.profile, Math.max(0, (activeVoices.get(choix.profile) || 1) - 1));
      return false;
    }
    finDeRafale(choix, pos, unit, retard);
    return true;
  }

  // tir récent (pour le calibre des douilles)
  function noterTir(choix, pos, unit, L) {
    if (!Number.isFinite(pos?.x)) return;
    derniersTirs.push({ x: pos.x, z: pos.z, p: choix.profile, t: performance.now() });
    if (derniersTirs.length > 40) derniersTirs.shift();
  }
  // FIN DE RAFALE : au bout de 4 tirs ou plus, quand l'arme se tait, l'écho traîne
  function finDeRafale(choix, pos, unit, retard) {
    if (!R.finRafale || !RAFALE.has(choix.profile) || !unit || typeof unit !== "object" || !Number.isFinite(pos?.x)) return;
    let f = rafales.get(unit); if (!f) rafales.set(unit, f = { n: 0, h: 0 });
    f.n++; clearTimeout(f.h);
    const p = { x: pos.x, z: pos.z };
    f.h = setTimeout(() => {
      const n = f.n; f.n = 0;
      if (n < 4 || disposed) return;
      const b = lointains.get(choix.files)?.length ? lointains.get(choix.files) : lointains.get("rifle");
      const v = voie(p, { far: (PROFILES[choix.profile]?.reach || 1.1) * 1.4, groupe: choix.profile, dur: 2.5, vol: Math.min(1, 0.4 + n * 0.04), wet: 1.4 });
      if (v && b?.length) FX.queueRafale(v.n, v.t, FX.choisir(b), { lieu: v.L?.space === "street" ? "street" : lieu(v.L) === "indoor" ? "building" : "open" });
    }, 170);
  }

  // LANCE-GRENADES et MORTIERS
  function lancer(choix, pos) {
    if (!vueTactique()) return false;
    const v = voie(pos, { far: choix.mortier ? 1.6 : 1.2, groupe: "lanceur", dur: choix.mortier ? 2.5 : 1, wet: 0.8 });
    if (!v) return true;
    if (choix.mortier) FX.mortier(v.n, v.t); else FX.lanceGrenades(v.n, v.t);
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
    // CRACK-BOUM : la balle passe à moins de 14 m de la caméra → claquement supersonique d'abord, détonation ensuite
    if (R.crackLointain && FX && ecart < 14 && along > JEU.crack.minFrom) {
      const ctx = getContext();
      if (ctx && ctx.state === "running" && output) {
        const g = ctx.createGain(), pn = placer(ctx, L, px, pz);
        g.gain.value = Math.pow(1 - ecart / 14, 1.5) * config.masterVolume * R.volume * volumeJeu() * (choix.profile === "sniper" ? 0.9 : 0.6);
        if (pn) { g.connect(pn); pn.connect(output); } else g.connect(output);
        const e = FX.crack(g, ctx.currentTime + along / JEU.crack.speed, { v: 1 });
        setTimeout(() => { try { g.disconnect(); pn?.disconnect(); } catch (_) {} }, (e - ctx.currentTime + 1) * 1000);
        if (ecart < 1.5) try { sound.whizz?.(px, pz); } catch (_) {}
        return;
      }
    }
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
    const dec = clicOuEnrayage(unit, p);
    for (const [nom, d] of seq) jouerMeca(nom, p, d + dec, 1);
    return true;
  }
  // CLIC À VIDE avant de recharger ; les vieilles armes des pillards s'enrayent parfois. Renvoie le décalage du rechargement.
  function clicOuEnrayage(unit, p) {
    if (!R.clicVide || !FX) return 0;
    const fruste = unit?.side === "hostile" && RUDIMENTAIRES.test(String(unit?.faction || "") + " " + String(unit?.roster || ""));
    if (fruste && Math.random() < 0.25) {
      const v = voie(p, { far: 0.55, groupe: "douille", dur: 2, retardOk: false, wet: 0.3 });
      if (v) FX.enrayage(v.n, v.t, { armement: mecas.get(Math.random() < 0.5 ? "armement-ak" : "armement-ar") });
      return 1.4;
    }
    if (Math.random() < 0.55) {
      const v = voie(p, { far: 0.45, groupe: "douille", dur: 1, retardOk: false, wet: 0.3 });
      if (v) FX.clicVide(v.n, v.t, { fois: Math.random() < 0.5 ? 1 : 2 });
      return 0.45;
    }
    return 0;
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
      if (ENERGIE.has(unit?.weaponKey) && (weaponKey === "launcher" || weaponKey === unit.weaponKey)) return natif();   // flamme et énergie : sons du jeu remplacés à la source
      let choix = classify(weaponKey, unit);
      if (!choix || !vueTactique()) return natif();
      // SILENCIEUX : les éclaireurs (recon) de ton camp tirent avec un silencieux
      if (R.silencieux && unit && unit.role === "recon" && unit.side !== "hostile" && FX && ["pistol", "smg", "rifle", "sniper"].includes(choix.profile)) {
        const v = voie(pos, { far: 0.5, groupe: choix.profile, dur: 0.6, wet: 0.3 });
        if (v) FX.tirSilencieux(v.n, v.t, { calibre: choix.profile === "pistol" ? "pistolet" : "fusil" });
        try { this.onShot?.(weaponKey, pos); } catch (_) {}
        if (choix.profile !== "pistol" && choix.profile !== "smg") claquement(this, choix, pos, unit, hx, hz);   // la balle reste supersonique
        rechargement(this, choix, unit, pos);
        return true;
      }
      // TOURELLES FIXES de la base : plus lourdes, avec la mécanique d'alimentation
      const tourelle = !unit && R.tourelles && estTourelle(pos);
      if (tourelle) choix = { ...choix, rate: choix.rate * 0.9 };
      if (!R.remplacer) { natif(); play(choix, globalThis.__game, pos, unit); return true; }
      const handled = play(choix, globalThis.__game, pos, unit);
      if (handled && tourelle && FX) { const v = voie(pos, { far: 0.7, groupe: choix.profile, dur: 0.5, wet: 0.4 }); if (v) FX.tourelleMeca(v.n, v.t); }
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

    // explosions : vrais enregistrements ; sinon, son du jeu retardé avec la distance
    if (typeof sound.boom === "function" && !sound.boom.__tirs) {
      const boomOrig = sound.boom;
      const boom = function (pos, puissance, ...rest) {
        try { if (Number.isFinite(pos?.x) && exploser(pos, puissance ?? 1, (puissance ?? 1) >= 1.4)) { if (!R.remplacer) boomOrig.call(this, pos, puissance, ...rest); return; } } catch (err) { console.warn("[tirs réalistes] explosion", err); }
        const L = R.actif && R.explosions && R.retard ? ecouteur(globalThis.__game) : null;
        const d = L && Number.isFinite(pos?.x) ? Math.hypot(pos.x - L.x, pos.z - L.z) : 0;
        if (d > 30) { const self = this, p = { x: pos.x, y: pos.y, z: pos.z }; setTimeout(() => { if (!disposed) try { boomOrig.call(self, p, puissance, ...rest); } catch (_) {} }, (d / VITESSE_SON) * 1000); return; }
        return boomOrig.call(this, pos, puissance, ...rest);
      };
      boom.__tirs = true;
      try { sound.boom = boom; patches.set({ s: sound }, { original: boomOrig, wrapper: boom, nom: "boom", sound }); } catch (_) {}
    }
  }

  // remplace une méthode du moteur de son du jeu ; fn renvoie undefined pour laisser le jeu jouer son propre son
  function remplacer(sound, nom, fn) {
    const orig = sound?.[nom];
    if (typeof orig !== "function" || orig.__tirs) return;
    const w = function (...a) {
      if (disposed || !R.actif) return orig.apply(this, a);
      let r; try { r = fn.apply(this, a); } catch (err) { console.warn("[tirs réalistes] " + nom, err); r = undefined; }
      if (r === undefined) return orig.apply(this, a);
      if (!R.remplacer && nom !== "incoming" && nom !== "mortarIncoming") orig.apply(this, a);
      return r;
    };
    w.__tirs = true;
    try { sound[nom] = w; patches.set({ [nom]: sound }, { original: orig, wrapper: w, nom, sound }); } catch (_) {}
  }
  function nouveauxEffets(sound) {
    if (!sound) return;
    remplacer(sound, "artyImpact", (pos, n = 1.3) => (Number.isFinite(pos?.x) && exploser(pos, n, true)) ? true : undefined);
    remplacer(sound, "incoming", (pos) => (Number.isFinite(pos?.x) && siffler(pos, "obus")) ? true : undefined);
    remplacer(sound, "mortarIncoming", (pos) => (Number.isFinite(pos?.x) && siffler(pos, "mortier")) ? true : undefined);
    remplacer(sound, "impact", (type, x, z, o) => {
      if (!R.impacts || type === "water" || !NB.terre || !vueTactique()) return undefined;
      const v = voie({ x, z }, { far: 0.8, groupe: "impact", dur: 1.2, vol: o?.vol ?? 1, wet: 0.6 });
      if (v) FX.impact(v.n, v.t, NB, { type });
      return true;
    });
    remplacer(sound, "brass", (x, z) => {
      if (!R.douilles || !vueTactique()) return undefined;
      const L = ecouteur(globalThis.__game);
      const now = performance.now();
      let p = null; for (let i = derniersTirs.length - 1; i >= 0; i--) { const d = derniersTirs[i]; if (now - d.t > 1500) break; if (Math.hypot(d.x - x, d.z - z) < 3) { p = d.p; break; } }
      const lourd = p === "machine" || p === "vehicleMg" || p === "sniper" || p === "autocannon";
      const sol = L?.space === "building" || L?.space === "ship" ? "metal" : L?.space === "street" || L?.space === "cave" ? "beton" : "terre";
      const v = voie({ x, z }, { far: 0.45, groupe: "douille", dur: 1, retardOk: false, wet: 0.3 });
      if (v) FX.douille(v.n, v.t + 0.25 + Math.random() * 0.1, { sol, calibre: lourd ? "lourd" : "leger" });
      return true;
    });
    remplacer(sound, "rocketFlight", (proj, cle = "rocket", on = true) => enVol(proj, "r:" + cle, on, "roquetteBoucle", "rocket"));
    remplacer(sound, "plasmaHum", (on, proj, cle = "plasma") => R.energie ? enVol(proj, "p:" + cle, on, "plasmaBoucle", "rifle") : undefined);
    remplacer(sound, "armourPing", (x, z, v = 0.6, pitch = 1) => {
      if (!R.protections || !FX || !vueTactique()) return undefined;
      const w = voie({ x, z }, { far: 0.7, groupe: "impact", dur: 1, vol: Math.min(1.3, v * 1.4), wet: 0.4 });
      if (w) (pitch > 1.05 || Math.random() < 0.4 ? FX.casque : FX.gilet)(w.n, w.t);
      return "synth";
    });
    remplacer(sound, "gib", (x, z) => {
      if (!R.gore || !NB.gore || !vueTactique()) return undefined;
      const v = voie({ x, z }, { far: 0.9, groupe: "impact", dur: 1.5, vol: 1, wet: 0.5 });
      if (v) FX.gore(v.n, v.t, NB);
      return true;
    });
  }

  // TOURELLE FIXE : une structure de défense armée se trouve à l'endroit du tir
  const cacheTour = new Map();
  function estTourelle(pos) {
    if (!Number.isFinite(pos?.x)) return false;
    const cle = Math.round(pos.x) + ":" + Math.round(pos.z), c = cacheTour.get(cle);
    if (c !== undefined) return c;
    let v = false;
    for (const st of globalThis.__game?.fob?.structures || []) {
      if (!st || st.wrecked || Math.hypot((st.x ?? st.pos?.x) - pos.x, (st.z ?? st.pos?.z) - pos.z) > 3) continue;
      if (st.def?.defGun || /turret|tower|nest|gun|bunker|emplacement|tourelle/i.test(String(st.kind || ""))) { v = true; break; }
    }
    if (cacheTour.size > 300) cacheTour.clear();
    cacheTour.set(cle, v); return v;
  }

  // ROQUETTES ET PLASMA EN VOL : notre boucle suit le projectile, avec effet Doppler
  function enVol(proj, cle, on, recette, groupe) {
    if (!R.actif || !R.roquettesVol || !GEN?.[recette] || !FX) return undefined;
    const ctx = getContext(); if (!ctx || !output) return undefined;
    let b = boucles.get(cle);
    if (!on) { if (b) arreterBoucle(cle, b); return true; }
    const L = ecouteur(globalThis.__game);
    const x = proj?.x ?? proj?.pos?.x, z = proj?.z ?? proj?.pos?.z;
    if (!L || !Number.isFinite(x)) return true;
    const d = Math.hypot(x - L.x, z - L.z), now = ctx.currentTime;
    if (!b) {
      const src = ctx.createBufferSource(); src.buffer = GEN[recette][0]; src.loop = true;
      const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; g.gain.value = 0;
      src.connect(lp); lp.connect(g);
      const pn = placer(ctx, L, x, z); if (pn) { g.connect(pn); pn.connect(output); } else g.connect(output);
      src.start(now, Math.random() * src.buffer.duration);
      b = { src, g, lp, pn, d, t: now, vu: performance.now(), rate: 1 }; boucles.set(cle, b); voixTotales++;
    }
    const dt = Math.max(0.016, now - b.t), vr = (d - b.d) / dt;                       // vitesse d'approche (m/s)
    const cible = Math.max(0.7, Math.min(1.45, VITESSE_SON / Math.max(120, VITESSE_SON + vr)));
    b.rate += (cible - b.rate) * 0.35; b.d = d; b.t = now; b.vu = performance.now();
    b.src.playbackRate.setTargetAtTime(b.rate, now, 0.03);
    const att = attenuation(L, x, z, 1.4);
    b.g.gain.setTargetAtTime(0.7 * att * config.masterVolume * R.volume * (R.groupes[groupe] ?? 1) * volumeJeu(), now, 0.04);
    b.lp.frequency.setTargetAtTime(16000 * (1 - Math.min(1, d / (L.range * 1.4)) * 0.8) + 600, now, 0.05);
    if (b.pn?.pan) { const cx = Math.cos(L.yaw || 0), cz = -Math.sin(L.yaw || 0); b.pn.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, ((x - L.x) * cx + (z - L.z) * cz) / config.panRangeMeters)), now, 0.04); }
    return true;
  }
  function arreterBoucle(cle, b) {
    boucles.delete(cle); voixTotales = Math.max(0, voixTotales - 1);
    const ctx = getContext(), now = ctx?.currentTime || 0;
    try { b.g.gain.cancelScheduledValues(now); b.g.gain.setTargetAtTime(0, now, 0.06); b.src.stop(now + 0.4); } catch (_) {}
    setTimeout(() => { try { b.src.disconnect(); b.g.disconnect(); b.lp.disconnect(); b.pn?.disconnect(); } catch (_) {} }, 700);
  }
  // une boucle qui n'est plus mise à jour (projectile disparu) s'arrête seule
  setInterval(() => { const now = performance.now(); for (const [k, b] of boucles) if (now - b.vu > 400) arreterBoucle(k, b); }, 250);

  // SONS DU JEU REMPLACÉS À LA SOURCE : lance-flammes, armes à énergie, roquettes, moteurs
  function appliquerClips() {
    if (!GEN) return;
    const banque = MOTEUR.banque?.clips;
    if (banque && MOTEUR.banque.ctx === outputCtx) for (const [nom, [recette, reglage]] of Object.entries(CLIPS)) {
      const actuel = banque.get(nom) || [];
      const ok = R.actif && R[reglage] && GEN[recette];
      if (ok) {
        const autres = actuel.filter((b) => !b._tirs); if (autres.length) originaux.set(nom, autres);
        if (actuel.length !== GEN[recette].length || actuel.some((b) => !b._tirs)) banque.set(nom, GEN[recette].slice());
      } else if (actuel.some((b) => b._tirs)) banque.set(nom, originaux.get(nom) || []);
    }
    const tampons = MOTEUR.mix?.buffers;
    if (tampons instanceof Map && MOTEUR.mix.ctx === outputCtx) for (const [fichier, recette] of Object.entries(MOTEURS)) {
      const chemin = [...tampons.keys()].find((k) => k.endsWith("/" + fichier + ".mp3")) || "./assets/sfx/craft/" + fichier + ".mp3";
      const actuel = tampons.get(chemin);
      const ok = R.actif && R.moteurs && GEN[recette];
      if (ok) {
        if (actuel && !actuel._tirs && !(actuel instanceof Promise)) originaux.set(chemin, actuel);
        if (!actuel?._tirs) { const b = GEN[recette][0]; b._trim = [0, b.duration]; tampons.set(chemin, b); }
      } else if (actuel?._tirs) { if (originaux.has(chemin)) tampons.set(chemin, originaux.get(chemin)); else tampons.delete(chemin); }
    }
  }

  // GRENADES À MAIN : goupille et cuillère au lancer, rebonds à l'arrivée
  function patchGrenades(g) {
    if (!g || typeof g.throwGrenade !== "function" || g.throwGrenade.__tirs) return;
    const orig = g.throwGrenade;
    const w = function (unit, pos, opts, ...rest) {
      const r = orig.call(this, unit, pos, opts, ...rest);
      try {
        if (!disposed && R.actif && R.grenades && FX && unit?.pos && vueTactique()) {
          const a = voie(unit.pos, { far: 0.5, groupe: "grenade", dur: 1.2, retardOk: false, wet: 0.3 });
          if (a) FX.degoupiller(a.n, a.t);
          const d = Number.isFinite(pos?.x) ? Math.hypot(pos.x - unit.pos.x, pos.z - unit.pos.z) : 10;
          const vol = 0.55 + d / 14, p = pos ? { x: pos.x, z: pos.z } : null;
          if (p) setTimeout(() => {
            if (disposed) return;
            const L = ecouteur(globalThis.__game);
            const sol = L?.space === "building" || L?.space === "ship" ? "metal" : L?.space === "street" || L?.space === "cave" ? "beton" : "terre";
            const b = voie(p, { far: 0.6, groupe: "grenade", dur: 1.5, wet: 0.4 }); if (b) FX.rebondGrenade(b.n, b.t, { sol });
          }, (0.35 + vol) * 1000);
        }
      } catch (err) { console.warn("[tirs réalistes] grenade", err); }
      return r;
    };
    w.__tirs = true;
    try { g.throwGrenade = w; patches.set({ g }, { original: orig, wrapper: w, nom: "throwGrenade", sound: g }); } catch (_) {}
  }

  function patchGame() { const g0 = globalThis.__game, s0 = g0?.sound; wrapSound(s0); nouveauxEffets(s0); patchGrenades(g0); appliquerClips(); }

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
      <div style="border-top:1px solid #3a3a30;margin:8px 0 4px;color:#e4b21e">Nouveautés 0.6</div>
      ${inter("explosionsReelles", "Explosions enregistrées (grenades, obus, roquettes) + débris")}
      ${inter("lanceurs", "Lance-grenades et mortiers")}
      ${inter("sifflements", "Sifflement des obus qui arrivent")}
      ${inter("douilles", "Douilles selon le sol et le calibre")}
      ${inter("impacts", "Impacts de balles selon la matière + ricochets")}
      ${inter("gore", "Sons de démembrement (gore)")}
      ${inter("assourdissement", "Assourdissement après une explosion proche", "Tout s'étouffe, l'oreille siffle quelques secondes")}
      ${inter("occlusion", "Sons étouffés derrière les bâtiments")}
      ${inter("finRafale", "Écho de fin de rafale")}
      ${inter("variete", "Moins de répétition")}
      ${inter("limiteVoix", "Limiter les sons simultanés (grosses batailles)")}
      <div style="border-top:1px solid #3a3a30;margin:8px 0 4px;color:#e4b21e">Nouveautés 0.7</div>
      ${inter("flammes", "Lance-flammes (rugissement, allumage)")}
      ${inter("energie", "Armes à énergie (plasma, pulse, rail, arc, rayon)")}
      ${inter("grenades", "Grenades : goupille, cuillère, rebonds")}
      ${inter("clicVide", "Clic à vide et enrayages (armes des pillards)")}
      ${inter("silencieux", "Silencieux pour tes éclaireurs (recon)")}
      ${inter("crackLointain", "Crack-boum : claquement de la balle avant la détonation")}
      ${inter("roquettesVol", "Roquettes et plasma en vol (effet Doppler)")}
      ${inter("protections", "Balles sur casque et gilet pare-balles")}
      ${inter("terrain", "Écho selon le terrain (grotte, forêt, montagne, neige)")}
      ${inter("meteo", "Pluie, neige et tempête étouffent les sons lointains")}
      ${inter("casque3D", "Son 3D au casque (devant/derrière)", "À activer seulement avec un casque")}
      ${inter("moteurs", "Moteurs de véhicules (diesel, chenilles, servos)")}
      ${inter("tourelles", "Tourelles fixes de la base")}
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
      version: VERSION, reglages: R, moteurJeu: !!MOTEUR.jouer, ecouteJeu: !!MOTEUR.ecoute, melangeJeu: routeJeu, batiments: !!MOTEUR.batiments,
      nouveaux: Object.keys(NB), voix: () => voixTotales, fabriques: () => Object.keys(GEN || {}), terrain: () => lieu(ecouteur(globalThis.__game)),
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
    try { const f = MOTEUR.mix?.muffle?.frequency; if (f) { f.cancelScheduledValues(0); f.value = 20000; } } catch (_) {}
    try { R.actif = false; appliquerClips(); for (const [k, b] of boucles) arreterBoucle(k, b); } catch (_) {}
    try { if (output && output !== outputCtx?.destination) output.disconnect(); } catch (_) {}
    if (ownContext && ownContext.state !== "closed") ownContext.close().catch(() => {});
  };
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

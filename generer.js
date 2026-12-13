// Sons d'armes réalistes — sons fabriqués au chargement (0.7)
// Boucles et tirs synthétisés hors temps réel (OfflineAudioContext), au taux d'échantillonnage du jeu.
// Ils remplacent les sons du jeu pour : lance-flammes, armes à énergie, roquettes en vol, moteurs de véhicules.

const alea = (a, b) => a + Math.random() * (b - a);

// Rendu hors ligne. dessiner(oc, sortie) programme les sons ; boucle : fondu enchaîné fin → début.
async function rendre(sr, duree, dessiner, { boucle = false, canaux = 2 } = {}) {
  const extra = boucle ? 0.5 : 0;
  const n = Math.ceil((duree + extra) * sr);
  const OC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const oc = new OC(canaux, n, sr);
  const sortie = oc.createGain(); sortie.connect(oc.destination);
  dessiner(oc, sortie, duree + extra);
  const b = await oc.startRendering();
  // normalisation à -1 dB
  let m = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); }
  const k = m > 0 ? 0.89 / m : 1;
  if (!boucle) { for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; } return b; }
  const L = Math.floor(duree * sr), X = Math.floor(extra * sr);
  const out = new AudioBuffer({ length: L, numberOfChannels: b.numberOfChannels, sampleRate: sr });
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c), o = out.getChannelData(c);
    for (let i = 0; i < L; i++) o[i] = d[i] * k;
    for (let i = 0; i < X; i++) { const f = i / X; o[i] = (d[L + i] * (1 - f) + d[i] * f) * k; }   // la queue se fond dans le début
  }
  return out;
}

// ---------- briques ----------
function bruitBuffer(oc, type = "blanc", s = 3) {
  const n = Math.floor(oc.sampleRate * s), b = oc.createBuffer(1, n, oc.sampleRate), d = b.getChannelData(0);
  let l = 0, p = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (type === "brun") { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; }
    else if (type === "rose") { p[0] = 0.99765 * p[0] + w * 0.099; p[1] = 0.963 * p[1] + w * 0.2965; p[2] = 0.57 * p[2] + w * 1.0527; d[i] = (p[0] + p[1] + p[2] + w * 0.1848) * 0.25; }
    else d[i] = w;
  }
  return b;
}
function bruit(oc, dest, { t = 0, dur, type = "blanc", filtre = "lowpass", f = 1000, q = 0.7, v = 0.5, f2 = null, a = 0.002, r = null, boucleBruit = true }) {
  const s = oc.createBufferSource(); s.buffer = bruitBuffer(oc, type, Math.min(3, dur + 0.1)); s.loop = boucleBruit;
  const x = oc.createBiquadFilter(); x.type = filtre; x.frequency.setValueAtTime(f, t); x.Q.value = q;
  if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = oc.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (r === null) g.gain.setTargetAtTime(0.0001, t + a, dur / 4); else { g.gain.setValueAtTime(v, t + dur - r); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
  s.connect(x); x.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.05);
  return g;
}
function ton(oc, dest, { t = 0, f0, f1 = f0, dur, v = 0.5, forme = "sine", a = 0.002, tenu = false }) {
  const o = oc.createOscillator(); o.type = forme; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const g = oc.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (tenu) g.gain.setValueAtTime(v, t + dur); else g.gain.setTargetAtTime(0.0001, t + a, dur / 4);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  return o;
}
// grésillements : salves très courtes réparties au hasard
function crepitement(oc, dest, { dur, densite = 30, f = 3000, v = 0.2, t0 = 0 }) {
  for (let t = t0; t < t0 + dur; t += -Math.log(1 - Math.random()) / densite)
    bruit(oc, dest, { t, dur: alea(0.002, 0.012), filtre: "highpass", f: f * alea(0.6, 1.4), v: v * alea(0.3, 1), a: 0.0005 });
}
// moteur à explosion : train d'impulsions (allumages) filtré, + sous-harmonique, + bruit d'admission
function moteur(oc, dest, dur, { f, corps = 140, q = 4, v = 0.7, turbo = 0, irregulier = 0.04, souffle = 0.08 }) {
  const n = Math.ceil(dur * f);
  const reso = oc.createBiquadFilter(); reso.type = "bandpass"; reso.frequency.value = corps; reso.Q.value = q;
  const lp = oc.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = corps * 4;
  reso.connect(lp); lp.connect(dest);
  for (let i = 0; i < n; i++) {
    const t = i / f + (Math.random() - 0.5) * irregulier / f;
    const s = oc.createBufferSource(), b = oc.createBuffer(1, Math.floor(oc.sampleRate * 0.012), oc.sampleRate), d = b.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / (d.length * 0.25));
    s.buffer = b; const g = oc.createGain(); g.gain.value = v * alea(0.75, 1.1) * (i % 2 ? 0.85 : 1);
    s.connect(g); g.connect(reso); s.start(Math.max(0, t));
  }
  ton(oc, dest, { f0: f / 2, dur, v: v * 0.35, tenu: true, a: 0.01 });
  ton(oc, dest, { f0: f, dur, v: v * 0.2, forme: "triangle", tenu: true, a: 0.01 });
  if (turbo) ton(oc, dest, { f0: turbo, dur, v: 0.025, tenu: true, a: 0.05 });
  bruit(oc, dest, { dur, type: "rose", filtre: "bandpass", f: corps * 5, q: 0.6, v: souffle, a: 0.05, r: 0.05 });
}

// ---------- recettes ----------
export const RECETTES = {
  // LANCE-FLAMMES
  flammeBoucle: { dur: 4, boucle: true, f: (oc, o, d) => {
    const g = oc.createGain(); g.connect(o);
    // rugissement : bruit brun filtré, pulsé irrégulièrement
    const r = bruit(oc, g, { dur: d, type: "brun", filtre: "lowpass", f: 900, v: 1, a: 0.01, r: 0.01 });
    for (let t = 0; t < d; t += alea(0.08, 0.22)) r.gain.setTargetAtTime(alea(0.6, 1), t, 0.04);
    bruit(oc, g, { dur: d, type: "rose", filtre: "bandpass", f: 350, q: 0.8, v: 0.5, a: 0.01, r: 0.01 });
    bruit(oc, g, { dur: d, type: "blanc", filtre: "highpass", f: 3200, v: 0.08, a: 0.01, r: 0.01 });        // sifflement du gaz
    crepitement(oc, g, { dur: d, densite: 35, f: 2500, v: 0.25 });
  } },
  flammeTir: { dur: 0.9, f: (oc, o) => {
    bruit(oc, o, { dur: 0.03, filtre: "highpass", f: 3000, v: 0.5 });                                       // allumage
    bruit(oc, o, { t: 0.01, dur: 0.85, type: "brun", filtre: "lowpass", f: 250, f2: 1400, v: 1, a: 0.06 });  // « fwoomp »
    bruit(oc, o, { t: 0.02, dur: 0.7, filtre: "bandpass", f: 900, q: 0.7, v: 0.35, a: 0.05 });
    crepitement(oc, o, { t0: 0.1, dur: 0.6, densite: 25, f: 2500, v: 0.2 });
  } },
  // ARMES À ÉNERGIE
  plasmaTir: { dur: 0.6, variantes: 3, f: (oc, o) => {
    const p = alea(0.9, 1.1);
    const m = oc.createOscillator(), mg = oc.createGain(); m.frequency.value = 38 * p; mg.gain.value = 120; m.connect(mg);
    const c = ton(oc, o, { f0: 1500 * p, f1: 180 * p, dur: 0.45, v: 0.5, forme: "sawtooth", a: 0.003 }); mg.connect(c.frequency); m.start(0); m.stop(0.5);
    bruit(oc, o, { dur: 0.08, filtre: "bandpass", f: 2200, q: 1.2, v: 0.5 });
    ton(oc, o, { f0: 120, f1: 45, dur: 0.25, v: 0.8 });
    bruit(oc, o, { t: 0.02, dur: 0.4, filtre: "bandpass", f: 700, f2: 250, q: 2, v: 0.25 });
  } },
  pulseTir: { dur: 0.35, variantes: 3, f: (oc, o) => {
    const p = alea(0.92, 1.08);
    ton(oc, o, { f0: 1100 * p, f1: 320 * p, dur: 0.18, v: 0.4, forme: "square", a: 0.001 });
    ton(oc, o, { f0: 2200 * p, f1: 900 * p, dur: 0.1, v: 0.2, forme: "sine", a: 0.001 });
    bruit(oc, o, { dur: 0.04, filtre: "highpass", f: 2500, v: 0.45 });
    ton(oc, o, { f0: 140, f1: 70, dur: 0.12, v: 0.6 });
  } },
  railTir: { dur: 1.2, variantes: 2, f: (oc, o) => {
    bruit(oc, o, { dur: 0.006, filtre: "highpass", f: 4000, v: 1, a: 0.0005 });                           // claquement
    for (const [fr, v] of [[3100, 0.25], [4750, 0.18], [6900, 0.1]]) ton(oc, o, { f0: fr * alea(0.98, 1.02), dur: 0.7, v, a: 0.001 }); // résonance métallique
    ton(oc, o, { f0: 70, f1: 32, dur: 0.6, v: 1 });
    const z = ton(oc, o, { t: 0.01, f0: 2600, f1: 500, dur: 0.5, v: 0.2, forme: "sawtooth" });
    bruit(oc, o, { t: 0.02, dur: 0.9, filtre: "bandpass", f: 1800, f2: 400, q: 1, v: 0.25, a: 0.01 });
  } },
  railCharge: { dur: 1.3, f: (oc, o) => {
    const c = ton(oc, o, { f0: 260, f1: 2600, dur: 1.25, v: 0.25, forme: "sawtooth", a: 1.1, tenu: true });
    const lp = oc.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(600, 0); lp.frequency.exponentialRampToValueAtTime(6000, 1.25);
    ton(oc, o, { f0: 520, f1: 5200, dur: 1.25, v: 0.12, a: 1.1, tenu: true });
    crepitement(oc, o, { t0: 0.6, dur: 0.65, densite: 40, f: 4000, v: 0.12 });
  } },
  arcTir: { dur: 0.5, variantes: 3, f: (oc, o) => {
    for (let i = 0; i < 7; i++) { const t = alea(0, 0.3); ton(oc, o, { t, f0: alea(90, 160), dur: alea(0.03, 0.08), v: 0.35, forme: "sawtooth", a: 0.001 }); }
    crepitement(oc, o, { dur: 0.4, densite: 160, f: 2500, v: 0.4 });
    bruit(oc, o, { dur: 0.35, filtre: "bandpass", f: 3200, q: 2, v: 0.2 });
  } },
  arcBoucle: { dur: 3, boucle: true, f: (oc, o, d) => {
    ton(oc, o, { f0: 120, dur: d, v: 0.18, forme: "sawtooth", tenu: true, a: 0.01 });
    ton(oc, o, { f0: 240.5, dur: d, v: 0.08, forme: "sawtooth", tenu: true, a: 0.01 });
    crepitement(oc, o, { dur: d, densite: 90, f: 2800, v: 0.35 });
  } },
  rayonTir: { dur: 0.7, variantes: 2, f: (oc, o) => {
    const p = alea(0.95, 1.05);
    for (const [fr, v] of [[220, 0.4], [440.7, 0.25], [661, 0.15], [1320, 0.08]]) {
      const x = ton(oc, o, { f0: fr * p, dur: 0.55, v, a: 0.02, tenu: true });
      const t = oc.createOscillator(), tg = oc.createGain(); t.frequency.value = 28; tg.gain.value = fr * 0.02; t.connect(tg); tg.connect(x.frequency); t.start(0); t.stop(0.6);
    }
    bruit(oc, o, { dur: 0.6, filtre: "highpass", f: 5000, v: 0.12, a: 0.02 });                              // grésillement du rayon
    ton(oc, o, { t: 0.55, f0: 300, f1: 80, dur: 0.15, v: 0.3 });
  } },
  plasmaBoucle: { dur: 2, boucle: true, f: (oc, o, d) => {
    ton(oc, o, { f0: 90, dur: d, v: 0.4, tenu: true, a: 0.01 }); ton(oc, o, { f0: 180, dur: d, v: 0.2, forme: "triangle", tenu: true, a: 0.01 });
    const b = bruit(oc, o, { dur: d, filtre: "bandpass", f: 900, q: 1.2, v: 0.3, a: 0.01, r: 0.01 });
    const l = oc.createOscillator(), lg = oc.createGain(); l.frequency.value = 6; lg.gain.value = 0.12; l.connect(lg); lg.connect(b.gain); l.start(0); l.stop(d);
  } },
  // ROQUETTE EN VOL
  roquetteBoucle: { dur: 3, boucle: true, f: (oc, o, d) => {
    bruit(oc, o, { dur: d, type: "brun", filtre: "lowpass", f: 1800, v: 1, a: 0.01, r: 0.01 });
    bruit(oc, o, { dur: d, type: "rose", filtre: "bandpass", f: 650, q: 0.9, v: 0.6, a: 0.01, r: 0.01 });
    bruit(oc, o, { dur: d, filtre: "highpass", f: 4000, v: 0.12, a: 0.01, r: 0.01 });
    crepitement(oc, o, { dur: d, densite: 60, f: 1500, v: 0.3 });
  } },
  // MOTEURS (une boucle par famille de véhicule du jeu)
  moteurCamion: { dur: 4, boucle: true, f: (oc, o, d) => moteur(oc, o, d, { f: 27, corps: 130, q: 3, turbo: 2300, souffle: 0.1 }) },
  moteurApc: { dur: 4, boucle: true, f: (oc, o, d) => {
    moteur(oc, o, d, { f: 23, corps: 110, q: 3.5, turbo: 2700, souffle: 0.12 });
    for (let t = 0; t < d; t += 0.19) bruit(oc, o, { t: t + alea(0, 0.03), dur: 0.04, filtre: "bandpass", f: alea(1500, 2100), q: 6, v: 0.06 });   // roues et suspension
  } },
  moteurChar: { dur: 4, boucle: true, f: (oc, o, d) => {
    moteur(oc, o, d, { f: 18, corps: 85, q: 4, turbo: 1800, souffle: 0.14, v: 0.8 });
    for (let t = 0; t < d; t += 0.12) {                                                                     // chenilles : maillons qui claquent
      bruit(oc, o, { t: t + alea(0, 0.02), dur: 0.03, filtre: "bandpass", f: alea(1500, 2300), q: 8, v: alea(0.08, 0.16) });
      if (Math.random() < 0.08) ton(oc, o, { t, f0: alea(2400, 3200), f1: alea(1800, 2300), dur: 0.25, v: 0.025 });  // grincement
    }
  } },
  moteurMoto: { dur: 3, boucle: true, f: (oc, o, d) => {
    const s = ton(oc, o, { f0: 58, dur: d, v: 0.35, forme: "sawtooth", tenu: true, a: 0.01 });
    const l = oc.createOscillator(), lg = oc.createGain(); l.frequency.value = 9; lg.gain.value = 2.5; l.connect(lg); lg.connect(s.frequency); l.start(0); l.stop(d);
    moteur(oc, o, d, { f: 58, corps: 260, q: 2, souffle: 0.06, v: 0.45 });
  } },
  servoMarcheur: { dur: 4, boucle: true, f: (oc, o, d) => {
    const w = ton(oc, o, { f0: 820, dur: d, v: 0.05, tenu: true, a: 0.01 });
    for (let t = 0; t < d; t += 1) { w.frequency.setValueAtTime(820, t); w.frequency.linearRampToValueAtTime(1150, t + 0.45); w.frequency.linearRampToValueAtTime(820, t + 0.95); }
    for (let t = 0; t < d; t += 1) {
      bruit(oc, o, { t, dur: 0.6, type: "rose", filtre: "bandpass", f: 400, q: 1.5, v: 0.12, a: 0.1 });       // vérins hydrauliques
      ton(oc, o, { t: t + 0.5, f0: 70, f1: 38, dur: 0.3, v: 0.6 });                                          // pas lourd
      bruit(oc, o, { t: t + 0.5, dur: 0.05, filtre: "bandpass", f: 1400, q: 4, v: 0.12 });                    // tôle
    }
  } },
};

// Fabrique toutes les recettes demandées (Map nom → AudioBuffer[]). Échoue en silence recette par recette.
export async function fabriquer(sr, noms = Object.keys(RECETTES)) {
  const out = {};
  for (const nom of noms) {
    const R = RECETTES[nom]; if (!R) continue;
    const l = [];
    for (let i = 0; i < (R.variantes || 1); i++) {
      try { const b = await rendre(sr, R.dur, R.f, { boucle: !!R.boucle }); b._tirs = true; b._g = 1; b._trim = [0, b.duration]; l.push(b); } catch (err) { console.warn("[tirs réalistes] synthèse " + nom, err); }
    }
    if (l.length) out[nom] = l;
  }
  return out;
}

// Moteurs réels rééchantillonnés au chargement (une boucle par famille de véhicule du jeu)
export async function moteursReels(sr, B, GEN) {
  const OC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const rendre = async (calques, duree) => {
    const n = Math.floor(duree * sr), oc = new OC(2, n, sr);
    for (const { buf, rate = 1, v = 1, hp = 0 } of calques) {
      if (!buf) continue;
      const s = oc.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate;
      const g = oc.createGain(); g.gain.value = v; let n2 = s;
      if (hp) { const f = oc.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp; s.connect(f); n2 = f; }
      n2.connect(g); g.connect(oc.destination); s.start(0);
    }
    const b = await oc.startRendering(); b._tirs = true; b._g = 1; b._trim = [0, b.duration]; return b;
  };
  const out = {};
  const L = B.moteurLourd, V = B.moteurLeger, M = B.moto;
  if (V) out.moteurCamion = [await rendre([{ buf: V, rate: 0.72 }], V.duration / 0.72)];
  if (L) out.moteurApc = [await rendre([{ buf: L, rate: 1.12 }], L.duration / 1.12)];
  if (L) out.moteurChar = [await rendre([{ buf: L, v: 1 }, { buf: GEN?.moteurChar?.[0], v: 0.35, hp: 1200 }], L.duration)];
  if (M) out.moteurMoto = [await rendre([{ buf: M }], M.duration)];
  return out;
}
export const FICHIERS_MOTEURS = { moteurLourd: "./sons/moteurs/moteur-lourd.mp3", moteurLeger: "./sons/moteurs/moteur-leger.mp3", moto: "./sons/moteurs/moto.mp3" };

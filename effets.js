// Sons d'armes réalistes — nouveaux effets (0.6)
// Tout ce qui n'est pas un enregistrement est synthétisé ici, sur n'importe quel contexte Web Audio.
// Chaque fonction joue un son dans `dest` (un nœud déjà placé dans l'espace par audio.js) à l'instant `t`
// et renvoie l'instant où il se termine. `B` contient les échantillons chargés (tableaux d'AudioBuffer).

const alea = (a, b) => a + Math.random() * (b - a);

export function creerEffets(ctx) {
  // ---------- outils ----------
  const bruits = {};
  const bruit = (type = "blanc") => {
    if (bruits[type]) return bruits[type];
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "brun") { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w;
    }
    return (bruits[type] = b);
  };
  const gain = (v, dest) => { const g = ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; };
  const filtre = (type, f, q, dest) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q ?? 0.7; if (dest) x.connect(dest); return x; };
  const fin = (nodes, t) => setTimeout(() => { for (const n of nodes) try { n.disconnect(); } catch (_) {} }, Math.max(0, (t - ctx.currentTime) * 1000) + 400);
  // enveloppe : montée en `a` s, puis décroissance exponentielle sur `d` s
  const env = (g, t, v, a, d) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setTargetAtTime(0.0001, t + a, d / 4);
    return t + a + d;
  };
  // salve de bruit filtrée
  const souffle = (dest, t, { dur, type = "bandpass", f = 1000, q = 0.8, v = 0.5, a = 0.002, bruitType = "blanc", f2 = null }) => {
    const s = ctx.createBufferSource(); s.buffer = bruit(bruitType); s.loop = true;
    const x = filtre(type, f, q), g = gain(0); s.connect(x); x.connect(g); g.connect(dest);
    if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const e = env(g, t, v, a, dur);
    s.start(t, Math.random() * 1.5); s.stop(e + 0.05); fin([s, x, g], e);
    return e;
  };
  // ton (sinus/scie) avec glissement de fréquence
  const ton = (dest, t, { f0, f1 = f0, dur, v = 0.5, a = 0.003, forme = "sine", courbe = "exp" }) => {
    const o = ctx.createOscillator(), g = gain(0, dest); o.type = forme;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) courbe === "lin" ? o.frequency.linearRampToValueAtTime(f1, t + dur) : o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    o.connect(g); const e = env(g, t, v, a, dur);
    o.start(t); o.stop(e + 0.05); fin([o, g], e);
    return e;
  };
  // lecture d'un échantillon pris au hasard (en évitant les deux derniers)
  const derniers = new WeakMap();
  const choisir = (liste) => {
    if (!liste?.length) return null;
    if (liste.length < 3) return liste[Math.floor(Math.random() * liste.length)];
    const d = derniers.get(liste) || [];
    let b; do { b = liste[Math.floor(Math.random() * liste.length)]; } while (d.includes(b));
    d.push(b); if (d.length > 2) d.shift(); derniers.set(liste, d);
    return b;
  };
  const echantillon = (dest, t, buffer, { v = 1, rate = 1, lp = 0, hp = 0, offset = 0, dur = null } = {}) => {
    if (!buffer) return t;
    const s = ctx.createBufferSource(); s.buffer = buffer; s.playbackRate.value = rate;
    let n = s; const nodes = [s];
    if (hp) { const x = filtre("highpass", hp, 0.7); n.connect(x); n = x; nodes.push(x); }
    if (lp) { const x = filtre("lowpass", lp, 0.7); n.connect(x); n = x; nodes.push(x); }
    const g = gain(v * Math.pow(10, alea(-1.2, 1.2) / 20), dest); n.connect(g); nodes.push(g);
    const longueur = dur ?? (buffer.duration - offset) / rate;
    s.start(t, offset, longueur * rate); fin(nodes, t + longueur);
    return t + longueur;
  };

  // ---------- EXPLOSIONS : vrais enregistrements + grave physique ----------
  // k : 0 = tout près, 1 = à la limite d'écoute. lourde : obus, roquette, mine ; sinon grenade.
  function explosion(dest, t, B, { k = 0, puissance = 1, lourde = false } = {}) {
    const proche = choisir(lourde ? B.lourdeProche : B.grenadeProche), loin = choisir(lourde ? B.lourdeLoin : B.grenadeLoin);
    const rate = alea(0.93, 1.06) / Math.sqrt(Math.max(0.6, Math.min(2, puissance)));
    const pLoin = Math.max(0, Math.min(1, (k - 0.2) / 0.5));       // fondu proche → lointain
    let e = t;
    if (proche && pLoin < 1) e = Math.max(e, echantillon(dest, t, proche, { v: 1.05 * (1 - pLoin), rate, lp: 18000 * Math.pow(1 - k, 2) + 900 }));
    if (loin && pLoin > 0) e = Math.max(e, echantillon(dest, t, loin, { v: 1.1 * pLoin, rate: rate * 0.97, lp: 2400 * (1 - 0.6 * k) + 300 }));
    // souffle grave que les enregistrements rendent mal (sensation de pression)
    e = Math.max(e, ton(dest, t, { f0: lourde ? 62 : 85, f1: lourde ? 24 : 34, dur: lourde ? 1.6 : 0.9, v: 0.55 * Math.min(1.5, puissance) * (1 - 0.6 * k), a: 0.004 }));
    // grondement qui roule au loin
    if (k > 0.35) e = Math.max(e, souffle(dest, t + 0.08, { dur: lourde ? 3.5 : 2.2, type: "lowpass", f: 110, q: 0.5, v: 0.35 * k, a: 0.25, bruitType: "brun" }));
    return e;
  }

  // retombée de débris après une explosion proche : graviers, terre, éclats
  function debris(dest, t, B, { quantite = 1, metal = false } = {}) {
    let e = t;
    const n = Math.round(alea(8, 16) * quantite);
    for (let i = 0; i < n; i++) {
      const ti = t + alea(0.35, 2.3) * Math.sqrt(Math.random());
      const v = alea(0.04, 0.16) * (1 - (ti - t) / 3);
      if (Math.random() < 0.45 && B.beton?.length) e = Math.max(e, echantillon(dest, ti, choisir(B.beton), { v, rate: alea(1.3, 2.1), hp: 900 }));
      else e = Math.max(e, souffle(dest, ti, { dur: alea(0.01, 0.04), f: alea(2000, 5500), q: 2, v: v * 1.4 }));
    }
    if (metal) for (let i = 0; i < 3; i++) e = Math.max(e, douille(dest, t + alea(0.5, 1.8), { sol: "beton", calibre: "lourd", v: 0.12 }));
    e = Math.max(e, souffle(dest, t + 0.3, { dur: 2.2, type: "bandpass", f: 2600, q: 0.4, v: 0.05 * quantite, a: 0.4 }));   // poussière qui retombe
    return e;
  }

  // ---------- LANCE-GRENADES (40 mm) : « poc » sourd ----------
  function lanceGrenades(dest, t, { v = 1 } = {}) {
    v *= 0.6;
    let e = ton(dest, t, { f0: 175, f1: 62, dur: 0.16, v: 0.9 * v, a: 0.002 });
    e = Math.max(e, souffle(dest, t, { dur: 0.09, type: "lowpass", f: 650, v: 0.7 * v }));
    e = Math.max(e, souffle(dest, t + 0.004, { dur: 0.2, type: "bandpass", f: 290, q: 6, v: 0.55 * v }));   // résonance du tube
    e = Math.max(e, souffle(dest, t, { dur: 0.03, type: "highpass", f: 2500, v: 0.25 * v }));                // déclic de la détente
    return e;
  }

  // ---------- MORTIER : départ grave + tube qui résonne ----------
  function mortier(dest, t, { v = 1 } = {}) {
    v *= 0.75;
    let e = souffle(dest, t - 0.35, { dur: 0.3, type: "bandpass", f: 1600, f2: 500, q: 1.5, v: 0.12 * v, a: 0.2 });  // l'obus glisse dans le tube
    e = Math.max(e, ton(dest, t, { f0: 95, f1: 38, dur: 0.45, v: 1.1 * v, a: 0.003 }));
    e = Math.max(e, souffle(dest, t, { dur: 0.3, type: "lowpass", f: 900, v: 0.8 * v }));
    e = Math.max(e, souffle(dest, t + 0.003, { dur: 0.55, type: "bandpass", f: 620, q: 9, v: 0.35 * v }));       // résonance du tube
    e = Math.max(e, ton(dest, t + 0.01, { f0: 1240, f1: 1190, dur: 0.35, v: 0.06 * v, a: 0.002 }));              // tintement métallique
    e = Math.max(e, souffle(dest, t + 0.05, { dur: 1.4, type: "lowpass", f: 180, q: 0.5, v: 0.3 * v, a: 0.1, bruitType: "brun" }));
    return e;
  }

  // ---------- SIFFLEMENT d'un obus qui arrive (finit juste avant l'impact) ----------
  function sifflement(dest, t, { dur = 2, v = 1, type = "obus" } = {}) {
    const haut = type === "mortier" ? alea(1500, 1900) : alea(2100, 2500), bas = type === "mortier" ? alea(520, 650) : alea(380, 480);
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = gain(0, dest), g2 = gain(0.18, g);
    o.type = "sine"; o2.type = "sawtooth";
    for (const [osc, k] of [[o, 1], [o2, 1.004]]) {
      osc.frequency.setValueAtTime(haut * k, t);
      osc.frequency.exponentialRampToValueAtTime(bas * k, t + dur);
    }
    const lp = filtre("lowpass", 3200, 0.7); o2.connect(lp); lp.connect(g2); o.connect(g);
    // crescendo : l'obus se rapproche
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 * v, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.3 * v, t + dur - 0.06);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05); fin([o, o2, g, g2, lp], t + dur);
    // souffle d'air qui suit le sifflement
    const s = ctx.createBufferSource(); s.buffer = bruit(); s.loop = true;
    const bp = filtre("bandpass", haut * 0.8, 4), gs = gain(0, dest);
    bp.frequency.setValueAtTime(haut * 0.8, t); bp.frequency.exponentialRampToValueAtTime(bas * 1.6, t + dur);
    s.connect(bp); bp.connect(gs);
    gs.gain.setValueAtTime(0.0001, t); gs.gain.exponentialRampToValueAtTime(0.25 * v, t + dur - 0.05); gs.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.start(t); s.stop(t + dur + 0.05); fin([s, bp, gs], t + dur);
    return t + dur;
  }

  // ---------- DOUILLES qui tombent : tube de laiton qui rebondit ----------
  // sol : "metal" (sonne longtemps), "beton" (net), "terre" (étouffé) · calibre : "leger" ou "lourd"
  function douille(dest, t, { sol = "beton", calibre = "leger", v = 1, n = null } = {}) {
    const f0 = (calibre === "lourd" ? alea(1700, 2100) : alea(3300, 4300));
    const modes = [1, 2.32, 4.25, 6.63], tenue = sol === "metal" ? 0.32 : sol === "beton" ? 0.14 : 0.025;
    const rebonds = n ?? (sol === "terre" ? 1 : Math.random() < 0.5 ? 2 : 3);
    let e = t, ti = t, force = 1;
    for (let r = 0; r < rebonds; r++) {
      for (let m = 0; m < modes.length; m++) {
        if (f0 * modes[m] > ctx.sampleRate * 0.45) continue;
        const amp = force * v * 0.09 / (m + 1) * (sol === "terre" ? 0.6 : 1);
        e = Math.max(e, ton(dest, ti, { f0: f0 * modes[m] * alea(0.995, 1.005), dur: tenue * (1 - m * 0.18) * force, v: amp, a: 0.0008 }));
      }
      e = Math.max(e, souffle(dest, ti, { dur: 0.012, type: sol === "terre" ? "lowpass" : "highpass", f: sol === "terre" ? 900 : 3000, v: 0.12 * v * force }));
      ti += alea(0.09, 0.17) * force; force *= alea(0.45, 0.6);
    }
    if (sol !== "terre" && Math.random() < 0.6) e = Math.max(e, souffle(dest, ti, { dur: 0.25, type: "bandpass", f: f0 * 1.1, q: 3, v: 0.03 * v, a: 0.02 }));  // roule un peu
    return e;
  }

  // ---------- RICOCHET : la balle repart en sifflant ----------
  function ricochet(dest, t, { v = 1 } = {}) {
    const dur = alea(0.3, 0.6), o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = gain(alea(40, 120));
    o.type = "sawtooth"; lfo.frequency.value = alea(28, 55); lfo.connect(lg); lg.connect(o.frequency);
    o.frequency.setValueAtTime(alea(2600, 3800), t); o.frequency.exponentialRampToValueAtTime(alea(650, 1100), t + dur);
    const bp = filtre("bandpass", 2400, 3), g = gain(0, dest); o.connect(bp); bp.connect(g);
    bp.frequency.setValueAtTime(2800, t); bp.frequency.exponentialRampToValueAtTime(1000, t + dur);
    const e = env(g, t, 0.22 * v, 0.004, dur);
    o.start(t); lfo.start(t); o.stop(e + 0.05); lfo.stop(e + 0.05); fin([o, lfo, lg, bp, g], e);
    souffle(dest, t, { dur: 0.02, type: "highpass", f: 3500, v: 0.4 * v });
    return e;
  }

  // ---------- IMPACTS de balles selon la matière ----------
  function impact(dest, t, B, { type = "terre", v = 1, ricochets = true } = {}) {
    let e = t;
    if (type === "metal") {
      e = echantillon(dest, t, choisir(B.metal), { v: 0.75 * v, rate: alea(1.15, 1.5), hp: 600 });
      if (ricochets && Math.random() < 0.3) e = Math.max(e, ricochet(dest, t + 0.01, { v }));
    } else if (type === "concrete" || type === "masonry" || type === "beton" || type === "stone" || type === "rock") {
      e = echantillon(dest, t, choisir(B.beton), { v: 1.1 * v, rate: alea(1.2, 1.6), hp: 400 });
      e = Math.max(e, souffle(dest, t + 0.01, { dur: alea(0.25, 0.45), type: "bandpass", f: 3500, q: 0.6, v: 0.07 * v, a: 0.01 }));  // éclats et poussière
      if (ricochets && Math.random() < 0.15) e = Math.max(e, ricochet(dest, t + 0.01, { v: 0.8 * v }));
    } else if (type === "wood") {
      e = echantillon(dest, t, choisir(B.bois), { v: 0.75 * v, rate: alea(1.1, 1.4) });
    } else if (type === "glass") {
      e = echantillon(dest, t, choisir(B.verre), { v: 0.6 * v, rate: alea(1, 1.3) });
    } else if (type === "flesh") {
      e = echantillon(dest, t, choisir(B.chair), { v: 0.8 * v, rate: alea(0.85, 1.1), lp: 3500 });
      e = Math.max(e, ton(dest, t, { f0: 140, f1: 55, dur: 0.08, v: 0.35 * v }));
    } else {   // terre, sable, herbe, inconnu
      e = echantillon(dest, t, choisir(B.terre), { v: 0.6 * v, rate: alea(1.1, 1.5), lp: 2200 });
      e = Math.max(e, souffle(dest, t, { dur: 0.16, type: "bandpass", f: alea(400, 700), q: 0.8, v: 0.3 * v }));
      e = Math.max(e, souffle(dest, t + 0.03, { dur: 0.3, type: "lowpass", f: 1800, v: 0.06 * v, a: 0.03 }));   // terre qui retombe
    }
    return e;
  }

  // ---------- GORE : membre arraché, éclaboussures ----------
  function gore(dest, t, B, { v = 1 } = {}) {
    let e = echantillon(dest, t, choisir(B.gore), { v: 0.8 * v, rate: alea(0.75, 0.95), lp: 2800 });
    e = Math.max(e, echantillon(dest, t + 0.01, choisir(B.chair), { v: 0.6 * v, rate: alea(0.7, 0.9), lp: 2000 }));
    e = Math.max(e, souffle(dest, t + 0.02, { dur: 0.3, type: "bandpass", f: 900, f2: 280, q: 2.5, v: 0.4 * v }));   // bruit humide
    for (let i = 0; i < 5; i++) e = Math.max(e, souffle(dest, t + alea(0.15, 0.8), { dur: alea(0.02, 0.05), type: "lowpass", f: alea(700, 1500), v: alea(0.08, 0.2) * v }));  // gouttes
    return e;
  }

  // ---------- FIN DE RAFALE : écho qui traîne quand la mitrailleuse s'arrête ----------
  function queueRafale(dest, t, buffer, { v = 1, lieu = "open" } = {}) {
    if (!buffer) return t;
    const lp = lieu === "street" ? 2800 : lieu === "building" ? 3500 : 1900;
    let e = echantillon(dest, t, buffer, { v: 0.35 * v, rate: alea(0.96, 1.02), lp });
    e = Math.max(e, souffle(dest, t + 0.05, { dur: lieu === "open" ? 1.8 : 1.1, type: "lowpass", f: 300, v: 0.12 * v, a: 0.15, bruitType: "brun" }));
    return e;
  }

  // ---------- ACOUPHÈNE : sifflement d'oreille après une explosion toute proche ----------
  function acouphene(dest, t, { force = 1 } = {}) {
    const dur = 2.5 + 3.5 * force, f = alea(3700, 4200);
    let e = t;
    for (const [k, a] of [[1, 1], [1.012, 0.6]]) {                       // deux sons proches qui battent
      const o = ctx.createOscillator(), g = gain(0, dest); o.frequency.value = f * k; o.connect(g);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055 * a * force, t + 0.12);
      g.gain.setValueAtTime(0.055 * a * force, t + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.05); fin([o, g], t + dur); e = t + dur;
    }
    souffle(dest, t, { dur: dur * 0.6, type: "highpass", f: 6000, v: 0.02 * force, a: 0.1 });
    return e;
  }


  // ===================== 0.7 =====================
  // petit objet métallique qui tinte (modes d'une pièce de métal)
  const tinte = (dest, t, f0, { v = 0.1, dur = 0.15, modes = [1, 1.52, 2.43] } = {}) => {
    let e = t;
    for (let m = 0; m < modes.length; m++) if (f0 * modes[m] < ctx.sampleRate * 0.45) e = Math.max(e, ton(dest, t, { f0: f0 * modes[m], dur: dur * (1 - m * 0.2), v: v / (m + 1), a: 0.0006 }));
    return e;
  };

  // GRENADE À MAIN : goupille arrachée, cuillère qui saute (au lanceur)
  function degoupiller(dest, t, { v = 1 } = {}) {
    let e = souffle(dest, t, { dur: 0.08, type: "bandpass", f: 3500, q: 2, v: 0.12 * v });            // frottement de la goupille
    e = Math.max(e, tinte(dest, t + 0.06, alea(4800, 5600), { v: 0.12 * v, dur: 0.18 }));               // anneau
    const tc = t + alea(0.25, 0.4);
    e = Math.max(e, souffle(dest, tc, { dur: 0.01, type: "highpass", f: 2500, v: 0.4 * v }));            // la cuillère se libère
    e = Math.max(e, tinte(dest, tc + 0.002, alea(3000, 3600), { v: 0.14 * v, dur: 0.12 }));
    e = Math.max(e, tinte(dest, tc + alea(0.25, 0.4), alea(2800, 3400), { v: 0.05 * v, dur: 0.08 }));   // la cuillère retombe
    e = Math.max(e, souffle(dest, tc + 0.05, { dur: 0.2, type: "bandpass", f: 700, f2: 1500, q: 1, v: 0.12 * v, a: 0.05 })); // lancer
    return e;
  }
  // GRENADE qui rebondit et roule (à l'arrivée)
  function rebondGrenade(dest, t, { sol = "terre", v = 1 } = {}) {
    let e = t, ti = t, force = 1;
    for (let i = 0; i < 3; i++) {
      e = Math.max(e, ton(dest, ti, { f0: 160, f1: 80, dur: 0.06, v: 0.4 * v * force }));                 // choc sourd
      if (sol !== "terre") e = Math.max(e, tinte(dest, ti, alea(1000, 1300), { v: 0.15 * v * force, dur: sol === "metal" ? 0.25 : 0.1, modes: [1, 2.7, 4.1] }));
      else e = Math.max(e, souffle(dest, ti, { dur: 0.05, type: "lowpass", f: 900, v: 0.25 * v * force }));
      ti += alea(0.18, 0.3) * force; force *= 0.5;
    }
    e = Math.max(e, souffle(dest, ti, { dur: alea(0.3, 0.6), type: "bandpass", f: sol === "terre" ? 500 : 1400, q: 1.5, v: 0.08 * v, a: 0.03 }));  // roule
    return e;
  }

  // CLIC À VIDE : le percuteur tombe dans le vide
  function clicVide(dest, t, { v = 1, fois = 2 } = {}) {
    let e = t;
    for (let i = 0; i < fois; i++) {
      const ti = t + i * alea(0.22, 0.35);
      e = Math.max(e, souffle(dest, ti, { dur: 0.006, type: "highpass", f: 2500, v: 0.5 * v, a: 0.0005 }));
      e = Math.max(e, ton(dest, ti, { f0: alea(1700, 2100), dur: 0.025, v: 0.15 * v, a: 0.0005 }));
    }
    return e;
  }
  // ENRAYAGE : clic, puis on tape et on réarme (avec le vrai bruit d'armement si disponible)
  function enrayage(dest, t, { v = 1, armement = null } = {}) {
    let e = clicVide(dest, t, { v, fois: 1 });
    e = Math.max(e, ton(dest, t + 0.35, { f0: 220, f1: 140, dur: 0.05, v: 0.3 * v }));                    // tape sur le chargeur
    e = Math.max(e, souffle(dest, t + 0.35, { dur: 0.03, type: "bandpass", f: 1200, q: 2, v: 0.25 * v }));
    if (armement) e = Math.max(e, echantillon(dest, t + 0.6, armement, { v: 0.9 * v }));
    else { for (const d of [0.6, 0.78]) e = Math.max(e, souffle(dest, t + d, { dur: 0.04, type: "bandpass", f: alea(1500, 2500), q: 3, v: 0.4 * v })); }
    return e;
  }

  // TIR SILENCIEUX : « pfft », bruit de la culasse plus fort que le coup
  function tirSilencieux(dest, t, { calibre = "pistolet", v = 1 } = {}) {
    v *= 0.5;
    const k = calibre === "fusil" ? 1.4 : 1;
    let e = souffle(dest, t, { dur: 0.07 * k, type: "bandpass", f: alea(1100, 1500) / k, q: 0.8, v: 0.55 * v });
    e = Math.max(e, souffle(dest, t, { dur: 0.02, type: "lowpass", f: 500, v: 0.5 * v }));
    e = Math.max(e, ton(dest, t, { f0: 130 / k, f1: 70, dur: 0.06, v: 0.35 * v }));
    e = Math.max(e, souffle(dest, t + 0.012, { dur: 0.008, type: "highpass", f: 3500, v: 0.45 * v }));     // culasse qui recule
    e = Math.max(e, tinte(dest, t + 0.02, alea(1100, 1400), { v: 0.06 * v, dur: 0.05 }));
    e = Math.max(e, souffle(dest, t + 0.045, { dur: 0.008, type: "highpass", f: 3000, v: 0.3 * v }));     // et revient
    return e;
  }

  // CLAQUEMENT SUPERSONIQUE d'une balle qui passe (onde en N)
  let onde = null;
  function crack(dest, t, { v = 1 } = {}) {
    if (!onde) {
      const n = Math.floor(ctx.sampleRate * 0.004); onde = ctx.createBuffer(1, n, ctx.sampleRate); const d = onde.getChannelData(0);
      for (let i = 0; i < n; i++) { const x = i / n; d[i] = x < 0.04 ? x / 0.04 : x < 0.96 ? 1 - 2 * (x - 0.04) / 0.92 : -1 + (x - 0.96) / 0.04; }
    }
    const s = ctx.createBufferSource(); s.buffer = onde; s.playbackRate.value = alea(0.8, 1.2);
    const g = gain(0.9 * v, dest); s.connect(g); s.start(t); fin([s, g], t + 0.05);
    let e = souffle(dest, t, { dur: 0.03, type: "bandpass", f: alea(2200, 3200), q: 1, v: 0.5 * v, a: 0.0003 });
    e = Math.max(e, souffle(dest, t + 0.004, { dur: 0.25, type: "highpass", f: 1800, v: 0.04 * v, a: 0.01 }));   // écho du claquement
    return e;
  }

  // IMPACTS SUR LES SOLDATS : casque (tintement) ou gilet pare-balles (choc sourd + céramique)
  function casque(dest, t, { v = 1 } = {}) {
    let e = souffle(dest, t, { dur: 0.012, type: "highpass", f: 3000, v: 0.5 * v });
    e = Math.max(e, tinte(dest, t, alea(1900, 2400), { v: 0.3 * v, dur: 0.3, modes: [1, 1.6, 2.65, 3.9] }));
    if (Math.random() < 0.5) e = Math.max(e, ricochet(dest, t + 0.01, { v: 0.6 * v }));
    return e;
  }
  function gilet(dest, t, { v = 1 } = {}) {
    let e = ton(dest, t, { f0: 150, f1: 60, dur: 0.1, v: 0.6 * v });
    e = Math.max(e, souffle(dest, t, { dur: 0.05, type: "lowpass", f: 700, v: 0.5 * v }));
    e = Math.max(e, souffle(dest, t + 0.002, { dur: 0.035, type: "bandpass", f: alea(2200, 3000), q: 1.5, v: 0.3 * v }));   // plaque céramique
    return e;
  }

  // TOURELLE FIXE : mécanique d'alimentation (bande de cartouches) qui claque à chaque coup
  function tourelleMeca(dest, t, { v = 1 } = {}) {
    let e = souffle(dest, t + 0.01, { dur: 0.012, type: "bandpass", f: alea(1300, 1600), q: 5, v: 0.25 * v });
    e = Math.max(e, souffle(dest, t + 0.045, { dur: 0.012, type: "bandpass", f: alea(2100, 2500), q: 5, v: 0.18 * v }));
    e = Math.max(e, ton(dest, t, { f0: 95, f1: 55, dur: 0.12, v: 0.35 * v }));                             // affût qui encaisse
    return e;
  }

  return { degoupiller, rebondGrenade, clicVide, enrayage, tirSilencieux, crack, casque, gilet, tourelleMeca,
    explosion, debris, lanceGrenades, mortier, sifflement, douille, ricochet, impact, gore, queueRafale, acouphene, choisir, echantillon };
}

// Fichiers des nouveaux sons (chemins relatifs au mod)
export const FICHIERS = {
  lourdeProche: ["./sons/explosions/lourde-proche.mp3"], lourdeLoin: ["./sons/explosions/lourde-loin.mp3"],
  grenadeProche: ["./sons/explosions/grenade-proche.mp3"], grenadeLoin: ["./sons/explosions/grenade-loin.mp3"],
  metal: [0, 1, 2, 3, 4].map(i => `./sons/impacts/metal-${i}.mp3`), beton: [0, 1, 2, 3, 4].map(i => `./sons/impacts/beton-${i}.mp3`),
  bois: [0, 1, 2, 3, 4].map(i => `./sons/impacts/bois-${i}.mp3`), terre: [0, 1, 2, 3, 4].map(i => `./sons/impacts/terre-${i}.mp3`),
  chair: [0, 1, 2, 3, 4].map(i => `./sons/impacts/chair-${i}.mp3`), verre: [0, 1, 2].map(i => `./sons/impacts/verre-${i}.mp3`),
  gore: [0, 1, 2].map(i => `./sons/impacts/gore-${i}.mp3`),
};

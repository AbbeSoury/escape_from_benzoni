// Bruitages synthétisés en Web Audio. Aucun fichier, aucune connaissance du jeu.
// Une « voix » est un son bref : elle s'arrête et se débranche toute seule.

const SILENCE = 0.0001;
const VOIX_MAX = 24;

function creerImpulsion(ctx, hasard, duree) {
  // Les aigus sont absorbés plus vite que les graves.
  const n = Math.floor(ctx.sampleRate * duree);
  const tampon = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = tampon.getChannelData(c);
    let lisse = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const k = 0.65 - 0.55 * t;
      lisse += k * ((hasard() * 2 - 1) - lisse);
      d[i] = lisse * Math.pow(1 - t, 3.2);
    }
  }
  return tampon;
}

function creerBruit(ctx, hasard, brun) {
  const n = ctx.sampleRate * (brun ? 6 : 2);
  const tampon = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = tampon.getChannelData(0);
  let etat = 0;
  for (let i = 0; i < n; i++) {
    const b = hasard() * 2 - 1;
    if (brun) { etat = (etat + 0.02 * b) / 1.02; d[i] = etat * 3.5; } else d[i] = b;
  }
  if (brun) { // raccord de boucle sans clic
    const r = Math.floor(ctx.sampleRate * 0.25);
    for (let i = 0; i < r; i++) d[n - r + i] = d[n - r + i] * (1 - i / r) + d[0] * (i / r);
  }
  return tampon;
}

export function creerSynthese(ctx, hasard) {
  const blanc = creerBruit(ctx, hasard, false);
  const brun = creerBruit(ctx, hasard, true);
  const impulsions = [0.45, 1.3, 3].map((duree) => ({ duree, tampon: creerImpulsion(ctx, hasard, duree) }));
  const actives = new Set();
  let hauteur = 1; // moins de 1 quand le temps ralentit

  const varier = (v, p = 0.06) => v * (1 + (hasard() * 2 - 1) * p);

  function terminer(voix) {
    if (!actives.delete(voix)) return;
    for (const s of voix.sources) { s.onended = null; try { s.stop(); } catch { /* jamais lancée */ } s.disconnect(); }
    for (const n of voix.noeuds) n.disconnect();
    voix.sources.length = voix.noeuds.length = 0;
  }

  function creerVoix(nom, destination, gain, priorite, h, attaqueMin) {
    const sortie = ctx.createGain();
    sortie.gain.value = gain;
    sortie.connect(destination);
    const voix = {
      nom, priorite, sources: [], noeuds: [sortie], restantes: 0,
      suivre(noeud) { voix.noeuds.push(noeud); return noeud; },

      lancer(source, debut, duree) {
        voix.sources.push(source);
        voix.restantes++;
        source.onended = () => { if (--voix.restantes === 0) terminer(voix); };
        source.start(debut, source.buffer ? hasard() * (source.buffer.duration * 0.5) : undefined);
        source.stop(debut + duree);
        return source;
      },

      // `tenue` : part de la durée passée à plein volume avant l'extinction.
      enveloppe(t, d, g, attaque = 0.004, tenue = 0) {
        const e = voix.suivre(ctx.createGain());
        const a = Math.min(Math.max(attaque, attaqueMin), d * 0.5);
        e.gain.setValueAtTime(0, t);
        e.gain.linearRampToValueAtTime(g, t + a);
        if (tenue) e.gain.setValueAtTime(g, t + Math.max(a, d * tenue));
        e.gain.exponentialRampToValueAtTime(SILENCE, t + d);
        e.connect(sortie);
        return e;
      },

      // Son à hauteur définie, qui glisse de f à f1.
      ton({ type = 'sine', f, f1 = f, t = 0, d, g, attaque, tenue, filtre }) {
        d = Math.max(d, attaqueMin * 2);
        const t0 = ctx.currentTime + t;
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f * h, t0);
        if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1 * h, t0 + d);
        let queue = o;
        if (filtre) {
          queue = voix.suivre(ctx.createBiquadFilter());
          queue.type = 'lowpass'; queue.frequency.value = filtre * h;
          o.connect(queue);
        }
        queue.connect(voix.enveloppe(t0, d, g, attaque, tenue));
        voix.lancer(o, t0, d + 0.02);
        return voix;
      },

      // Bruit blanc filtré, dont le filtre glisse de f à f1.
      bruit({ type = 'bandpass', f, f1 = f, q = 1, t = 0, d, g, attaque, tenue }) {
        d = Math.max(d, attaqueMin * 2);
        const t0 = ctx.currentTime + t;
        const s = ctx.createBufferSource();
        s.buffer = blanc; s.loop = true; s.playbackRate.value = h;
        const filtre = voix.suivre(ctx.createBiquadFilter());
        filtre.type = type; filtre.Q.value = q;
        filtre.frequency.setValueAtTime(f * h, t0);
        if (f1 !== f) filtre.frequency.exponentialRampToValueAtTime(f1 * h, t0 + d);
        s.connect(filtre).connect(voix.enveloppe(t0, d, g, attaque, tenue));
        voix.lancer(s, t0, d + 0.02);
        return voix;
      },

      // Marmonnement sans mots : une syllabe toutes les 0,14 s environ.
      parole({ texte = '', base, timbre = 1, g, t: retard = 0, syllabes = 3 }) {
        const lettres = texte.replace(/[^\p{L}]/gu, '');
        const crie = lettres.length > 3 && lettres === lettres.toUpperCase();
        const n = Math.min(22, Math.max(syllabes, Math.round(lettres.length / 3)));
        const t0 = ctx.currentTime + 0.02 + retard;
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        const env = voix.suivre(ctx.createGain());
        env.gain.setValueAtTime(0, t0);
        env.connect(sortie);
        const formants = [600, 1300].map((f, i) => {
          const b = voix.suivre(ctx.createBiquadFilter());
          b.type = 'bandpass'; b.Q.value = 5; b.frequency.value = f * timbre * h;
          const v = voix.suivre(ctx.createGain());
          v.gain.value = i ? 0.8 : 1.6;
          o.connect(b).connect(v).connect(env);
          return b;
        });
        let t = t0;
        for (let i = 0; i < n; i++) {
          const d = varier(crie ? 0.17 : 0.14, 0.3) / Math.max(h, 0.7);
          const pente = 1 - 0.2 * (i / n);
          const f0 = varier(base * (crie ? 1.5 : 1) * pente, 0.09) * h;
          o.frequency.setTargetAtTime(f0, t, 0.02);
          formants[0].frequency.setTargetAtTime((350 + hasard() * 450) * timbre * h, t, 0.025);
          formants[1].frequency.setTargetAtTime((900 + hasard() * 1000) * timbre * h, t, 0.025);
          env.gain.setTargetAtTime(varier(g * (crie ? 1.4 : 1), 0.2), t, 0.012);
          env.gain.setTargetAtTime(g * 0.08, t + d * 0.62, 0.02);
          t += d * (hasard() < 0.12 ? 1.8 : 1);
        }
        env.gain.setTargetAtTime(0, t, 0.03);
        voix.lancer(o, t0, t - t0 + 0.25);
        voix.duree = t - t0;
        return voix;
      },

      couper(duree = 0.06) {
        sortie.gain.cancelScheduledValues(ctx.currentTime);
        sortie.gain.setTargetAtTime(0, ctx.currentTime, duree / 3);
        for (const s of voix.sources) { try { s.stop(ctx.currentTime + duree * 2); } catch { /* déjà finie */ } }
      },
    };
    return voix;
  }

  return {
    impulsions, blanc, brun, varier,
    definirHauteur(h) { hauteur = h; },

    // Renvoie la voix, ou null si la place manque pour un son peu important.
    jouer(nom, destination, recette, { gain = 1, priorite = 1, params = {}, noeuds = [], ralentie = true, attaqueMin = 0 } = {}) {
      if (actives.size >= VOIX_MAX) {
        const sacrifiee = [...actives].find((v) => v.priorite < priorite);
        if (!sacrifiee) { for (const n of noeuds) n.disconnect(); return null; }
        terminer(sacrifiee);
      }
      const voix = creerVoix(nom, destination, gain, priorite, ralentie ? hauteur : 1, attaqueMin);
      voix.noeuds.push(...noeuds);
      actives.add(voix);
      recette(voix, params, varier);
      return voix;
    },

    // `nom` : un nom, ou un ensemble de noms.
    couper(nom, duree) { for (const v of actives) if (nom.has ? nom.has(v.nom) : v.nom === nom) v.couper(duree); },
    toutCouper() { for (const v of [...actives]) terminer(v); },
    compter: () => actives.size,
    sourcesActives() { let n = 0; for (const v of actives) n += v.restantes; return n; },
    noms: () => [...actives].map((v) => v.nom),
  };
}

export const suite = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };

// Chaque recette reçoit (voix, paramètres, varier). Temps en secondes, gains crête approximatifs.
export const SONS = {
  // Philippe
  pasPhilippe(v, { course, sol }, varier) {
    const f = varier(course ? 82 : 95);
    v.ton({ f, f1: 38, d: course ? 0.2 : 0.24, g: course ? 1 : 0.8 });
    v.bruit({ type: 'lowpass', f: varier(course ? 900 : 650), d: 0.09, g: course ? 0.7 : 0.5 });
    v.bruit({ f: varier(1500), q: 2, t: 0.05, d: 0.06, g: 0.16 });
    suite(2, (i) => v.ton({ type: 'triangle', f: varier(3300 + i * 700), t: 0.1 + i * varier(0.045, 0.2), d: 0.05, g: 0.13 }));
    if (sol === 'metal') v.ton({ type: 'triangle', f: varier(310), d: 0.35, g: 0.3 });
    if (sol === 'carrelage') v.bruit({ f: varier(2600), q: 2, d: 0.05, g: 0.35 });
    if (sol === 'parquet') v.ton({ type: 'triangle', f: varier(190), f1: 150, t: 0.04, d: 0.14, g: 0.2 });
  },
  porteClaque(v) {
    v.ton({ f: 72, f1: 28, d: 1.1, g: 1 });
    v.bruit({ type: 'lowpass', f: 1800, f1: 140, d: 0.55, g: 1 });
    v.ton({ type: 'square', f: 183, f1: 170, d: 0.5, g: 0.1, filtre: 1200 });
    v.bruit({ f: 2400, q: 6, t: 0.16, d: 0.12, g: 0.4 });
    v.bruit({ type: 'lowpass', f: 500, f1: 100, t: 0.24, d: 0.4, g: 0.35 });
  },
  elan(v) {
    v.bruit({ f: 500, f1: 2600, q: 1.6, d: 0.85, g: 0.55, attaque: 0.6 });
    v.ton({ type: 'sawtooth', f: 1150, f1: 1750, t: 0.62, d: 0.2, g: 0.13, attaque: 0.03, filtre: 3200 });
    v.bruit({ f: 1900, f1: 2700, q: 9, t: 0.6, d: 0.24, g: 0.7, attaque: 0.03 });
  },
  departCharge(v) {
    v.ton({ f: 110, f1: 32, d: 0.5, g: 1 });
    v.bruit({ type: 'lowpass', f: 700, f1: 120, d: 0.25, g: 0.8 });
  },
  oiseaux(v, _, varier) {
    suite(9, (i) => v.ton({ f: varier(2100 + (i % 3) * 420, 0.04), f1: varier(3000 + (i % 2) * 500, 0.04), t: i * 0.21, d: 0.11, g: 0.16, attaque: 0.02 }));
  },
  voixPhilippe(v, { texte }) { v.parole({ texte, base: 96, timbre: 0.9, g: 0.6 }); },
  voixJacques(v, { texte }) { v.parole({ texte, base: 150, timbre: 1.2, g: 0.45 }); },

  annonce(v, { texte }) {
    v.ton({ f: 660, d: 0.22, g: 0.12, attaque: 0.02 });
    v.parole({ texte, base: 104, timbre: 1.15, g: 0.5 });
    const d = v.duree + 0.35;
    v.bruit({ f: 1900, q: 0.8, d: 0.14, g: 0.3 });
    // Souffle de l'ampli, puis déclic de coupure.
    v.bruit({ f: 2300, q: 0.7, d, g: 0.035, attaque: 0.05 });
    v.bruit({ f: 1500, q: 1, t: d, d: 0.07, g: 0.25 });
  },

  // Valentin
  pasParquet(v, _, varier) {
    v.ton({ f: varier(170), f1: 85, d: 0.09, g: 0.4 });
    v.bruit({ f: varier(1000, 0.15), q: 1.2, d: 0.06, g: 0.4 });
  },
  pasBeton(v, _, varier) {
    v.ton({ f: varier(105), f1: 60, d: 0.06, g: 0.35 });
    v.bruit({ f: varier(2200, 0.15), q: 0.8, d: 0.05, g: 0.3 });
  },
  pasMetal(v, _, varier) {
    const f = varier(420, 0.08);
    v.bruit({ f: varier(1700), q: 1, d: 0.05, g: 0.35 });
    v.ton({ type: 'triangle', f, d: 0.22, g: 0.14 });
    v.ton({ type: 'triangle', f: f * 2.76, d: 0.15, g: 0.08 });
  },
  souffleCourt(v, { n, g }, varier) {
    suite(n, (i) => {
      const t = i * 0.62;
      v.bruit({ f: varier(1500), f1: 2100, q: 1.8, t, d: 0.24, g: g * 0.7, attaque: 0.1 });
      v.bruit({ f: varier(1100), f1: 600, q: 1.5, t: t + 0.27, d: 0.32, g, attaque: 0.06 });
    });
  },
  choc(v) {
    v.ton({ f: 130, f1: 45, d: 0.25, g: 0.8 });
    v.bruit({ type: 'lowpass', f: 900, f1: 200, d: 0.15, g: 0.5 });
  },

  // Tension
  coeur(v) {
    v.ton({ f: 62, f1: 42, d: 0.16, g: 0.75, attaque: 0.012 });
    v.ton({ f: 54, f1: 38, t: 0.2, d: 0.2, g: 0.55, attaque: 0.012 });
  },
  percussion(v, { accent }, varier) {
    v.ton({ f: accent ? 120 : 175, f1: accent ? 45 : 90, d: 0.17, g: accent ? 0.8 : 0.4 });
    v.bruit({ type: 'highpass', f: varier(5500), d: 0.045, g: 0.12 });
  },
  tictac(v, { duree }) {
    suite(Math.ceil(duree), (i) => {
      const presse = duree - i <= 3;
      suite(presse ? 2 : 1, (j) => v.ton({ type: 'triangle', f: (i + j) % 2 ? 1250 : 1650, t: i + j * 0.5, d: 0.045, g: presse ? 0.42 : 0.28, attaque: 0.002 }));
    });
  },
  motif(v, { succes }) {
    const notes = succes ? [392, 494, 587] : [330, 277, 208];
    notes.forEach((f, i) => v.ton({ type: 'triangle', f, t: i * 0.13, d: i === 2 ? 0.5 : 0.2, g: 0.3, attaque: 0.01, filtre: 1800 }));
  },
  marque(v, { f, f1 }) { v.ton({ type: 'triangle', f, f1, d: 0.18, g: 0.2, attaque: 0.01 }); },

  // Mécanismes
  claquement(v) {
    v.bruit({ type: 'highpass', f: 1200, d: 0.05, g: 0.8 });
    v.ton({ f: 95, f1: 40, d: 0.35, g: 0.9 });
    suite(4, (i) => v.bruit({ f: 3200, q: 3, t: 0.35 + i * i * 0.09, d: 0.05, g: 0.35 }));
  },
  roulettes(v, { duree }, varier) {
    v.bruit({ f: 320, f1: 420, q: 1.2, d: duree + 0.15, g: 0.7, attaque: 0.12 });
    suite(Math.round(duree / 0.09), (i) => v.ton({ type: 'square', f: varier(900, 0.2), t: i * 0.09, d: 0.03, g: 0.08, filtre: 2500 }));
    v.ton({ type: 'sawtooth', f: 1500, f1: 1250, t: duree * 0.3, d: 0.2, g: 0.05, attaque: 0.05 });
  },
  rouages(v, _, varier) {
    suite(8, (i) => {
      v.bruit({ f: varier(1400, 0.1), q: 5, t: i * 0.14, d: 0.05, g: 0.5 });
      v.ton({ type: 'square', f: varier(190, 0.05), t: i * 0.14, d: 0.05, g: 0.14, filtre: 900 });
    });
  },
  verin(v, { duree }) {
    const d = Math.max(0.5, duree);
    v.ton({ type: 'sawtooth', f: 52, f1: 78, d, g: 0.3, attaque: 0.3, filtre: 420 });
    v.bruit({ f: 1700, f1: 900, q: 0.8, d: 0.7, g: 0.4, attaque: 0.05 });
    v.bruit({ f: 260, f1: 420, q: 2, d, g: 0.5, attaque: 0.3 });
    v.ton({ f: 80, f1: 34, t: d, d: 0.5, g: 0.9 });
    v.bruit({ type: 'lowpass', f: 1200, f1: 200, t: d, d: 0.25, g: 0.6 });
  },
  poignee(v, _, varier) {
    suite(3, (i) => {
      v.bruit({ f: varier(1900, 0.1), q: 4, t: i * 0.13, d: 0.06, g: 0.6 });
      v.ton({ f: 140, f1: 90, t: i * 0.13, d: 0.08, g: 0.45 });
    });
  },
  grincement(v, _, varier) {
    v.ton({ type: 'sawtooth', f: varier(310, 0.2), f1: varier(230, 0.2), d: 1.5, g: 0.1, attaque: 0.5, filtre: 1100 });
    v.bruit({ f: varier(720), f1: 520, q: 14, d: 1.4, g: 0.5, attaque: 0.4 });
  },

  // Objets
  objetPris(v) {
    v.bruit({ f: 1400, q: 1, d: 0.09, g: 0.3 });
    v.ton({ type: 'triangle', f: 523, t: 0.03, d: 0.13, g: 0.22 });
    v.ton({ type: 'triangle', f: 784, t: 0.13, d: 0.25, g: 0.22 });
  },
  gourde(v, _, varier) {
    suite(4, (i) => v.ton({ f: varier(260), f1: varier(520), t: i * 0.2, d: 0.11, g: 0.4, attaque: 0.03 }));
  },
  declic(v) { v.bruit({ f: 2600, q: 3, d: 0.05, g: 0.5 }); v.ton({ f: 180, f1: 120, t: 0.04, d: 0.07, g: 0.35 }); },
  lancer(v) { v.bruit({ f: 700, f1: 1900, q: 1.5, d: 0.25, g: 0.35, attaque: 0.1 }); },
  siffletRoule(v, _, varier) {
    v.ton({ type: 'triangle', f: 2350, f1: 2100, d: 0.12, g: 0.25 });
    let t = 0;
    suite(9, (i) => {
      v.ton({ type: 'triangle', f: varier(2700, 0.08), t, d: 0.05, g: 0.5 * (1 - i / 10) });
      v.bruit({ f: 1500, q: 2, t, d: 0.04, g: 0.4 * (1 - i / 10) });
      t += 0.17 - i * 0.012;
    });
  },
  sifflet(v, { duree, g = 0.3 }) {
    // La bille fait trembler la note : deux tons proches et un souffle.
    suite(Math.round(duree / 0.045), (i) => v.ton({ f: i % 2 ? 2250 : 2420, t: i * 0.045, d: 0.06, g, attaque: 0.01 }));
    v.bruit({ f: 2400, q: 4, d: duree, g: g * 0.5, attaque: 0.02 });
  },

  // Jacques
  rire(v, _, varier) {
    suite(4, (i) => {
      const f = varier(190 - i * 14, 0.04);
      v.ton({ type: 'sawtooth', f: f * 1.25, f1: f, t: i * 0.24, d: 0.17, g: 0.55, attaque: 0.03, filtre: 750 });
      v.bruit({ f: 800, q: 1.5, t: i * 0.24, d: 0.1, g: 0.22, attaque: 0.02 });
    });
  },
  vise(v) {
    v.ton({ type: 'sawtooth', f: 240, f1: 620, d: 0.7, g: 0.25, attaque: 0.3, filtre: 1600 });
    v.bruit({ f: 900, f1: 1500, q: 5, d: 0.7, g: 0.4, attaque: 0.3 });
  },
  ballonVol(v) { v.bruit({ f: 1000, f1: 450, q: 1.2, d: 0.7, g: 0.5, attaque: 0.08 }); },
  flop(v) {
    v.ton({ f: 210, f1: 60, d: 0.16, g: 0.8 });
    v.bruit({ type: 'lowpass', f: 900, f1: 250, d: 0.12, g: 0.6 });
    v.bruit({ f: 480, f1: 240, q: 6, t: 0.08, d: 0.35, g: 0.6, attaque: 0.04 });
  },
};

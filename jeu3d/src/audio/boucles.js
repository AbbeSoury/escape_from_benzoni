// Sons continus : quelques couches (oscillateur ou bruit filtré) et un battement lent.
// [source, fréquence, gain, filtre?, coupure?, Q?] ; `battement` : [Hz, profondeur 0..1].
const RECETTES = {
  chaudiere:      { couches: [['brun', 0, 0.9, 'lowpass', 190], ['sine', 54, 0.25], ['blanc', 0, 0.03, 'bandpass', 900, 2]], battement: [0.13, 0.35] },
  vapeur:         { couches: [['blanc', 0, 0.3, 'bandpass', 3600, 0.6], ['blanc', 0, 0.12, 'bandpass', 900, 1]], battement: [0.21, 0.3] },
  transformateur: { couches: [['sawtooth', 100, 0.35, 'lowpass', 320], ['sine', 50, 0.4], ['sawtooth', 100.7, 0.12, 'bandpass', 1200, 3]], battement: [0.7, 0.12] },
  froid:          { couches: [['brun', 0, 0.5, 'lowpass', 320], ['triangle', 98, 0.2]], battement: [3.1, 0.1] },
  ballast:        { couches: [['sawtooth', 100, 0.25, 'bandpass', 1500, 4], ['sine', 100, 0.08]], battement: [0.37, 0.5] },
  verre:          { couches: [['sine', 2093, 0.05], ['sine', 2098.5, 0.05], ['sine', 3140, 0.015]], battement: [0.17, 0.8] },
  treuil:         { couches: [['sawtooth', 41, 0.5, 'lowpass', 330], ['blanc', 0, 0.35, 'bandpass', 520, 2]], battement: [6.5, 0.35] },
  bouillon:       { couches: [['brun', 0, 1, 'bandpass', 260, 1], ['blanc', 0, 0.12, 'bandpass', 700, 3]], battement: [5.3, 0.55] },
  cable:          { couches: [['sawtooth', 33, 0.45, 'lowpass', 260], ['brun', 0, 0.6, 'lowpass', 420], ['triangle', 247, 0.05]], battement: [1.1, 0.3] },
  magnetique:     { couches: [['square', 100, 0.25, 'lowpass', 420], ['sine', 50, 0.5]], battement: [2.9, 0.45] },
  // Sous l'ambiance : deux graves qui battent, doublés à l'octave pour les petits haut-parleurs.
  angoisse:       { couches: [['sine', 41, 0.5], ['sine', 43.7, 0.5], ['triangle', 82, 0.16], ['triangle', 87.1, 0.16], ['brun', 0, 0.35, 'lowpass', 95]], battement: [0.09, 0.3] },
};

// Renvoie `arreter(fondu)`, qui libère tout, et `sources` pour le ralenti.
export function lancerBoucle(ctx, synthese, nom, sortie) {
  const { couches, battement: [vitesse, profondeur] } = RECETTES[nom];
  const noeuds = []; const sources = [];
  const suivre = (n) => { noeuds.push(n); return n; };
  const final = suivre(ctx.createGain());
  final.gain.value = 0;
  final.connect(sortie);
  const corps = suivre(ctx.createGain());
  corps.gain.value = 1 - profondeur / 2;
  corps.connect(final);
  for (const [type, f, g, filtre, coupure, q = 0.7] of couches) {
    const bruit = type === 'brun' || type === 'blanc';
    const s = bruit ? ctx.createBufferSource() : ctx.createOscillator();
    if (bruit) { s.buffer = synthese[type]; s.loop = true; } else { s.type = type; s.frequency.value = f; }
    const v = suivre(ctx.createGain());
    v.gain.value = g;
    v.connect(corps);
    let entree = v;
    if (filtre) {
      entree = suivre(ctx.createBiquadFilter());
      entree.type = filtre; entree.frequency.value = coupure; entree.Q.value = q;
      entree.connect(v);
    }
    s.connect(entree);
    s.start();
    sources.push(s);
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = vitesse;
  const ampleur = suivre(ctx.createGain());
  ampleur.gain.value = profondeur / 2;
  lfo.connect(ampleur).connect(corps.gain);
  lfo.start();

  let arretee = false;
  return {
    nom, sources, gain: final.gain, nombre: sources.length + 1,
    arreter(fondu = 0.1, apres = () => {}) {
      if (arretee) return;
      arretee = true;
      const t = ctx.currentTime;
      final.gain.cancelScheduledValues(t);
      final.gain.setTargetAtTime(0, t, fondu / 3);
      sources[0].onended = () => {
        for (const s of [...sources, lfo]) s.disconnect();
        for (const n of noeuds) n.disconnect();
        apres();
      };
      for (const s of [...sources, lfo]) s.stop(t + fondu * 2);
    },
  };
}

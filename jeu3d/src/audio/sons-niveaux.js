// Bruitages de la V1 : pas, lointains, mécanismes, lampe, cachettes, incidents.
// Mêmes règles que `SONS` : (voix, paramètres, varier), secondes, gains crête approximatifs.
import { suite } from './synthese.js';

export const SONS_NIVEAUX = {
  // Sols
  pasCarrelage(v, _, varier) {
    v.ton({ f: varier(230), f1: 120, d: 0.05, g: 0.3 });
    v.bruit({ f: varier(3000, 0.15), q: 1.2, d: 0.045, g: 0.38 });
    v.ton({ type: 'triangle', f: varier(1250), t: 0.004, d: 0.07, g: 0.05 });
  },
  pasVinyle(v, _, varier) {
    v.ton({ f: varier(130), f1: 70, d: 0.08, g: 0.38 });
    v.bruit({ f: varier(800, 0.15), q: 0.8, d: 0.06, g: 0.3 });
  },

  // Philippe : cinq notes, dont la quatrième tombe un quart de ton à côté.
  sifflote(v, _, varier) {
    const base = varier(860, 0.012);
    const durees = [0.34, 0.3, 0.66, 0.3, 0.95].map((d) => varier(d, 0.08));
    let t = 0;
    [0, 3, 5, 3.5, -1.5].forEach((n, i) => {
      const f = base * 2 ** (n / 12); const d = durees[i];
      v.ton({ f: f * 0.975, f1: f, t, d: d * 1.05, g: 0.4, attaque: 0.05, tenue: 0.6 });
      v.ton({ f: f * 1.004, f1: f * 0.994, t: t + d * 0.3, d: d * 0.7, g: 0.12, attaque: 0.1, tenue: 0.5 });
      v.bruit({ f, q: 9, t, d, g: 0.22, attaque: 0.05, tenue: 0.6 });
      t += d;
    });
  },
  chronometre(v, { fort }, varier) {
    v.bruit({ f: varier(4200, 0.03), q: 5, d: 0.022, g: fort ? 0.9 : 0.6 });
    v.ton({ type: 'triangle', f: fort ? 2900 : 2500, d: 0.035, g: 0.3 });
  },
  interrupteur(v) {
    v.bruit({ f: 1700, q: 2, d: 0.05, g: 0.9 });
    v.ton({ f: 230, f1: 120, d: 0.12, g: 0.6 });
    v.bruit({ f: 2600, q: 3, t: 0.07, d: 0.04, g: 0.4 });
  },

  // Corps de Valentin
  respire(v, _, varier) {
    suite(3, (i) => v.bruit({ f: varier(1500 + i * 250), q: 1.6, t: i * 0.17, d: 0.26, g: 0.45, attaque: 0.08 })); // inspiration hachée
    v.bruit({ f: varier(950), f1: 480, q: 1.3, t: 0.85, d: 0.95, g: 0.75, attaque: 0.15 });
  },

  // Lampe
  lampeClic(v, { allume }) {
    v.bruit({ f: allume ? 3000 : 2300, q: 3, d: 0.03, g: 0.5 });
    v.ton({ f: 260, f1: 180, t: 0.012, d: 0.04, g: 0.2 });
  },
  filament(v) {
    v.ton({ f: 4300, f1: 3300, d: 0.3, g: 0.1 });
    v.bruit({ f: 2600, q: 4, d: 0.03, g: 0.5 });
    v.bruit({ type: 'highpass', f: 5000, t: 0.05, d: 0.12, g: 0.06 });
  },
  gresille(v, _, varier) {
    suite(3, (i) => v.bruit({ type: 'highpass', f: varier(4200, 0.2), t: varier(i * 0.028, 0.3), d: 0.02, g: 0.5 }));
  },

  // Cachettes
  cacheEntre(v) {
    v.ton({ type: 'sawtooth', f: 260, f1: 210, d: 0.32, g: 0.07, attaque: 0.08, filtre: 1100 });
    v.bruit({ type: 'lowpass', f: 700, d: 0.3, g: 0.3, attaque: 0.1 }); // tissu contre la tôle
    v.ton({ f: 120, f1: 70, t: 0.42, d: 0.16, g: 0.5 });
    v.bruit({ f: 1500, q: 3, t: 0.42, d: 0.06, g: 0.3 });
  },
  cacheSort(v) {
    v.bruit({ f: 1700, q: 4, d: 0.05, g: 0.35 });
    v.ton({ type: 'sawtooth', f: 210, f1: 270, t: 0.05, d: 0.35, g: 0.07, attaque: 0.08, filtre: 1100 });
  },
  mainPoignee(v, { duree }, varier) { // la fouille : rien, puis la poignée, lentement
    v.bruit({ type: 'lowpass', f: 420, t: 0.15, d: 0.5, g: 0.5, attaque: 0.2 });
    suite(3, (i) => {
      const t = duree * (0.25 + i * 0.22);
      v.bruit({ f: varier(1250), q: 9, t, d: 0.32, g: 0.5, attaque: 0.12 });
      v.ton({ type: 'sawtooth', f: varier(148), f1: 176, t, d: 0.38, g: 0.12, attaque: 0.15, filtre: 700 });
    });
  },
  mainLache(v) {
    v.bruit({ f: 1500, q: 5, d: 0.06, g: 0.5 });
    v.ton({ f: 190, f1: 110, t: 0.02, d: 0.12, g: 0.35 });
  },
  cacheOuverte(v) {
    v.ton({ type: 'sawtooth', f: 190, f1: 330, d: 0.5, g: 0.22, attaque: 0.12, filtre: 1500 });
    v.bruit({ f: 900, f1: 1500, q: 6, d: 0.45, g: 0.6, attaque: 0.1 });
    v.ton({ f: 120, f1: 45, t: 0.42, d: 0.4, g: 0.9 });
    v.bruit({ type: 'lowpass', f: 2200, f1: 300, t: 0.42, d: 0.3, g: 0.7 });
  },

  // Lointains
  bois(v, _, varier) {
    v.bruit({ f: varier(1100, 0.2), q: 4, d: 0.03, g: 0.7 });
    v.ton({ f: varier(330, 0.15), f1: 200, d: 0.07, g: 0.45 });
    v.bruit({ f: varier(800, 0.2), q: 4, t: varier(0.11, 0.4), d: 0.03, g: 0.35 });
  },
  charpente(v, _, varier) {
    v.ton({ type: 'sawtooth', f: varier(210, 0.2), f1: varier(150, 0.2), d: 2.2, g: 0.12, attaque: 0.9, filtre: 800 });
    v.bruit({ f: varier(560), f1: 390, q: 16, d: 2, g: 0.6, attaque: 0.7 });
  },
  starter(v, _, varier) {
    suite(4, (i) => {
      const t = varier(i * 0.19, 0.35);
      v.bruit({ f: 5200, q: 3, t, d: 0.02, g: 0.5 });
      v.ton({ type: 'sawtooth', f: 100, t, d: 0.09, g: 0.2, filtre: 1800 });
    });
  },
  grondement(v, _, varier) {
    v.ton({ f: varier(47), f1: 35, d: 4.5, g: 0.6, attaque: 1.8 });
    v.bruit({ type: 'lowpass', f: varier(170), f1: 80, d: 4.5, g: 1, attaque: 1.6 });
  },
  goutte(v, _, varier) {
    const f = varier(1050, 0.25);
    v.ton({ f, f1: f * 1.7, d: 0.05, g: 0.35 });
    v.ton({ f: f * 0.8, f1: f * 1.5, t: 0.075, d: 0.06, g: 0.14 });
  },
  dilatation(v, _, varier) {
    let t = 0;
    suite(5, (i) => {
      v.ton({ type: 'triangle', f: varier(1400, 0.06), f1: 1150, t, d: 0.09, g: 0.3 - i * 0.04 });
      v.bruit({ f: 2600, q: 4, t, d: 0.02, g: 0.25 });
      t += varier(0.22 + i * 0.13, 0.3);
    });
  },
  glouglou(v, _, varier) {
    suite(7, (i) => v.ton({ f: varier(170, 0.2), f1: varier(290, 0.2), t: varier(i * 0.21, 0.15), d: 0.13, g: 0.45 - i * 0.04, attaque: 0.03 }));
    v.bruit({ f: 320, q: 2, d: 1.6, g: 0.3, attaque: 0.4 });
  },
  tinte(v, _, varier) {
    suite(4, (i) => v.ton({ f: varier([2610, 3420, 2980, 4180][i], 0.02), t: varier(i * 0.09, 0.4), d: 0.6, g: 0.12 }));
  },
  fonte(v, _, varier) {
    [310, 617, 1381].forEach((f, i) => v.ton({ type: 'triangle', f: varier(f, 0.03), d: 1 - i * 0.25, g: 0.3 - i * 0.08 }));
    v.bruit({ f: 1900, q: 2, d: 0.03, g: 0.4 });
  },
  volet(v, _, varier) {
    suite(3, (i) => {
      const t = varier(i * 0.3, 0.25);
      v.ton({ type: 'square', f: varier(172), f1: 150, t, d: 0.16, g: 0.1, filtre: 900 });
      v.bruit({ f: 700, q: 2, t, d: 0.09, g: 0.4 });
    });
  },
  ticTac(v) { // le grand chronomètre du bureau : six secondes, puis il recommence
    suite(6, (i) => { v.bruit({ f: i % 2 ? 3300 : 4100, q: 6, t: i, d: 0.025, g: 0.7 }); v.ton({ type: 'triangle', f: i % 2 ? 1500 : 1900, t: i, d: 0.04, g: 0.25 }); });
  },
  oiseau(v, _, varier) { // il fait jour, de l'autre côté
    const base = varier(3300, 0.08);
    suite(5, (i) => v.ton({ f: base * [1, 1.16, 1.05, 1.24, 0.94][i], f1: base * [1.2, 1, 1.22, 1.02, 1.1][i], t: varier(i * 0.19, 0.12), d: 0.12, g: 0.16, attaque: 0.02 }));
  },
  escalier(v, _, varier) { // les marches de Valentin, puis une de trop
    suite(10, (i) => {
      const trop = i === 9;
      const t = trop ? 9 * 0.52 + 0.75 : i * 0.52;
      [[0, 1], [0.13, 0.3], [0.29, 0.14]].forEach(([retard, g]) => {
        v.ton({ f: varier(trop ? 84 : 118), f1: 58, t: t + retard, d: 0.12, g: 0.5 * g });
        v.bruit({ f: varier(trop ? 700 : 1700), q: 0.8, t: t + retard, d: 0.07, g: 0.35 * g });
      });
    });
  },

  // Mécanismes
  scie(v, _, varier) {
    suite(3, (i) => {
      v.bruit({ f: varier(2300, 0.1), q: 3, t: i * 0.32, d: 0.2, g: 0.45, attaque: 0.05 });
      v.ton({ type: 'square', f: varier(470), t: i * 0.32 + 0.16, d: 0.06, g: 0.1, filtre: 2200 });
    });
  },
  chaineTombe(v, _, varier) {
    let t = 0;
    suite(10, (i) => {
      v.bruit({ f: varier(2900, 0.15), q: 4, t, d: 0.06, g: 0.7 - i * 0.05 });
      v.ton({ type: 'triangle', f: varier(1500, 0.2), t, d: 0.08, g: 0.16 });
      t += varier(0.1 - i * 0.006, 0.2);
    });
    v.ton({ f: 95, f1: 45, t: 0.5, d: 0.3, g: 0.7 });
  },
  bricole(v, _, varier) {
    suite(4, (i) => v.bruit({ f: varier(2300, 0.2), q: 4, t: varier(0.08 + i * 0.24, 0.25), d: 0.04, g: 0.4 }));
    v.ton({ f: varier(210), f1: 150, t: 0.5, d: 0.07, g: 0.25 });
  },
  lime(v, _, varier) { suite(3, (i) => v.bruit({ f: varier(2700, 0.06), q: 2.5, t: i * 0.33, d: 0.26, g: 0.4, attaque: 0.09 })); },
  vanne(v, _, varier) {
    v.ton({ type: 'sawtooth', f: varier(390), f1: varier(510), d: 0.75, g: 0.13, attaque: 0.2, filtre: 1500 });
    v.bruit({ f: varier(1100), q: 10, d: 0.7, g: 0.4, attaque: 0.2 });
  },
  vanneFin(v) {
    v.bruit({ f: 3400, f1: 500, q: 0.6, d: 2.2, g: 0.5, attaque: 0.05 }); // la vapeur retombe
    v.ton({ f: 105, f1: 60, d: 0.3, g: 0.6 });
  },
  remous(v, _, varier) { suite(5, (i) => v.ton({ f: varier(190, 0.25), f1: varier(330, 0.2), t: i * 0.19, d: 0.12, g: 0.35, attaque: 0.03 })); },
  serrure(v, _, varier) {
    suite(4, (i) => v.bruit({ f: varier(2900, 0.15), q: 6, t: varier(i * 0.23, 0.2), d: 0.04, g: 0.55 }));
    v.ton({ type: 'sawtooth', f: varier(240), f1: 200, t: 0.45, d: 0.4, g: 0.08, attaque: 0.12, filtre: 1300 });
  },
  pousse(v, _, varier) {
    v.ton({ type: 'sawtooth', f: varier(62), f1: 76, d: 1, g: 0.35, attaque: 0.3, filtre: 320 });
    v.bruit({ f: varier(340), q: 3, d: 0.95, g: 0.5, attaque: 0.3 });
  },
  tole(v, _, varier) {
    suite(2, (i) => {
      v.ton({ type: 'square', f: varier(155), f1: 140, t: i * 0.45, d: 0.3, g: 0.2, filtre: 1000 });
      v.bruit({ f: varier(1000), q: 2, t: i * 0.45, d: 0.12, g: 0.6 });
    });
  },
  verrou(v) {
    v.bruit({ f: 2000, q: 5, d: 0.06, g: 0.6 });
    v.ton({ f: 210, f1: 120, t: 0.17, d: 0.12, g: 0.6 });
    v.bruit({ f: 1400, q: 3, t: 0.17, d: 0.07, g: 0.6 });
  },
  porteBattante(v) {
    v.ton({ type: 'sawtooth', f: 240, f1: 330, d: 0.36, g: 0.07, attaque: 0.12, filtre: 1400 });
    v.ton({ f: 88, f1: 35, t: 0.34, d: 0.5, g: 0.9 });
    v.bruit({ type: 'lowpass', f: 1500, f1: 180, t: 0.34, d: 0.3, g: 0.8 });
    v.ton({ f: 210, f1: 120, t: 0.85, d: 0.12, g: 0.5 });
    v.bruit({ f: 1900, q: 4, t: 0.85, d: 0.07, g: 0.5 });
  },
  gonds(v, _, varier) {
    v.bruit({ f: 1900, q: 4, d: 0.06, g: 0.5 });
    v.ton({ type: 'sawtooth', f: varier(330), f1: varier(235), t: 0.15, d: 1.3, g: 0.09, attaque: 0.4, filtre: 1300 });
    v.bruit({ f: varier(820), f1: 560, q: 12, t: 0.15, d: 1.2, g: 0.4, attaque: 0.4 });
  },
  cran(v, _, varier) { v.bruit({ f: varier(3100), q: 5, d: 0.025, g: 0.6 }); v.ton({ f: 420, f1: 300, d: 0.03, g: 0.2 }); },
  bipCourt(v) { v.ton({ type: 'square', f: 880, d: 0.09, g: 0.16, tenue: 0.7, filtre: 2500 }); },
  codeRefuse(v) { suite(3, (i) => v.ton({ type: 'square', f: 440, t: i * 0.24, d: 0.18, g: 0.12 + i * 0.09, tenue: 0.7, filtre: 1800 })); },
  codeAccepte(v) { [660, 990].forEach((f, i) => v.ton({ type: 'square', f, t: i * 0.14, d: 0.14, g: 0.16, tenue: 0.6, filtre: 2500 })); },
  ressort(v) {
    suite(9, (i) => v.ton({ type: 'triangle', f: i % 2 ? 520 : 390, t: i * 0.055, d: 0.07, g: 0.34 - i * 0.03 }));
    v.bruit({ f: 2400, q: 4, d: 0.05, g: 0.4 });
  },
  papier(v, _, varier) { suite(2, (i) => v.bruit({ f: varier(3600), f1: 2400, q: 0.8, t: i * 0.16, d: 0.18, g: 0.25, attaque: 0.05 })); },
  cranMoteur(v, _, varier) {
    v.ton({ f: varier(120), f1: 60, d: 0.22, g: 0.8 });
    v.bruit({ f: varier(1300), q: 3, d: 0.08, g: 0.5 });
    v.ton({ type: 'triangle', f: varier(410), t: 0.02, d: 0.4, g: 0.12 });
  },
  arretMoteur(v) {
    v.ton({ type: 'sawtooth', f: 62, f1: 24, d: 1.1, g: 0.35, filtre: 380 });
    v.ton({ f: 85, f1: 36, t: 0.75, d: 0.45, g: 0.9 });
    v.bruit({ type: 'lowpass', f: 1100, f1: 220, t: 0.75, d: 0.22, g: 0.5 });
  },
  vapeurFin(v) { v.bruit({ f: 3000, f1: 700, q: 0.7, d: 1.4, g: 0.3, attaque: 0.05 }); },

  // Incidents
  coupure(v) {
    v.bruit({ type: 'lowpass', f: 2600, f1: 400, d: 0.12, g: 0.9 });
    v.ton({ f: 90, f1: 32, d: 0.7, g: 0.9 });
    v.ton({ type: 'sawtooth', f: 100, f1: 26, t: 0.05, d: 2.4, g: 0.35, filtre: 420 }); // tout ralentit
    v.bruit({ f: 900, f1: 110, q: 1.2, t: 0.05, d: 2, g: 0.35 });
  },
  courantRevient(v) {
    v.bruit({ f: 2100, q: 2, d: 0.05, g: 0.5 });
    v.ton({ type: 'sawtooth', f: 45, f1: 100, d: 0.9, g: 0.22, attaque: 0.3, filtre: 420 });
  },
  disjoncteur(v, _, varier) {
    v.bruit({ type: 'highpass', f: 1500, d: 0.04, g: 0.8 });
    v.ton({ f: 150, f1: 55, d: 0.18, g: 0.7 });
    suite(4, (i) => v.bruit({ f: 3800, q: 2, t: varier(0.12 + i * 0.09, 0.3), d: 0.03, g: 0.22 }));
  },
  roule(v, { duree }) {
    let t = 0;
    suite(6, (i) => { // trois ou quatre rebonds mous, puis il roule
      v.ton({ f: 155, f1: 80, t, d: 0.13, g: 0.6 * 0.72 ** i });
      v.bruit({ type: 'lowpass', f: 800, t, d: 0.05, g: 0.4 * 0.72 ** i });
      t += 0.42 * 0.76 ** i;
    });
    v.bruit({ f: 210, f1: 120, q: 1.3, t: 0.5, d: Math.max(1, duree - 0.5), g: 1, attaque: 0.5, tenue: 0.5 });
    const tours = Math.floor((duree - 1) / 0.3);
    suite(tours, (i) => v.ton({ f: 92, f1: 70, t: 1 + i * (0.24 + 0.012 * i), d: 0.14, g: 0.3 * (1 - i / (tours + 1)), attaque: 0.04 }));
  },
  casierClaque(v) {
    v.ton({ f: 165, f1: 65, d: 0.35, g: 0.9 });
    v.bruit({ type: 'lowpass', f: 2600, f1: 400, d: 0.3, g: 0.9 });
    [233, 317, 521].forEach((f, i) => v.ton({ type: 'square', f, d: 0.8 - i * 0.15, g: 0.12, filtre: 1600 }));
    v.bruit({ f: 2800, q: 5, t: 0.11, d: 0.08, g: 0.35 });
    v.ton({ type: 'sawtooth', f: 280, f1: 240, t: 0.45, d: 0.5, g: 0.04, attaque: 0.15, filtre: 1200 });
  },
  presence(v, { duree }) { // on la sent plus qu'on ne l'entend
    v.ton({ f: 36, f1: 46, d: duree, g: 0.8, attaque: duree * 0.45, tenue: 0.6 });
    v.ton({ type: 'triangle', f: 72, f1: 97, d: duree, g: 0.3, attaque: duree * 0.45, tenue: 0.6 });
    v.bruit({ f: 240, f1: 330, q: 7, d: duree, g: 0.5, attaque: duree * 0.45, tenue: 0.6 });
  },
  larsen(v) {
    v.ton({ f: 1840, f1: 1910, d: 1, g: 0.09, attaque: 0.45, tenue: 0.6 });
    v.bruit({ f: 2000, q: 0.8, d: 0.9, g: 0.12, attaque: 0.1 });
    v.bruit({ f: 1500, q: 1, t: 0.85, d: 0.07, g: 0.4 });
  },
  siffletLointain(v, { duree }) {
    v.ton({ f: 2330, f1: 2280, d: duree, g: 0.4, attaque: 0.15, tenue: 0.75 });
    v.ton({ f: 2372, f1: 2296, d: duree, g: 0.35, attaque: 0.15, tenue: 0.75 }); // les deux tons battent : la bille
    v.bruit({ f: 2350, q: 5, d: duree, g: 0.35, attaque: 0.15, tenue: 0.75 });
  },
  tuyauCogne(v, _, varier) {
    v.ton({ type: 'triangle', f: varier(192, 0.03), f1: 150, d: 0.3, g: 0.85 });
    v.ton({ type: 'triangle', f: varier(527, 0.03), d: 0.6, g: 0.22 });
    v.bruit({ type: 'lowpass', f: 1000, d: 0.06, g: 0.6 });
  },
  tableauAllume(v, { duree }, varier) {
    v.bruit({ f: 1800, q: 2, d: 0.06, g: 0.7 });
    v.ton({ type: 'square', f: 100, d: duree, g: 0.12, tenue: 0.95, filtre: 700 });
    suite(8, (i) => v.bruit({ f: varier(2700, 0.1), q: 3, t: 0.12 + i * 0.12, d: 0.045, g: 0.6 })); // huit lettres
  },
  decompte(v) { // un temps par chiffre ; après « Deux », on attend la suite, et elle ne vient pas
    v.bruit({ f: 2100, q: 0.7, d: 8.6, g: 0.05, attaque: 0.05, tenue: 0.95 });
    ['Cinq', 'Quatre', 'Trois', 'Deux'].forEach((texte, i) => {
      const t = 0.4 + i * 1.35;
      v.ton({ type: 'triangle', f: 980, t, d: 0.06, g: 0.4, attaque: 0.002 });
      v.parole({ texte, t: t + 0.06, syllabes: 1, base: 98, timbre: 1.1, g: 0.6 });
    });
    v.parole({ texte: 'Non. Pas encore.', t: 7.1, base: 84, timbre: 1.05, g: 0.45 });
  },
  microOuvert(v, { duree }, varier) {
    v.bruit({ f: 2000, q: 0.6, d: duree, g: 0.07, attaque: 0.05, tenue: 0.95 });
    suite(3, (i) => v.bruit({ type: 'lowpass', f: 900, t: 0.2 + i * 0.16, d: 0.12, g: 0.5, attaque: 0.03 })); // une main sur le micro
    const n = Math.floor((duree - 1.6) / 0.5);
    suite(n, (i) => v.bruit({ f: 1900 + (i % 2) * 500, q: 5, t: 1 + i * 0.5, d: 0.03, g: 0.7 }));
    v.bruit({ f: varier(1000), f1: 650, q: 1.4, t: duree * 0.45, d: 1.3, g: 0.35, attaque: 0.5 }); // il respire
  },
  telephone(v, { duree }) {
    for (let debut = 0; debut < duree - 1; debut += 2.8) {
      suite(20, (i) => v.ton({ type: 'triangle', f: i % 2 ? 1180 : 1470, t: debut + i * 0.06, d: 0.11, g: 0.45 }));
      v.ton({ f: 1180, t: debut + 1.2, d: 0.9, g: 0.12 });
    }
  },
  decroche(v) { v.bruit({ f: 1500, q: 3, d: 0.06, g: 0.6 }); v.ton({ f: 260, f1: 170, t: 0.05, d: 0.1, g: 0.4 }); v.bruit({ f: 1900, q: 3, t: 0.12, d: 0.04, g: 0.35 }); },
  jetVapeur(v, { duree }) {
    v.ton({ f: 130, f1: 55, d: 0.25, g: 0.7 });
    v.bruit({ f: 3300, f1: 2500, q: 0.5, d: duree, g: 0.55, attaque: 0.03, tenue: 0.8 });
    v.bruit({ f: 800, q: 1, d: duree, g: 0.3, attaque: 0.05, tenue: 0.8 });
  },
  crisse(v, { duree }, varier) { // huit lettres : DERRIÈRE
    const pas = duree / 8.5;
    suite(8, (i) => {
      const f = varier(1650, 0.18); const d = pas * 0.7;
      v.ton({ type: 'sawtooth', f, f1: f * varier(1.2, 0.12), t: i * pas, d, g: 0.24, attaque: d * 0.3, tenue: 0.6, filtre: 3600 });
      v.bruit({ f: f * 1.5, q: 8, t: i * pas, d, g: 0.4, attaque: d * 0.3, tenue: 0.6 });
    });
  },
};

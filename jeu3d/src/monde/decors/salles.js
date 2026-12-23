// Décor des salles (-1). API : en tête de ../socle.js.
// Parti pris : rien ne bouge, ou presque, mais tout a la taille et la posture de quelqu'un.
import * as THREE from 'three';
import { COULEURS as C, rotation as rot, lerp, doux, borne } from '../socle.js';

const PI = Math.PI, T = PI / 2;
const NOIR = '#2b211f', CUIR = '#a93322', FORMICA = '#d9622a', CHROME = '#b3a894', ACIER = '#59646a';
const uni = (couleur, o) => ({ couche: 'uni', couleur, ombre: false, ...o }), met = (couleur, o) => ({ couche: 'metal', couleur, ombre: false, ...o });
const vin = (couleur, o) => ({ couche: 'vinyle', couleur, ombre: false, ...o }), boi = (couleur, o) => ({ couche: 'bois', couleur, ombre: false, ...o });

export function creerDecorSalles(socle) {
  const { donnees, lot, plaque, boiteDe, occulter, hasard: H } = socle;
  const { aplat, disque, texte, usure, forme, hasard, arcs } = socle.outils;
  const Z = Object.fromEntries(donnees.zones.map((z) => [z.id, z])), numero = (id) => donnees.zones.findIndex((z) => z.id === id);
  const decor = {}, vivants = []; // vivants : fonctions appelées à chaque image
  const ici = (l, x, z, a, fn, y = 0) => l.avec(rot(x, z, a, y), fn);
  const boiteAutour = (b, m) => [b[0] + m, b[1], b[2] + m, b[3] - m, b[4], b[5] - m];

  socle.mursEtSols({
    musculation: {
      murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, '#6b6c69'], [1.15, 1.42, '#a5301f'], [1.42, 1.66, '#d8772a'], [1.66, 3.6, '#bfa88a']],
      sol: { couleur: '#8a3a28', brillant: 0.75 }, plafond: { couleur: '#6b4532', pas: 1.4 },
    },
    dedale: { murs: [[0, 0.5, '#6d5749'], [0.5, 2.6, '#c0a88e']], sol: { couleur: '#c2a68a' }, plafond: { couche: 'beton', couleur: '#b59b83' } },
    reserve: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, '#7a4a38'], [1.15, 1.21, C.nuit, 'uni'], [1.21, 3, '#ae9478']], sol: { couleur: '#7d6856' }, plafond: { couche: 'beton', couleur: '#7f6955' } },
    bureau: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.05, '#8a4a26', 'bois'], [1.05, 1.11, '#54201B', 'uni'], [1.11, 3, '#c9a66a']], sol: { couleur: '#6d5a45', brillant: 0.4 }, plafond: { couleur: '#a18a70' } },
    technique: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 3, '#7f8078']], sol: { couleur: '#5d5a55', brillant: 0.3 }, plafond: { couche: 'beton', couleur: '#6a5c50' } },
    'couloir-nord': { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.petroleClair], [1.15, 1.29, C.orange, 'uni'], [1.29, 2.8, '#bfa88a']], sol: { couleur: '#7a6552', brillant: 0.35 }, plafond: { couleur: '#7d6552' } },
    danse: { murs: [[0, 0.16, '#5a3020', 'bois'], [0.16, 1.05, '#34424A'], [1.05, 1.11, C.clair, 'uni'], [1.11, 3.6, '#a5705a']], sol: { couleur: '#c98e68', brillant: 1 }, plafond: { couleur: '#5f4033', pas: 1.4 } },
    'couloir-est': { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.sauge], [1.15, 1.29, C.brique, 'uni'], [1.29, 2.8, '#b59c80']], sol: { couleur: '#7a6552', brillant: 0.35 }, plafond: { couleur: '#7d6552' } },
    foyer: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.1, '#7a3a24', 'bois'], [1.1, 1.18, C.clair, 'uni'], [1.18, 3, '#c79a5c']], sol: { couleur: '#7d4632', brillant: 0.7 }, plafond: { couleur: '#8d745c' } },
    'couloir-central': { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.petroleClair], [1.15, 1.29, C.brique, 'uni'], [1.29, 1.35, C.clair, 'uni'], [1.35, 2.8, '#bda78c']], sol: { couleur: '#77614f', brillant: 0.8, pas: 0.5 }, plafond: { couleur: '#7a5f4b' } },
    escalier: { murs: [[0, 1.2, '#8d7a62'], [1.2, 1.3, C.clair, 'uni'], [1.3, 3, '#dcc39a']], plafond: { couleur: '#b39a7d' } },
  });
  socle.tableaux(); socle.portesFixes(); socle.panneaux({ sans: ['SORTIE'] });
  // Veilleuses dont la source est un meuble : vitrine, lampe de bureau, caisson de sortie, voyant de l'armoire.
  socle.ilots({ sans: (o) => (o.zone === 'foyer' || o.zone === 'bureau' || o.zone === 'technique' || (o.zone === 'couloir-central' && o.position[0] < 1)) });

  // --- Images propres au niveau ----------------------------------------------------------------
  const R = {
    fiche: socle.peindre('fiche', 180, 250, (k, l, h) => {
      aplat(k, '#f1e2bd', -3, -3, l + 6, h + 6); aplat(k, '#A83225', 0, 0, l, 34); texte(k, 'ADHÉRENT', l / 2, 19, 22, l - 20, '#FFE8BD');
      aplat(k, '#c9b48a', 12, 46, 52, 62); disque(k, '#54201B', 38, 68, 13); forme(k, '#54201B', [[18, 108], [24, 86], [52, 86], [58, 108]]);
      texte(k, 'VALENTIN', 122, 62, 21, 104, '#271411'); texte(k, '27 ANS', 122, 90, 18, 104, '#271411');
      for (let i = 0; i < 4; i++) aplat(k, '#8B7663', 14, 124 + i * 15, l - 28 - (i % 3) * 24, 4);
      k.strokeStyle = '#A83225'; k.lineWidth = 4; k.strokeRect(12, 190, l - 24, 46); texte(k, 'SANS FIN', l / 2, 214, 28, l - 40, '#A83225'); usure(k, hasard(5), l, h, 16);
    }),
    photo: socle.peindre('photo', 340, 236, (k, l, h) => { // onze sourires, et un douzième homme
      aplat(k, '#e6cf9c', -3, -3, l + 6, h + 6); aplat(k, '#a98258', 14, 12, l - 28, h - 62); aplat(k, '#7a5636', 14, 128, l - 28, 46);
      const j = (x, y, s, c, sourire) => { forme(k, c, [[x - 15 * s, y + 52 * s], [x - 13 * s, y + 14 * s], [x + 13 * s, y + 14 * s], [x + 15 * s, y + 52 * s]]); disque(k, '#dcb387', x, y, 10 * s); forme(k, '#3a2016', [[x - 10 * s, y - 3 * s], [x - 8 * s, y - 11 * s], [x + 8 * s, y - 11 * s], [x + 10 * s, y - 3 * s]]); k.strokeStyle = '#3a1710'; k.lineWidth = 2; k.beginPath(); if (sourire) k.arc(x, y + 1, 5 * s, 0.3, 2.8); else { k.moveTo(x - 4 * s, y + 6 * s); k.lineTo(x + 4 * s, y + 6 * s); } k.stroke(); };
      for (let i = 0; i < 6; i++) j(52 + i * 40, 64, 1, '#A83225', true); for (let i = 0; i < 5; i++) j(72 + i * 40, 106, 1.05, '#b8452c', true); j(l - 42, 52, 1.5, '#efe0bd', false);
      texte(k, 'FINALE 1978', l / 2, h - 24, 26, l - 40, '#54201B'); usure(k, hasard(6), l, h, 40);
    }),
    clavier: socle.peindre('clavier', 130, 190, (k, l, h) => {
      aplat(k, '#6d7466', -3, -3, l + 6, h + 6); k.strokeStyle = '#271411'; k.lineWidth = 5; k.strokeRect(5, 5, l - 10, h - 10); aplat(k, '#150a07', 16, 18, l - 32, 32);
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].forEach((t, i) => { const x = 18 + (i % 3) * 33, y = 62 + Math.floor(i / 3) * 29; aplat(k, t ? '#e8d9b8' : '#A83225', x, y, 27, 23); if (t) texte(k, t, x + 13, y + 12, 18, 24, '#271411'); });
      usure(k, hasard(7), l, h, 22);
    }),
    alarme: socle.peindre('alarme', 200, 260, (k, l, h) => {
      aplat(k, '#a62a1c', -3, -3, l + 6, h + 6); k.strokeStyle = '#3a0f0a'; k.lineWidth = 7; k.strokeRect(8, 8, l - 16, h - 16); texte(k, 'ALARME', l / 2, 38, 34, l - 40, '#FFE8BD');
      disque(k, '#3a0f0a', l / 2, 118, 52); for (let r = 44; r > 6; r -= 12) { disque(k, '#8f2417', l / 2, 118, r); disque(k, '#3a0f0a', l / 2, 118, r - 5); }
      for (let i = 0; i < 3; i++) { aplat(k, '#3a0f0a', 32 + i * 50, 190, 36, 42); aplat(k, '#d8c8a4', 44 + i * 50, 196, 12, 22); } usure(k, hasard(8), l, h, 40);
    }),
    armoire: socle.peindre('armoireElec', 250, 220, (k, l, h) => {
      aplat(k, '#1c100c', -3, -3, l + 6, h + 6); for (let j = 0; j < 4; j++) { aplat(k, '#5b6256', 8, 14 + j * 52, l - 16, 40); for (let i = 0; i < 9; i++) { aplat(k, j === 1 && i === 5 ? '#0c0504' : '#d8c8a4', 16 + i * 25, 19 + j * 52, 19, 30); aplat(k, j === 1 && i === 5 ? '#0c0504' : H() < 0.2 ? '#A83225' : '#34424A', 21 + i * 25, 24 + j * 52, 9, 13); } }
      usure(k, hasard(9), l, h, 30);
    }),
    danger: socle.peindre('danger', 150, 150, (k, l, h) => { aplat(k, '#F3B14C', -3, -3, l + 6, h + 6); forme(k, '#271411', [[l / 2, 12], [l - 10, h - 16], [10, h - 16]]); forme(k, '#F3B14C', [[l / 2, 36], [l - 30, h - 28], [30, h - 28]]); forme(k, '#271411', [[82, 54], [60, 92], [76, 92], [66, 118], [92, 82], [76, 82]]); }),
    disque: socle.peindre('cadranCompteur', 140, 170, (k, l, h) => { aplat(k, '#2b211f', -3, -3, l + 6, h + 6); aplat(k, '#e8d9b8', 14, 12, l - 28, 40); ['0', '0', '0', '2'].forEach((t, i) => { aplat(k, i === 3 ? '#A83225' : '#150a07', 20 + i * 26, 17, 22, 30); texte(k, t, 31 + i * 26, 33, 22, 20, '#FFE8BD'); }); aplat(k, '#e8d9b8', 14, 116, l - 28, 38); texte(k, 'REPOS', l / 2, 136, 24, l - 40, '#A83225'); }),
    haut: socle.peindre('posture', 200, 280, (k, l, h) => { // affiche : une figure trop droite
      aplat(k, '#F3D7A0', -3, -3, l + 6, h + 6); aplat(k, '#D95A24', 12, 12, l - 24, h - 24); arcs(k, l / 2, 150, 84, 15, ['#F49A3C', '#FFD27A', '#F49A3C'], 3.14, 6.29);
      disque(k, '#271411', l / 2, 84, 17); forme(k, '#271411', [[66, 112], [134, 112], [128, 176], [122, 236], [104, 236], [100, 184], [96, 236], [78, 236], [72, 176]]); aplat(k, '#271411', 52, 112, 14, 78); aplat(k, '#271411', 134, 112, 14, 78);
      aplat(k, '#54201B', 12, 238, l - 24, 30); texte(k, 'TIENS-TOI DROIT', l / 2, 254, 19, l - 40, '#FFE8BD'); usure(k, hasard(12), l, h, 40);
    }),
    // Tain mort : des piqûres serrées, à peu près la forme de quelqu'un. Découpé par transparence.
    tache: socle.peindre('tache', 180, 380, (k, l, h) => {
      const g = hasard(78), dedans = (x, y) => { const u = (x - l / 2) / l * 1.15, v = y / h, tete = Math.hypot(u * 1.15, (v - 0.13) * 2.1) / 0.17, d = v < 0.235 ? (v > 0.13 ? Math.abs(u) / 0.075 : 9) : Math.abs(u) / (v < 0.32 ? 0.12 + (v - 0.23) * 2.2 : v < 0.62 ? 0.32 - (v - 0.32) * 0.3 : 0.23 - (v - 0.62) * 0.18); return Math.min(tete, d); };
      for (let i = 0; i < 15000; i++) { const x = g() * l, y = g() * h, d = dedans(x, y), q = 1.12 - d; if (q > 0 && g() < q ** 1.4 * 1.5 * (y > h * 0.6 ? (h - y) / (h * 0.4) : 1)) disque(k, g() < 0.7 ? '#2f2f2b' : '#3f3a33', x, y, 0.9 + g() * 1.7); }
    }),
  };

  // --- Pièces détachées ----------------------------------------------------------------------------
  const pivotX = (l, x, y, z, a, fn) => l.avec(new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(a)), fn);
  const disqueFonte = (l, x, y, z, r, axe = 'x', e = 0.05) => { const d = axe === 'x' ? [e / 2, 0, 0] : axe === 'z' ? [0, 0, e / 2] : [0, e / 2, 0], p = (s) => [x + d[0] * s, y + d[1] * s, z + d[2] * s]; l.cylindre(p(-1), p(1), r, uni(NOIR, { cotes: 16 })); l.cylindre(p(-1.25), p(1.25), r * 0.62, uni('#3d302c', { cotes: 12 })); l.cylindre(p(-1.5), p(1.5), r * 0.2, met(CHROME)); };
  const barre = (l, x0, x1, y, z, rayons) => { l.cylindre([x0, y, z], [x1, y, z], 0.016, met(CHROME)); rayons.forEach((r, i) => { disqueFonte(l, x0 + 0.1 + i * 0.065, y, z, r); disqueFonte(l, x1 - 0.1 - i * 0.065, y, z, r); }); };
  const rouleau = (l, x0, x1, y, z, r = 0.09) => { l.cylindre([x0, y, z], [x1, y, z], r, vin(CUIR, { cotes: 12 })); for (const x of [x0, x1]) l.cylindre([x - 0.012, y, z], [x + 0.012, y, z], r * 0.4, met(CHROME)); };
  const montant = (l, x, z, h, o = met(NOIR), e = 0.08, y0 = 0) => l.boite([x - e / 2, y0, z - e / 2, x + e / 2, h, z + e / 2], o);
  // Survêtement vide, tel qu'il pend : col en (0, y, 0), face vers +z.
  function survetement(l, x, y, z, a, { couleur = '#b23a28', bas = true, bras = 0.05, bande = C.creme, sifflet = true } = {}) {
    ici(l, x, z, a, () => {
      const v = vin(couleur), b = uni(bande);
      l.quad([-0.2, -0.6, 0.075], [0.2, -0.6, 0.075], [0.24, -0.04, 0.05], [-0.24, -0.04, 0.05], v); l.quad([0.2, -0.6, -0.075], [-0.2, -0.6, -0.075], [-0.24, -0.04, -0.05], [0.24, -0.04, -0.05], v);
      for (const s of [-1, 1]) { const P = [[s * 0.2, -0.6, s * 0.075], [s * 0.2, -0.6, -s * 0.075], [s * 0.24, -0.04, -s * 0.05], [s * 0.24, -0.04, s * 0.05]]; l.quad(...P, v); l.cylindre([s * 0.24, -0.08, 0], [s * (0.27 + bras), -0.66, 0.02], 0.062, { ...v, r2: 0.048, cotes: 7 }); l.cylindre([s * 0.285, -0.12, 0.012], [s * (0.315 + bras), -0.64, 0.03], 0.018, { ...b, cotes: 5 }); }
      l.quad([-0.24, -0.04, 0.05], [0.24, -0.04, 0.05], [0.24, -0.04, -0.05], [-0.24, -0.04, -0.05], v); l.cylindre([0, -0.06, 0], [0, 0.03, 0], 0.075, { ...v, cotes: 9, bouts: false }); l.cylindre([0, 0.025, 0], [0, 0.03, 0], 0.072, uni('#120a08', { cotes: 9 }));
      l.boite([-0.014, -0.6, 0.074, 0.014, -0.04, 0.082], b);
      if (bas) for (const s of [-1, 1]) l.cylindre([s * 0.1, -0.56, 0], [s * 0.11, -1.24, 0], 0.095, { ...v, r2: 0.07, cotes: 8 });
      if (sifflet) l.boite([-0.03, -0.3, 0.075, 0.03, -0.26, 0.11], uni('#e8b23c'));
    }, y);
  }
  // Quelque chose de debout sous une bâche. Des tapis, sans doute.
  function formeBachee(l, x, z, h, couleur) {
    const o = vin(couleur, { cotes: 11, bouts: false, pas: 0.6 }), P = (y) => [x, y, z];
    l.sphere([x, h - 0.13, z], 0.135, { ...vin(couleur), cotes: 12, aplati: 1.1 });
    l.cylindre(P(h - 0.36), P(h - 0.16), 0.2, { ...o, r2: 0.10 }); l.cylindre(P(h - 0.62), P(h - 0.36), 0.27, { ...o, r2: 0.2 }); l.cylindre(P(0.1), P(h - 0.62), 0.33, { ...o, r2: 0.27 });
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + H(), c = Math.cos(a), s = Math.sin(a); l.cylindre([x + c * 0.33, 0.06, z + s * 0.33], [x + c * 0.2, h - 0.5, z + s * 0.2], 0.035, { ...o, r2: 0.012, cotes: 5 }); }
    for (const y of [h - 0.38, 0.75]) l.cylindre(P(y), P(y + 0.02), y > 1 ? 0.205 : 0.315, uni('#cbb083', { cotes: 11 }));
  }
  // Bâche jetée sur un volume : plis irréguliers, bas en vagues.
  function bache(l, [x0, y0, z0, x1, y1, z1], couleur) {
    const o = vin(couleur, { bord: false, pas: 0.6 }), pts = [], n = (a) => Math.max(2, Math.round(a / 0.22));
    const cote = (ax, az, bx, bz, nx, nz) => { const k = n(Math.hypot(bx - ax, bz - az)); for (let i = 0; i < k; i++) { const e = i ? (i % 2 ? 0.035 : 0) + H() * 0.02 : 0.01; pts.push([lerp(ax, bx, i / k), lerp(az, bz, i / k), nx * e, nz * e, y0 + H() * 0.12]); } };
    cote(x0, z1, x1, z1, 0, 1); cote(x1, z1, x1, z0, 1, 0); cote(x1, z0, x0, z0, 0, -1); cote(x0, z0, x0, z1, -1, 0);
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; l.quad([p[0] + p[2], p[4], p[1] + p[3]], [q[0] + q[2], q[4], q[1] + q[3]], [q[0], y1, q[1]], [p[0], y1, p[1]], o); });
    l.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o);
  }
  const tapisRoule = (l, a, b, r, couleur, bouts = [[a, -1], [b, 1]]) => { l.cylindre(a, b, r, vin(couleur, { cotes: 12, pas: 0.9 })); const d = a.map((v, i) => b[i] - v), L = Math.hypot(...d); for (const [p, s] of bouts) [[0.74, '#e3c795'], [0.52, couleur], [0.3, '#e3c795']].forEach(([k, c], i) => { const q = (e) => p.map((v, j) => v + d[j] / L * s * e); l.cylindre(q(0.004 + i * 0.003), q(0), r * k, vin(c, { cotes: 10, r2: 0.001 })); }); for (const t of [0.22, 0.78]) { const m = (k) => a.map((v, i) => lerp(v, b[i], k)); l.cylindre(m(t - 0.015 / L), m(t + 0.02 / L), r * 1.05, uni('#241713', { cotes: 12 })); } };
  const vent = (l, pts, r, c, k = 0) => { for (let i = 0; i < pts.length - 1; i++) l.cylindre(pts[i], pts[i + 1], r, uni(c, { cotes: 6, bouts: false, pas: 2 })); }; // câbles
  const affiche = (l, r, x, y, z, f, L = 0.72, h = 1.12) => plaque(l, r, x, y, z, L, h, f, { epaisseur: 0.025, cote: C.creme });
  const cadre = (l, x, y, z, L, h, f, r) => { plaque(l, r, x, y, z, L, h, f, { epaisseur: 0.035, cote: '#5a3020' }); };
  const cerceau = (l, x, y, z, r, couleur, plan = 'xy') => { const n = 18, p = (i) => { const a = i / n * 2 * PI; return plan === 'xy' ? [x + Math.cos(a) * r, y + Math.sin(a) * r, z] : plan === 'zy' ? [x, y + Math.sin(a) * r, z + Math.cos(a) * r] : [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }; for (let i = 0; i < n; i++) l.cylindre(p(i), p(i + 1), 0.013, uni(couleur, { cotes: 5, bouts: false })); };
  const extincteur = (l, x, z, a) => ici(l, x, z, a, () => { l.boite([-0.05, 0.98, 0, 0.05, 1.06, 0.05], met(C.nuit)); l.cylindre([0, 0.55, 0.09], [0, 1.02, 0.09], 0.075, uni('#b32d1f', { cotes: 12 })); l.sphere([0, 1.02, 0.09], 0.075, { couche: 'uni', couleur: '#b32d1f', cotes: 10 }); l.boite([-0.04, 1.08, 0.05, 0.04, 1.15, 0.13], uni(NOIR)); l.cylindre([0.04, 1.1, 0.09], [0.11, 0.72, 0.1], 0.012, uni(NOIR, { cotes: 6 })); });

  musculation(); dedale(); reserve(); bureau(); technique(); couloirs(); danse(); foyer(); grandCouloir(); escalier(); jacques();

  // Le voyant de la sortie se reflète d'un bout à l'autre du grand couloir. Le socle ne garde que les huit
  // veilleuses les plus proches : on lui réserve la dernière place tant que le joueur est dans l'axe.
  const sortie = donnees.ilots.find((o) => o.zone === 'couloir-central' && o.position[0] < 1), zc = numero('couloir-central'), u = socle.matieres.uniforms;
  vivants.push((dt, { cam }) => {
    if (!cam || cam.z < 18 || cam.x < 8) return;
    const v = u.zonesLum.value[zc].x; if (v < 0.01) return;
    u.refletsP.value[7].set(...sortie.position, v); u.refletsC.value[7].set(0.35, 1, 0.42, zc);
  });

  // La cuisson rend parfois une lumière très négative sur une facette exactement verticale d'un cylindre penché
  // (geometrie.js, occlusion : inv() perd le signe d'un dy presque nul). On reprend alors la facette voisine.
  let repare = false;
  decorRemis(() => {
    if (repare) return; repare = true;
    socle.racine.traverse((m) => {
      const g = m.geometry?.attributes; if (!g?.lumV) return;
      const faux = (i) => g.lumA.getX(i) < 0 || g.lumB.getX(i) < 0 || g.lumV.getX(i) < 0 || g.lumV.getW(i) < 0;
      for (let i = 0; i < g.lumA.count; i++) {
        if (!faux(i)) continue;
        const j = i && !faux(i - 1) ? i - 1 : i + 1;
        for (const k of ['lumA', 'lumB', 'lumV']) { const n = g[k].itemSize, t = g[k].array; for (let q = 0; q < n; q++) t[i * n + q] = Math.max(0, t[j * n + q] || 0); g[k].needsUpdate = true; }
      }
    });
  });

  decor.update = (dt, c) => { for (const f of vivants) f(dt, c); };
  return decor;

  // --- Musculation ----------------------------------------------------------------------------------------
  function musculation() {
    const l = lot('musculation'), s = socle.lotSol(), h = 3.6;
    // Poutres, fenêtres aveugles, tuyaux
    for (const z of [2.75, 5.5, 8.25]) l.boite([0, 3.24, z - 0.12, 16, h, z + 0.12], { couche: 'plafond', couleur: '#8e5034', pas: 2, faces: ['+z', '-z', '-y'], ech: 2.2 });
    for (const x of [5.3, 10.7]) l.boite([x - 0.09, 3.38, 0, x + 0.09, h, 11], { couche: 'plafond', couleur: '#7d462e', pas: 2, faces: ['+x', '-x', '-y'], ombre: false });
    socle.tuyau(l, [[0, 3.1, 10.82], [16, 3.1, 10.82]], 0.07); socle.tuyau(l, [[15.82, 3.12, 10.8], [15.82, 3.12, 0]], 0.05, C.acier);
    for (const x of [2.6, 8]) { // vitres peintes : derrière, de la terre
      const w = 4.4; l.quad([x - w / 2, 2.3, 0.02], [x + w / 2, 2.3, 0.02], [x + w / 2, 3.1, 0.02], [x - w / 2, 3.1, 0.02], { couche: 'miroir', couleur: '#5a4a3a', bord: false, pas: 1 });
      for (let i = 0; i <= 4; i++) { const p = x - w / 2 + w * i / 4; l.boite([p - 0.03, 2.26, 0, p + 0.03, 3.14, 0.07], met('#3a322f')); } for (const y of [2.24, 3.1]) l.boite([x - w / 2 - 0.05, y, 0, x + w / 2 + 0.05, y + 0.06, 0.09], met('#3a322f'));
    }
    // La grande vague peinte, au sud puis à l'est
    const vague = (P, a, b, y0, y1, n) => { const c = (t) => lerp(y0, y1, doux((t - 0.3) / 0.45)); ['#a5301f', '#dc6a26', '#f0a23a'].forEach((couleur, k) => { for (let i = 0; i < 30; i++) { const t = i / 30, q = (i + 1) / 30, e = 0.27, o = (1 - k) * e; l.quad(P(lerp(a, b, t), c(t) + o - e / 2), P(lerp(a, b, q), c(q) + o - e / 2), P(lerp(a, b, q), c(q) + o + e / 2), P(lerp(a, b, t), c(t) + o + e / 2), { couche: 'beton', couleur, bord: false, normale: n, pas: 0.6 }); } }); };
    vague((x, y) => [x, y, 10.988], 11.9, 4.7, 2.03, 2.76, [0, 0, -1]); vague((x, y) => [x, y, 0.012], 10.6, 16, 2.03, 2.9, [0, 0, 1]);
    // Miroir mort de la référence, derrière la cage : on s'y devine à deux
    l.boite([10.4, 0.5, 0, 13.4, 1.98, 0.03], { ...met('#6a5a48'), par: { '+z': { couche: 'miroir', couleur: '#ffffff', brillant: 2, pas: 0.6 } } });
    affiche(l, 'affiche2', 14.9, 1.75, 0, '+z', 0.9, 1.35); affiche(l, R.haut, 16, 1.75, 5.1, '-x', 0.9, 1.26); affiche(l, 'affiche4', 0, 1.8, 3.4, '+x'); affiche(l, R.haut, 9.4, 1.72, 11, '-z', 0.8, 1.12);
    extincteur(l, 16, 9.2, -T);
    // Tapis de caoutchouc
    for (const [x0, z0, x1, z1] of [[5.9, 3.55, 8.9, 5.7], [9.6, 3.05, 13.2, 5.4], [1.5, 3.6, 4.6, 5.6]]) for (let i = 0; i < 3; i++) { const a = lerp(x0, x1, i / 3), b = lerp(x0, x1, (i + 1) / 3); s.quad([a, 0.012, z1], [b, 0.012, z1], [b, 0.012, z0], [a, 0.012, z0], { couche: 'vinyle', couleur: '#33292a', pas: 1 }); }

    { // Tour à poulies : la barre à bout de bras, et une veste oubliée dessus
      const [x0, , z0, x1, , z1] = boiteDe('tour-poulies'), m = (x0 + x1) / 2; occulter([m - 0.3, 0.1, z0 + 0.1, m + 0.3, 1.3, z0 + 0.45]);
      for (const g of [-0.42, 0.42]) { montant(l, m + g, z0 + 0.14, 2.16, met(NOIR), 0.09); l.cylindre([m + g, 2.14, z0 + 0.14], [m + g * 0.4, 2.15, z1 - 0.35], 0.045, met(NOIR)); l.boite([m + g - 0.05, 0, z0, m + g + 0.05, 0.08, z1 - 0.1], met(NOIR)); l.cylindre([m + g * 0.42, 0.1, z0 + 0.25], [m + g * 0.42, 2.1, z0 + 0.25], 0.013, met(CHROME)); }
      l.boite([m - 0.47, 2.08, z0 + 0.09, m + 0.47, 2.2, z0 + 0.19], met(NOIR)); l.boite([m - 0.21, 2.1, z1 - 0.42, m + 0.21, 2.2, z1 - 0.28], met(NOIR));
      for (let i = 0; i < 13; i++) l.boite([m - 0.24, 0.12 + i * 0.075, z0 + 0.12, m + 0.24, 0.185 + i * 0.075, z0 + 0.38], met(i === 6 ? CUIR : '#3a2e2b'));
      l.cylindre([m - 0.03, 2.06, z1 - 0.35], [m + 0.03, 2.06, z1 - 0.35], 0.09, met(CHROME, { cotes: 14 })); l.cylindre([m, 2.0, z1 - 0.35], [m, 1.86, z1 - 0.35], 0.008, met(CHROME));
      l.cylindre([m - 0.5, 1.86, z1 - 0.35], [m + 0.5, 1.86, z1 - 0.35], 0.016, met(CHROME)); for (const g of [-1, 1]) { l.cylindre([m + g * 0.5, 1.86, z1 - 0.35], [m + g * 0.68, 1.72, z1 - 0.35], 0.022, uni(NOIR)); }
      survetement(l, m, 1.82, z1 - 0.35, 0.12, { couleur: '#6d2a20', bas: true, bras: 0.02 });
      l.boite([m - 0.2, 0.46, z1 - 0.72, m + 0.2, 0.54, z1 - 0.52], vin(CUIR)); montant(l, m, z1 - 0.62, 0.46); rouleau(l, m - 0.3, m + 0.3, 0.74, z0 + 0.52, 0.07);
      for (const g of [-1, 1]) for (let i = 0; i < 2; i++) disqueFonte(l, m + g * (0.72 + i * 0.07), 0.24 + i * 0.02, z0 + 0.3, 0.22);
    }
    { // Banc de développé : barre chargée, rouleaux de cuir (le fusible peut s'y trouver)
      const [x0, , z0, x1, , z1] = boiteDe('banc-muscu'), m = (x0 + x1) / 2; occulter([m - 0.2, 0.3, z0, m + 0.2, 0.5, z1]);
      for (const g of [-0.45, 0.45]) { montant(l, m + g, z0 + 0.2, 1.16); l.boite([m + g - 0.05, 1.1, z0 + 0.14, m + g + 0.05, 1.2, z0 + 0.3], met(NOIR)); l.boite([m + g - 0.05, 0, z0, m + g + 0.05, 0.08, z0 + 0.6], met(NOIR)); }
      barre(l, x0, x1, 1.05, z0 + 0.32, [0.13, 0.2, 0.22]); l.boite([m - 0.15, 0.43, z0 + 0.12, m + 0.15, 0.52, z1 - 0.45], vin(CUIR)); l.boite([m - 0.05, 0.34, z0 + 0.15, m + 0.05, 0.43, z1 - 0.1], met(NOIR));
      for (const z of [z0 + 0.4, z1 - 0.5]) montant(l, m, z, 0.4); l.boite([m - 0.35, 0, z1 - 0.55, m + 0.35, 0.07, z1 - 0.45], met(NOIR));
      l.cylindre([m, 0.36, z1 - 0.4], [m, 1.08, z1 - 0.1], 0.04, met(NOIR)); rouleau(l, m - 0.36, m + 0.36, 1.1, z1 - 0.1, 0.1); rouleau(l, m - 0.3, m + 0.3, 0.34, z1 - 0.12, 0.075);
    }
    { // Cage à squat : dedans, un sac de frappe qu'on a habillé
      const [x0, , z0, x1, h2, z1] = boiteDe('cage-squat'), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2 - 0.05;
      for (const x of [x0 + 0.06, x1 - 0.06]) { for (const z of [z0 + 0.06, z1 - 0.06]) { montant(l, x, z, h2, met(NOIR), 0.09); for (let y = 0.5; y < 2; y += 0.16) l.boite([x - 0.05, y, z - 0.012, x + 0.05, y + 0.025, z + 0.012], uni('#8d8070')); } l.boite([x - 0.04, 0, z0, x + 0.04, 0.08, z1], met(NOIR)); l.boite([x - 0.04, h2 - 0.09, z0, x + 0.04, h2, z1], met(NOIR)); l.boite([x - 0.03, 0.8, z0, x + 0.03, 0.86, z1], met(CUIR)); }
      for (const z of [z0 + 0.05, cz, z1 - 0.05]) l.boite([x0, h2 - 0.08, z - 0.035, x1, h2, z + 0.035], met(NOIR));
      barre(l, x0, x1, 1.32, z1 - 0.12, [0.19, 0.22, 0.22]);
      occulter([cx - 0.2, 0.5, cz - 0.2, cx + 0.2, 1.7, cz + 0.2]); l.cylindre([cx, 0.45, cz], [cx, 1.6, cz], 0.17, vin('#6d2419', { cotes: 14, pas: 0.6 })); l.cylindre([cx, 1.9, cz], [cx, 2.14, cz], 0.012, met(CHROME)); for (const g of [-1, 1]) l.cylindre([cx, 1.9, cz], [cx + g * 0.14, 1.6, cz], 0.008, met(CHROME));
      survetement(l, cx, 1.62, cz + 0.06, 0, { couleur: '#2e3d45', bas: false, bras: 0 }); ici(l, cx, cz, 0, () => l.boite([-0.21, 1.0, -0.19, 0.21, 1.58, 0.1], vin('#2e3d45')));
      l.sphere([cx, 1.77, cz], 0.125, { ...vin('#3d2a24'), cotes: 12, aplati: 1.12 }); l.boite([cx - 0.09, 1.72, cz + 0.08, cx + 0.09, 1.82, cz + 0.13], uni('#0e0706')); // casque de boxe, vide
    }
    { // Râtelier
      const b = boiteDe('rack-halteres'), [x0, , z0, x1, , z1] = b; occulter([0, 0.05, z0 + 0.1, 0.6, 0.9, z1 - 0.1]);
      for (const z of [z0 + 0.03, (z0 + z1) / 2, z1 - 0.03]) { l.boite([0.02, 0, z - 0.03, 0.08, 0.98, z + 0.03], met(ACIER)); l.boite([x1 - 0.08, 0, z - 0.03, x1 - 0.02, 0.98, z + 0.03], met(ACIER)); }
      for (const [y, r] of [[0.22, 0.095], [0.6, 0.075]]) { l.boite([0.02, y - 0.05, z0, x1 - 0.02, y, z1], met('#6d6a64')); for (let z = z0 + 0.2; z < z1 - 0.1; z += 0.265) if (H() < 0.9) { const k = r * (0.85 + H() * 0.2), dz = H() * 0.04; for (const x of [0.13, 0.46]) l.cylindre([x, y + k, z + dz], [x + 0.14, y + k, z + dz], k, uni(NOIR, { cotes: 8 })); l.cylindre([0.2, y + k, z + dz], [0.5, y + k, z + dz], 0.02, met(CHROME, { cotes: 6 })); } }
      l.boite([0.02, 0.95, z0, x1, 0.98, z1], met('#6d6a64')); l.boite([0.1, 0.98, 8.5, 0.5, 1.02, 8.95], vin(C.creme)); l.boite([0.12, 1.02, 8.52, 0.46, 1.05, 8.9], vin('#c9a25e'));
    }
    { // Vélos d'appartement, guidons vers la porte du fond. Celui du milieu a ses pédales à part.
      const [, , z0] = boiteDe('velos'); [5.65, 6.7, 7.75].forEach((x, i) => {
        occulter([x - 0.12, 0.2, z0 + 0.35, x + 0.12, 0.7, z0 + 1.1]);
        for (const z of [z0 + 0.08, z0 + 1.3]) l.boite([x - 0.27, 0, z - 0.04, x + 0.27, 0.07, z + 0.04], met(NOIR)); l.boite([x - 0.035, 0.03, z0 + 0.1, x + 0.035, 0.1, z0 + 1.3], met('#c9b898'));
        l.cylindre([x, 0.1, z0 + 0.45], [x, 0.88, z0 + 0.3], 0.035, met('#c9b898')); l.cylindre([x, 0.1, z0 + 0.95], [x, 1.08, z0 + 1.2], 0.035, met('#c9b898')); l.cylindre([x, 0.45, z0 + 0.4], [x, 0.5, z0 + 1.02], 0.03, met(C.orange));
        l.boite([x - 0.1, 0.88, z0 + 0.14, x + 0.1, 0.95, z0 + 0.42], vin(NOIR)); l.cylindre([x - 0.24, 1.1, z0 + 1.2], [x + 0.24, 1.1, z0 + 1.2], 0.018, met(CHROME)); for (const g of [-1, 1]) l.cylindre([x + g * 0.24, 1.1, z0 + 1.2], [x + g * 0.24, 1.17, z0 + 1.02], 0.024, uni(NOIR));
        l.boite([x - 0.09, 1.1, z0 + 1.2, x + 0.09, 1.2, z0 + 1.28], { ...uni('#3a2a24'), par: { '-z': i === 1 ? { region: 'tableau', emis: [0.7, 0.1] } : { couleur: '#1b0f0c' } } });
        if (i !== 1) roue(l, x, 0.45, z0 + 0.85, i * 1.3);
      });
      socle.repere('velo', (q) => roue(q, 0, 0, 0, 0.4), (m, actif, { dt }) => { m.rotation.x += (actif ? 4.2 : 0) * dt; }, { position: [6.7, 0.45, z0 + 0.85], halo: [6.7, 1.28, 7.42], sonde: [6.7, 0.8, 8] });
      function roue(q, x, y, z, a) { q.avec(new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(a)), () => { q.cylindre([-0.025, 0, 0], [0.025, 0, 0], 0.27, met('#4a3a34', { cotes: 18 })); q.cylindre([-0.03, 0, 0], [0.03, 0, 0], 0.2, uni(C.brique, { cotes: 14 })); q.cylindre([-0.034, 0, 0], [0.034, 0, 0], 0.07, met(CHROME)); q.boite([-0.036, 0.1, -0.02, 0.036, 0.17, 0.02], uni(C.creme)); for (const g of [-1, 1]) { q.boite([g * 0.09 - 0.012, g > 0 ? 0 : -0.17, -0.015, g * 0.09 + 0.012, g > 0 ? 0.17 : 0, 0.015], met(CHROME)); q.boite([g * 0.14 - 0.05, g * 0.17 - 0.015, -0.045, g * 0.14 + 0.05, g * 0.17 + 0.015, 0.045], uni(NOIR)); } q.cylindre([-0.1, 0, 0], [0.1, 0, 0], 0.014, met(CHROME)); }); }
    }
    { // Presse à cuisses
      const [x0, , z0, x1, , z1] = boiteDe('presse'), m = (z0 + z1) / 2; occulter([x0 + 0.2, 0.1, m - 0.4, x1 - 0.2, 0.9, m + 0.4]);
      for (const z of [m - 0.5, m + 0.5]) { l.boite([x0, 0, z - 0.05, x1, 0.1, z + 0.05], met(NOIR)); l.cylindre([x0 + 0.5, 0.2, z], [x1 - 0.1, 1.5, z], 0.045, met(NOIR)); montant(l, x1 - 0.12, z, 1.5); montant(l, x0 + 0.5, z, 0.3); }
      l.cylindre([x1 - 0.12, 1.5, m - 0.55], [x1 - 0.12, 1.5, m + 0.55], 0.04, met(NOIR));
      l.avec(new THREE.Matrix4().makeTranslation(x0 + 0.35, 0.3, m).multiply(new THREE.Matrix4().makeRotationZ(0.95)), () => { l.boite([0, 0, -0.26, 0.95, 0.09, 0.26], vin(CUIR)); l.boite([0.98, 0, -0.14, 1.2, 0.1, 0.14], vin(CUIR)); }); l.boite([x0 + 0.38, 0.24, m - 0.26, x0 + 0.85, 0.33, m + 0.26], vin(CUIR));
      l.avec(new THREE.Matrix4().makeTranslation(x1 - 0.72, 0.98, m).multiply(new THREE.Matrix4().makeRotationZ(0.6)), () => { l.boite([-0.04, -0.12, -0.42, 0.04, 0.42, 0.42], met('#6d6a64')); for (const g of [-1, 1]) for (let i = 0; i < 4; i++) disqueFonte(l, 0.18, 0.05, g * (0.56 + i * 0.065), 0.26 - i * 0.02, 'z'); l.cylindre([0.18, 0.05, -0.85], [0.18, 0.05, 0.85], 0.025, met(CHROME)); });
    }
    { // Armoire à disques, et la cachette
      const b = boiteDe('armoire-muscu'), z = b[2]; l.boite(b, { couche: 'metal', couleur: '#46565c', pas: 0.5 }); vantail(l, b[0] + 0.02, b[0] + 0.57, z, b[4] - 0.05); vantail(l, b[3] - 0.57, b[3] - 0.02, z, b[4] - 0.05);
      for (let i = 0; i < 4; i++) disqueFonte(l, b[0] + 0.4, 2.03 + i * 0.05, 10.62, 0.24 - i * 0.03, 'y'); l.boite([6.4, 2, 10.4, 6.95, 2.26, 10.85], { region: 'carton', ombre: false }); socle.cachette('armoire-muscu', porteTole('#5d7078'));
    }
    // Boîtier d'alarme et batterie de secours
    l.boite([0, 1.95, 1.52, 0.05, 3.6, 1.56], met('#8f2417')); vent(l, [[0.03, 1.1, 1.6], [0.03, 0.4, 1.6], [0.03, 0.4, 4]], 0.012, '#7a2119');
    socle.interaction('boitier-alarme', (q) => q.avec(rot(0, 0, T), () => { q.boite([-0.24, -0.3, -0.05, 0.24, 0.3, 0.09], { ...met('#8f2417'), par: { '+z': { region: R.alarme } } }); q.cylindre([0, 0.34, 0.02], [0, 0.42, 0.02], 0.055, uni('#ff5a30', { cotes: 12, emis: [0.8, 0.2] })); }), null, { sonde: [0.7, 1.5, 1.6] });
    borneVoyant([0.18, 1.86, 1.6], 'musculation', () => (socle.drapeau('alarme') ? '#ffb030' : socle.drapeau('clavier') ? '#ff2a14' : '#400a04'), 0.45, 'boitier');
    l.boite([0, 0.82, 9.85, 0.34, 0.87, 10.55], met(ACIER)); plaque(l, socle.texte('SECOURS', { l: 300, h: 76, taille: 48, fond: '#F3B14C', encre: '#271411' }), 0, 1.72, 10.2, 0.62, 0.16, '+x');
    vent(l, [[0.04, 1.3, 10.3], [0.04, 2.6, 10.3], [0.04, 2.6, 10.9]], 0.018, '#7a2119');
    socle.interaction('batterie', (q) => { q.boite([-0.06, -0.33, -0.27, 0.2, -0.02, 0.27], { ...met('#34424A'), par: { '+x': { couche: 'uni', couleur: '#3f5a35' } } }); for (const g of [-1, 1]) { q.cylindre([0.06, -0.02, g * 0.16], [0.06, 0.04, g * 0.16], 0.03, met(CHROME)); } q.boite([0.2, -0.22, -0.18, 0.206, -0.12, 0.18], uni(C.creme)); },
      null, { sonde: [0.7, 1.2, 10.1] });
    const pinces = socle.nouveauLot(); for (const g of [-1, 1]) { pinces.boite([-0.03, 0, g * 0.16 - 0.04, 0.05, 0.09, g * 0.16 + 0.04], uni(g > 0 ? '#c22f1d' : NOIR)); pinces.cylindre([0.01, 0.08, g * 0.16], [-0.09, 0.32, g * 0.1], 0.014, uni(g > 0 ? '#c22f1d' : NOIR)); }
    const mp = socle.ajouterMaillage(pinces, { eclairage: 'sonde', p: [0.7, 1.3, 10.1] }); let dep = 0;
    socle.surBus('action:tenue', ({ id, progression = 0 }) => { if (id === 'batterie') dep = progression; }); vivants.push(() => { mp.position.set(0.16, 1.2 + (socle.drapeau('batterie') ? 0.25 : dep * 0.08), 10.2); }); decorRemis(() => { dep = 0; });
    for (const [x, z] of [[3, 6.2], [9.4, 7.4], [13.5, 4.2], [6.5, 2.4]]) socle.neon('musculation', x, 3.02, z, 1.8, 'x', { fil: 3.3 });
  }
  function decorRemis(f) { const a = decor.remettre; decor.remettre = () => { a?.(); f(); }; }
  // Voyant commandé par l'état du niveau, et mort quand sa zone est coupée.
  function borneVoyant(p, zone, couleur, taille) { const h = socle.voyant(p, couleur, taille); h.zone = numero(zone); return h; }
  function vantail(l, x0, x1, z, h) { l.boite([x0, 0.05, z - 0.015, x1, h, z], met('#55686f')); for (let i = 0; i < 5; i++) l.boite([x0 + 0.1, h - 0.3 + i * 0.045, z - 0.02, x1 - 0.1, h - 0.28 + i * 0.045, z - 0.014], uni('#1c1210')); l.boite([x1 - 0.08, 0.95, z - 0.045, x1 - 0.05, 1.12, z - 0.01], met(CHROME)); }
  function porteTole(couleur) { return (l, { w, haut }) => { l.boite([0, 0.04, 0, w, haut, 0.022], met(couleur, { pas: 0.4 })); for (let i = 0; i < 6; i++) l.boite([0.1, haut - 0.42 + i * 0.05, 0.02, w - 0.1, haut - 0.395 + i * 0.05, 0.027], uni('#140b09')); l.boite([w - 0.1, 0.95, 0.02, w - 0.06, 1.16, 0.06], met(CHROME)); l.boite([0.12, 1.3, 0.021, w - 0.12, 1.42, 0.026], uni(C.creme)); for (const y of [0.35, 1.55]) l.boite([-0.02, y, 0, 0.03, y + 0.12, 0.035], met(NOIR)); }; }

  // --- Dédale -------------------------------------------------------------------------------------------------
  function dedale() {
    const l = lot('dedale'), tons = ['#5a7886', '#b04430', '#8d9468', '#65889a', '#c87a40'], ton = () => tons[Math.floor(H() * tons.length)];
    const debout = (x, z, h = 1.6 + H() * 0.55) => { const b = [x + (H() - 0.5) * 0.1, h, z + (H() - 0.5) * 0.08]; tapisRoule(l, [x, 0.04, z], b, 0.14 + H() * 0.05, ton(), [[b, 1]]); };
    const couches = (x0, x1, z, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < (i % 2 ? 1 : 2); j++) tapisRoule(l, [x0, 0.24 + i * 0.32, z + (i % 2 ? 0 : (j - 0.5) * 0.38)], [x1, 0.24 + i * 0.32, z + (i % 2 ? 0 : (j - 0.5) * 0.38)], 0.17, ton()); };
    const tasse = (x0, x1, z, h) => { for (let y = 0.05, i = 0; y < h; y += 0.11, i++) l.boite([x0 + H() * 0.06, y, z - 0.38 + H() * 0.05, x1 - H() * 0.06, y + 0.1, z + 0.36 - H() * 0.04], vin(tons[i % 4])); };
    const cages = ['cage-a1', 'cage-a2', 'cage-b1', 'cage-b2', 'cage-b3'].map((id) => { const b = boiteDe(id); cageBasse(b); for (let x = b[0] + 1.6; x < b[3] - 0.8; x += 1.6) for (const z of [b[2], b[5] - 0.05]) l.boite([x - 0.025, 0, z, x + 0.025, b[4], z + 0.05], met('#3f4a4d')); return b; });
    // A1 : tapis debout, une forme, puis la cachette en x = 3
    for (const x of [1.85, 2.2]) { debout(x, 13.2); debout(x + 0.1, 13.65); } debout(2.55, 13.15); couches(3.75, 5.1, 13.35, 4); formeBachee(l, 5.75, 13.5, 1.82, '#746a55'); debout(6.15, 13.2, 1.5);
    socle.cachette('cage-a', porteGrille());
    // A2 : l'équipe au complet, puis des tatamis
    { const y = 1.92, z = 13.62; l.cylindre([8.15, y, z], [11.5, y, z], 0.02, met(CHROME)); for (const x of [8.15, 11.5]) l.cylindre([x, 0.05, z], [x, y, z], 0.02, met(CHROME));
      const pend = (q, x, yy) => { q.cylindre([x, yy, 0], [x, yy - 0.09, 0], 0.006, met(CHROME, { cotes: 5 })); q.cylindre([x - 0.2, yy - 0.14, 0], [x, yy - 0.08, 0], 0.009, boi('#8d5a34', { cotes: 5 })); q.cylindre([x, yy - 0.08, 0], [x + 0.2, yy - 0.14, 0], 0.009, boi('#8d5a34', { cotes: 5 })); };
      let x = 8.3; for (let i = 0; i < 12; i++) { const c = 8.42 + i * 0.262; if (i === 4) { continue; } l.avec(rot(0, z, 0, 0), () => pend(l, c, y)); survetement(l, c, y - 0.1, z, 0.75 + (H() - 0.5) * 0.12, { couleur: '#a23322', bras: 0 }); }
      const px = 8.42 + 4 * 0.262; // le douzième cintre
      socle.repere('survetements', (q) => pend(q, 0, 0), (m, actif, { temps, reduit }) => { m.rotation.z = actif ? Math.sin(temps * 2.6) * (reduit ? 0.12 : 0.34) : 0; }, { position: [px, y, z], halo: [9.47, 1.55, 14.06], sonde: [9.4, 1.4, 14.4] });
      tasse(11.8, 13.1, 13.45, 1.2); bache(l, [11.75, 1.0, 13.0, 13.15, 1.3, 13.9], '#5d5a44'); formeBachee(l, 13.6, 13.45, 1.76, '#5d4a3a'); debout(14.1, 13.2); debout(14.12, 13.7);
    }
    // B1, B2, B3
    tasse(0.1, 1.5, 16.05, 1.5); debout(1.8, 15.85); debout(1.85, 16.25); bache(l, [2.15, 0.1, 15.68, 3.5, 1.45, 16.42], '#4c5347'); for (const x of [3.75, 4.05, 4.36]) debout(x, 15.95);
    couches(6.35, 7.7, 16.05, 5); formeBachee(l, 8.2, 16.05, 1.86, '#6b5f4a'); bache(l, [8.7, 0.1, 15.7, 9.85, 1.1, 16.4], '#6d3a28'); for (const [i, x] of [8.9, 9.25, 9.6].entries()) l.sphere([x, 1.22, 16.02 + i * 0.05], 0.115, { cotes: 9, aplati: 0.7, tour: i });
    debout(11.8, 15.85); debout(11.85, 16.25); debout(12.2, 16.25); couches(13.45, 14.3, 16.05, 4); socle.cachette('cage-b', porteGrille());
    // Bâches tendues entre les cages, au ras de la tête
    const toile2 = (x0, z0, x1, z1, y, c) => { const n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, f = (t) => y - 0.2 * Math.sin(PI * t), P = (t, z) => [lerp(x0, x1, t), f(t), z]; l.quad(P(a, z0), P(b, z0), P(b, z1), P(a, z1), vin(c, { bord: false })); l.quad(P(a, z1), P(b, z1), P(b, z0), P(a, z0), vin(c, { bord: false })); l.quad([lerp(x0, x1, a), f(a) - 0.12 - H() * 0.1, z1], [lerp(x0, x1, b), f(b) - 0.12 - H() * 0.1, z1], P(b, z1), P(a, z1), vin(c, { bord: false })); } };
    toile2(8.4, 13.9, 10.6, 15.7, 2.42, '#5a5444'); toile2(1.8, 11.4, 4.4, 13, 2.45, '#5d4032'); toile2(12.8, 16.4, 15.4, 17.9, 2.42, '#4c5347');
    socle.tuyau(l, [[0, 2.42, 12.05], [16, 2.42, 12.05]], 0.06, '#7a4a34'); socle.tuyau(l, [[15.8, 2.4, 11.4], [15.8, 2.4, 17.9]], 0.09, '#6b5240'); socle.tuyau(l, [[0, 2.46, 17.5], [16, 2.46, 17.5]], 0.05, C.acier);
    for (const [t, x, z, f] of [['A 1', 2.2, 14, '+z'], ['A 2', 13.9, 14, '+z'], ['B 2', 6.8, 15.6, '-z'], ['B 3', 14, 15.6, '-z'], ['B 1', 1.2, 15.6, '-z']]) plaque(l, socle.texte(t, { l: 120, h: 76, taille: 48, fond: '#cbb083', encre: '#271411' }), x, 2.02, z, 0.3, 0.19, f);
    for (const x of [4, 12]) socle.neon('dedale', x, 2.44, 14.8, 1.4, 'x', { mort: false });
    vent(l, [[7.1, 2.6, 14.9], [7.05, 2.3, 14.95]], 0.008, NOIR); l.sphere([7.05, 2.26, 14.95], 0.045, { couche: 'uni', couleur: '#7a6a52', cotes: 8 }); // ampoule morte
  }
  function porteGrille() { // barreaux brique : la seule porte du dédale qui ne soit pas grise
    return (l, { w, haut }) => { const o = met('#a03a24'); for (const x of [0, w - 0.045]) l.boite([x, 0.04, 0, x + 0.045, haut, 0.035], o); for (const y of [0.04, 0.95, haut - 0.05]) l.boite([0, y, 0, w, y + 0.05, 0.035], o); for (let i = 1; i < 6; i++) l.cylindre([w * i / 6, 0.06, 0.016], [w * i / 6, haut - 0.03, 0.016], 0.011, { ...o, cotes: 6 }); l.boite([w - 0.13, 0.98, 0.03, w - 0.03, 1.13, 0.06], met('#d09a3a')); l.boite([0.12, 1.3, 0.03, w - 0.12, 1.46, 0.04], uni(C.creme)); };
  }

  // Montants d'acier, et un grillage sombre : la lampe doit passer dessus sans s'y arrêter.
  function cageBasse(b) {
    const l = lot('dedale'), o = met('#3f4a4d', { pas: 1.4 }), e = 0.05, [x0, , z0, x1, y1, z1] = b;
    for (const x of [x0, x1 - e]) for (const z of [z0, z1 - e]) l.boite([x, 0, z, x + e, y1, z + e], o);
    for (const y of [0.05, 1.05, y1 - e]) { for (const z of [z0, z1 - e]) l.boite([x0, y, z, x1, y + e, z + e], o); for (const x of [x0, x1 - e]) l.boite([x, y, z0, x + e, y + e, z1], o); }
    socle.filets([x0 + 0.02, 0.08, z0 + 0.02, x1 - 0.02, y1 - 0.02, z1 - 0.02], { couleur: '#6b5c50', faces: [...(z0 > 15 ? ['-z', '+z'] : ['+z', '-z']), ...(x0 > 0.1 ? ['-x'] : []), '+x'] });
  }

  // --- Réserve ----------------------------------------------------------------------------------------------------
  function reserve() {
    const l = lot('reserve');
    { const [x0, , z0, x1, , z1] = boiteDe('etagere-reserve');
      for (const x of [x0, (x0 + x1) / 2 - 0.02, x1 - 0.04]) for (const z of [z0, z1 - 0.04]) l.boite([x, 0, z, x + 0.04, 2.2, z + 0.04], met('#66706e'));
      for (const y of [0.1, 0.58, 1.07, 1.6, 2.16]) { l.boite([x0, y, z0, x1, y + 0.03, z1], { couche: 'bois', couleur: '#8f6238', pas: 0.7 }); if (y > 2) continue; for (let x = x0 + 0.08; x < x1 - 0.3;) { const w = 0.24 + H() * 0.26, t = H(); if (y === 1.07 && x > 19.35 && x < 20.1) { x = 20.12; continue; } if (x + w > x1 - 0.05) break; if (t < 0.55) l.boite([x, y + 0.03, z0 + 0.08, x + w, y + 0.2 + H() * 0.2, z1 - 0.1], { region: 'carton', couleur: H() < 0.5 ? '#ffffff' : '#d9b98c', ombre: false }); else if (t < 0.8) for (let k = 0; k < 4; k++) l.boite([x, y + 0.03 + k * 0.065, z0 + 0.12, x + w, y + 0.09 + k * 0.065, z1 - 0.12], vin([C.brique, C.creme, C.petroleClair, C.clair][k])); else l.cylindre([x + 0.12, y + 0.03, z0 + 0.4], [x + 0.12, y + 0.3, z0 + 0.4], 0.1, met('#75805B', { cotes: 12 })); x += w + 0.05; } }
    }
    { const [x0] = boiteDe('caisses'); const k = (b, r = 'carton') => l.boite(b, { region: r }); // en gradins : la cisaille se cache sur la plus basse
      l.boite([x0, 0, 0.32, 23.36, 0.98, 1.1], { couche: 'bois', couleur: '#9a6a3c' }); for (const y of [0.3, 0.64]) l.boite([x0 - 0.012, y, 0.3, 23.372, y + 0.035, 1.112], boi('#6d4326')); k([23.4, 0, 0.02, 24, 0.75, 1.38]); k([23.44, 0.75, 0.1, 23.98, 1.4, 1.2], 'trouves'); k([22.85, 0, 1.12, 23.38, 0.5, 1.4]); k([22.85, 0, 0.02, 23.38, 1.25, 0.3]); }
    // Aux murs : cerceaux, chasubles, fanions
    [['#d9622a', 0.42], ['#e8b23c', 0.38], ['#a83225', 0.34], ['#75805B', 0.4]].forEach(([c, r], i) => cerceau(l, 17.4 + i * 0.05, 1.72 - i * 0.05, 0.03 + i * 0.028, r, c)); l.boite([17.36, 2.1, 0, 17.42, 2.16, 0.18], met(NOIR));
    for (let i = 0; i < 4; i++) survetement(l, 22.9 - i * 0.42 + 0.02, 1.95, 5.86, PI, { couleur: ['#c98a2c', '#75805B', '#c98a2c', '#8a3324'][i], bas: false, bras: 0, sifflet: false }); l.boite([21.4, 1.96, 5.9, 23.2, 2.02, 6], boi('#6d4326'));
    affiche(l, 'affiche3', 23.99, 1.8, 2.6, '-x'); socle.tuyau(l, [[16.4, 2.75, 0.2], [24, 2.75, 0.2]], 0.07); socle.tuyau(l, [[16.42, 2.6, 0.2], [16.42, 2.6, 6]], 0.04, C.acier); plaque(l, 'grille', 21.5, 2.45, 0, 0.7, 0.45, '+z');
    socle.neon('reserve', 20, 2.86, 3.6, 1.4, 'x');
  }

  // --- Bureau des profs ------------------------------------------------------------------------------------------------
  function bureau() {
    const l = lot('bureau'), s = socle.lotSol(), f = vin(FORMICA);
    const feuille = (q, x, y, z, a, k = 1) => ici(q, x, z, a, () => q.quad([-0.105 * k, 0, 0.148 * k], [0.105 * k, 0, 0.148 * k], [0.105 * k, 0, -0.148 * k], [-0.105 * k, 0, -0.148 * k], { region: R.fiche, bord: false }), y);
    { // Grand bureau : formica orange, pieds de tôle, piles
      const b = boiteDe('grand-bureau'), [x0, , z0, x1, h, z1] = b; occulter([x0 + 0.1, 0.72, z0 + 0.3, x1 - 0.1, 0.8, z1]);
      l.boite([x0, h - 0.05, z0 + 0.32, x1, h, z1], { couche: 'vinyle', couleur: FORMICA, pas: 0.4, ombre: false, par: { '+z': uni('#e9d2a4'), '-z': uni('#e9d2a4'), '+x': uni('#e9d2a4'), '-x': uni('#e9d2a4') } });
      for (const [a, c] of [[x0 + 0.05, x0 + 0.6], [x1 - 0.6, x1 - 0.05]]) { l.boite([a, 0.08, z0 + 0.42, c, h - 0.05, z1 - 0.1], { couche: 'metal', couleur: '#46565c' }); for (let i = 0; i < 3; i++) { l.boite([a + 0.03, 0.12 + i * 0.21, z1 - 0.1, c - 0.03, 0.31 + i * 0.21, z1 - 0.085], f); l.boite([a + 0.2, 0.2 + i * 0.21, z1 - 0.085, c - 0.2, 0.23 + i * 0.21, z1 - 0.065], met(CHROME)); } }
      l.boite([x0 + 0.6, 0.3, z0 + 0.5, x1 - 0.6, h - 0.05, z0 + 0.53], f);
      // Fauteuil tourné vers la porte
      l.boite([28.7, 0.44, z0 + 0.02, 29.2, 0.52, z0 + 0.36], vin(NOIR)); l.cylindre([28.95, 0.06, z0 + 0.2], [28.95, 0.44, z0 + 0.2], 0.03, met(CHROME)); l.boite([28.7, 0.06, z0 + 0.03, 29.2, 0.1, z0 + 0.37], met(NOIR));
      // Piles de fiches : la même, des centaines de fois
      for (const [x, z, n] of [[27.7, 2.45, 22], [27.72, 2.8, 14], [28.05, 2.42, 30], [30.25, 2.5, 26], [30.3, 2.9, 11], [29.95, 2.45, 17]]) { for (let i = 0; i < n; i += 3) ici(l, x + (H() - 0.5) * 0.02, z, (H() - 0.5) * 0.16, () => l.boite([-0.105, h + i * 0.009, -0.148, 0.105, h + (i + 3) * 0.009 - 0.002, 0.148], uni(i % 2 ? '#e6d3a8' : '#f3e4c2', { bord: false }))); feuille(l, x, h + (Math.ceil(n / 3) * 3) * 0.009 + 0.002, z, (H() - 0.5) * 0.2); }
      for (const [x, z, a] of [[28.55, 2.92, 0.3], [29.55, 2.9, -0.25], [29.62, 2.5, 0.15]]) feuille(l, x, h + 0.004, z, a);
      // Machine à écrire, téléphone, tasse
      ici(l, 28.62, 2.42, PI, () => { l.boite([-0.19, h, -0.16, 0.19, h + 0.1, 0.17], met('#7d8a5a')); l.cylindre([-0.22, h + 0.14, -0.08], [0.22, h + 0.14, -0.08], 0.03, uni(NOIR)); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) l.boite([-0.16 + i * 0.036, h + 0.1, 0 + j * 0.05, -0.135 + i * 0.036, h + 0.115, 0.03 + j * 0.05], uni('#e8d9b8', { bord: false })); l.quad([-0.11, h + 0.14, -0.1], [0.11, h + 0.14, -0.1], [0.11, h + 0.36, -0.15], [-0.11, h + 0.36, -0.15], { region: R.fiche }); l.quad([0.11, h + 0.14, -0.1], [-0.11, h + 0.14, -0.1], [-0.11, h + 0.36, -0.15], [0.11, h + 0.36, -0.15], uni('#e6d3a8')); });
      ici(l, 29.42, 2.62, 0.2, () => { l.boite([-0.11, h, -0.1, 0.11, h + 0.07, 0.1], uni('#8a2c1c')); l.cylindre([0, h + 0.07, 0.02], [0, h + 0.085, 0.02], 0.065, uni(C.creme, { cotes: 14 })); l.boite([-0.14, h + 0.1, -0.09, 0.14, h + 0.135, -0.05], uni('#8a2c1c')); for (const g of [-0.12, 0.12]) l.boite([g - 0.03, h + 0.07, -0.1, g + 0.03, h + 0.12, -0.04], uni('#8a2c1c')); });
      l.cylindre([30, h, 2.95], [30, h + 0.09, 2.95], 0.038, uni('#d8c8a4', { cotes: 10 }));
      // Lampe de bureau : c'est elle, la veilleuse
      l.cylindre([29, h, 2.42], [29, h + 0.025, 2.42], 0.1, met(NOIR, { cotes: 14 })); l.cylindre([29, h + 0.02, 2.42], [28.96, 1.28, 2.36], 0.012, met(CHROME)); l.cylindre([28.96, 1.28, 2.36], [29, 1.5, 2.5], 0.012, met(CHROME)); l.cylindre([29, 1.42, 2.5], [29, 1.53, 2.5], 0.13, uni('#c84a1e', { r2: 0.05, cotes: 14, emis: [0.5, 0] })); l.cylindre([29, 1.4, 2.5], [29, 1.42, 2.5], 0.12, uni('#ffe2ae', { cotes: 14, emis: [2.2, 0] }));
    }
    socle.interaction('interphone', (q) => { q.boite([-0.19, -0.15, -0.13, 0.19, -0.05, 0.1], met('#46565c', { })); q.quad([-0.19, -0.05, 0.1], [0.19, -0.05, 0.1], [0.19, 0.03, -0.13], [-0.19, 0.03, -0.13], met('#e0cfa6')); for (let i = 0; i < 6; i++) ici(q, -0.02 + (i % 3) * 0.07, -0.005 - Math.floor(i / 3) * 0.075, 0, () => q.boite([-0.022, -0.02 - Math.floor(i / 3) * 0.02, -0.022, 0.022, 0.028 - Math.floor(i / 3) * 0.026, 0.022], uni(i === 4 ? '#e23a1c' : '#54201B', { emis: i === 4 ? [0.7, 0] : [0, 0] }))); q.cylindre([-0.12, -0.03, -0.02], [-0.12, 0.018, -0.03], 0.05, uni(NOIR, { cotes: 12 })); q.cylindre([-0.16, 0, -0.1], [-0.2, 0.24, -0.14], 0.006, met(CHROME)); q.sphere([-0.2, 0.25, -0.14], 0.022, { couche: 'uni', couleur: NOIR, cotes: 8 }); }, null, { position: [29, 0.95, 3.02], sonde: [29, 1.2, 3.5] });
    borneVoyant([29.17, 1.0, 3.04], 'bureau', () => (socle.contexte.etat?.lumieres?.bureau === 0 ? '#000000' : '#ff5a20'), 0.16);
    { const b = boiteDe('classeurs'), n = 4, w = (b[3] - b[0]) / n; l.boite(b, { couche: 'metal', couleur: '#5b6256', pas: 0.5 }); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const ouvert = i === 2 && j === 1 ? 0.16 : 0, x = b[0] + i * w; l.boite([x + 0.03, 0.05 + j * 0.385, b[5], x + w - 0.03, 0.41 + j * 0.385, b[5] + 0.015 + ouvert * 0], met('#6d7466')); l.boite([x + 0.17, 0.3 + j * 0.385, b[5] + 0.015, x + w - 0.17, 0.33 + j * 0.385, b[5] + 0.04], met(CHROME)); l.boite([x + 0.2, 0.2 + j * 0.385, b[5] + 0.015, x + w - 0.2, 0.27 + j * 0.385, b[5] + 0.02], uni(C.creme)); } l.boite([24.4, 1.6, 0.1, 24.9, 1.86, 0.5], { region: 'carton', ombre: false }); for (let i = 0; i < 7; i++) l.boite([26.05 + i * 0.065, 1.6, 0.12, 26.105 + i * 0.065, 1.92, 0.42], uni([C.brique, C.petrole, C.creme, C.clair][i % 4])); }
    { // Photocopieuse, façade vers la pièce
      const b = boiteDe('photocopieuse'), [x0, , z0, x1, , z1] = b; l.boite([x0, 0, z0, x1, 0.95, z1], { couche: 'metal', couleur: '#cdb88f', pas: 0.4, par: { '-z': { couche: 'metal', couleur: '#46565c' } } }); l.boite([x0, 0.95, z0 + 0.1, x1, 1.16, z1], { couche: 'metal', couleur: '#d9c49a', pas: 0.4 }); l.boite([x0 + 0.3, 1.16, z0 + 0.25, x1 - 0.06, 1.2, z1 - 0.05], met('#54463c'));
      l.boite([x0 + 0.34, 1.12, z0 + 0.09, x1 - 0.1, 1.15, z0 + 0.102], uni('#d9ffe0', { emis: [2.6, 0] })); l.boite([x0 + 0.06, 1.0, z0 + 0.085, x0 + 0.28, 1.1, z0 + 0.1], { ...uni('#1b0f0c'), par: { '-z': { region: 'tableau', emis: [0.6, 0] } } });
      l.boite([x0 + 0.36, 0.84, z0 - 0.3, x1 - 0.36, 0.86, z0 + 0.05], met('#46565c')); for (let i = 0; i < 6; i++) feuille(l, 32.1 + (H() - 0.5) * 0.05, 0.866 + i * 0.006, z0 - 0.12, PI + (H() - 0.5) * 0.3); for (const y of [0.1, 0.36, 0.6]) l.boite([x0 + 0.08, y, z0 - 0.012, x1 - 0.08, y + 0.2, z0], met('#cdb88f'));
      const lueur = socle.halo([32.1, 1.13, 5.02], '#bfe8b0', 0.9, 0.4); lueur.zone = numero('bureau'); let t = 0; vivants.push((dt, { reduit }) => { t += dt; const k = (t % 3.4) / 3.4; lueur.position.x = reduit ? 32.1 : lerp(31.75, 32.45, k < 0.5 ? k * 2 : 2 - k * 2); }); // le chariot de lecture va et vient
      let sort = 0; socle.repere('photocopieuse', (q) => { q.quad([0.105, 0, -0.148], [-0.105, 0, -0.148], [-0.105, 0, 0.148], [0.105, 0, 0.148], { region: R.fiche }); }, (m, actif, { dt, reduit }) => { m.visible = actif; if (!actif) return; sort = (sort + dt / (reduit ? 4 : 2.2)) % 1; const k = Math.min(1, sort * 1.6); m.position.set(32.1, 0.93 - 0.035 * k * k, 5.13 - k * 0.3); m.rotation.x = -0.25 * (1 - k) * 0 + 0.1; }, { position: [32.1, 0.93, 5], halo: [32.1, 1.28, 5.05], sonde: [32.1, 1.2, 4.5] });
      for (let i = 0; i < 26; i++) { const r = 0.25 + H() * H() * 2.2, a = -T + (H() - 0.5) * 2.6; const x = 32 + Math.cos(a) * r * 0.9, z = 4.75 + Math.sin(a) * r; if (x < 32.85 && x > 28) feuille(s, x, 0.008 + i * 0.0006, z, H() * 6.3); }
    }
    cadre(l, 24.3, 1.52, 2.6, 0.86, 0.6, '+x', R.photo); affiche(l, R.haut, 28.95, 1.92, 0, '+z', 0.86, 1.2); affiche(l, 'affiche1', 31.8, 1.85, 0, '+z'); affiche(l, 'affiche4', 30.4, 1.85, 6, '-z');
    plaque(l, socle.texte('ENCORE UNE', { l: 330, h: 90, taille: 50, fond: '#271411', encre: '#e8d9b8', cadre: false }), 26, 2.02, 6, 1.15, 0.32, '-z', { cote: '#8a5a34' });
    ici(l, 27.55, 0, 0, () => { l.cylindre([0, 0, 0], [0, 0, 0.05], 0.2, uni('#54201B', { cotes: 20 })); l.cylindre([0, 0, 0.05], [0, 0, 0.056], 0.175, uni('#f0dfb6', { cotes: 20 })); l.boite([-0.008, 0, 0.056, 0.008, 0.13, 0.062], uni(NOIR)); l.boite([-0.09, -0.006, 0.056, 0, 0.006, 0.062], uni(NOIR)); }, 2.3); // l'horloge s'est arrêtée à neuf heures
    { const y = 1.75; l.boite([24.3, y, 3.02, 24.32, y + 0.05, 3.7], boi('#6d4326')); survetement(l, 24.45, y - 0.02, 3.36, T, { couleur: '#8a2c1c', bas: true }); } // celui du coach, à sa patère
    socle.neon('bureau', 29, 2.86, 3, 1.6, 'x'); plaque(l, 'grille', 25.4, 2.4, 0, 0.7, 0.45, '+z');
  }

  // --- Local technique ----------------------------------------------------------------------------------------------------
  function technique() {
    const l = lot('technique');
    { const b = boiteDe('armoire-elec'), [x0, , z0, x1, h, z1] = b, m = 2.7; l.boite(b, { couche: 'metal', couleur: '#5b6256', pas: 0.5 });
      for (const [a, c, o] of [[z0 + 0.03, 2.22, 0], [3.2, z1 - 0.03, 1]]) { l.boite([x0 - 0.015, 0.1, a, x0, h - 0.08, c], met('#6d7466')); for (let i = 0; i < 7; i++) l.boite([x0 - 0.02, 0.25 + i * 0.05, a + 0.12, x0 - 0.013, 0.275 + i * 0.05, c - 0.12], uni('#1c1210')); l.boite([x0 - 0.05, 1.05, o ? a + 0.06 : c - 0.1, x0 - 0.01, 1.2, o ? a + 0.1 : c - 0.06], met(CHROME)); plaque(l, R.danger, x0 - 0.015, 1.62, (a + c) / 2, 0.34, 0.34, '-x', { epaisseur: 0.008 }); }
      l.quad([x0 - 0.006, 0.95, 2.25], [x0 - 0.006, 0.95, 3.17], [x0 - 0.006, 1.76, 3.17], [x0 - 0.006, 1.76, 2.25], { region: R.armoire }); // porte ouverte : rangées de fusibles, une case vide
      l.avec(rot(x0, 3.19, -T - 0.25), () => l.boite([0, 0.85, 0, 0.5, 1.85, 0.02], met('#6d7466')));
      l.boite([x0 - 0.1, 1.92, 2.6, x0, 2.08, 2.8], uni('#c03018', { emis: [2.4, 0] })); l.boite([x0 - 0.12, 1.88, 2.56, x0, 1.93, 2.84], met(NOIR));
      for (let i = 0; i < 6; i++) { const z = 1.75 + i * 0.38; l.cylindre([39.3, h, z], [39.3, 3, z], 0.035 + (i % 3) * 0.012, met(['#7a4a34', '#3f4a4d', '#8a8272'][i % 3])); }
      vent(l, [[38.79, 0.94, 2.55], [38.7, 0.5, 2.5], [38.55, 0.02, 2.45]], 0.02, NOIR); }
    // Câble principal : entier, puis pendant, sectionné
    const cable = (y0, dy, q) => { q.cylindre([0, y0, 0], [0, y0 + dy, 0], 0.045, uni('#9c2c1c', { cotes: 10, pas: 0.4 })); }, gaine = socle.nouveauLot(), coupe = socle.nouveauLot();
    cable(0.35, 1.9, gaine); for (const y of [0.5, 0.95, 1.7, 2.1]) gaine.cylindre([0, y, 0], [0, y + 0.05, 0], 0.055, met(CHROME)); gaine.cylindre([0, 1.28, 0], [0, 1.44, 0], 0.028, met('#d08a4a')); coupe.cylindre([0, 1.75, 0], [0, 2.25, 0], 0.045, uni('#9c2c1c', { cotes: 10 })); coupe.cylindre([0, 1.75, 0], [0.02, 1.62, 0.02], 0.02, met('#d08a4a')); coupe.cylindre([0, 0.35, 0], [0, 0.9, 0], 0.045, uni('#9c2c1c', { cotes: 10 })); coupe.cylindre([0, 0.9, 0], [-0.22, 0.72, 0.1], 0.045, uni('#9c2c1c', { cotes: 10 })); coupe.cylindre([-0.22, 0.72, 0.1], [-0.3, 0.62, 0.13], 0.02, met('#d08a4a'));
    const entier = socle.ajouterMaillage(gaine, { eclairage: 'sonde', p: [38.3, 1.3, 2.3] }), tranche = socle.ajouterMaillage(coupe, { eclairage: 'sonde', p: [38.3, 1.3, 2.3] }); for (const m of [entier, tranche]) m.position.set(38.73, 0, 2.23); vivants.push(() => { tranche.visible = socle.drapeau('noir'); entier.visible = !tranche.visible; });
    // Fusible du clavier, une fois posé
    const lf = socle.nouveauLot(); socle.MODELES.fusible(lf); const fus = socle.ajouterMaillage(lf, { eclairage: 'sonde', p: [38.4, 1.4, 2.7] }); fus.rotation.set(0, 0, 0); fus.position.set(38.74, 1.42, 2.74); vivants.push(() => { fus.visible = socle.drapeau('clavier'); });
    borneVoyant([38.72, 1.82, 2.4], 'technique', () => (socle.drapeau('clavier') ? '#5fdc4c' : '#ff2a14'), 0.2);
    { // Groupe de ventilation : tambour, courroie, grille
      const b = boiteDe('groupe'), [x0, , z0, x1, h, z1] = b; l.boite([x0, 0, z0, x1, 0.18, z1], { couche: 'beton', couleur: '#8a7f70' }); l.boite([x0, 0.18, z0 + 0.1, x1 - 0.05, 1.3, z1], { couche: 'metal', couleur: '#5d7078', pas: 0.5 }); l.boite([x0, 1.3, z0 + 0.4, x1 - 0.5, h, z1], { couche: 'metal', couleur: '#4c5c63', pas: 0.5 });
      plaque(l, 'grille', 34, 0.75, z0 + 0.1, 0.9, 0.7, '-z'); for (const y of [0.3, 1.2]) for (const z of [z0 + 0.2, z1 - 0.1]) l.sphere([x1 - 0.05, y, z], 0.02, { couche: 'metal', couleur: CHROME, cotes: 6 }); l.cylindre([33.9, h, 5.4], [33.9, 3, 5.4], 0.24, met('#8d7a64', { cotes: 14 })); l.cylindre([34.75, 1.3, 4.6], [34.75, 1.62, 4.6], 0.03, met('#a8603a')); l.cylindre([34.75, 1.62, 4.6], [34.75, 1.64, 4.6], 0.1, uni(C.brique, { cotes: 12 })); }
    // Compteur à disque : il tourne à l'envers
    l.boite([34.95, 0.92, 4.8, 35.03, 1.48, 5.2], met('#3a2e2b')); plaque(l, R.disque, 35.03, 1.2, 5, 0.34, 0.42, '+x', { epaisseur: 0.012 });
    socle.repere('compteur', (q) => { q.cylindre([0, -0.006, 0], [0, 0.006, 0], 0.11, met('#d6cfc0', { cotes: 20 })); q.boite([0.07, -0.01, -0.02, 0.112, 0.01, 0.02], uni('#c22f1d')); }, (m, actif, { dt }) => { m.rotation.y += dt * (actif ? 5 : 0.4); }, { position: [35.0, 1.19, 5], halo: [35.12, 1.3, 5], sonde: [35.6, 1.2, 5] });
    for (const [y, z, r, c] of [[2.72, 0.2, 0.09, '#a8603a'], [2.5, 0.16, 0.05, C.acier], [2.82, 0.5, 0.06, '#6c7a5c']]) socle.tuyau(l, [[33.3, y, z], [40, y, z]], r, c);
    for (let i = 0; i < 5; i++) vent(l, [[35 + i * 0.08, 2.93 - i * 0.02, 0.6], [35.1 + i * 0.08, 2.8 - (i % 3) * 0.08, 3], [35 + i * 0.08, 2.93, 5.9]], 0.016, ['#7a2119', NOIR, '#5c5a48'][i % 3]);
    plaque(l, R.danger, 36.8, 1.7, 0, 0.5, 0.5, '+z'); plaque(l, 'disjoncteur', 35.3, 1.5, 0, 0.55, 0.76, '+z', { epaisseur: 0.1, cote: '#5b6256' }); extincteur(l, 38.2, 6, PI); socle.neon('technique', 36.6, 2.86, 3.4, 1.4, 'x');
  }

  // --- Couloirs nord et est ----------------------------------------------------------------------------------------------------
  function couloirs() {
    const n = lot('couloir-nord'), e = lot('couloir-est');
    { const b = boiteDe('placard-nord'); socle.casiers(b, { beants: 0, faces: ['-z'] }); n.boite([30.1, 2, 7.98, 30.7, 2.3, 8.4], { region: 'carton', ombre: false }); n.boite([30.9, 2, 8, 31.4, 2.18, 8.4], { region: 'carton', ombre: false }); }
    for (const [z, y, r, c] of [[6.46, 2.6, 0.09, '#a8603a'], [6.44, 2.4, 0.05, C.acier], [8.36, 2.62, 0.06, '#6c7a5c']]) socle.tuyau(n, [[16.3, y, z], [40, y, z]], r, c);
    for (const x of [21, 26, 32.6, 39.6]) n.boite([x - 0.09, 2.52, 6.3, x + 0.09, 2.8, 8.5], { couche: 'beton', couleur: '#8d7763', pas: 1.2 });
    affiche(n, 'affiche3', 23, 1.75, 6.3, '+z'); affiche(n, R.haut, 25.2, 1.72, 8.5, '-z', 0.8, 1.12); affiche(n, 'affiche2', 35.2, 1.75, 6.3, '+z'); affiche(n, 'affiche1', 21.4, 1.75, 8.5, '-z'); extincteur(n, 29.4, 8.5, PI); plaque(n, 'grille', 33, 0.5, 6.3, 0.7, 0.45, '+z');
    for (const x of [18.6, 24, 29.4, 35.4]) socle.neon('couloir-nord', x, 2.66, 7.4, 1.4, 'x');
    for (const [x, y, r, c] of [[33.46, 2.6, 0.09, '#a8603a'], [33.44, 2.38, 0.05, C.acier], [35.36, 2.6, 0.06, '#6c7a5c']]) socle.tuyau(e, [[x, y, 8.8], [x, y, 18]], r, c);
    affiche(e, R.haut, 33.3, 1.75, 12, '+x', 0.8, 1.12); affiche(e, 'affiche4', 35.5, 1.75, 15, '-x'); plaque(e, 'grille', 35.5, 0.5, 9.8, 0.7, 0.45, '-x'); for (const z of [11, 15.6]) { socle.neon('couloir-est', 34.4, 2.66, z, 1.4, 'z'); e.boite([33.3, 2.52, z + 1.4, 35.5, 2.8, z + 1.58], { couche: 'beton', couleur: '#8d7763', pas: 1.2 }); }
    ici(e, 33.3, 16.9, T, () => { e.boite([-0.25, 1.1, 0, 0.25, 1.75, 0.03], boi('#c08c54')); for (const [x, y, a] of [[-0.1, 1.5, 0.1], [0.12, 1.42, -0.15], [-0.05, 1.27, -0.05]]) e.quad([x - 0.07, y - 0.1, 0.034 + a * 0.01], [x + 0.07, y - 0.1 + a * 0.1, 0.034], [x + 0.07, y + 0.1, 0.034], [x - 0.07, y + 0.1, 0.034], { region: R.fiche }); });
  }

  // --- Salle aux miroirs -----------------------------------------------------------------------------------------------------------
  function danse() {
    const l = lot('danse'), h = 3.6;
    for (const id of ['miroir-a', 'miroir-b', 'miroir-c']) { const b = boiteDe(id); socle.miroir(b); for (const z of [b[2], b[5]]) l.boite([b[0] - 0.03, 0.08, z - 0.035, b[3] + 0.03, b[4] + 0.04, z + 0.035], boi('#6d3a24')); l.boite([b[0] - 0.03, b[4], b[2], b[3] + 0.03, b[4] + 0.05, b[5]], boi('#6d3a24')); }
    { // Barre, et le mur de miroirs derrière
      const [x0, , z0, x1] = boiteDe('barre'); l.boite([x0, 0.28, z0, x1, 2.5, z0 + 0.02], { ...boi('#5a3020'), faces: ['+z', '+y', '+x', '-x'], par: { '+z': null } }); const n = 5; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); l.quad([a + 0.03, 0.3, z0 + 0.02], [b - 0.03, 0.3, z0 + 0.02], [b - 0.03, 2.48, z0 + 0.02], [a + 0.03, 2.48, z0 + 0.02], { couche: 'miroir', couleur: i === 3 ? '#8d8478' : '#ffffff', brillant: 2, pas: 0.7, decalage: i * 0.37 }); l.boite([b - 0.03, 0.28, z0, b + 0.03, 2.5, z0 + 0.03], boi('#6d3a24')); }
      l.cylindre([x0, 1.05, z0 + 0.3], [x1, 1.05, z0 + 0.3], 0.03, boi('#d08a4a', { cotes: 10, pas: 0.7 })); for (let x = x0 + 0.4; x < x1; x += 1.55) { l.cylindre([x, 1.02, z0 + 0.3], [x, 0.92, z0 + 0.02], 0.018, met(CHROME)); l.cylindre([x, 0.92, z0 + 0.02], [x, 0.92, z0 + 0.04], 0.05, met(CHROME)); }
      l.cylindre([x0 + 2.05, 1.08, z0 + 0.3], [x0 + 2.05, 0.55, z0 + 0.36], 0.05, vin(C.creme, { r2: 0.1, cotes: 8 })); }
    { const b = boiteDe('armoire-danse'); l.boite(b, { couche: 'bois', couleur: '#8a4a2a', pas: 0.5 }); l.boite([b[0] - 0.02, b[4] - 0.05, b[2], b[3] + 0.02, b[4], b[5] + 0.02], boi('#5a2e1c')); for (const x of [b[0] + 0.04, b[3] - 0.48]) l.boite([x, 0.1, b[5], x + 0.44, b[4] - 0.1, b[5] + 0.015], boi('#a55c32'));
      [['#e8b23c', 0.34], ['#a83225', 0.3], ['#75805B', 0.27]].forEach(([c, r], i) => cerceau(l, 20.8, 2.02 + i * 0.03, 9.15, r, c, 'xz')); cerceau(l, 20.18, 0.62, 9.56, 0.5, '#d9622a'); // un cerceau dépasse
      socle.cachette('armoire-danse', (q, { w, haut }) => { q.boite([0, 0.06, 0, w, haut, 0.025], boi('#a55c32')); q.boite([0.08, 0.2, 0.024, w - 0.08, 0.85, 0.032], boi('#8a4a2a')); q.boite([0.08, 1, 0.024, w - 0.08, haut - 0.15, 0.032], boi('#8a4a2a')); q.sphere([w - 0.05, 0.93, 0.045], 0.024, { couche: 'uni', couleur: '#e8b23c', cotes: 8 }); }); }
    { // Piano droit, fermé. Le tabouret est tiré.
      const [x0, , z0, x1, h2, z1] = boiteDe('piano'), n = '#4a2318', o = { couche: 'bois', couleur: n, pas: 0.5 }; l.boite([x0, 0, z1 - 0.62, x1, h2 - 0.04, z1], o); l.boite([x0 - 0.02, h2 - 0.04, z1 - 0.66, x1 + 0.02, h2, z1], { ...o, couleur: '#5d2c1e', ombre: false });
      l.boite([x0 + 0.05, 0.62, z1 - 0.92, x1 - 0.05, 0.74, z1 - 0.62], { ...o, ombre: false }); l.boite([x0 + 0.05, 0.74, z1 - 0.9, x1 - 0.05, 0.79, z1 - 0.62], boi('#6d3524')); for (const x of [x0 + 0.08, x1 - 0.18]) l.boite([x, 0, z1 - 0.9, x + 0.1, 0.62, z1 - 0.8], boi(n)); l.boite([x0 + 0.25, 0.9, z1 - 0.64, x1 - 0.25, 1.28, z1 - 0.62], boi('#6d3524')); for (const x of [31.38, 31.56]) l.boite([x, 0.04, z1 - 0.74, x + 0.06, 0.07, z1 - 0.62], met('#d09a3a'));
      l.boite([31.2, 0.42, z0 + 0.02, 31.8, 0.5, z0 + 0.36], vin(CUIR)); for (const x of [31.24, 31.72]) for (const z of [z0 + 0.05, z0 + 0.3]) l.boite([x, 0, z, x + 0.04, 0.42, z + 0.04], boi(n));
      l.cylindre([30.9, h2, z1 - 0.3], [30.9, h2 + 0.24, z1 - 0.3], 0.09, boi('#8a4a2a', { r2: 0.035, cotes: 4 })); l.cylindre([30.9, h2 + 0.03, z1 - 0.38], [30.97, h2 + 0.23, z1 - 0.37], 0.005, met(CHROME)); l.boite([31.7, h2, z1 - 0.42, 32.1, h2 + 0.04, z1 - 0.15], uni(C.creme)); }
    { // Rideau sud, qui ne touche pas tout à fait le sol. Des baskets dessous. Vides, évidemment.
      const x0 = 26, x1 = 30.3, y0 = 0.13, y1 = 2.36, n = 44, p = (i) => [lerp(x0, x1, i / n), 17.91 + (i % 2 ? -0.045 : 0.03) - 0.05 * Math.exp(-((lerp(x0, x1, i / n) - 28.55) ** 2) * 9)]; for (let i = 0; i < n; i++) { const a = p(i + 1), b = p(i); l.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], uni('#7d2418', { bord: false, pas: 0.7 })); } l.cylindre([x0 - 0.1, y1 + 0.03, 17.9], [x1 + 0.1, y1 + 0.03, 17.9], 0.022, met('#d09a3a')); for (const x of [x0 - 0.1, x1 + 0.1]) l.sphere([x, y1 + 0.03, 17.9], 0.045, { couche: 'metal', couleur: '#d09a3a', cotes: 8 });
      ici(l, 28.55, 17.87, T, () => socle.MODELES.baskets(l)); }
    for (const x of [19.8, 23.6, 27.4, 31.2]) l.boite([x - 0.12, 3.28, 8.8, x + 0.12, h, 18], { couche: 'plafond', couleur: '#7d462e', pas: 2, faces: ['+x', '-x', '-y'], ech: 2.2 });
    { const c = [24.9, 2.95, 13]; l.cylindre([c[0], 3.12, c[2]], [c[0], h, c[2]], 0.008, met(CHROME)); l.sphere(c, 0.2, { couche: 'miroir', couleur: '#ffffff', cotes: 16 }); } // boule à facettes éteinte
    affiche(l, 'affiche3', 16.3, 1.9, 12, '+x', 0.9, 1.35); affiche(l, R.haut, 16.3, 1.9, 9.9, '+x', 0.9, 1.26); affiche(l, 'affiche1', 21.8, 1.9, 18, '-z', 0.9, 1.35); affiche(l, 'affiche2', 33, 1.9, 11.4, '-x', 0.9, 1.35); plaque(l, socle.texte('CORRIGE TA POSTURE', { l: 430, h: 60, taille: 38, fond: '#e8d9b8', encre: '#54201B' }), 27.5, 2.72, 8.8, 1.9, 0.26, '+z');
    for (const [x, z] of [[19, 13.4], [23.4, 13.4], [27.4, 13.4], [31.2, 13.4]]) socle.neon('danse', x, 3.08, z, 1.8, 'z', { fil: 3.6 });
    // La tache : elle suit, avec un peu de retard. Aucun reflet calculé.
    const tache = () => { const q = socle.nouveauLot(); q.quad([-0.42, -0.86, 0], [0.42, -0.86, 0], [0.42, 0.86, 0], [-0.42, 0.86, 0], { region: R.tache, bord: false, pas: 0.6 }); return q; };
    const surPied = socle.ajouterMaillage(tache(), { eclairage: 'sonde', p: [21.6, 1.3, 12.8], ajoure: true, ombre: false }), auMur = socle.ajouterMaillage(tache(), { eclairage: 'sonde', p: [27, 1.3, 9.4], ajoure: true, ombre: false }); let z = 12.8, x = 27;
    auMur.position.set(27, 1.18, 8.834); vivants.push((dt, { cam }) => { if (!cam) return; const k = 1 - Math.exp(-dt / 0.8), cote = cam.x > 21.1 ? 1 : -1; z += (borne(cam.z, 11.95, 13.55) - z) * k; x += (borne(cam.x, 24.5, 30.5) - x) * k; surPied.position.set(cote > 0 ? 21.212 : 20.988, 1.05, z); surPied.rotation.y = cote * T; auMur.position.x = x; });
    socle.repere('miroir', null, null, { halo: [21.3, 1.5, 12.8] });
  }

  // --- Foyer -------------------------------------------------------------------------------------------------------------------------
  function foyer() {
    const l = lot('foyer');
    { const b = boiteDe('vitrine'), [x0, , z0, x1, h, z1] = b, o = boi('#7a3a22'); l.boite([x0, 0, z0, x1, 0.55, z1], { couche: 'bois', couleur: '#8a4426' }); l.boite([x1 - 0.03, 0.55, z0, x1, h, z1], uni('#c98a48', { emis: [0.22, 0.1], pas: 0.5 })); l.boite([x0, h - 0.1, z0, x1, h, z1], o); l.boite([x0 + 0.06, h - 0.13, z0 + 0.05, x1 - 0.04, h - 0.1, z1 - 0.05], uni('#fff0cc', { emis: [2.6, 0.2] }));
      for (const z of [z0, z0 + 0.98, z1 - 1.02, z1 - 0.05]) l.boite([x0, 0.55, z, x0 + 0.05, h - 0.1, z + 0.05], o); for (const z of [z0, z1 - 0.03]) l.boite([x0, 0.55, z, x1, h - 0.1, z + 0.03], o); for (const y of [0.98, 1.42]) l.boite([x0 + 0.07, y, z0, x1, y + 0.02, z1], uni('#d8a860', { emis: [0.25, 0.1] }));
      const coupe = (x, y, z, k, c) => { const m = met(c, { cotes: 10 }); l.boite([x - 0.05 * k, y, z - 0.05 * k, x + 0.05 * k, y + 0.05 * k, z + 0.05 * k], uni('#3a2016')); l.cylindre([x, y + 0.05 * k, z], [x, y + 0.15 * k, z], 0.02 * k, m); l.cylindre([x, y + 0.14 * k, z], [x, y + 0.31 * k, z], 0.035 * k, { ...m, r2: 0.085 * k }); for (const g of [-1, 1]) l.cylindre([x, y + 0.28 * k, z + g * 0.08 * k], [x, y + 0.18 * k, z + g * 0.12 * k], 0.01 * k, { ...m, cotes: 5 }); };
      for (const [i, y] of [0.55, 1.0, 1.44].entries()) for (let j = 0; j < 9; j++) { const z = z0 + 0.2 + j * 0.325; if (i === 1 && j === 5) { coupe(39.5, y, 11.86, 1.18, '#f0b23c'); plaque(l, socle.texte('1978', { l: 120, h: 70, taille: 46, fond: '#F3D7A0', encre: '#A83225' }), 39.4, y + 0.045, 11.86, 0.15, 0.085, '-x', { epaisseur: 0.01 }); continue; } coupe(39.55 + H() * 0.1, y, z, 0.85 + H() * 0.35, ['#c98f34', '#b9a98c', '#a8703a'][Math.floor(H() * 3)]); }
      socle.repere('trophees', null, null, { halo: [39.3, 1.25, 11.86] }); }
    { const [x0, , z0, x1, h, z1] = boiteDe('canape'); l.boite([x0, 0.12, z0, x1, 0.4, z1], { couche: 'vinyle', couleur: '#b8451f' }); for (let i = 0; i < 3; i++) { const a = z0 + 0.14 + i * 0.71; l.boite([x0 + 0.2, 0.4, a, x1 + 0, 0.5 - (i === 1 ? 0.05 : 0), a + 0.69], vin('#cf5526')); l.boite([x0, 0.4, a, x0 + 0.22, h, a + 0.69], vin('#cf5526')); } for (const z of [z0, z1 - 0.14]) l.boite([x0, 0.12, z, x1, 0.62, z + 0.14], vin('#a53a1c')); for (const z of [z0 + 0.1, z1 - 0.16]) l.boite([x1 - 0.1, 0, z, x1 - 0.04, 0.12, z + 0.06], boi(C.nuit)); } // au milieu, l'empreinte de quelqu'un
    { const [x0, , z0, x1, h, z1] = boiteDe('table-foyer'); l.boite([x0, h - 0.05, z0, x1, h, z1], { couche: 'vinyle', couleur: '#d8b070', pas: 0.4, par: { '+x': uni(C.nuit), '-x': uni(C.nuit), '-z': uni(C.nuit), '+z': uni(C.nuit) } }); for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) l.cylindre([x, 0, z], [x, h - 0.05, z], 0.022, met(NOIR)); for (const [x, z, c] of [[38.7, 14.6, C.brique], [39.3, 14.5, C.creme], [39.1, 15.1, C.sauge], [38.65, 15.15, C.clair]]) l.cylindre([x, h, z], [x, h + 0.09, z], 0.036, uni(c, { cotes: 10 })); l.cylindre([39, h, 14.8], [39, h + 0.03, 14.8], 0.08, uni('#8a4a26', { cotes: 12 }));
      for (let i = 0; i < 8; i++) l.boite([38.85 + (i % 2) * 0.1, h, 15 + Math.floor(i / 2) * 0.08, 38.92 + (i % 2) * 0.1, h + 0.004, 15.06 + Math.floor(i / 2) * 0.08], uni(i % 3 ? C.creme : C.brique, { bord: false })); }
    ici(l, 40, 16.6, -T, () => { l.boite([-0.4, 1.75, 0.02, 0.4, 2.35, 0.4], met(FORMICA)); l.boite([-0.32, 1.83, 0.4, 0.14, 2.27, 0.41], { ...uni('#1b1210'), par: { '+z': { couche: 'miroir', couleur: '#8a9088', brillant: 2 } } }); for (const y of [1.95, 2.13]) l.cylindre([0.26, y, 0.4], [0.26, y, 0.43], 0.04, met(CHROME, { cotes: 12 })); l.boite([-0.04, 1.6, 0, 0.04, 1.75, 0.3], met(NOIR)); }); // téléviseur mort
    affiche(l, 'affiche1', 35.8, 1.95, 9.9, '+x', 0.9, 1.35); cadre(l, 35.8, 1.72, 14.8, 1.1, 0.76, '+x', R.photo); affiche(l, R.haut, 40, 1.85, 9.35, '-x', 0.72, 1); plaque(l, 'mixte', 36.4, 1.9, 18, 0.9, 0.62, '-z');
    for (const z of [11, 15.4]) socle.neon('foyer', 37.6, 2.86, z, 1.4, 'x'); { const c = [37.4, 2.35, 14.6]; l.cylindre([c[0], 2.5, c[2]], [c[0], 3, c[2]], 0.008, uni(NOIR)); l.sphere(c, 0.2, { couche: 'uni', couleur: '#c8662c', cotes: 14 }); } // boule de papier, éteinte
  }

  // --- Grand couloir ------------------------------------------------------------------------------------------------------------------
  function grandCouloir() {
    const l = lot('couloir-central'), s = socle.lotSol(), z0 = 18.3, z1 = 20.5, m = 19.4;
    for (const x of [1.7, 5.6, 10, 14.6, 22, 28.6, 32.6, 36]) { // portiques identiques, tout du long
      for (const [a, b] of [[z0, z0 + 0.07], [z1 - 0.07, z1]]) l.boite([x - 0.17, 0, a, x + 0.17, 2.8, b], { couche: 'beton', couleur: '#8f7a66', pas: 0.7, ombre: false }); l.boite([x - 0.17, 2.64, z0, x + 0.17, 2.8, z1], { couche: 'beton', couleur: '#7d6856', pas: 0.7, ombre: false }); }
    for (const [z, r, c] of [[z0 + 0.17, 0.08, '#a8603a'], [z1 - 0.17, 0.08, '#a8603a'], [z0 + 0.13, 0.035, C.acier], [z1 - 0.13, 0.035, C.acier]]) socle.tuyau(l, [[0, r > 0.05 ? 2.5 : 2.34, z], [40, r > 0.05 ? 2.5 : 2.34, z]], r, c);
    s.quad([0.3, 0.007, m + 0.05], [39.6, 0.007, m + 0.05], [39.6, 0.007, m - 0.05], [0.3, 0.007, m - 0.05], { couche: 'uni', couleur: '#c79a4a', bord: false, pas: 0.6, brillant: 0.5 }); // ligne à suivre
    for (const g of [-1, 1]) s.quad([0.3, 0.007, m + g * 0.98 + 0.03], [39.6, 0.007, m + g * 0.98 + 0.03], [39.6, 0.007, m + g * 0.98 - 0.03], [0.3, 0.007, m + g * 0.98 - 0.03], { couche: 'uni', couleur: '#7a2d1e', bord: false, pas: 0.8, brillant: 0.5 });
    const aff = [['affiche1', 7.9], [R.haut, 13.6], ['affiche2', 21], [R.haut, 27], ['affiche4', 30.6]]; for (const [r, x] of aff) { if (x !== 7.9) affiche(l, r, x, 1.8, z0, '+z'); if (x < 19 || x > 23) affiche(l, r, x, 1.8, z1, '-z'); }
    extincteur(l, 36.4, z1, PI); extincteur(l, 4.6, z1, PI); plaque(l, 'grille', 12, 0.5, z1, 0.7, 0.45, '-z'); plaque(l, 'grille', 34.4, 0.5, z1, 0.7, 0.45, '-z');
    socle.banc(boiteDe('banc-couloir'));
    for (const x of [3.6, 8, 12.3, 17.2, 23.2, 26.6, 30.6, 34.3, 37.9]) socle.neon('couloir-central', x, 2.64, m, 1.2, 'x');
    // Caisson lumineux : on ne voit que lui, du bout du couloir
    l.boite([0, 2.55, m - 0.13, 0.12, 2.63, m + 0.13], met(C.nuit)); l.cylindre([0.02, 2.5, m], [0.13, 2.5, m], 0.05, uni('#caffb0', { emis: [2, 0], cotes: 12 }));
    l.boite([0, 2.2, m - 0.55, 0.1, 2.46, m + 0.55], { ...met(C.nuit), par: { '+x': { region: socle.texte('SORTIE', { l: 420, h: 100, taille: 84, fond: '#1f6b2e', encre: '#efffd8' }), emis: [1.9, 0.3], pas: 0.4 } } });
    const v = borneVoyant([0.24, 2.5, m], 'couloir-central', () => '#2cff4e', 2.6); vivants.push((dt, { cam }) => { const k = cam ? borne((cam.x - 3) / 22) : 1; v.taille = lerp(0.7, 3.2, k); v.opacite = lerp(0.12, 1, k); }); // de loin on ne voit que lui, de près il n'éblouit pas
    for (const z of [18.62, 20.18]) l.boite([0, 0, z - 0.07, 0.03, 2.24, z + 0.07], uni(z > 19 ? '#c79a2a' : '#c79a2a', { pas: 0.5 }));
    // Clavier de secours et son voyant
    socle.interaction('clavier', (q) => q.avec(rot(0, 0, T), () => { q.boite([-0.1, -0.16, -0.05, 0.1, 0.16, 0.04], { ...met('#5b6256'), par: { '+z': { region: R.clavier } } }); }), null, { sonde: [0.8, 1.3, 18.9] });
    borneVoyant([0.12, 1.41, 18.5], 'couloir-central', () => (socle.drapeau('verrou') ? '#5fdc4c' : socle.drapeau('alarme') ? '#ff9a1c' : '#300804'), 0.28); vent(l, [[0.02, 1.46, 18.5], [0.02, 2.3, 18.5], [0.02, 2.4, 18.8]], 0.012, NOIR);
    // Porte : un seul vantail, barre antipanique, elle s'ouvre vers l'escalier
    const [bx0, , bz0, bx1, hp, bz1] = donnees.mobiles['porte-sortie'].etats.fermee.boite; let effort = 0;
    socle.mobile('porte-sortie', (q) => { const x = bx1; q.boite([bx0 + 0.06, 0.015, bz0 + 0.03, x, hp - 0.02, bz1 - 0.03], { ...met('#7a2a1c', { pas: 0.4 }), dessous: true, par: { '+x': { region: 'porteCF', couleur: '#ffffff' }, '-x': { region: 'porteCF', couleur: '#ffffff' } } });
      q.cylindre([x + 0.07, 1.02, bz0 + 0.12], [x + 0.07, 1.02, bz1 - 0.12], 0.028, met('#d8c8a4', { cotes: 10 })); for (const z of [bz0 + 0.12, bz1 - 0.12]) q.boite([x, 0.95, z - 0.05, x + 0.09, 1.1, z + 0.05], met(NOIR)); },
    (o, { de, vers, t }) => { const n = (e) => (e === 'ouverte' ? 1 : 0), k = Math.max(lerp(n(de), n(vers), doux(t)), effort * 0.05), a = k * 1.62, hz = bz1 - 0.03, hx = bx0 + 0.06; o.rotation.y = a; o.position.set(hx - (hx * Math.cos(a) + hz * Math.sin(a)), 0, hz - (-hx * Math.sin(a) + hz * Math.cos(a))); });
    let cible = 0; socle.surBus('action:tenue', ({ id, progression = 0, active }) => { if (id === 'porte-sortie') cible = active || progression > 0 ? progression : 0; }); vivants.push((dt) => { effort += (cible - effort) * Math.min(1, dt * 3); }); decorRemis(() => { effort = cible = 0; });
    borneVoyant([0.08, 1.3, 20.32], 'couloir-central', () => (socle.etatMobile('porte-sortie') === 'ouverte' ? '#5fdc4c' : socle.moteur('verrou') || socle.drapeau('batterie') ? '#ff9a1c' : '#ff2a14'), 0.3); l.boite([0, 1.18, 20.2, 0.05, 1.42, 20.42], met('#46565c'));
    // Objets : poses sur les supports réels
    const O = socle.MODELES; socle.objet('sifflet', O.sifflet, { y: 0.452, rotation: [0, 0.6, 0] }); socle.objet('gourde', O.gourde, { y: 0.802, rotation: [0, 0.4, 0] }); socle.objet('plan-evacuation', O['plan-evacuation'], { dx: 0.035, rotation: [0, -T, 0], sonde: [32.5, 1.5, 3.6] });
    socle.objet('fusible-alarme', O['fusible-alarme'], { poses: { etagere: { y: 1.102, dz: -0.13, rotation: [0, 0.2, 0] }, banc: { y: 1.195, dz: -0.15, rotation: [0, 0.15, 0] } } });
    socle.objet('cisaille', O.cisaille, { poses: { classeurs: { y: 1.605, dz: -0.3, rotation: [0, 0.35, 0] }, caisses: { y: 0.985, dx: 0.42, rotation: [0, 0.9, 0], sonde: [22.5, 1.2, 0.8] } } });
    socle.objet('gants', O.gants, { poses: { rack: { y: 0.985, dx: -0.33, rotation: [0, 0.3, 0] }, dedale: { y: 1.05, dz: 0.01, rotation: [T, T, 0], sonde: [8, 1.2, 17] } } });
  }

  // --- Derrière la porte : des marches, et une vraie lumière ------------------------------------------------------------------------------
  function escalier() {
    const l = lot('escalier'), n = 7, x0 = -1.25, x1 = -3.3; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); l.boite([b, 0, 18.3, a, (i + 1) * 0.17, 20.5], { couche: 'beton', couleur: '#b09a7c', pas: 0.6, faces: ['+x', '+y'] }); l.boite([a - 0.05, (i + 1) * 0.17, 18.3, a + 0.004, (i + 1) * 0.17 + 0.006, 20.5], uni('#c79a2a', { bord: false })); }
    plaque(l, socle.texte('REZ-DE-CHAUSSÉE', { l: 440, h: 78, taille: 46, fond: '#3f5a35', encre: '#FFF3D0' }), -3.3, 2.35, 19.4, 1.7, 0.3, '+x', { emis: [0.9, 0.2] }); for (const z of [18.36, 20.44]) l.cylindre([-1.2, 0.95, z], [-3.3, 2.15, z], 0.025, boi('#b9622f')); socle.neon('escalier', -1.8, 2.8, 19.4, 1.2, 'z');
  }

  // --- Jacques barre le couloir nord : ses haltères aussi ------------------------------------------------------------------------------------
  function jacques() {
    socle.mobile('jacques-halteres', (l) => { for (let i = 0; i < 9; i++) { const x = 23.3 + H() * 0.6, z = 6.6 + H() * 1.7, r = 0.07 + H() * 0.05; ici(l, x, z, H() * 3, () => { for (const g of [-0.17, 0.05]) l.cylindre([g, r, 0], [g + 0.12, r, 0], r, uni(NOIR, { cotes: 9 })); l.cylindre([-0.1, r, 0], [0.1, r, 0], 0.02, met(CHROME)); }); } }, (m, { vers }) => { m.visible = vers === 'present'; });
  }
}

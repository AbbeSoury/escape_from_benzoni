// Décor du terrain de handball (-3). API : en tête de ../socle.js.
import * as THREE from 'three';
import { COULEURS as C, rotation as rot, lerp, doux } from '../socle.js';

const PI = Math.PI;
const POTEAUX_N = [3.4, 9.2, 14.8, 20.4, 25.6, 31.2, 36.8, 42.4], POTEAUX_O = [0.4, 6.6, 12.6, 18.8, 24.2];
const CUIR = '#ffffff';

export function creerDecorTerrain(socle) {
  const { donnees, lot, plaque, boiteDe, occulter, hasard: H } = socle;
  const decor = {}; // rendu à monde/index.js : update et remettre
  const Z = Object.fromEntries(donnees.zones.map((z) => [z.id, z]));
  const [, , X1, Z1] = Z['grande-salle'].rect, hautSalle = Z['grande-salle'].hauteur;

  socle.mursEtSols({
    'grande-salle': {
      murs: [[0, 0.13, C.nuit, 'uni'], [0.13, 1.55, '#a03324'], [1.55, 1.61, C.brun, 'uni'], [1.61, 7, '#b8a184']],
      sol: { couche: 'parquet', couleur: '#d9a076', brillant: 1, pas: 0.45 }, plafond: { couleur: '#5a3a2c', pas: 2.4 },
    },
    reserve: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 3.2, '#b89a74']], sol: { couleur: '#8a735e' }, plafond: { couche: 'beton', couleur: '#8a7058' } },
    passage: { murs: [[0, 1, '#7d5a45'], [1, 1.06, C.clair, 'uni'], [1.06, 2.6, '#a08a76']], sol: { couche: 'metal', couleur: '#75675a', brillant: 0.25 }, plafond: { couche: 'beton', couleur: '#7a6352' } },
    couloir: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.petroleClair], [1.15, 1.29, C.orange, 'uni'], [1.29, 3, '#d3bd98']], sol: { couche: 'carrelage', couleur: '#d2b08c', brillant: 0.6 }, plafond: { couleur: '#a18a70' } },
    sas: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.sauge], [1.15, 1.29, C.creme, 'uni'], [1.29, 3, '#d3bd98']], sol: { couche: 'carrelage', couleur: '#d2b08c' }, plafond: { couleur: '#b39a7d' } },
  });
  socle.tableaux(); socle.portesFixes(); socle.panneaux();
  socle.ilots({ sans: (o) => o.position[1] === 1.4 || o.position[2] === 26.8 && o.zone === 'couloir' }); // vitrine du distributeur, voyant de la porte

  const ballon = (l, x, y, z, r = 0.095) => l.sphere([x, y, z], r, { tour: H() * 6, cotes: 9, couleur: CUIR });
  const plot = (l, x, z, y = 0) => {
    l.boite([x - 0.15, y, z - 0.15, x + 0.15, y + 0.03, z + 0.15], { couche: 'uni', couleur: C.nuit, ombre: false });
    l.cylindre([x, y + 0.03, z], [x, y + 0.42, z], 0.105, { r2: 0.02, couche: 'uni', couleur: '#ee6a2a', cotes: 9, bouts: false });
    l.cylindre([x, y + 0.2, z], [x, y + 0.29, z], 0.071, { r2: 0.051, couche: 'uni', couleur: '#ffe7bf', cotes: 9, bouts: false });
  };

  traces(); buts(); charpente(); materiel(); gradins(); reserve(); passage(); couloir(); sas(); mobilesEtReperes();
  return decor;

  // --- Tracés réglementaires -----------------------------------------------------------
  function traces() {
    const s = socle.lotSol(), h = donnees.handball, e = 0.035, y = 0.007, yb = 0.0035;
    const creme = { couche: 'uni', couleur: '#f7dfae', brillant: 0.7, bord: false, pas: 0.5 }, zone = { couche: 'parquet', couleur: '#bd5236', brillant: 0.95, bord: false, pas: 0.45 };
    const rect = (x0, z0, x1, z1, o = creme, yy = y) => s.quad([Math.min(x0, x1), yy, z1], [Math.max(x0, x1), yy, z1], [Math.max(x0, x1), yy, z0], [Math.min(x0, x1), yy, z0], o);
    const [x0, z0, x1, z1] = h.rect, m = h.ligneMediane;
    rect(x0 - e, z0 - e, x1 + e, z0 + e); rect(x0 - e, z1 - e, x1 + e, z1 + e); rect(m - e, z0 + e, m + e, z1 - e);
    for (const [but, sens] of [[h.butOuest, 1], [h.butEst, -1]]) {
      const [bx, bz] = but, d = h.but[0] / 2, X = (v) => bx + sens * v, a0 = sens > 0 ? 0 : PI / 2; // angles : 0 = est, PI/2 = nord
      rect(bx - e, z0 + e, bx + e, z1 - e); rect(bx - 0.04, bz - d, bx + 0.04, bz + d);
      // Zone pleine à 6 m : deux quarts de cercle centrés sur les poteaux, reliés par un segment de 3 m
      rect(X(0), bz - d, X(h.zone), bz + d, zone, yb); rect(X(h.zone) - e, bz - d, X(h.zone) + e, bz + d);
      for (const [cz, q] of [[bz - d, a0], [bz + d, sens > 0 ? -PI / 2 : PI]]) {
        const r = h.zone, n = 7; for (let i = 0; i < n; i++) s.anneau(bx, cz, yb, r * i / n, r * (i + 1) / n, q, q + PI / 2, zone);
        s.anneau(bx, cz, y, r - e, r + e, q, q + PI / 2, creme);
      }
      // Pointillés à 9 m, coupés aux lignes de touche
      const R = h.pointilles, lim = Math.asin((bz - d - z0) / R), pas = 0.62 / R;
      for (const g of [-1, 1]) for (let a = 0.02; a < lim; a += pas) { const b = Math.min(lim, a + pas * 0.52), u = sens > 0 ? [a, b] : [PI - b, PI - a]; s.anneau(bx, bz + g * d, y, R - e, R + e, g < 0 ? u[0] : -u[1], g < 0 ? u[1] : -u[0], creme); }
      for (let z = bz - d + 0.12; z < bz + d - 0.1; z += 0.62) rect(X(R) - e, z, X(R) + e, Math.min(z + 0.32, bz + d));
      rect(X(h.jet) - 0.05, bz - 0.5, X(h.jet) + 0.05, bz + 0.5); rect(X(h.gardien) - e, bz - 0.1, X(h.gardien) + e, bz + 0.1);
    }
  }

  // --- Buts : poteaux rayés brique et crème, filets affaissés ------------------------------
  function buts() {
    const h = donnees.handball, [L, H2] = h.but, d = L / 2, t = 0.08, l = lot('grande-salle');
    for (const [id, [bx, bz], s] of [['but-ouest', h.butOuest, -1], ['but-est', h.butEst, 1]]) { // s : vers le fond du but
      boiteDe(id);
      const raye = (a, b, axe) => { const n = Math.round((b - a) / 0.2); for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), c = { couche: 'uni', couleur: i % 2 ? '#f6e4bf' : '#b32d1f', ombre: false, pas: 0.3 }; axe(p, q, c); } };
      for (const g of [-1, 1]) raye(0, H2 + t, (p, q, c) => l.boite([bx - t / 2, p, bz + g * (d + t / 2) - t / 2, bx + t / 2, q, bz + g * (d + t / 2) + t / 2], c));
      raye(bz - d, bz + d, (p, q, c) => l.boite([bx - t / 2, H2, p, bx + t / 2, H2 + t, q], c));
      const ac = { couche: 'metal', couleur: '#5a6468', cotes: 6 }, fond = bx + s * 0.95, haut = bx + s * 0.75;
      for (const g of [-1, 1]) { const z = bz + g * d; l.cylindre([bx, 0.03, z], [fond, 0.03, z], 0.022, ac); l.cylindre([bx, H2, z], [haut, H2 - 0.02, z], 0.018, ac); l.cylindre([haut, H2 - 0.02, z], [fond, 0.03, z], 0.018, ac); }
      l.cylindre([fond, 0.03, bz - d], [fond, 0.03, bz + d], 0.022, ac);
      // Filet : quatre nappes, affaissées au milieu
      const f = socle.lotAjoure(), o = { couche: 'filet', couleur: '#f4e2ba', bord: false, pas: 0.3, ech: 1.3 }, deb = f.n;
      f.quad([haut, H2 - 0.02, bz + d], [haut, H2 - 0.02, bz - d], [bx, H2, bz - d], [bx, H2, bz + d], o);
      f.quad([fond, 0.03, bz + d], [fond, 0.03, bz - d], [haut, H2 - 0.02, bz - d], [haut, H2 - 0.02, bz + d], o);
      for (const g of [-1, 1]) { const z = bz + g * d; f.quad([bx, 0.03, z], [fond, 0.03, z], [haut, H2 - 0.02, z], [bx, H2, z], o); }
      for (let i = deb; i < f.n; i++) {
        const x = f.pos[i * 3], y = f.pos[i * 3 + 1], z = f.pos[i * 3 + 2], u = 1 - Math.min(1, Math.abs(z - bz) / d) ** 2, v = Math.sin(PI * Math.min(1, y / H2)), prof = Math.abs(x - bx);
        if (y > H2 - 0.1) f.pos[i * 3 + 1] -= 0.34 * u * Math.sin(PI * Math.min(1, prof / 0.75)) + 0.05 * u; else f.pos[i * 3] += s * (0.16 * v * u - 0.05 * Math.sin(z * 9 + y * 5) * v * (prof > 0.3 ? 1 : 0));
        if (Math.abs(z - bz) > d - 0.01) f.pos[i * 3 + 2] += Math.sign(z - bz) * 0.07 * v * Math.sin(PI * Math.min(1, prof / 0.9));
      }
    }
  }

  // --- Volume de la salle ---------------------------------------------------------------------
  function charpente() {
    const l = lot('grande-salle'), bet = { couche: 'beton', couleur: '#b09c84', pas: 0.7 }, pout = { couche: 'plafond', couleur: '#8e5a3a', pas: 2, ech: 2.2 };
    for (const x of POTEAUX_N) {
      l.boite([x - 0.26, 0, 0, x + 0.26, 6.3, 0.15], { ...bet, faces: ['+z', '+x', '-x'] }); l.boite([x - 0.26, 2.6, Z1 - 0.15, x + 0.26, 6.3, Z1], { ...bet, faces: ['-z', '+x', '-x'] });
      l.boite([x - 0.24, 6.25, 0, x + 0.24, hautSalle, Z1], { ...pout, faces: ['+x', '-x', '-y'] });
    }
    for (const z of POTEAUX_O) l.boite([0, 0, z - 0.24, 0.15, hautSalle, z + 0.24], { ...bet, faces: ['+x', '+z', '-z'] });
    for (const z of [6.75, 13.5, 20.25]) l.boite([0, 6.48, z - 0.18, X1, hautSalle, z + 0.18], { ...pout, faces: ['+z', '-z', '-y'] });

    // Fenêtres mortes : derrière la vitre peinte, il n'y a que de la terre
    const vitre = (cx, w) => { l.quad([cx - w / 2, 3.5, 0.03], [cx + w / 2, 3.5, 0.03], [cx + w / 2, 5.6, 0.03], [cx - w / 2, 5.6, 0.03], { couche: 'miroir', couleur: '#4a3d34', bord: false, pas: 1.4 }); const c = { couche: 'metal', couleur: '#3a322f', ombre: false, pas: 2 }; for (let k = 0; k <= 5; k++) { const x = cx - w / 2 + w * k / 5; l.boite([x - 0.035, 3.45, 0, x + 0.035, 5.65, 0.09], c); } for (const y of [3.42, 4.52, 5.6]) l.boite([cx - w / 2 - 0.06, y, 0, cx + w / 2 + 0.06, y + 0.07, 0.1], c); };
    for (let i = 0; i < POTEAUX_N.length - 1; i++) if (i !== 3) vitre((POTEAUX_N[i] + POTEAUX_N[i + 1]) / 2, 4.5);

    // Bande courbe du mur est, puis retour sur le mur sud
    const centre = (z) => lerp(3.02, 4.62, doux((z - 14.5) / 4.8)), larg = 0.36, pts = [];
    for (let i = 0; i <= 54; i++) { const z = Z1 * i / 54, p = (centre(z + 0.05) - centre(z - 0.05)) / 0.1, n = Math.hypot(1, p); pts.push([z, centre(z), -p / n, 1 / n]); }
    ['#a5301f', '#dc6a26', '#f0a23a'].forEach((couleur, b) => {
      const o0 = larg * (1.5 - b), o1 = o0 - larg, P = (q, o) => [X1 - 0.012, q[1] + o * q[3], Math.min(Z1, Math.max(0, q[0] + o * q[2]))];
      for (let i = 0; i < 54; i++) l.quad(P(pts[i], o1), P(pts[i + 1], o1), P(pts[i + 1], o0), P(pts[i], o0), { couche: 'beton', couleur, bord: false, normale: [-1, 0, 0], pas: 0.6 });
      l.quad([X1, 4.62 + o1, Z1 - 0.012], [8, 4.62 + o1, Z1 - 0.012], [8, 4.62 + o0, Z1 - 0.012], [X1, 4.62 + o0, Z1 - 0.012], { couche: 'beton', couleur, bord: false, pas: 1 });
    });
    socle.lotAjoure().quad([9.4, 3, Z1 - 0.03], [6.2, 3, Z1 - 0.03], [6.2, 6.2, Z1 - 0.03], [9.4, 6.2, Z1 - 0.03], { region: 'moinsTrois', bord: false, couleur: '#f4e6d2', pas: 0.8 });

    const espalier = (x, z, a, n) => l.avec(rot(x, z, a), () => {
      const w = 0.92, b = { couche: 'bois', couleur: C.bois, ombre: false }, L = w * n;
      for (let i = 0; i <= n; i++) l.boite([i * w - L / 2 - 0.045, 0, 0, i * w - L / 2 + 0.045, 2.65, 0.14], { ...b, pas: 1.4 });
      for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { const y0 = 0.18 + k * 0.2; l.boite([i * w - L / 2 + 0.045, y0, 0.055, (i + 1) * w - L / 2 - 0.045, y0 + 0.04, 0.1], { ...b, couleur: '#c8713a', faces: ['+z', '+y', '-y'], pas: 1 }); }
    });
    for (const [x, n] of [[12, 3], [17.6, 3], [28.4, 4], [34, 3], [39.6, 3]]) espalier(x, 0, 0, n);
    espalier(X1, 8, -PI / 2, 3); espalier(X1, 17.4, -PI / 2, 4); espalier(0, 9.6, PI / 2, 4); espalier(0, 21.4, PI / 2, 3);
    const aff = (r, x, z, f, y0 = 2.15) => plaque(l, r, x, y0, z, 0.9, 1.38, f, { epaisseur: 0.025, cote: C.creme });
    aff('affiche1', 2, 0, '+z'); aff('affiche3', 8.3, 0, '+z'); aff('affiche2', 26.4, 0, '+z', 2.3); aff('affiche4', 44.2, 0, '+z'); aff('affiche2', X1, 5.6, '-x'); aff('affiche1', X1, 14.2, '-x', 2.2); aff('affiche3', 0, 3.6, '+x'); aff('affiche4', 0, 18, '+x');

    // Cordes et anneaux pendus à la charpente : leurs ombres montent aux murs
    for (const [x, z] of [[14.8, 9], [14.8, 10.6], [14.8, 12.2]]) { l.cylindre([x, 2.35, z], [x, 6.3, z], 0.024, { couche: 'bois', couleur: '#b58a55', cotes: 6, bouts: false, pas: 2 }); l.cylindre([x, 2.18, z], [x, 2.36, z], 0.045, { couche: 'bois', couleur: '#6d4326', cotes: 8 }); }
    for (const g of [-0.28, 0.28]) { const x = 31.2, z = 12 + g; l.cylindre([x, 2.72, z], [x, 6.3, z], 0.01, { couche: 'uni', couleur: '#c9b28a', cotes: 5, bouts: false, pas: 2 }); for (let i = 0; i < 12; i++) { const p = (a) => [x + Math.cos(a) * 0.12, 2.6 + Math.sin(a) * 0.12, z]; l.cylindre(p(i * PI / 6), p((i + 1) * PI / 6), 0.016, { couche: 'bois', couleur: C.boisClair, cotes: 6, bouts: false }); } }
    l.cylindre([0.2, 6.05, Z1 - 0.6], [X1 - 0.2, 6.05, Z1 - 0.6], 0.3, { couche: 'metal', couleur: '#8d7a64', cotes: 10, pas: 2, bouts: false });
    for (const z of [Z1 - 0.5, 0.5]) l.boite([X1 - 0.35, 5.4, z - 0.2, X1 - 0.05, 6, z + 0.2], { couche: 'bois', couleur: '#5d3a28', ombre: false });
    for (const x of [6.4, 17.6, 28.4, 39.6]) for (const z of [5, 13.5, 22]) if (z < 20 || x < 40) socle.neon('grande-salle', x, 5.2, z, 2.4, 'x', { fil: 6.5 });
    plaque(l, 'coachs', 0, 2.38, 25.9, 1.15, 0.22, '+x');
  }

  // --- Matériel posé sur le terrain ---------------------------------------------------------------
  function materiel() {
    const l = lot('grande-salle');
    const tronc = (b, h0, h1, i0, i1, o) => { const [x0, , z0, x1, , z1] = b, q = (i, y) => [[x0 + i, y, z1 - i * 0.6], [x1 - i, y, z1 - i * 0.6], [x1 - i, y, z0 + i * 0.6], [x0 + i, y, z0 + i * 0.6]], a = q(i0, h0), c = q(i1, h1); for (let k = 0; k < 4; k++) l.quad(a[k], a[(k + 1) % 4], c[(k + 1) % 4], c[k], o); l.quad(c[0], c[1], c[2], c[3], o); };
    for (const id of ['plinth-ouest', 'plinth-centre', 'plinth-est']) {
      const b = boiteDe(id), n = 4, h = 1.1, p = 0.16; occulter(b);
      for (let i = 0; i < n; i++) tronc(b, i * h / n, (i + 1) * h / n - 0.012, i / n * p, (i + 1) / n * p, { couche: 'bois', couleur: i % 2 ? '#c98247' : '#d59352', pas: 0.5 });
      tronc([b[0] + 0.13, 0, b[2] + 0.07, b[3] - 0.13, 0, b[5] - 0.07], h, 1.3, 0, 0.05, { couche: 'vinyle', couleur: '#e4c48c', pas: 0.5 });
    }
    { const b = boiteDe('tatamis'), n = 8, e = 1.25 / n; occulter(b); for (let i = 0; i < n; i++) { const j = (H() - 0.5) * 0.08, k = (H() - 0.5) * 0.07; l.boite([b[0] + 0.05 + j, i * e, b[2] + 0.04 + k, b[3] - 0.05 + j, (i + 1) * e - 0.012, b[5] - 0.04 + k], { couche: 'vinyle', couleur: ['#3f5660', '#4a6570', '#a83a28', '#3f5660'][i % 4], ombre: false, pas: 0.8 }); } }
    for (const id of ['tapis-ouest', 'tapis-est']) {
      const b = boiteDe(id), m = (b[0] + b[3]) / 2; occulter(b);
      l.boite([b[0], 0.03, b[2] + 0.02, m - 0.01, b[4], b[5] - 0.02], { couche: 'vinyle', couleur: '#44606b', ombre: false, pas: 0.6 }); l.boite([m + 0.01, 0.03, b[2] + 0.08, b[3], b[4] - 0.06, b[5] - 0.08], { couche: 'vinyle', couleur: '#b4452b', ombre: false, pas: 0.6 });
      for (const z of [b[2] + 0.7, b[5] - 0.7]) l.boite([b[0] - 0.008, 0, z - 0.04, b[3] + 0.008, b[4] + 0.008, z + 0.04], { couche: 'uni', couleur: C.creme, ombre: false, pas: 0.6 });
    }
    { const b = boiteDe('banc'); socle.banc(b); l.boite([0.1, 0.5, 16.2, 0.42, 0.56, 16.6], { couche: 'vinyle', couleur: C.creme, ombre: false }); l.boite([0.12, 0.56, 16.22, 0.4, 0.61, 16.54], { couche: 'vinyle', couleur: C.brique, ombre: false }); }
    { // Cage à ballons : grillage, et des ballons qui ont fui
      const b = boiteDe('cage-ballons'), [x0, , z0, x1, , z1] = b; socle.cage(b, { couleur: '#4c5f68', maille: '#a49c90' }); occulter([x0 + 0.15, 0.1, z0 + 0.15, x1 - 0.15, 0.7, z1 - 0.15]);
      for (let c = 0; c < 4; c++) for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (c < 2 ? i % 6 === 0 || j % 6 === 0 || c === 1 : H() < 0.62 - (c - 2) * 0.35) ballon(l, x0 + 0.17 + i * 0.21 + (c % 2) * 0.03, 0.2 + c * 0.175, z0 + 0.17 + j * 0.21);
    }
    { // Table de marque
      const b = boiteDe('table-marque'), [x0, , , x1, , z1] = b;
      l.boite([x0, 0.74, 0.16, x1, 0.8, z1], { couche: 'bois', couleur: C.boisClair, pas: 0.5 }); l.boite([x0 + 0.06, 0.06, z1 - 0.09, x1 - 0.06, 0.74, z1 - 0.05], { couche: 'bois', couleur: '#8d5a34', par: { '+z': { region: 'mixte', couleur: '#e8d8c0', pas: 0.5 } } });
      for (const x of [x0 + 0.05, x1 - 0.11]) l.boite([x, 0, 0.2, x + 0.06, 0.74, 0.6], { couche: 'metal', couleur: C.petrole });
      l.boite([21.72, 0.8, 0.28, 22.28, 0.94, 0.56], { couche: 'metal', couleur: '#4a3a34', par: { '+z': { region: 'micro', couleur: '#ffffff' } }, ombre: false }); l.cylindre([22, 0.94, 0.4], [22.02, 1.16, 0.47], 0.012, { couleur: C.acier }); l.sphere([22.02, 1.2, 0.48], 0.045, { couche: 'metal', couleur: '#3a2c28', cotes: 8 });
      l.boite([24, 0.8, 0.25, 24.35, 0.83, 0.55], { couche: 'uni', couleur: C.creme, ombre: false });
    }
    for (const [x, z] of [[40.6, 6.2], [11.2, 12.6], [27.4, 18.4], [6.2, 9.2], [2.6, 11.9]]) ballon(l, x, 0.095, z);
    for (const [x, z] of [[35.6, 7.6], [36.5, 6.8], [37.4, 7.6], [38.3, 6.8], [39.2, 7.6]]) plot(l, x, z);
  }

  function gradins() {
    const l = lot('grande-salle'), g = lot('sous-gradins'), ac = { couche: 'metal', couleur: '#5f6a6c', ombre: false }, F = Z1;
    for (const id of ['gradins-ouest', 'gradins-est']) {
      const b = boiteDe(id), n = 5, pr = 0.44, ha = 0.48, x0 = b[0], x1 = b[3];
      for (let i = 0; i < n; i++) {
        const z0 = b[2] + i * pr, y1 = (i + 1) * ha, y0 = i * ha;
        l.boite([x0, y1 - 0.06, z0 - 0.03, x1, y1, z0 + pr], { couche: 'bois', couleur: i % 2 ? '#d08a4a' : '#dc9b58', pas: 0.9 }); l.boite([x0 + 0.02, y0, z0 + 0.02, x1 - 0.02, y1 - 0.06, z0 + 0.06], { couche: 'bois', couleur: '#b05a30', pas: 0.9 });
        for (const x of [x0, x1 - 0.05]) l.boite([x, 0, z0, x + 0.05, y1 - 0.06, z0 + pr], { couche: 'bois', couleur: '#a53a26', pas: 0.6 });
      }
      l.boite([x0, 2.28, b[5] - 0.03, x1, 2.4, F], { couche: 'bois', couleur: '#a9693a', pas: 0.9, par: { '-y': null } }); g.quad([x0, 2.28, b[5] - 0.03], [x1, 2.28, b[5] - 0.03], [x1, 2.28, F], [x0, 2.28, F], { couche: 'bois', couleur: '#7d4d30', pas: 0.8 });
      for (let x = x0 + 0.9; x < x1; x += 2.05) { // structure vue depuis le passage
        g.boite([x - 0.035, 0, b[5] - 0.1, x + 0.035, 2.28, b[5] - 0.03], ac); g.boite([x - 0.035, 0, b[5] - 1.3, x + 0.035, 0.9, b[5] - 1.23], ac);
        for (let i = 1; i < n; i++) g.boite([x - 0.025, (i + 1) * ha - 0.13, b[2] + i * pr + 0.07, x + 0.025, (i + 1) * ha - 0.062, b[5] - 0.06], ac);
        if (x + 2.05 < x1) g.avec(new THREE.Matrix4().makeTranslation(x, 0.1, b[5] - 0.065).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(2, 2.05))), () => g.boite([0, -0.02, -0.02, 2.86, 0.02, 0.02], ac));
        l.boite([x - 0.03, 2.4, F - 0.1, x + 0.03, 3.35, F - 0.04], { ...ac, couleur: C.brique });
      }
      for (const y of [2.9, 3.32]) l.boite([x0, y, F - 0.1, x1, y + 0.05, F - 0.04], { ...ac, couleur: C.brique, pas: 2 });
      for (let x = x0 + 2; x < x1; x += 5.3) socle.neon('sous-gradins', x, 2.12, 26, 1.4, 'x');
    }
    socle.tuyau(g, [[6.2, 2.05, F - 0.12], [22, 2.05, F - 0.12]], 0.05, '#a8603a'); g.boite([19.7, 0.98, F - 0.12, 20.3, 1.62, F], { couche: 'metal', couleur: '#5b6256', par: { '-z': { region: coffret(), couleur: '#ffffff' } } }); g.cylindre([20.18, 1.6, F - 0.05], [20.18, 2.28, F - 0.05], 0.025, { couleur: C.acier });
    for (const [x, w] of [[28.4, 0.5], [35.2, 0.7], [15.6, 0.6]]) g.boite([x, 0, F - 0.5, x + w, 0.42, F - 0.08], { region: 'carton' });
  }
  function coffret() {
    return socle.peindre('coffret', 240, 256, (k, l, h) => { const { aplat, texte, usure, hasard } = socle.outils; aplat(k, '#6d7466', -2, -2, l + 4, h + 4); k.strokeStyle = '#271411'; k.lineWidth = 6; k.strokeRect(8, 8, l - 16, h - 16); aplat(k, C.creme, 22, 20, l - 44, 40); texte(k, 'COFFRET', l / 2, 41, 28, l - 60, '#7a2119'); aplat(k, '#1b0f0c', 40, 78, l - 80, 150); for (let i = 0; i < 3; i++) aplat(k, '#8B7663', 54, 206 - i * 7, l - 108, 3); usure(k, hasard(4), l, h, 40); });
  }

  // --- Réserve --------------------------------------------------------------------------------------
  function reserve() {
    const l = lot('reserve'), met = { couche: 'metal', couleur: '#66706e', ombre: false };
    for (const id of ['etagere-a', 'etagere-b']) {
      const b = boiteDe(id), [x0, , z0, x1, , z1] = b, m = (x0 + x1) / 2;
      for (const z of [z0, (z0 + z1) / 2 - 0.02, z1 - 0.04]) for (const x of [x0, x1 - 0.04]) l.boite([x, 0, z, x + 0.04, 2.2, z + 0.04], met);
      l.boite([m - 0.01, 0.1, z0 + 0.04, m + 0.01, 2.15, z1 - 0.04], { couche: 'bois', couleur: '#7c5638', pas: 0.7 });
      for (let i = 0; i < 5; i++) {
        const y = 0.12 + i * 0.5; l.boite([x0, y, z0, x1, y + 0.03, z1], { couche: 'bois', couleur: '#a6764a', pas: 0.8 }); if (i === 4) continue;
        for (const cote of [x0 + 0.03, m + 0.02]) for (let z = z0 + 0.1; z < z1 - 0.4;) {
          const t = H(), w = 0.28 + H() * 0.3, yb = y + 0.03;
          if (t < 0.42) l.boite([cote, yb, z, cote + 0.25, yb + 0.2 + H() * 0.2, z + w], { region: 'carton', couleur: ['#ffffff', '#e8d0b0', '#ffdcb0'][Math.floor(H() * 3)], ombre: false });
          else if (t < 0.6) for (let k = 0; k * 0.2 < w; k++) ballon(l, cote + 0.12, yb + 0.095, z + 0.1 + k * 0.2);
          else if (t < 0.74) plot(l, cote + 0.13, z + 0.16, yb);
          else for (let k = 0; k < 4; k++) l.boite([cote + 0.01, yb + k * 0.065, z, cote + 0.24, yb + k * 0.065 + 0.058, z + 0.32], { couche: 'vinyle', couleur: [C.brique, C.creme, C.petroleClair, C.clair][(k + i) % 4], ombre: false });
          z += w + 0.12;
        }
      }
    }
    { const b = boiteDe('bac-ballons'), o = { couche: 'metal', couleur: '#49606a', ombre: false }; // bac ouvert
      for (const x of [b[0], b[3] - 0.05]) for (const z of [b[2], b[5] - 0.05]) l.boite([x, 0.06, z, x + 0.05, 0.9, z + 0.05], o);
      for (const y of [0.14, 0.5, 0.85]) { for (const z of [b[2], b[5] - 0.04]) l.boite([b[0], y, z, b[3], y + 0.045, z + 0.04], o); for (const x of [b[0], b[3] - 0.04]) l.boite([x, y, b[2], x + 0.04, y + 0.045, b[5]], o); }
      occulter([b[0] + 0.1, 0.15, b[2] + 0.1, b[3] - 0.1, 0.6, b[5] - 0.1]);
      for (let c = 0; c < 3; c++) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if (c < 2 || H() < 0.6) ballon(l, b[0] + 0.17 + i * 0.215, 0.24 + c * 0.18, b[2] + 0.17 + j * 0.215); }
    { // Établi et étau
      const b = boiteDe('etabli-reserve'), [, , z0, x1, , z1] = b; l.boite([0, 0.82, z0, x1, 0.9, z1], { couche: 'bois', couleur: '#a5703c' }); l.boite([0.02, 0.28, z0 + 0.04, x1 - 0.06, 0.32, z1 - 0.04], { couche: 'bois', couleur: '#7c4c2c' });
      for (const z of [z0 + 0.02, z1 - 0.09]) l.boite([x1 - 0.09, 0, z, x1 - 0.02, 0.82, z + 0.07], { couche: 'bois', couleur: '#7c4c2c', ombre: false });
      l.boite([0.24, 0.9, -4.4, 0.42, 0.98, -4.2], { couche: 'metal', couleur: '#3f5a66', ombre: false }); l.boite([0.24, 0.98, -4.42, 0.31, 1.1, -4.18], { couche: 'metal', couleur: '#49606a', ombre: false }); l.boite([0.38, 0.98, -4.42, 0.45, 1.1, -4.18], { couche: 'metal', couleur: '#49606a', ombre: false }); l.cylindre([0.45, 1.02, -4.3], [0.62, 1.02, -4.3], 0.014, { couleur: C.acier }); l.cylindre([0.6, 0.93, -4.3], [0.6, 1.11, -4.3], 0.009, { couleur: C.acier });
      l.boite([0, 1.25, z0 + 0.05, 0.03, 1.95, z1 - 0.05], { couche: 'bois', couleur: '#c2955c', ombre: false }); for (let i = 0; i < 5; i++) l.boite([0.03, 1.36, z0 + 0.2 + i * 0.22, 0.05, 1.62 + (i % 3) * 0.1, z0 + 0.24 + i * 0.22], { couche: 'metal', couleur: i % 2 ? C.acier : C.brique, ombre: false });
    }
    plaque(l, 'disjoncteur', 1.2, 1.45, -8, 0.66, 0.92, '+z', { epaisseur: 0.1, cote: '#5b6256' }); l.cylindre([1.2, 1.9, -7.95], [1.2, 3.2, -7.95], 0.03, { couleur: C.acier });
    socle.tuyau(l, [[0, 2.86, -7.86], [12, 2.86, -7.86]], 0.07); socle.tuyau(l, [[0, 2.6, -7.9], [12, 2.6, -7.9]], 0.04, C.acier); plaque(l, 'grille', 8, 2.3, -8, 0.7, 0.45, '+z');
    socle.neon('reserve', 3, 3.05, -5, 1.6, 'x'); socle.neon('reserve', 9.6, 3.05, -4.5, 1.6, 'x');
    plaque(l, 'passage', 12, 2.42, -1.4, 1.3, 0.3, '-x'); plaque(l, 'affiche4', 0, 1.8, -2, 0.72, 1.1, '+x', { cote: C.creme });
    l.avec(rot(11.35, -7.55, 0), () => { for (let i = 0; i < 3; i++) l.boite([-0.5, i * 0.3, -0.28, 0.4 - i * 0.08, i * 0.3 + 0.29, 0.2], { region: 'carton', ombre: i === 0 }); });
    { boiteDe('mannequin'); occulter([7.28, 0.8, -2.8, 7.62, 1.6, -2.5]); // survêtement sur un pied
      l.avec(rot(7.45, -2.65, -PI / 2 + 0.9), () => {
        const v = { couche: 'vinyle', ombre: false }; l.cylindre([0, 0, 0], [0, 0.05, 0], 0.24, { couleur: C.petrole, cotes: 14 }); l.cylindre([0, 0.05, 0], [0, 0.85, 0], 0.025, { couleur: C.acier });
        for (const s of [-0.2, 0.02]) l.boite([s, 0.42, -0.1, s + 0.18, 0.9, 0.1], { ...v, couleur: '#8e2a1e' }); l.boite([-0.23, 0.9, -0.13, 0.23, 1.46, 0.13], { ...v, couleur: '#b23a28' });
        for (const s of [-1, 1]) { l.boite([s * 0.3 - 0.06, 0.88, -0.07, s * 0.3 + 0.06, 1.45, 0.07], { ...v, couleur: '#b23a28' }); l.boite([s * 0.3 - 0.065, 0.9, -0.03, s * 0.3 + 0.065, 1.44, 0.03], { couche: 'uni', couleur: C.creme, ombre: false }); }
        l.quad([-0.17, 1, 0.136], [0.17, 1, 0.136], [0.17, 1.38, 0.136], [-0.17, 1.38, 0.136], { region: 'dossard' }); l.cylindre([0, 1.46, 0], [0, 1.54, 0], 0.05, { couche: 'bois', couleur: '#e0b27a' });
        l.cylindre([0, 1.79, 0], [0, 1.84, 0], 0.115, { r2: 0.08, couche: 'uni', couleur: C.brique, cotes: 12 }); l.boite([-0.08, 1.78, 0.06, 0.08, 1.8, 0.2], { couche: 'uni', couleur: C.brique, ombre: false });
      }); }
  }

  // --- Passage technique, couloir, sas ------------------------------------------------------------------
  function passage() {
    const l = lot('passage');
    for (const [y, z, r, c] of [[2.38, -2.16, 0.1, '#b0603a'], [2.12, -2.2, 0.06, C.acier], [2.42, -1.88, 0.05, '#6c7a5c']]) socle.tuyau(l, [[12.3, y, z], [X1, y, z]], r, c);
    for (const x of [15.4, 24.6, 34.8]) { l.cylindre([x, 0, -2.2], [x, 2.3, -2.2], 0.055, { couleur: '#b0603a', pas: 0.8 }); l.cylindre([x, 1.2, -2.2], [x, 1.2, -2.08], 0.02, { couleur: C.acier }); l.cylindre([x, 1.2, -2.1], [x, 1.2, -2.07], 0.11, { couche: 'uni', couleur: C.brique, cotes: 12 }); }
    { // Armoire : à gauche une tablette ouverte (fusible), à droite la cachette
      const b = boiteDe('armoire'), [x0, , z0, x1, h, z1] = b, m = (x0 + x1) / 2, o = { couche: 'metal', couleur: '#5d7078', pas: 0.6 };
      l.boite(b, { ...o, par: { '+z': null } }); l.boite([m - 0.02, 0, z0, m + 0.02, h, z1], { ...o, ombre: false }); l.quad([x0, 0, z0 + 0.02], [m, 0, z0 + 0.02], [m, h, z0 + 0.02], [x0, h, z0 + 0.02], { region: 'casierNoir', pas: 0.5 });
      for (const y of [0.05, 0.6, 1.16, 1.72]) l.boite([x0 + 0.02, y, z0 + 0.03, m - 0.02, y + 0.03, z1 + (y === 1.16 ? 0.03 : -0.03)], { ...o, couleur: '#7d8f90', ombre: false });
      l.boite([x0 + 0.08, 0.63, z0 + 0.1, x0 + 0.4, 0.88, z1 - 0.1], { region: 'carton', ombre: false }); l.avec(rot(x0, z1, -1.9), () => l.boite([-0.58, 0.03, 0, 0, h - 0.03, 0.02], { ...o, couleur: '#7c8f92', ombre: false }));
    }
    { const b = boiteDe('etabli'), [x0, , z0, x1, , z1] = b; l.boite([x0, 0.82, z0, x1, 0.9, z1], { couche: 'bois', couleur: '#b9763f' }); l.boite([x0, 0.3, z0, x1, 0.34, z1], { couche: 'bois', couleur: '#8a5a34' });
      for (const x of [x0, x1 - 0.07]) for (const z of [z0, z1 - 0.07]) l.boite([x, 0, z, x + 0.07, 0.82, z + 0.07], { couche: 'bois', couleur: '#7c4c2c', ombre: false });
      l.boite([x0, 1.2, -2.3, x1, 1.85, -2.27], { couche: 'bois', couleur: '#d6a566', ombre: false }); for (const [s, w, c] of [[0.2, 0.04, C.acier], [0.45, 0.24, C.petrole], [0.9, 0.04, C.brique]]) l.boite([x0 + s, 1.32, -2.27, x0 + s + w, w > 0.1 ? 1.38 : 1.72, -2.25], { couche: 'metal', couleur: c, ombre: false }); l.boite([x0 + 0.1, 0.34, -2.2, x0 + 0.45, 0.6, -1.9], { region: 'carton', ombre: false }); }
    for (const x of [16.5, 23, 30.5, 38]) socle.neon('passage', x, 2.52, -1.2, 1.4, 'x');
    plaque(l, 'reserve', 12.3, 2.42, -1.4, 1.1, 0.27, '+x'); plaque(l, 'grille', 28, 0.5, -2.3, 0.7, 0.45, '+z'); plaque(l, 'grille', 17.5, 1.9, -0.3, 0.7, 0.45, '-z');
  }
  function couloir() {
    const l = lot('couloir'), x0 = Z.couloir.rect[0], x1 = Z.couloir.rect[2], zs = Z.couloir.rect[3], m = (x0 + x1) / 2;
    for (const [dx, y, r, c] of [[0.18, 2.78, 0.11, '#b0603a'], [0.44, 2.84, 0.06, C.acier], [0.1, 2.52, 0.05, '#6c7a5c']]) socle.tuyau(l, [[x1 - dx, y, -8], [x1 - dx, y, zs]], r, c);
    { const b = boiteDe('casiers-couloir'); socle.casiers(b, { beants: 0 }); l.boite([46.5, 2, 9.75, 47.05, 2.32, 10.3], { region: 'carton', ombre: false }); l.boite([46.36, 1.12, 10.6, 46.72, 1.15, 10.7], { couche: 'metal', couleur: '#7d8f90', ombre: false }); }
    { const b = boiteDe('distributeur'); l.boite(b, { couche: 'metal', couleur: C.brique, pas: 0.5, par: { '-x': { region: 'distributeur', emis: [0.85, 0.12], couleur: '#ffffff' } } }); plaque(l, 'panne', b[0], 1.32, 17.12, 0.36, 0.16, '-x', { epaisseur: 0.015 }); }
    l.boite([x1 - 0.12, 1.2, 0.38, x1, 1.86, 0.82], { couche: 'metal', couleur: C.petrole, ombre: false, par: { '-x': { region: 'telephone', couleur: '#ffffff' } } }); l.cylindre([x1 - 0.06, 0.7, 0.72], [x1 - 0.06, 1.2, 0.72], 0.012, { couche: 'uni', couleur: C.nuit });
    l.boite([x1 - 0.04, 1.12, 2.4, x1, 1.88, 3.4], { couche: 'bois', couleur: '#c08c54', ombre: false });
    plaque(l, 'affiche1', x1, 1.95, 6.2, 0.72, 1.12, '-x', { cote: C.creme }); plaque(l, 'affiche3', x0, 1.95, 14, 0.72, 1.12, '+x', { cote: C.creme }); plaque(l, 'affiche2', x1, 1.95, 21, 0.72, 1.12, '-x', { cote: C.creme });
    plaque(l, 'service', m, 2.3, -8, 1.15, 0.22, '+z'); plaque(l, 'terrain', x0, 2.42, 2.9, 1.15, 0.28, '+x'); plaque(l, 'terrain', x0, 2.42, 22.3, 1.15, 0.28, '+x'); plaque(l, 'passage', x0, 2.42, -1.3, 1.3, 0.3, '+x'); plaque(l, 'grille', x0, 0.6, 18.6, 0.7, 0.45, '+x');
    l.boite([x1 - 0.12, 1.08, -5.3, x1, 1.72, -4.7], { couche: 'metal', couleur: '#5b6256', par: { '-x': { region: coffret(), couleur: '#ffffff' } } }); l.cylindre([x1 - 0.05, 1.7, -4.8], [x1 - 0.05, 2.5, -4.8], 0.025, { couleur: C.acier });
    l.boite([x0, 1.05, -6.6, x0 + 0.04, 1.62, -5.4], { couche: 'bois', couleur: '#a6764a', ombre: false }); for (const z of [-6.35, -6, -5.65]) { l.boite([x0 + 0.04, 1.36, z - 0.025, x0 + 0.18, 1.4, z + 0.025], { couche: 'uni', couleur: '#d23a26', ombre: false }); l.boite([x0 + 0.15, 1.36, z - 0.025, x0 + 0.18, 1.46, z + 0.025], { couche: 'uni', couleur: '#d23a26', ombre: false }); }
    plaque(l, 'bouton', 48.92, 1.2, zs, 0.24, 0.24, '-z', { epaisseur: 0.07 }); l.cylindre([48.92, 1.32, zs - 0.04], [48.92, 3, zs - 0.04], 0.02, { couleur: C.acier });
    for (const z of [-5, 1, 6.6, 13, 19.5, 24.5]) socle.neon('couloir', m, 2.86, z, 1.6, 'z', { mort: z === 13 });
    l.cylindre([49.14, 0.02, 24.6], [49.14, 0.5, 24.6], 0.09, { couche: 'uni', couleur: '#c23422', cotes: 12 }); l.cylindre([49.14, 0.5, 24.6], [49.14, 0.6, 24.6], 0.05, { couche: 'uni', couleur: C.nuit, r2: 0.02 });
  }
  function sas() {
    const l = lot('sas'), m = 47.8, zs = Z.sas.rect[3];
    plaque(l, 'escalier', m, 1.2, zs, 1.5, 2.36, '-z', { epaisseur: 0.04, cote: C.petrole, emis: [0.5, 0.35] });
    const o = { couche: 'metal', couleur: C.petrole, ombre: false }; for (const x of [m - 0.82, m + 0.74]) l.boite([x, 0, zs - 0.12, x + 0.09, 2.45, zs], o); l.boite([m - 0.82, 2.38, zs - 0.12, m + 0.83, 2.47, zs], o);
    plaque(l, 'vestiaires', m, 2.72, zs, 1.5, 0.36, '-z', { emis: [0.5, 0.2] }); socle.neon('sas', m, 2.86, 28.8, 1.4, 'x');
  }

  // --- Ce qui bouge -----------------------------------------------------------------------------------------
  function mobilesEtReperes() {
    socle.mobile('porte-coupe-feu', (l, b) => l.boite([b[0], 0, b[2], b[3], b[4], b[5]], { couche: 'metal', couleur: '#8c2c20', ombre: false, dessous: true, pas: 0.5, par: { '-z': { region: 'porteCF', couleur: '#ffffff' }, '+z': { region: 'porteCF', couleur: '#ffffff' } } }),
      (m, { de, vers, t }) => {
        const n = (e) => (e === 'ouverte' ? 1 : 0), moteur = contexteMoteur(); // le moteur la lève sur toute sa durée
        const k = Math.max(lerp(n(de), n(vers), doux(t)), moteur * 0.9, effort * 0.14); m.position.y = k * 2.2; m.visible = !(vers === 'ouverte' && t >= 1);
      });
    let effort = 0;
    const contexteMoteur = () => { const r = socle.contexte.etat?.moteurs?.porte, d = donnees.moteurs.porte.duree; return r > 0 ? 1 - r / d : 0; };
    // Chaîne et cadenas, jusqu'au coup de coupe-boulon ; puis la manivelle, pendant l'effort
    socle.interaction('porte', (l) => {
      for (const [a, b, n] of [[[-0.78, 0.35], [0.78, -0.25], 22], [[-0.78, -0.3], [0.78, 0.3], 22]]) for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, y = (k) => lerp(a[1], b[1], k) - 0.10 * Math.sin(PI * k); l.cylindre([lerp(a[0], b[0], t), y(t), i % 2 ? 0.012 : -0.012], [lerp(a[0], b[0], u), y(u), i % 2 ? 0.012 : -0.012], i % 2 ? 0.026 : 0.017, { couche: 'metal', couleur: '#5f574d', cotes: 6 }); }
      l.boite([-0.09, -0.24, -0.06, 0.09, -0.04, 0.02], { couche: 'metal', couleur: '#d09a3a', ombre: false }); l.boite([0.04, -0.4, -0.05, 0.2, -0.27, -0.045], { couche: 'uni', couleur: C.creme, ombre: false });
    }, (m) => { m.visible = !socle.drapeau('chaine'); }, { position: [47.8, 1.25, 26.96], sonde: [47.8, 1.3, 26.3] });
    const lm = socle.nouveauLot(); socle.MODELES.manivelle(lm); const manivelle = socle.ajouterMaillage(lm, { eclairage: 'sonde', p: [47.8, 1.1, 26.4] }); manivelle.rotation.set(-PI / 2, 0, 0); manivelle.position.set(46.75, 1.05, 26.98); manivelle.visible = false;
    socle.surBus('action:tenue', ({ id, active, progression = 0, animation }) => { if (id !== 'porte') return; const m = animation === 'manivelle'; manivelle.visible = m && (active || progression > 0); manivelle.userData.p = m ? progression : 0; });
    decor.update = (dt) => { effort += ((manivelle.userData.p || 0) - effort) * Math.min(1, dt * 2.5); manivelle.rotation.y = -effort * 60; };
    decor.remettre = () => { effort = 0; manivelle.userData.p = 0; manivelle.visible = false; };
    socle.voyant([48.92, 2.35, 26.9], () => (contexteMoteur() > 0 || socle.etatMobile('porte-coupe-feu') === 'ouverte' ? '#5fdc4c' : socle.drapeau('coffret-gradins') && socle.drapeau('coffret-couloir') ? '#ffb030' : '#ff2a14'), 0.5);

    // Coffrets et disjoncteur : un levier, un voyant
    const levier = (id, p, a, fait) => socle.interaction(id, (l) => l.avec(rot(0, 0, a), () => { l.boite([-0.045, 0, 0, 0.045, 0.2, 0.05], { couche: 'uni', couleur: '#d23a26' }); l.boite([-0.07, 0.17, 0, 0.07, 0.23, 0.06], { couche: 'uni', couleur: '#2c2320' }); }), (m, { progression }) => { const k = fait() ? 1 : progression; m.scale.y = lerp(-1, 1, k) || 0.01; }, { position: p, sonde: [p[0] + Math.sin(a) * 0.6, p[1], p[2] + Math.cos(a) * 0.6] });
    levier('coffret-gradins', [20, 1.24, Z1 - 0.13], PI, () => socle.drapeau('coffret-gradins')); levier('coffret-couloir', [49.17, 1.34, -5], -PI / 2, () => socle.drapeau('coffret-couloir')); levier('disjoncteur', [1.44, 1.45, -7.9], 0, () => socle.drapeau('courant'));
    const etatVoyant = (pret, fait) => () => (fait() ? '#5fdc4c' : pret() ? '#ffb030' : '#5a1208'), courant = () => socle.drapeau('courant');
    socle.voyant([20.2, 1.56, Z1 - 0.16], etatVoyant(courant, () => socle.drapeau('coffret-gradins')), 0.3); socle.voyant([49.14, 1.66, -4.8], etatVoyant(courant, () => socle.drapeau('coffret-couloir')), 0.3); socle.voyant([0.98, 1.8, -7.85], etatVoyant(() => socle.objetPris('fusible') && socle.objetPris('fusible-2'), courant), 0.3);

    // Objets : poses sur les supports réels
    const T = PI / 2;
    socle.objet('sifflet', socle.MODELES.sifflet, { y: 0.5, rotation: [0, 0.6, 0] }); socle.objet('baskets', socle.MODELES.baskets, { y: 0.004, rotation: [0, 0.5, 0] }); socle.objet('plan', socle.MODELES.plan, { dx: 0.045, rotation: [0, -T, 0], sonde: [48.8, 1.5, 2.9] });
    const f = { poses: { 'table-marque': { y: 0.802 }, 'sous-gradins-est': { y: 0.004, rotation: [0, 0.7, 0] }, armoire: { y: 1.19, dz: -0.02, rotation: [0, 0.2, 0] }, 'casiers-couloir': { y: 1.15, dz: -0.03, rotation: [0, 0.1, 0], echelle: 0.8 } } };
    socle.objet('fusible', socle.MODELES.fusible, f); socle.objet('fusible-2', socle.MODELES.fusible, f);
    socle.objet('manivelle', socle.MODELES.manivelle, { poses: { etabli: { y: 0.93, dx: 0.2, rotation: [0, 0.3, T] }, 'crochet-couloir': { y: 1.4, dx: 0.07, rotation: [PI, T, 0], sonde: [46.9, 1.3, -6] } } });
    socle.objet('embout', socle.MODELES.embout, { echelle: 1.5, y: 0.004 }); socle.objet('pince', socle.MODELES.pince, { poses: { cage: { y: 1.25, dx: 0.1, dz: -0.05, rotation: [T, 0, -T] }, tatamis: { y: 1.25, dz: -0.3, rotation: [0, 0.5, 0] } } });

    // Repères d'événements
    socle.repere('telephone', (l) => { l.boite([-0.05, -0.17, -0.05, 0.05, 0.17, 0.04], { couche: 'uni', couleur: '#2c2320' }); for (const s of [-0.15, 0.15]) l.boite([-0.07, s - 0.05, -0.06, 0.07, s + 0.05, 0.04], { couche: 'uni', couleur: '#2c2320' }); },
      (m, actif, { temps, reduit }) => { m.rotation.x = T; m.rotation.y = actif && !reduit && temps % 3 < 1.3 ? Math.sin(temps * 46) * 0.07 : 0; }, { position: [49.13, 1.72, 0.6], halo: [49.05, 1.98, 0.6], sonde: [48.8, 1.5, 0.6] });
    socle.repere('objets-trouves', (l) => l.boite([-0.42, 0, -0.2, 0.42, 0.5, 0.2], { couche: 'bois', couleur: '#c08f58', par: { '+y': { couleur: '#3a1c12' }, '-z': { region: 'trouves' }, '+z': { region: 'trouves' }, '+x': { region: 'carton' }, '-x': { region: 'carton' } } }), null, { position: [13, 0, Z1 - 0.23], halo: [13, 0.62, 26.7], sonde: [13, 0.6, 26.2] });
    socle.repere('parcours', (l) => l.boite([-0.03, 0, -0.42, 0.06, 0.5, 0.42], { couche: 'metal', couleur: C.petrole, par: { '+x': { region: 'chrono', couleur: '#ffffff', emis: [0.9, 0.25] }, '-x': { couleur: C.petrole } } }), null, { position: [34.32, 1.3, 5.95], halo: [34.45, 1.86, 6.25], sonde: [35, 1.4, 6] });
    socle.repere('mannequin', (l) => { l.sphere([0, 0.115, 0], 0.115, { couche: 'bois', couleur: '#e6ba84', cotes: 14, aplati: 1.15 }); for (const s of [-0.06, 0.025]) l.boite([s, 0.12, 0.095, s + 0.035, 0.14, 0.115], { couche: 'uni', couleur: C.nuit }); l.boite([-0.045, 0.06, 0.09, 0.045, 0.072, 0.108], { couche: 'uni', couleur: C.brique }); },
      (m, actif, { temps }) => { m.rotation.y = -T + 0.9 + (actif ? Math.sin(temps * 0.35) * 0.35 : 0); }, { position: [7.45, 1.53, -2.65], halo: [7.2, 1.25, -2.4], sonde: [7, 1.6, -2] });
    socle.repere('distributeur', null, null, { halo: [48.44, 1.62, 17.8] }); socle.repere('micro', null, null, { halo: [22.2, 1, 0.6] });
    // Ballons à plat, quand Jacques tient la trouée
    socle.mobile('jacques-gradins', (l) => { for (let i = 0; i < 18; i++) { const a = H() * 6.3, r = H() * 0.75; l.sphere([23 + Math.cos(a) * r, 0.04 + (1 - r) * 0.12 * H(), 24.3 + Math.sin(a) * r * 0.6], 0.115, { aplati: 0.42, tour: H() * 6, cotes: 9, couleur: '#d8b090' }); } }, (m, { vers }) => { m.visible = vers === 'present'; });
  }
}

// Décor du terrain (-3) : construit la géométrie à partir de TERRAIN, puis l'anime.
import * as THREE from 'three';
import { TERRAIN } from './terrain-donnees.js';
import { creerMatieres, hasard } from './materiaux.js';
import { Lot, creerCuisson } from './geometrie.js';

const PI = Math.PI;
const C = {
  creme: '#F3D7A0', brique: '#A83225', orange: '#D95A24', clair: '#F49A3C', petrole: '#34424A', petroleClair: '#5d7078',
  nuit: '#3b211b', brun: '#54201B', mur: '#c3ae92', murHaut: '#a8937c', rougeMur: '#a03324', acier: '#8d8a84', boisRouge: '#b9622f', boisClair: '#d69a57',
  poutre: '#8e5a3a', plafond: '#5a3a2c', sauge: '#75805B',
};
const SOLEIL = [0.57, -0.47, 0.72]; // identique à SOL dans materiaux.js
const POTEAUX_N = [4.6, 11, 17.4, 23.8, 30.2], POTEAUX_O = [0.5, 5.3, 10.1, 14.9, 19.7];
const NEONS_X = [7.8, 14.2, 20.6, 27], NEONS_Z = [4.8, 11, 17.2];
const HAUT_PORTE = 2.2;

const rot = (cx, cz, a, y = 0) => new THREE.Matrix4().makeTranslation(cx, y, cz).multiply(new THREE.Matrix4().makeRotationY(a));
const lerp = (a, b, t) => a + (b - a) * t;
const doux = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

export function creerTerrain(contexte) {
  const { bus, scene, options, etat, rendu } = contexte;
  const donnees = contexte.donnees || TERRAIN;
  const racine = new THREE.Group();
  racine.name = 'terrain';
  const desabonner = [];
  const jetables = [];
  let matieres = null, cuisson = null;
  const H = hasard(1974);

  // État animé
  let courant = 0, courantCible = 0, tCourant = 0, temps = 0;
  const mobiles = {};
  const objets = {};
  const reperes = {};
  let manivelle = null, voyant = null, haloVoyant = null, neonFatigue = null, poussiere = null, levier = null, fusiblePose = null, tasBallons = null;
  let progression = 0, progressionVue = 0, porteOuverte = 0, porteCible = 0, dureePorte = 3;

  const boiteDe = (id) => donnees.obstacles.find((o) => o.id === id).boite;
  const reduire = () => !!options?.valeurs?.reduireEffets;

  // --- Architecture ------------------------------------------------------------------

  const BANDES = {
    'grande-salle': [[0, 0.13, C.nuit, 'uni'], [0.13, 1.55, C.rougeMur], [1.55, 1.61, C.brun, 'uni'], [1.61, 7, C.mur]],
    reserve: [[0, 0.12, C.nuit, 'uni'], [0.12, 3.2, '#b89a74']],
    passage: [[0, 1.0, '#7d5a45'], [1.0, 1.06, C.clair, 'uni'], [1.06, 2.6, '#a08a76']],
    couloir: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.petroleClair], [1.15, 1.29, C.orange, 'uni'], [1.29, 3, '#d3bd98']],
    sas: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.sauge], [1.15, 1.29, C.creme, 'uni'], [1.29, 3, '#d3bd98']],
  };
  const zones = donnees.zones.filter((z) => z.id !== 'sous-gradins');
  const zoneEn = (x, z) => zones.find((q) => x > q.rect[0] && x < q.rect[2] && z > q.rect[1] && z < q.rect[3]);

  function murs(lots) {
    const coupX = [...new Set(zones.flatMap((z) => [z.rect[0], z.rect[2]]))], coupZ = [...new Set(zones.flatMap((z) => [z.rect[1], z.rect[3]]))];
    const pan = (b, face, yMin) => {
      const surX = face[1] === 'z', i0 = surX ? 0 : 2, i1 = surX ? 3 : 5;
      const fixe = face === '+z' ? b[5] : face === '-z' ? b[2] : face === '+x' ? b[3] : b[0], sens = face[0] === '+' ? 1 : -1;
      const cuts = [b[i0], ...(surX ? coupX : coupZ).filter((c) => c > b[i0] && c < b[i1]), b[i1]].sort((a, c) => a - c);
      for (let i = 0; i < cuts.length - 1; i++) {
        const a = cuts[i], c = cuts[i + 1], m = (a + c) / 2;
        const zone = surX ? zoneEn(m, fixe + sens * 0.05) : zoneEn(fixe + sens * 0.05, m);
        if (!zone) continue;
        for (const [y0, y1, couleur, couche = 'beton'] of BANDES[zone.id]) {
          const bas = Math.max(y0, yMin), haut = Math.min(y1, zone.hauteur);
          if (haut <= bas) continue;
          const P = (s, y) => (surX ? [s, y, fixe] : [fixe, y, s]);
          const g = (surX ? sens > 0 : sens < 0) ? a : c, d = g === a ? c : a;
          lots[zone.id].quad(P(g, bas), P(d, bas), P(d, haut), P(g, haut), { couche, couleur, bord: false, pas: 0.5 });
        }
      }
    };
    for (const { boite: b } of donnees.murs) {
      lots.occ.push(b);
      for (const f of ['+z', '-z', '+x', '-x']) pan(b, f, 0);
    }
    for (const o of donnees.ouvertures) {
      const surX = o.axe === 'z', [x, z] = o.de, [x2, z2] = o.a;
      // Épaisseur du mur percé : 30 cm, du côté où il se trouve
      const e = surX ? (z === 0 ? [-0.3, 0] : [22, 22.3]) : (x === 12 ? [12, 12.3] : [34, 34.3]);
      const b = surX ? [x, HAUT_PORTE, e[0], x2, 7, e[1]] : [e[0], HAUT_PORTE, z, e[1], 7, z2];
      const la = zoneEn(...(surX ? [(x + x2) / 2, e[0] - 0.1] : [e[0] - 0.1, (z + z2) / 2])), lb = zoneEn(...(surX ? [(x + x2) / 2, e[1] + 0.1] : [e[1] + 0.1, (z + z2) / 2]));
      lots.occ.push(b);
      for (const f of surX ? ['+z', '-z'] : ['+x', '-x']) pan(b, f, HAUT_PORTE);
      const lot = lots[(la.id === 'grande-salle' ? la : lb).id === 'grande-salle' ? 'grande-salle' : lb.id];
      const cad = { couche: 'metal', couleur: C.petrole, ombre: false };
      const [a0, a1] = surX ? [x, x2] : [z, z2], p0 = e[0] - 0.04, p1 = e[1] + 0.04;
      const bt = (s0, y0, s1, y1) => (surX ? [s0, y0, p0, s1, y1, p1] : [p0, y0, s0, p1, y1, s1]);
      lot.boite(bt(a0 - 0.05, 0, a0 + 0.04, HAUT_PORTE + 0.07), cad); lot.boite(bt(a1 - 0.04, 0, a1 + 0.05, HAUT_PORTE + 0.07), cad);
      lot.boite(bt(a0 - 0.05, HAUT_PORTE - 0.03, a1 + 0.05, HAUT_PORTE + 0.07), cad);
      // Seuil
      const q = bt(a0, 0, a1, 0);
      lot.quad([q[0], 0.006, q[5]], [q[3], 0.006, q[5]], [q[3], 0.006, q[2]], [q[0], 0.006, q[2]], { couche: 'metal', couleur: '#8a6d50' });
    }
    // Sols et plafonds
    const plan = (lot, r, y, haut, opt) => haut
      ? lot.quad([r[0], y, r[1]], [r[2], y, r[1]], [r[2], y, r[3]], [r[0], y, r[3]], opt)
      : lot.quad([r[0], y, r[3]], [r[2], y, r[3]], [r[2], y, r[1]], [r[0], y, r[1]], opt);
    const Z = Object.fromEntries(zones.map((z) => [z.id, z]));
    plan(lots.sol, Z['grande-salle'].rect, 0, false, { couche: 'parquet', couleur: '#f2c49c', brillant: 1, bord: false, pas: 0.3 });
    plan(lots['grande-salle'], Z['grande-salle'].rect, 7, true, { couche: 'plafond', couleur: C.plafond, bord: false, pas: 1.4 });
    plan(lots.reserve, Z.reserve.rect, 0, false, { couche: 'beton', couleur: '#8a735e', bord: false, pas: 0.35 });
    plan(lots.reserve, Z.reserve.rect, 3.2, true, { couche: 'beton', couleur: '#8a7058', bord: false, pas: 1 });
    plan(lots.passage, Z.passage.rect, 0, false, { couche: 'beton', couleur: '#75604f', bord: false, pas: 0.35 });
    plan(lots.passage, Z.passage.rect, 2.6, true, { couche: 'beton', couleur: '#7a6352', bord: false, pas: 0.8 });
    plan(lots.couloir, Z.couloir.rect, 0, false, { couche: 'carrelage', couleur: '#e6c39c', bord: false, pas: 0.35 });
    plan(lots.couloir, Z.couloir.rect, 3, true, { couche: 'plafond', couleur: '#b39a7d', bord: false, pas: 0.8 });
    plan(lots.sas, Z.sas.rect, 0, false, { couche: 'carrelage', couleur: '#e6c39c', bord: false, pas: 0.35 });
    plan(lots.sas, Z.sas.rect, 3, true, { couche: 'plafond', couleur: '#b39a7d', bord: false, pas: 0.8 });
    for (const id of ['reserve', 'passage', 'couloir', 'sas']) { const r = Z[id].rect, h = Z[id].hauteur; lots.occ.push([r[0], h, r[1], r[2], h + 0.15, r[3]]); }
  }

  // Panneau plat posé contre un mur : centre au mur, face = direction regardée.
  function plaque(lot, region, x, y, z, l, h, face, opt = {}) {
    const e = opt.epaisseur ?? 0.03;
    const b = face[1] === 'z' ? [x - l / 2, y - h / 2, face[0] === '+' ? z : z - e, x + l / 2, y + h / 2, face[0] === '+' ? z + e : z]
      : [face[0] === '+' ? x : x - e, y - h / 2, z - l / 2, face[0] === '+' ? x + e : x, y + h / 2, z + l / 2];
    lot.boite(b, { couche: 'uni', couleur: opt.cote || C.nuit, ombre: false, ...opt, par: { [face]: { region, couleur: opt.couleur || '#ffffff', emis: opt.emis, pas: 0.5, miroir: opt.miroir } } });
  }

  function salle(lot, sol) {
    const occ = lot.occulteurs;
    // Lignes du terrain et surfaces peintes
    const creme = { couche: 'uni', couleur: '#f7dfae', brillant: 0.8, bord: false, pas: 0.4 }, e = 0.05;
    const y = 0.006, rect = (x0, z0, x1, z1, o = creme) => sol.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], o);
    const peint = (c) => ({ couche: 'parquet', couleur: c, brillant: 0.9, bord: false, pas: 0.4 });
    const [X0, Z0, X1, Z1] = donnees.terrainDeBasket;
    rect(X0 - e, Z0 - e, X1 + e, Z0 + e); rect(X0 - e, Z1 - e, X1 + e, Z1 + e);
    rect(X0 - e, Z0 + e, X0 + e, Z1 - e); rect(X1 - e, Z0 + e, X1 + e, Z1 - e); rect(17 - e, Z0 + e, 17 + e, Z1 - e);
    const yb = 0.003;
    sol.anneau(17, 9, yb, 0, 1.76, 0, PI * 2, peint('#e07a3c'));
    sol.anneau(17, 9, y, 1.75, 1.85, 0, PI * 2, creme);
    for (const s of [0, 1]) sol.avec(s ? rot(17, 9, PI).multiply(new THREE.Matrix4().makeTranslation(-17, 0, -9)) : new THREE.Matrix4(), () => {
      const n = 8; // raquette trapézoïdale d'époque
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, xa = lerp(3, 8.8, a), xb = lerp(3, 8.8, b), da = lerp(3, 1.8, a), db = lerp(3, 1.8, b);
        for (const [p, q] of [[-1, 0], [0, 1]]) sol.quad([xa, yb, 9 + da * q], [xb, yb, 9 + db * q], [xb, yb, 9 + db * p], [xa, yb, 9 + da * p], peint('#b04a33'));
        for (const g of [-1, 1]) {
          const k = [[xa, y, 9 + g * da + e], [xb, y, 9 + g * db + e], [xb, y, 9 + g * db - e], [xa, y, 9 + g * da - e]];
          sol.quad(...k, creme);
        }
      }
      rect(8.8 - e, 7.2, 8.8 + e, 10.8);
      sol.anneau(8.8, 9, y, 1.75, 1.85, -PI / 2, PI / 2, creme);
      for (let i = 0; i < 7; i++) sol.anneau(8.8, 9, y, 1.75, 1.85, PI / 2 + (i + 0.25) * PI / 7, PI / 2 + (i + 0.75) * PI / 7, creme);
      const a = Math.acos(1.2 / 6.25) ; // grand arc, rejoint la ligne de fond
      sol.anneau(4.2, 9, y, 6.2, 6.3, -a - 0.0, a + 0.0, creme); rect(3, 9 - 6.3 * Math.sin(a), 5.4, 9 - 6.2 * Math.sin(a)); rect(3, 9 + 6.2 * Math.sin(a), 5.4, 9 + 6.3 * Math.sin(a));
    });

    // Portiques : poteaux et poutres
    const bet = { couche: 'beton', couleur: '#c0ab92', pas: 0.6 }, pout = { couche: 'plafond', couleur: C.poutre, pas: 1.6, ech: 2.2 };
    for (const x of POTEAUX_N) {
      lot.boite([x - 0.26, 0, 0, x + 0.26, 6.3, 0.15], { ...bet, faces: ['+z', '+x', '-x'] });
      lot.boite([x - 0.26, 2.6, 21.85, x + 0.26, 6.3, 22], { ...bet, faces: ['-z', '+x', '-x'] });
      lot.boite([x - 0.24, 6.25, 0, x + 0.24, 7, 22], { ...pout, faces: ['+x', '-x', '-y'] });
    }
    for (const z of POTEAUX_O) lot.boite([0, 0, z - 0.24, 0.15, 7, z + 0.24], { ...bet, faces: ['+x', '+z', '-z'] });
    for (const z of [5.5, 11, 16.5]) lot.boite([0, 6.48, z - 0.18, 34, 7, z + 0.18], { ...pout, faces: ['+z', '-z', '-y'] });
    for (let x = 1.4; x < 34; x += 1.6) if (!POTEAUX_N.some((p) => Math.abs(p - x) < 0.3)) lot.boite([x - 0.06, 6.8, 0, x + 0.06, 7, 22], { ...pout, couleur: '#70452f', faces: ['+x', '-x', '-y'], ombre: false, pas: 2.6 });

    // Caissons lumineux au jardin peint
    const vitre = (cx, l, mur, i) => {
      const demi = l / 2, y0 = 3.45, y1 = 5.75, r = i % 2 ? 'jardin2' : 'jardin1';
      const P = (s, yy, p) => (mur === 'N' ? [s, yy, p] : [p, yy, -s]);
      const c = mur === 'N' ? cx : -cx, bx = (s0, a, s1, b, p) => { const u = P(s0, a, 0), v = P(s1, b, p); return [Math.min(u[0], v[0]), Math.min(u[1], v[1]), Math.min(u[2], v[2]), Math.max(u[0], v[0]), Math.max(u[1], v[1]), Math.max(u[2], v[2])]; };
      const cad = { couche: 'metal', couleur: '#3a322f', ombre: false, pas: 1.3 };
      lot.quad(P(c - demi, y0, 0.03), P(c + demi, y0, 0.03), P(c + demi, y1, 0.03), P(c - demi, y1, 0.03), { region: r, couleur: '#ffdca8', emis: [1.0, 0.32], bord: false, pas: 1.3 });
      for (const [a, b, d, f] of [[-demi - 0.09, y0 - 0.1, demi + 0.09, y0], [-demi - 0.09, y1, demi + 0.09, y1 + 0.1], [-demi - 0.09, y0, -demi, y1], [demi, y0, demi + 0.09, y1]]) lot.boite(bx(c + a, b, c + d, f, 0.13), cad);
      for (let k = 1; k < 5; k++) { const s = c - demi + l * k / 5; lot.boite(bx(s - 0.028, y0, s + 0.028, y1, 0.075), cad); }
      lot.boite(bx(c - demi, 4.57, c + demi, 4.63, 0.075), cad);
      lot.boite(bx(c - demi - 0.14, y0 - 0.16, c + demi + 0.14, y0 - 0.1, 0.15), { ...bet, ombre: false });
    };
    vitre(2.35, 3.7, 'N', 0); vitre(7.8, 4.9, 'N', 1); vitre(14.2, 4.9, 'N', 0); vitre(20.6, 4.9, 'N', 1); vitre(27, 4.9, 'N', 0); vitre(32.1, 3, 'N', 1);
    [2.9, 7.7, 12.5, 17.3].forEach((z, i) => vitre(z, 3.7, 'O', i));
    plaque(lot, 'jardinPlaque', 0, 2.98, 12.5, 1.7, 0.3, '+x');
    plaque(lot, 'jardinPlaque', 14.2, 2.98, 0, 1.7, 0.3, '+z');

    // Bande courbe du mur est, puis retour sur le mur sud
    const centre = (z) => lerp(3.12, 4.62, doux((z - 3.6) / 4.6)), larg = 0.42;
    const bandes = ['#a5301f', '#dc6a26', '#f0a23a'];
    const pts = []; for (let i = 0; i <= 60; i++) { const z = 22 * i / 60, d = 0.05, p = (centre(z + d) - centre(z - d)) / (2 * d), n = Math.hypot(1, p); pts.push([z, centre(z), -p / n, 1 / n]); }
    bandes.forEach((couleur, b) => {
      const o0 = larg * (1.5 - b), o1 = o0 - larg, P = (q, o) => [33.988, q[1] + o * q[3], Math.min(22, Math.max(0, q[0] + o * q[2]))];
      for (let i = 0; i < 60; i++) lot.quad(P(pts[i], o1), P(pts[i + 1], o1), P(pts[i + 1], o0), P(pts[i], o0), { couche: 'beton', couleur, bord: false, normale: [-1, 0, 0], pas: 0.5 });
      lot.quad([34, 4.62 + o1, 21.988], [9, 4.62 + o1, 21.988], [9, 4.62 + o0, 21.988], [34, 4.62 + o0, 21.988], { couche: 'beton', couleur, bord: false, pas: 0.6 });
    });
    lots_ajoures.quad([10.7, 3.0, 21.97], [7.5, 3.0, 21.97], [7.5, 6.2, 21.97], [10.7, 6.2, 21.97], { region: 'moinsTrois', bord: false, couleur: '#f4e6d2', pas: 0.6 });
    lot.boite([15.3, 3.6, 21.8, 18.7, 5.3, 22], { couche: 'metal', couleur: C.petrole, par: { '-z': { region: 'tableau', couleur: '#ffffff', emis: [0.25, 0.5], pas: 0.6 } } });

    // Espaliers
    const espalier = (x, z, a, travees) => lot.avec(rot(x, z, a), () => {
      const l = 0.92, b = { couche: 'bois', couleur: C.boisRouge, ombre: false }, L = l * travees;
      for (let i = 0; i <= travees; i++) lot.boite([i * l - L / 2 - 0.045, 0, 0.0, i * l - L / 2 + 0.045, 2.65, 0.14], { ...b, pas: 1.4 });
      for (let i = 0; i < travees; i++) for (let k = 0; k < 13; k++) { const y0 = 0.16 + k * 0.19; lot.boite([i * l - L / 2 + 0.045, y0, 0.055, (i + 1) * l - L / 2 - 0.045, y0 + 0.04, 0.1], { ...b, couleur: '#c8713a', faces: ['+z', '+y', '-y'] }); }
      lot.quad([-L / 2, 0.02, 0.006], [L / 2, 0.02, 0.006], [L / 2, 2.6, 0.006], [-L / 2, 2.6, 0.006], { couche: 'beton', couleur: '#5e2018', bord: false, pas: 0.7 }); // ombre peinte
    });
    espalier(9.35, 0, 0, 3); espalier(13, 0, 0, 2); espalier(21.4, 0, 0, 3); espalier(26.4, 0, 0, 2);
    espalier(34, 6.6, -PI / 2, 2); espalier(34, 12.6, -PI / 2, 3); espalier(0, 7.6, PI / 2, 3);
    // Affiches
    const aff = (r, x, z, f, y0 = 2.15) => plaque(lot, r, x, y0, z, 0.9, 1.38, f, { epaisseur: 0.025, cote: C.creme });
    aff('affiche1', 2.6, 0, '+z'); aff('affiche2', 15, 0, '+z'); aff('affiche3', 19.1, 0, '+z'); aff('affiche4', 28.9, 0, '+z');
    aff('affiche2', 34, 14.72, '-x', 2.2); aff('affiche3', 0, 1.8, '+x'); aff('affiche4', 0, 16.3, '+x');

    // Paniers
    for (const s of [0, 1]) lot.avec(s ? rot(17, 9, PI).multiply(new THREE.Matrix4().makeTranslation(-17, 0, -9)) : new THREE.Matrix4(), () => {
      const r = { couche: 'metal', couleur: C.brique, pas: 0.6 };
      lot.boite([1.86, 0, 8.86, 2.14, 3.0, 9.14], { ...r, ombre: true });
      lot.boite([1.8, 0, 8.8, 2.2, 1.7, 9.2], { couche: 'vinyle', couleur: '#d8a24a', pas: 0.6 });
      lot.boite([1.7, 0, 8.6, 2.3, 0.06, 9.4], { ...r, couleur: C.nuit, ombre: false });
      const bras = new THREE.Matrix4().makeTranslation(2, 2.9, 9).multiply(new THREE.Matrix4().makeRotationZ(0.42));
      lot.avec(bras, () => { lot.boite([-0.1, -0.1, -0.09, 1.2, 0.1, 0.09], r); });
      lot.cylindre([2.1, 2.5, 9], [3.02, 3.05, 9], 0.035, { couleur: C.brun });
      lot.boite([3.05, 2.88, 8.1, 3.11, 4.02, 9.9], { couche: 'metal', couleur: C.nuit, ombre: true, par: { '+x': { region: 'planche', couleur: '#ffffff', pas: 0.4 }, '-x': { couche: 'bois', couleur: '#8d6a48' } } });
      const n = 16, R = 0.23, cx = 3.11 + 0.13 + R;
      lot.boite([3.11, 3.0, 8.93, 3.26, 3.06, 9.07], { ...r, couleur: C.orange, ombre: false });
      for (let i = 0; i < n; i++) {
        const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, p = (w, k, yy) => [cx + Math.cos(w) * R * k, yy, 9 - Math.sin(w) * R * k];
        lot.cylindre(p(a, 1, 3.05), p(b, 1, 3.05), 0.014, { couleur: C.orange, cotes: 5, bouts: false });
      }
    });

    // Matériel
    const tronc = (b, h0, h1, i0, i1, o) => {
      const [x0, , z0, x1, , z1] = b, q = (i, yy) => [[x0 + i, yy, z1 - i * 0.6], [x1 - i, yy, z1 - i * 0.6], [x1 - i, yy, z0 + i * 0.6], [x0 + i, yy, z0 + i * 0.6]];
      const a = q(i0, h0), c = q(i1, h1); for (let k = 0; k < 4; k++) lot.quad(a[k], a[(k + 1) % 4], c[(k + 1) % 4], c[k], o); lot.quad(c[0], c[1], c[2], c[3], o);
    };
    for (const id of ['plinth-ouest', 'plinth-est']) {
      const b = boiteDe(id); lots_occ(occ, b);
      const n = 4, h = 1.1, p = 0.16;
      for (let i = 0; i < n; i++) {
        const o = { couche: 'bois', couleur: i % 2 ? '#c98247' : '#d59352', pas: 0.4 };
        tronc(b, i * h / n, (i + 1) * h / n - 0.012, i / n * p, (i + 1) / n * p, o);
      }
      tronc([b[0] + 0.13, 0, b[2] + 0.07, b[3] - 0.13, 0, b[5] - 0.07], h, 1.3, 0, 0.05, { couche: 'vinyle', couleur: '#e4c48c', pas: 0.4 });
      for (const s of [b[2] + 0.02, b[5] - 0.02]) lot.boite([(b[0] + b[3]) / 2 - 0.16, 0.36, s - 0.015, (b[0] + b[3]) / 2 + 0.16, 0.44, s + 0.015], { couche: 'uni', couleur: C.nuit, ombre: false });
    }
    { // Tatamis empilés
      const b = boiteDe('tatamis'); lots_occ(occ, b); const n = 8, e2 = 1.25 / n;
      for (let i = 0; i < n; i++) { const j = (H() - 0.5) * 0.07, k = (H() - 0.5) * 0.06; lot.boite([b[0] + 0.05 + j, i * e2, b[2] + 0.04 + k, b[3] - 0.05 + j, (i + 1) * e2 - 0.012, b[5] - 0.04 + k], { couche: 'vinyle', couleur: ['#3f5660', '#4a6570', '#a83a28', '#3f5660'][i % 4], ombre: false, pas: 0.6 }); }
    }
    for (const id of ['tapis-ouest', 'tapis-est']) { // tapis de réception dressés
      const b = boiteDe(id), m = (b[0] + b[3]) / 2; lots_occ(occ, b);
      lot.boite([b[0], 0.03, b[2] + 0.02, m - 0.01, b[4], b[5] - 0.02], { couche: 'vinyle', couleur: '#44606b', ombre: false, pas: 0.5 });
      lot.boite([m + 0.01, 0.03, b[2] + 0.08, b[3], b[4] - 0.06, b[5] - 0.08], { couche: 'vinyle', couleur: '#b4452b', ombre: false, pas: 0.5 });
      for (const z of [b[2] + 0.7, b[5] - 0.7]) lot.boite([b[0] - 0.008, 0, z - 0.04, b[3] + 0.008, b[4] + 0.008, z + 0.04], { couche: 'uni', couleur: C.creme, ombre: false, pas: 0.6 });
    }
    { // Banc du mur ouest
      const b = boiteDe('banc'), w = { couche: 'bois', couleur: C.boisClair, pas: 0.6 };
      lot.boite([0.04, 0.42, b[2], 0.25, 0.5, b[5]], w); lot.boite([0.28, 0.42, b[2], 0.5, 0.5, b[5]], w);
      for (const z of [11.25, 12.5, 13.75]) { lot.boite([0.06, 0, z - 0.04, 0.12, 0.42, z + 0.04], { couche: 'metal', couleur: C.petrole }); lot.boite([0.4, 0, z - 0.04, 0.46, 0.42, z + 0.04], { couche: 'metal', couleur: C.petrole }); lot.boite([0.06, 0.34, z - 0.04, 0.46, 0.42, z + 0.04], { couche: 'metal', couleur: C.petrole }); }
      lot.boite([0.1, 0.5, 13.3, 0.42, 0.56, 13.72], { couche: 'vinyle', couleur: C.creme, ombre: false }); lot.boite([0.12, 0.56, 13.32, 0.4, 0.61, 13.66], { couche: 'vinyle', couleur: C.brique, ombre: false });
    }
    { // Table de marque
      const b = boiteDe('table-marque');
      lot.boite([b[0], 0.74, 0.16, b[3], 0.8, b[5]], { couche: 'bois', couleur: C.boisClair, pas: 0.5 });
      lot.boite([b[0] + 0.06, 0.06, b[5] - 0.09, b[3] - 0.06, 0.74, b[5] - 0.05], { couche: 'bois', couleur: '#8d5a34', par: { '+z': { region: 'mixte', couleur: '#e8d8c0', pas: 0.5 } } });
      for (const x of [b[0] + 0.05, b[3] - 0.11]) lot.boite([x, 0, 0.2, x + 0.06, 0.74, 0.6], { couche: 'metal', couleur: C.petrole });
      // Micro : pied, tige, bonnette ; boîtier d'ampli
      lot.boite([15.72, 0.8, 0.28, 16.28, 0.94, 0.56], { couche: 'metal', couleur: '#4a3a34', par: { '+z': { region: 'micro', couleur: '#ffffff' } }, ombre: false });
      lot.cylindre([16, 0.94, 0.4], [16.02, 1.16, 0.47], 0.012, { couleur: C.acier }); lot.sphere([16.02, 1.2, 0.48], 0.045, { couche: 'metal', couleur: '#3a2c28', cotes: 8 });
      lot.boite([17.9, 0.8, 0.25, 18.25, 0.83, 0.55], { couche: 'uni', couleur: C.creme, ombre: false }); lot.boite([15.5 + 0.1, 0.8, 0.3, 15.62, 0.98, 0.5], { couche: 'uni', couleur: C.orange, ombre: false });
    }
    // Gradins et plateforme au-dessus du passage
    for (const id of ['gradins-ouest', 'gradins-est']) {
      const b = boiteDe(id), n = 5, pr = 0.44, ha = 0.48, x0 = b[0], x1 = b[3];
      for (let i = 0; i < n; i++) {
        const z0 = b[2] + i * pr, y1 = (i + 1) * ha, y0 = i * ha;
        lot.boite([x0, y1 - 0.06, z0 - 0.03, x1, y1, z0 + pr], { couche: 'bois', couleur: i % 2 ? '#d08a4a' : '#dc9b58', pas: 0.7 });
        lot.boite([x0 + 0.02, y0, z0 + 0.02, x1 - 0.02, y1 - 0.06, z0 + 0.06], { couche: 'bois', couleur: '#b05a30', pas: 0.7 });
        for (const x of [x0, x1 - 0.05]) lot.boite([x, 0, z0, x + 0.05, y1 - 0.06, z0 + pr], { couche: 'bois', couleur: '#a53a26', pas: 0.6 }); // joues pleines
      }
      lot.boite([x0, 2.28, 20.17, x1, 2.4, 22], { couche: 'bois', couleur: '#a9693a', pas: 0.7, par: { '-y': { couleur: '#7d4d30' } } });
      const ac = { couche: 'metal', couleur: '#5f6a6c', ombre: false };
      for (let x = x0 + 0.9; x < x1; x += 2.05) { // structure visible depuis le passage
        lot.boite([x - 0.035, 0, 20.1, x + 0.035, 2.28, 20.17], ac); lot.boite([x - 0.035, 0, 18.9, x + 0.035, 0.9, 18.97], ac);
        for (let i = 1; i < n; i++) lot.boite([x - 0.025, (i + 1) * ha - 0.13, b[2] + i * pr + 0.07, x + 0.025, (i + 1) * ha - 0.062, 20.14], ac);
        const lg = Math.hypot(1.9, 1.8); lot.avec(new THREE.Matrix4().makeTranslation(x, 0.06, 18.35).multiply(new THREE.Matrix4().makeRotationX(-Math.atan2(1.9, 1.75))), () => lot.boite([-0.025, -0.025, 0, 0.025, 0.025, lg], ac));
        if (x + 2.05 < x1) { const M = new THREE.Matrix4().makeTranslation(x, 0.1, 20.135), an = Math.atan2(2, 2.05); lot.avec(M.multiply(new THREE.Matrix4().makeRotationZ(an)), () => lot.boite([0, -0.02, -0.02, 2.86, 0.02, 0.02], ac)); }
        lot.boite([x - 0.03, 2.4, 21.9, x + 0.03, 3.35, 21.96], { ...ac, couleur: C.brique });
      }
      for (const yy of [2.9, 3.32]) lot.boite([x0, yy, 21.9, x1, yy + 0.05, 21.96], { ...ac, couleur: C.brique, pas: 2 });
    }
    // Portes battantes ouvertes, plaquées au mur
    const vantail = (x, z, l, f, miroir = false) => plaque(lot, 'porte', x, 1.08, z, l, 2.14, f, { epaisseur: 0.05, cote: C.petrole, miroir });
    vantail(34, 1.5, 0.86, '-x', true); vantail(34, 4.28, 0.86, '-x'); vantail(34, 15.91, 0.86, '-x', true); vantail(34, 18.68, 0.86, '-x');
    vantail(7.35, 0, 1.4 * 0.95, '+z');
    vantail(0, 20.9, 1.0, '+x'); plaque(lot, 'coachs', 0, 2.38, 20.9, 1.15, 0.22, '+x');
    plaque(lot, 'reserve', 5.8, 2.52, 0, 1.6, 0.4, '+z');
    plaque(lot, 'couloir', 34, 2.38, 2.9, 1.15, 0.28, '-x'); plaque(lot, 'vestiaires', 34, 2.52, 17.3, 1.8, 0.44, '-x', { emis: [0.35, 0.1] }); plaque(lot, 'fleche', 34, 2.52, 18.45, 0.46, 0.4, '-x', { emis: [0.35, 0.1] });
    // Néons suspendus
    for (const x of NEONS_X) for (const z of NEONS_Z) neon(lot, x, 5.2, z, 2.4, 'x', 6.5);
    // Conduit d'aération et enceintes
    lot.cylindre([0.2, 6.05, 21.2], [33.8, 6.05, 21.2], 0.3, { couche: 'metal', couleur: '#a08a70', cotes: 12, pas: 1.2, bouts: false });
    for (const [x, z] of [[33.8, 21.4], [33.8, 0.5]]) lot.boite([x - 0.15, 5.4, z - 0.2, x + 0.15, 6, z + 0.2], { couche: 'bois', couleur: '#5d3a28', ombre: false });
    // Ballons et plots oubliés
    for (const [x, z] of [[29.4, 4.6], [10.4, 9.2], [19.4, 15.4], [6.9, 14.7]]) lot.sphere([x, 0.12, z], 0.12, { tour: x, cotes: 12 });
    for (const [x, z] of [[25.6, 6.9], [26.5, 6.1], [27.4, 6.9], [28.3, 6.1], [29.2, 6.9]]) plot(lot, x, z);
  }
  const lots_ajoures = new Lot();
  const lots_occ = (occ, b) => occ.push([...b]);
  function plot(lot, x, z, y = 0) {
    lot.boite([x - 0.15, y, z - 0.15, x + 0.15, y + 0.03, z + 0.15], { couche: 'uni', couleur: C.nuit, ombre: false });
    lot.cylindre([x, y + 0.03, z], [x, y + 0.2, z], 0.105, { r2: 0.068, couche: 'uni', couleur: '#ee6a2a', cotes: 10, bouts: false });
    lot.cylindre([x, y + 0.2, z], [x, y + 0.3, z], 0.068, { r2: 0.045, couche: 'uni', couleur: '#ffe7bf', cotes: 10, bouts: false });
    lot.cylindre([x, y + 0.3, z], [x, y + 0.42, z], 0.045, { r2: 0.02, couche: 'uni', couleur: '#ee6a2a', cotes: 10 });
  }
  function neon(lot, x, y, z, l, axe, haut, eteint) {
    const p = (a, y0, b, a1, y1, b1) => (axe === 'x' ? [x + a, y0, z + b, x + a1, y1, z + b1] : [x + b, y0, z + a, x + b1, y1, z + a1]);
    lot.boite(p(-l / 2, y, -0.17, l / 2, y + 0.13, 0.17), { couche: 'metal', couleur: '#d9b98c', ombre: false, pas: 1.3 });
    for (const s of [-0.085, 0.085]) lot.boite(p(-l / 2 + 0.06, y - 0.05, s - 0.055, l / 2 - 0.06, y - 0.002, s + 0.055), { couche: 'uni', couleur: '#ffe9c4', emis: eteint ? [0, 0] : [0.05, 2.4], ombre: false, bord: false, pas: 1.3 });
    if (haut) for (const s of [-l / 2 + 0.3, l / 2 - 0.3]) lot.boite(p(s - 0.012, y + 0.13, -0.012, s + 0.012, haut, 0.012), { couche: 'uni', couleur: C.nuit, ombre: false, pas: 2 });
  }
  function veilleuse(lot, x, y, z, face, couleur = '#ffab4a', emis = 1.5) {
    const e = 0.09, l = 0.17, b = face[1] === 'z' ? [x - l, y - 0.08, face[0] === '+' ? z : z - e, x + l, y + 0.08, face[0] === '+' ? z + e : z] : [face[0] === '+' ? x : x - e, y - 0.08, z - l, face[0] === '+' ? x + e : x, y + 0.08, z + l];
    lot.boite(b, { couche: 'uni', couleur, emis: [emis, 0.1], ombre: false });
  }

  function reserve(lot) {
    const met = { couche: 'metal', couleur: '#66706e', ombre: false };
    for (const id of ['etagere-a', 'etagere-b']) {
      const b = boiteDe(id); const [x0, , z0, x1, , z1] = b, m = (x0 + x1) / 2;
      for (const z of [z0, (z0 + z1) / 2 - 0.02, z1 - 0.04]) for (const x of [x0, x1 - 0.04]) lot.boite([x, 0, z, x + 0.04, 2.2, z + 0.04], met);
      lot.boite([m - 0.01, 0.1, z0 + 0.04, m + 0.01, 2.15, z1 - 0.04], { couche: 'bois', couleur: '#7c5638', pas: 0.7 });
      for (let i = 0; i < 5; i++) {
        const y = 0.12 + i * 0.5; lot.boite([x0, y, z0, x1, y + 0.03, z1], { couche: 'bois', couleur: '#a6764a', pas: 0.7 });
        if (i === 4) continue;
        for (const cote of [x0 + 0.03, m + 0.02]) {
          let z = z0 + 0.1;
          while (z < z1 - 0.4) {
            const t = H(), l = 0.28 + H() * 0.3, yb = y + 0.03;
            if (t < 0.4) lot.boite([cote, yb, z, cote + 0.25, yb + 0.2 + H() * 0.2, z + l], { region: 'carton', couleur: ['#ffffff', '#e8d0b0', '#ffdcb0'][Math.floor(H() * 3)], ombre: false });
            else if (t < 0.62) for (let k = 0; k * 0.25 < l; k++) lot.sphere([cote + 0.125, yb + 0.115, z + 0.13 + k * 0.25], 0.115, { tour: H() * 6, cotes: 9 });
            else if (t < 0.78) plot(lot, cote + 0.13, z + 0.16, yb);
            else for (let k = 0; k < 4; k++) lot.boite([cote + 0.01, yb + k * 0.065, z, cote + 0.24, yb + k * 0.065 + 0.058, z + 0.32], { couche: 'vinyle', couleur: [C.brique, C.creme, C.petroleClair, C.clair][(k + i) % 4], ombre: false });
            z += l + 0.12;
          }
        }
      }
    }
    { // Bac à ballons
      const b = boiteDe('bac-ballons'), o = { couche: 'metal', couleur: '#49606a', ombre: false };
      for (const x of [b[0], b[3] - 0.05]) for (const z of [b[2], b[5] - 0.05]) lot.boite([x, 0.06, z, x + 0.05, 0.9, z + 0.05], o);
      for (const y of [0.14, 0.5, 0.85]) { for (const z of [b[2], b[5] - 0.04]) lot.boite([b[0], y, z, b[3], y + 0.045, z + 0.04], o); for (const x of [b[0], b[3] - 0.04]) lot.boite([x, y, b[2], x + 0.04, y + 0.045, b[5]], o); }
      lot.boite([b[0], 0.1, b[2], b[3], 0.14, b[5]], o); lots_occ(lot.occulteurs, [b[0] + 0.1, 0.15, b[2] + 0.1, b[3] - 0.1, 0.7, b[5] - 0.1]);
      for (let c = 0; c < 3; c++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) lot.sphere([b[0] + 0.19 + i * 0.27 + (c % 2) * 0.03, 0.27 + c * 0.23, b[2] + 0.2 + j * 0.29], 0.135, { tour: H() * 6, cotes: 9 });
    }
    // Disjoncteur
    plaque(lot, 'disjoncteur', 1.2, 1.45, -8, 0.66, 0.92, '+z', { epaisseur: 0.1, cote: '#5b6256' });
    lot.cylindre([1.2, 1.9, -7.95], [1.2, 3.2, -7.95], 0.03, { couleur: C.acier }); lot.cylindre([0, 2.86, -7.9], [12, 2.86, -7.9], 0.07, { couleur: '#a8603a', pas: 1 }); lot.cylindre([0, 2.62, -7.92], [12, 2.62, -7.92], 0.045, { couleur: '#8d8a84', pas: 1 });
    // Crochets rouges, dont celui de la manivelle
    lot.boite([11.96, 1.05, -6.3, 12, 1.62, -4.7], { couche: 'bois', couleur: '#a6764a', ombre: false });
    for (const z of [-6.05, -5.5, -4.95]) { lot.boite([11.82, 1.36, z - 0.025, 11.96, 1.4, z + 0.025], { couche: 'uni', couleur: '#d23a26', ombre: false }); lot.boite([11.82, 1.36, z - 0.025, 11.85, 1.46, z + 0.025], { couche: 'uni', couleur: '#d23a26', ombre: false }); }
    lot.cylindre([11.86, 0.98, -6.05], [11.86, 1.36, -6.05], 0.02, { couche: 'uni', couleur: C.creme });
    neon(lot, 3, 3.05, -5, 1.6, 'x'); neon(lot, 9.6, 3.05, -4.5, 1.6, 'x');
    veilleuse(lot, 5.8, 2.5, -0.3, '-z'); veilleuse(lot, 1.2, 2.25, -8, '+z', '#ffb35a');
    plaque(lot, 'passage', 12, 2.42, -1.4, 1.3, 0.3, '-x'); plaque(lot, 'affiche4', 0, 1.8, -4.5, 0.72, 1.1, '+x', { cote: C.creme });
    lot.avec(rot(10.9, -7.7, 0.0), () => { for (let i = 0; i < 3; i++) lot.boite([-0.5, i * 0.3, -0.28, 0.4 - i * 0.08, i * 0.3 + 0.29, 0.2], { region: 'carton', ombre: false }); });
    { // Mannequin en survêtement
      const cx = 7.45, cz = -2.65; lots_occ(lot.occulteurs, [7.28, 0.8, -2.8, 7.62, 1.6, -2.5]);
      lot.avec(rot(cx, cz, -PI / 2 + 0.9), () => {
        lot.cylindre([0, 0, 0], [0, 0.05, 0], 0.24, { couleur: C.petrole, cotes: 14 }); lot.cylindre([0, 0.05, 0], [0, 0.85, 0], 0.025, { couleur: C.acier });
        lot.boite([-0.2, 0.42, -0.1, -0.02, 0.9, 0.1], { couche: 'vinyle', couleur: '#8e2a1e', ombre: false }); lot.boite([0.02, 0.42, -0.1, 0.2, 0.9, 0.1], { couche: 'vinyle', couleur: '#8e2a1e', ombre: false });
        lot.boite([-0.23, 0.9, -0.13, 0.23, 1.46, 0.13], { couche: 'vinyle', couleur: '#b23a28', ombre: false });
        for (const s of [-1, 1]) { lot.boite([s * 0.3 - 0.06, 0.88, -0.07, s * 0.3 + 0.06, 1.45, 0.07], { couche: 'vinyle', couleur: '#b23a28', ombre: false }); lot.boite([s * 0.3 - 0.065, 0.9, -0.03, s * 0.3 + 0.065, 1.44, 0.03], { couche: 'uni', couleur: C.creme, ombre: false }); }
        lot.quad([-0.17, 1.0, 0.136], [0.17, 1.0, 0.136], [0.17, 1.38, 0.136], [-0.17, 1.38, 0.136], { region: 'dossard' });
        lot.cylindre([0, 1.46, 0], [0, 1.54, 0], 0.05, { couche: 'bois', couleur: '#e0b27a' });
        lot.cylindre([0, 1.79, 0], [0, 1.84, 0], 0.115, { r2: 0.08, couche: 'uni', couleur: C.brique, cotes: 12 }); lot.boite([-0.08, 1.78, 0.06, 0.08, 1.8, 0.2], { couche: 'uni', couleur: C.brique, ombre: false });
      });
    }
  }

  function passage(lot) {
    // Tuyauteries
    for (const [y, z, r, c] of [[2.38, -2.16, 0.1, '#b0603a'], [2.12, -2.2, 0.06, '#8d8a84'], [2.42, -1.9, 0.05, '#6c7a5c']]) {
      lot.cylindre([12.3, y, z], [34, y, z], r, { couleur: c, cotes: 10, pas: 0.8 });
      for (let x = 13; x < 34; x += 3) lot.cylindre([x, y, z], [x + 0.09, y, z], r * 1.3, { couleur: C.nuit, cotes: 10 });
    }
    for (const x of [15.4, 29.8]) { lot.cylindre([x, 0, -2.2], [x, 2.3, -2.2], 0.055, { couleur: '#b0603a', pas: 0.7 }); lot.cylindre([x, 1.2, -2.2], [x, 1.2, -2.08], 0.02, { couleur: C.acier }); lot.cylindre([x, 1.2, -2.1], [x, 1.2, -2.07], 0.11, { couche: 'uni', couleur: C.brique, cotes: 12 }); }
    { const b = boiteDe('armoire'); lot.boite([b[0], 0, b[2], b[3], b[4], b[5]], { couche: 'metal', couleur: '#5d7078', pas: 0.6, par: { '+z': null } }); const l = (b[3] - b[0]) / 2; for (let i = 0; i < 2; i++) lot.quad([b[0] + i * l, 0, b[5]], [b[0] + (i + 1) * l, 0, b[5]], [b[0] + (i + 1) * l, b[4], b[5]], [b[0] + i * l, b[4], b[5]], { region: 'casier', couleur: '#8fa3a0', pas: 0.6 }); }
    { // Établi
      const b = boiteDe('etabli'); lot.boite([b[0], 0.82, b[2], b[3], 0.9, b[5]], { couche: 'bois', couleur: '#b9763f' }); lot.boite([b[0], 0.3, b[2], b[3], 0.34, b[5]], { couche: 'bois', couleur: '#8a5a34' });
      for (const x of [b[0], b[3] - 0.07]) for (const z of [b[2], b[5] - 0.07]) lot.boite([x, 0, z, x + 0.07, 0.82, z + 0.07], { couche: 'bois', couleur: '#7c4c2c', ombre: false });
      lot.boite([26.5, 0.9, -2.1, 26.68, 1.06, -1.88], { couche: 'metal', couleur: '#49606a', ombre: false }); lot.cylindre([26.59, 0.98, -1.95], [26.59, 0.98, -1.74], 0.015, { couleur: C.acier });
      lot.boite([26.4, 1.2, -2.3, 27.6, 1.85, -2.27], { couche: 'bois', couleur: '#d6a566', ombre: false }); lot.boite([26.6, 1.3, -2.27, 26.64, 1.7, -2.25], { couche: 'metal', couleur: C.acier, ombre: false });
      lot.boite([26.85, 1.45, -2.27, 27.1, 1.5, -2.25], { couche: 'metal', couleur: C.petrole, ombre: false }); lot.boite([27.3, 1.3, -2.27, 27.34, 1.7, -2.25], { couche: 'bois', couleur: C.brique, ombre: false }); lot.boite([27.24, 1.62, -2.27, 27.42, 1.72, -2.24], { couche: 'metal', couleur: C.acier, ombre: false });
      lot.boite([27.32, 0.34, -2.2, 27.52, 0.6, -1.9], { region: 'carton', ombre: false });
    }
    for (const x of [16.5, 23, 30.5]) neon(lot, x, 2.52, -1.2, 1.4, 'x');
    veilleuse(lot, 14.5, 2.2, -0.3, '-z', '#ff9a4a'); veilleuse(lot, 24.2, 2.2, -0.3, '-z', '#ff9a4a'); veilleuse(lot, 32.4, 2.2, -0.3, '-z', '#ffc46a');
    plaque(lot, 'reserve', 12.3, 2.42, -1.4, 1.1, 0.27, '+x');
  }

  function couloir(lot) {
    for (const [x, y, r, c] of [[37.12, 2.78, 0.11, '#b0603a'], [36.86, 2.84, 0.06, '#8d8a84'], [37.2, 2.52, 0.05, '#6c7a5c']]) {
      lot.cylindre([x, y, -8], [x, y, 22], r, { couleur: c, cotes: 10, pas: 0.8 });
      for (let z = -7; z < 22; z += 3.1) lot.cylindre([x, y, z], [x, y, z + 0.09], r * 1.3, { couleur: C.nuit, cotes: 10 });
    }
    { // Casiers
      const b = boiteDe('casiers-couloir'), n = 4, l = (b[3] - b[0]) / n; lots_occ(lot.occulteurs, b);
      for (let i = 0; i < n; i++) {
        lot.quad([b[0] + i * l, 0, b[5]], [b[0] + (i + 1) * l, 0, b[5]], [b[0] + (i + 1) * l, 2, b[5]], [b[0] + i * l, 2, b[5]], { region: 'casier', pas: 0.5 });
        lot.quad([b[3] - i * l, 0, b[2]], [b[3] - (i + 1) * l, 0, b[2]], [b[3] - (i + 1) * l, 2, b[2]], [b[3] - i * l, 2, b[2]], { region: 'casier', pas: 0.5 });
      }
      lot.boite(b, { couche: 'metal', couleur: '#b84a28', faces: ['+x', '+y'], ombre: false, pas: 0.5 }); lot.boite([34.45, 2, 9.75, 35, 2.32, 10.3], { region: 'carton', ombre: false });
    }
    { const b = boiteDe('distributeur'); lot.boite(b, { couche: 'metal', couleur: C.brique, pas: 0.5, par: { '-x': { region: 'distributeur', emis: [0.32, 0.12], couleur: '#ffffff' } } }); plaque(lot, 'panne', b[0], 1.32, 14.12, 0.36, 0.16, '-x', { epaisseur: 0.015 }); }
    // Téléphone et plan : supports
    lot.boite([37.18, 1.2, 0.38, 37.3, 1.86, 0.82], { couche: 'metal', couleur: C.petrole, ombre: false, par: { '-x': { region: 'telephone', couleur: '#ffffff' } } });
    lot.cylindre([37.24, 0.7, 0.72], [37.24, 1.2, 0.72], 0.012, { couche: 'uni', couleur: C.nuit });
    lot.boite([37.26, 1.12, 2.4, 37.3, 1.88, 3.4], { couche: 'bois', couleur: '#c08c54', ombre: false });
    lot.boite([37.25, 1.55, 3.2, 37.262, 1.75, 3.34], { couche: 'uni', couleur: C.clair, ombre: false }); lot.boite([37.25, 1.22, 2.44, 37.262, 1.4, 2.58], { couche: 'uni', couleur: C.creme, ombre: false });
    // Banc et affiches
    plaque(lot, 'affiche1', 37.3, 1.95, 6.2, 0.72, 1.12, '-x', { cote: C.creme }); plaque(lot, 'affiche3', 34.3, 1.95, 13, 0.72, 1.12, '+x', { cote: C.creme }); plaque(lot, 'affiche2', 37.3, 1.95, 18.6, 0.72, 1.12, '-x', { cote: C.creme });
    // Porte de service, au nord
    plaque(lot, 'porte', 35.8, 1.06, -8, 1.05, 2.1, '+z', { epaisseur: 0.05, cote: C.petrole }); plaque(lot, 'service', 35.8, 2.36, -8, 1.15, 0.22, '+z');
    plaque(lot, 'terrain', 34.3, 2.38, 2.9, 1.15, 0.28, '+x'); plaque(lot, 'terrain', 34.3, 2.38, 17.3, 1.15, 0.28, '+x'); plaque(lot, 'passage', 34.3, 2.42, -1.3, 1.3, 0.3, '+x');
    plaque(lot, 'vestiaires', 35.8, 2.5, 22, 1.7, 0.4, '-z', { emis: [0.45, 0.1] });
    // Boîtier du bouton, à droite de la porte coupe-feu
    plaque(lot, 'bouton', 36.95, 1.2, 22, 0.24, 0.24, '-z', { epaisseur: 0.07 }); lot.cylindre([36.95, 1.32, 21.96], [36.95, 3, 21.96], 0.02, { couleur: C.acier });
    for (const z of [-5, 1, 6.6, 17.5]) neon(lot, 35.8, 2.86, z, 1.6, 'z');
    neon(lot, 35.8, 2.86, 12.2, 1.6, 'z', 0, true);
    veilleuse(lot, 35.8, 2.68, -8, '+z'); veilleuse(lot, 34.3, 2.62, 7.2, '+x'); veilleuse(lot, 37.3, 2.3, 12.2, '-x'); veilleuse(lot, 34.3, 2.68, 20, '+x');
    lot.cylindre([37.18, 0.02, 21.85], [37.18, 0.5, 21.85], 0.09, { couche: 'uni', couleur: '#c23422', cotes: 12 }); lot.cylindre([37.18, 0.5, 21.85], [37.18, 0.6, 21.85], 0.05, { couche: 'uni', couleur: C.nuit, r2: 0.02 }); // extincteur
  }

  function sas(lot) {
    plaque(lot, 'escalier', 35.8, 1.2, 25.3, 1.5, 2.36, '-z', { epaisseur: 0.04, cote: C.petrole, emis: [0.5, 0.35] });
    for (const x of [34.98, 36.54]) lot.boite([x, 0, 25.18, x + 0.09, 2.45, 25.3], { couche: 'metal', couleur: C.petrole, ombre: false }); lot.boite([34.98, 2.38, 25.18, 36.63, 2.47, 25.3], { couche: 'metal', couleur: C.petrole, ombre: false });
    plaque(lot, 'vestiaires', 35.8, 2.72, 25.3, 1.5, 0.36, '-z', { emis: [0.5, 0.2] }); plaque(lot, 'issue', 37.3, 1.9, 23.8, 1.1, 0.22, '-x', { emis: [0.3, 0.1] });
    neon(lot, 35.8, 2.86, 23.8, 1.4, 'x');
  }

  // --- Lumières ----------------------------------------------------------------------

  function lumieres() {
    const L = [], A = (x, y, z, c, i, r, k, dir) => L.push({ canal: 'A', p: [x, y, z], c, i, r, k, dir }), B = (x, y, z, i, r, k, c = [1, 0.83, 0.6]) => L.push({ canal: 'B', p: [x, y, z], c, i, r, k });
    const ambre = [1, 0.6, 0.29], veil = [1, 0.62, 0.27];
    for (const x of [2.4, 7.8, 14.2, 20.6, 27, 32]) A(x, 4.6, 0.5, ambre, 0.6, 26, 0.035, [0, -0.35, 0.94]);
    for (const z of [2.9, 7.7, 12.5, 17.3]) A(0.5, 4.6, z, ambre, 0.47, 26, 0.03, [0.94, -0.35, 0]);
    A(5.8, 2.3, 0.35, veil, 0.75, 7, 0.4); A(33.65, 2.35, 2.9, veil, 0.75, 7, 0.4); A(33.65, 2.35, 17.3, veil, 0.85, 8, 0.35); A(0.35, 2.55, 20.9, veil, 0.4, 5, 0.5);
    A(17, 2.6, 21.6, veil, 0.55, 7, 0.4); A(10.5, 2.05, 21.7, veil, 0.8, 7, 0.3); A(24, 2.05, 21.7, veil, 0.8, 7, 0.3); // sous les gradins
    A(17, 4.3, 21.3, [1, 0.5, 0.2], 0.3, 7, 0.3);
    A(5.8, 2.35, -0.55, veil, 0.85, 8, 0.3); A(1.2, 2.2, -7.7, [1, 0.55, 0.25], 0.8, 6, 0.35); A(11, 2.7, -4, veil, 0.4, 7, 0.3);
    A(14.5, 2.1, -0.55, [1, 0.46, 0.18], 0.75, 7, 0.3); A(24.2, 2.1, -0.55, [1, 0.46, 0.18], 0.8, 7.5, 0.3); A(32.4, 2.1, -0.55, veil, 0.7, 6, 0.35); A(19, 2.3, -1, [1, 0.46, 0.18], 0.3, 6, 0.4);
    A(35.8, 2.6, -7.6, veil, 0.65, 7, 0.3); A(34.65, 2.55, 7.2, veil, 0.75, 8, 0.25); A(36.9, 2.25, 12.2, veil, 0.6, 7, 0.3); A(34.65, 2.55, 20, veil, 0.5, 6, 0.3); A(35.8, 2.6, 2.4, veil, 0.55, 7, 0.3);
    A(36.2, 1.2, 14.5, [0.85, 0.75, 0.5], 0.6, 4.5, 0.5); A(35.8, 2.55, 21.5, [1, 0.16, 0.08], 0.95, 5.5, 0.35);
    A(35.8, 2.6, 23.8, [1, 0.72, 0.42], 0.9, 5, 0.3);
    for (const x of NEONS_X) for (const z of NEONS_Z) B(x, 5.05, z, 0.42, 17, 0.045);
    B(3, 2.75, -5, 1.7, 10, 0.13); B(9.6, 2.75, -4.5, 1.7, 10, 0.13); B(6, 2.7, -2, 0.8, 9, 0.15);
    for (const x of [16.5, 23, 30.5]) B(x, 2.3, -1.2, 1.5, 9, 0.17);
    for (const z of [-5, 1, 6.6, 17.5]) B(35.8, 2.7, z, 0.85, 9, 0.16);
    for (const x of [8.5, 13.5, 20.5, 25.5]) B(x, 2.1, 21.4, 0.32, 6, 0.3); // la lumière qui filtre sous les gradins
    B(35.8, 2.7, 23.8, 0.9, 6, 0.2);
    L.push({ canal: 'C', p: [35.8, 2.7, 12.2], c: [1, 1, 1], i: 0.85, r: 8, k: 0.16 });
    return L;
  }
  const AMBIANCES = [
    { rect: [0, 0, 34, 22], A: [0.185, 0.105, 0.075], B: [0.30, 0.235, 0.165] },
    { rect: [0, -8, 12.2, 0], A: [0.145, 0.082, 0.06], B: [0.36, 0.28, 0.19] },
    { rect: [12.2, -2.6, 34.1, 0], A: [0.14, 0.072, 0.052], B: [0.32, 0.24, 0.165] },
    { rect: [34, -8.3, 38, 26], A: [0.145, 0.09, 0.068], B: [0.26, 0.2, 0.14] },
  ];

  // --- Objets et éléments mobiles -----------------------------------------------------

  function ajouter(lot, { eclairage = 'cuit', p = [0, 0, 0], propre = true, double = false } = {}) {
    const mat = propre ? matieres.materiau(double) : matieres.commun;
    const m = lot.maillage(mat, eclairage === 'cuit' ? cuisson : null, eclairage === 'cuit' ? null : cuisson.sonde(...p));
    racine.add(m); jetables.push(m.geometry);
    return m;
  }
  function reeclairer(m, x, y, z) {
    const s = cuisson.sonde(x, y, z), g = m.geometry, n = g.attributes.normal, a = g.attributes.lumA, b = g.attributes.lumB;
    for (let i = 0; i < n.count; i++) { const k = 0.8 + 0.25 * n.getY(i) + 0.1 * n.getX(i); a.setXYZ(i, Math.max(0.16, s.A[0] * k), Math.max(0.1, s.A[1] * k), Math.max(0.07, s.A[2] * k)); b.setXYZ(i, s.B[0] * k, s.B[1] * k, s.B[2] * k); }
    a.needsUpdate = b.needsUpdate = true;
  }

  const modeles = {
    sifflet(l) { l.cylindre([0, 0.045, -0.025], [0, 0.045, 0.025], 0.045, { couche: 'uni', couleur: '#e8b23c', cotes: 14 }); l.boite([0.0, 0.055, -0.02, 0.12, 0.088, 0.02], { couche: 'uni', couleur: '#e8b23c' }); l.cylindre([-0.03, 0.09, -0.012], [-0.03, 0.09, 0.012], 0.018, { couche: 'uni', couleur: C.nuit }); for (let i = 0; i < 9; i++) l.boite([-0.05 - i * 0.028, 0, Math.sin(i) * 0.03, -0.02 - i * 0.028, 0.012, Math.sin(i) * 0.03 + 0.016], { couche: 'uni', couleur: C.brique }); },
    baskets(l) { for (const [z, a] of [[-0.1, 0.15], [0.1, -0.25]]) l.avec(rot(0, z, a), () => { l.boite([-0.15, 0, -0.05, 0.15, 0.035, 0.05], { couche: 'uni', couleur: '#fff0d2' }); l.boite([-0.14, 0.035, -0.045, 0.02, 0.13, 0.045], { couche: 'uni', couleur: '#e0632a' }); l.boite([0.02, 0.035, -0.045, 0.14, 0.085, 0.045], { couche: 'uni', couleur: '#e0632a' }); l.boite([0.11, 0.035, -0.047, 0.152, 0.07, 0.047], { couche: 'uni', couleur: '#fff0d2' }); for (let i = 0; i < 3; i++) l.boite([0.03 + i * 0.03, 0.085, -0.03, 0.045 + i * 0.03, 0.095, 0.03], { couche: 'uni', couleur: '#fff0d2' }); l.boite([-0.06, 0.05, -0.0465, 0.0, 0.11, 0.0465], { couche: 'uni', couleur: C.creme }); }); },
    plan(l) { l.boite([-0.36, -0.27, 0, 0.36, 0.27, 0.012], { couche: 'uni', couleur: C.creme, par: { '+z': { region: 'plan' } } }); l.sphere([0, 0.24, 0.02], 0.016, { couche: 'uni', couleur: C.brique, cotes: 6 }); },
    fusible(l) { l.cylindre([-0.06, 0.04, 0], [0.06, 0.04, 0], 0.035, { couche: 'uni', couleur: '#fff3dc', cotes: 12 }); for (const s of [-1, 1]) l.cylindre([s * 0.055, 0.04, 0], [s * 0.1, 0.04, 0], 0.04, { couche: 'metal', couleur: '#d99a35', cotes: 12 }); l.boite([-0.025, 0.02, 0.022, 0.025, 0.06, 0.038], { couche: 'uni', couleur: C.brique }); },
    manivelle(l) { l.cylindre([0, 0, 0], [0, 0.32, 0], 0.018, { couche: 'metal', couleur: '#b9b2a4' }); l.cylindre([0, 0.31, 0], [0.16, 0.31, 0], 0.018, { couche: 'metal', couleur: '#b9b2a4' }); l.cylindre([0.15, 0.31, 0], [0.15, 0.45, 0], 0.028, { couche: 'uni', couleur: '#d23a26' }); l.boite([-0.03, -0.02, -0.03, 0.03, 0.05, 0.03], { couche: 'metal', couleur: '#8d8a84' }); },
  };

  function creerObjets() {
    for (const id of Object.keys(modeles)) {
      const l = new Lot(); modeles[id](l);
      const m = ajouter(l, { eclairage: 'sonde' }); m.visible = false; m.name = `objet-${id}`;
      const halo = creerHalo(0.55, 0xffb861, 0.3); halo.visible = false;
      objets[id] = { m, halo, pris: false, place: null };
    }
  }
  const spriteTex = (() => { let t = null; return () => {
    if (t) return t;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.45)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
    t = new THREE.CanvasTexture(c); jetables.push(t); return t;
  }; })();
  function creerHalo(taille, couleur, opacite) {
    const mat = new THREE.SpriteMaterial({ map: spriteTex(), color: couleur, transparent: true, opacity: opacite, blending: THREE.AdditiveBlending, depthWrite: false });
    const s = new THREE.Sprite(mat); s.scale.setScalar(taille); s.userData.base = opacite; racine.add(s); jetables.push(mat);
    return s;
  }

  function placeDe(id) { // position et orientation d'un objet, selon la graine
    const fixe = donnees.interactions.find((i) => i.id === id && i.type === 'objet');
    if (fixe) return { id, p: fixe.position };
    const e = etat?.emplacements?.[id];
    if (!e) return null;
    const cle = typeof e === 'string' ? e : e.id;
    const q = donnees.emplacements[id].find((x) => x.id === cle) || (e.position ? e : null);
    return q ? { id: q.id, p: q.position } : null;
  }
  function placer(id) {
    const o = objets[id], q = placeDe(id);
    if (!q) { o.m.visible = o.halo.visible = false; o.place = null; return; }
    if (o.place === q.id) return;
    o.place = q.id;
    const [x, y, z] = q.p; const m = o.m; m.rotation.set(0, 0, 0); m.scale.setScalar(1);
    // Pose sur le support affiché, sans s'éloigner du point d'interaction
    const pose = { sifflet: [0.5, 0.6], baskets: [0.004, 0.5], plan: [y, 0], 'table-marque': [0.802, 0.5], 'sous-gradins-est': [0.004, 0.7], etabli: [0.93, 0.35], 'crochet-reserve': [1.38, 0] }[q.id] || [y, 0];
    m.position.set(x, pose[0], z); m.rotation.y = pose[1];
    if (q.id === 'sifflet' || id === 'fusible') m.scale.setScalar(1.6);
    if (id === 'plan') { m.position.x = 37.245; m.rotation.y = -PI / 2; }
    if (q.id === 'etabli') { m.rotation.set(0, 0.3, PI / 2); m.position.x += 0.2; }
    if (q.id === 'crochet-reserve') { m.rotation.set(PI, PI / 2, 0); m.position.set(11.83, 1.4, z); }
    m.updateMatrix(); reeclairer(m, x + (id === 'plan' ? -0.4 : q.id === 'crochet-reserve' ? -0.4 : 0), Math.max(0.3, y), z + (q.id === 'etabli' ? 0.4 : 0));
    o.halo.position.set(m.position.x - (id === 'plan' ? 0.1 : 0), Math.max(pose[0] + 0.05, 0.1), z);
  }

  function creerMobiles() {
    { // Chariot de ballons, modèle de l'illustration
      const b = donnees.mobiles.chariot.etats.repos.boite, l = new Lot(), o = { couche: 'metal', couleur: '#52666e', ombre: false };
      const [x0, , z0, x1, h, z1] = b;
      for (const x of [x0, x1 - 0.06]) for (const z of [z0, z1 - 0.06]) { l.boite([x, 0.14, z, x + 0.06, h, z + 0.06], o); l.cylindre([x + 0.03, 0.065, z + 0.005], [x + 0.03, 0.065, z + 0.055], 0.065, { couche: 'uni', couleur: '#241613', cotes: 12 }); }
      for (const y of [0.2, 0.72, 1.24]) for (const z of [z0, z1 - 0.05]) l.boite([x0, y, z, x1, y + 0.05, z + 0.05], o);
      for (const y of [0.2, 0.72, 1.24]) for (const x of [x0, x1 - 0.05]) l.boite([x, y, z0, x + 0.05, y + 0.05, z1], o);
      for (const y of [0.2, 0.72]) l.boite([x0 + 0.04, y, z0 + 0.04, x1 - 0.04, y + 0.03, z1 - 0.04], { ...o, couleur: '#3a4a51' });
      for (const y of [0.23, 0.75]) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) l.sphere([x0 + 0.17 + i * 0.252, y + 0.125, z0 + 0.16 + j * 0.24], 0.123, { tour: H() * 6, cotes: 10 });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) l.sphere([x0 + 0.3 + i * 0.252, 1.17 + (i % 2) * 0.01, z0 + 0.28 + j * 0.25], 0.123, { tour: H() * 6, cotes: 10 });
      const m = ajouter(l); const ombre = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: spriteTex(), color: 0x1a0a08, transparent: true, opacity: 0.8, depthWrite: false }));
      ombre.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.add(ombre); jetables.push(ombre.geometry, ombre.material);
      mobiles.chariot = { m, de: 0, vers: 0, t: 1, duree: 0.6, dz: donnees.mobiles.chariot.etats.bloquant.boite[2] - z0 };
    }
    { // Porte coupe-feu : panneau métallique qui se lève dans le linteau
      const b = donnees.mobiles['porte-coupe-feu'].etats.fermee.boite, l = new Lot();
      l.boite([b[0], 0, b[2], b[3], b[4], b[5]], { couche: 'metal', couleur: '#8c2c20', ombre: false, dessous: true, pas: 0.4, par: { '-z': { region: 'porteCF', couleur: '#ffffff' }, '+z': { region: 'porteCF', couleur: '#ffffff' } } });
      mobiles.porte = { m: ajouter(l) };
    }
    { const l = new Lot(); modeles.manivelle(l); manivelle = ajouter(l, { eclairage: 'sonde', p: [36.6, 1.1, 21.6] }); manivelle.rotation.set(-PI / 2, 0, 0); manivelle.position.set(34.75, 1.05, 21.98); manivelle.visible = false; }
    // Disjoncteur : levier et fusible posé
    { const l = new Lot(); l.boite([-0.04, 0, 0, 0.04, 0.2, 0.05], { couche: 'uni', couleur: '#d23a26' }); levier = ajouter(l, { eclairage: 'sonde', p: [1.4, 1.5, -7.4] }); levier.position.set(1.44, 1.35, -7.9); }
    { const l = new Lot(); l.cylindre([0, -0.1, 0], [0, 0.1, 0], 0.035, { couche: 'uni', couleur: '#fff3dc', cotes: 10 }); fusiblePose = ajouter(l, { eclairage: 'sonde', p: [1.4, 1.5, -7.4] }); fusiblePose.position.set(1.258, 1.475, -7.88); fusiblePose.visible = false; }
    // Voyant de la porte
    voyant = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3a1c })); voyant.position.set(36.8, 2.5, 21.96); racine.add(voyant); jetables.push(voyant.geometry, voyant.material);
    haloVoyant = creerHalo(1.1, 0xff3a1c, 0.55); haloVoyant.position.set(36.8, 2.5, 21.9);
    neonFatigue = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 1.48), new THREE.MeshBasicMaterial({ color: 0x000000 })); neonFatigue.position.set(35.8, 2.83, 12.2); racine.add(neonFatigue); jetables.push(neonFatigue.geometry, neonFatigue.material);
    { // Tas de ballons raplaplas, seulement quand Jacques tient la trouée
      const l = new Lot(), h = hasard(5); for (let i = 0; i < 16; i++) { const a = h() * 6.3, r = h() * 0.75; l.sphere([17 + Math.cos(a) * r, 0.05 + (1 - r) * 0.16 * h(), 19.3 + Math.sin(a) * r * 0.7], 0.15, { aplati: 0.42, tour: h() * 6, cotes: 9, couleur: '#d8b090' }); }
      tasBallons = ajouter(l); tasBallons.visible = false;
    }
    // Repères d'événements : une pièce mobile chacun, et un petit voyant qui respire
    const rep = (id, l, p) => { const m = l ? ajouter(l, { eclairage: 'sonde', p }) : null; const v = donnees.evenements[id].objet; const halo = creerHalo(0.5, 0xff8a3a, 0.75); halo.position.set(v[0], v[1] + 0.12, v[2]); halo.visible = false; reperes[id] = { m, halo, actif: false }; return m; };
    { const l = new Lot(); l.boite([-0.05, -0.17, -0.05, 0.05, 0.17, 0.04], { couche: 'uni', couleur: '#2c2320' }); for (const s of [-0.15, 0.15]) l.boite([-0.07, s - 0.05, -0.06, 0.07, s + 0.05, 0.04], { couche: 'uni', couleur: '#2c2320' }); const m = rep('telephone', l, [36.8, 1.5, 0.6]); m.position.set(37.13, 1.72, 0.6); m.rotation.x = PI / 2; reperes.telephone.halo.position.set(37.05, 1.98, 0.6); }
    { const l = new Lot(); l.boite([-0.42, 0, -0.2, 0.42, 0.5, 0.2], { couche: 'bois', couleur: '#c08f58', par: { '+y': { couleur: '#3a1c12' }, '-z': { region: 'trouves' }, '+z': { region: 'trouves' }, '+x': { region: 'carton' }, '-x': { region: 'carton' } } }); const m = rep('objets-trouves', l, [13, 0.6, 21]); m.position.set(13, 0, 21.77);
      const r = new Lot(); r.boite([-0.42, 0, 0, 0.42, 0.015, 0.2], { region: 'carton', dessous: true }); const v1 = ajouter(r, { eclairage: 'sonde', p: [13, 0.6, 21] }), r2 = new Lot(); r2.boite([-0.42, 0, -0.2, 0.42, 0.015, 0], { region: 'carton', dessous: true }); const v2 = ajouter(r2, { eclairage: 'sonde', p: [13, 0.6, 21] });
      v1.position.set(13, 0.5, 21.57); v2.position.set(13, 0.5, 21.9); reperes['objets-trouves'].rabats = [v1, v2]; reperes['objets-trouves'].halo.position.set(13, 0.62, 21.74); }
    { const l = new Lot(); l.boite([-0.03, 0, -0.42, 0.06, 0.5, 0.42], { couche: 'metal', couleur: C.petrole, par: { '+x': { region: 'chrono', couleur: '#ffffff', emis: [0.55, 0.25] }, '-x': { couleur: C.petrole } } }); const m = rep('parcours', l, [25, 1.4, 6]); m.position.set(24.32, 1.3, 5.95); reperes.parcours.halo.position.set(24.45, 1.86, 6.3); }
    { const l = new Lot(); l.sphere([0, 0.115, 0], 0.115, { couche: 'bois', couleur: '#e6ba84', cotes: 14, aplati: 1.15 }); l.boite([-0.06, 0.12, 0.095, -0.025, 0.14, 0.115], { couche: 'uni', couleur: C.nuit }); l.boite([0.025, 0.12, 0.095, 0.06, 0.14, 0.115], { couche: 'uni', couleur: C.nuit }); l.boite([-0.045, 0.06, 0.09, 0.045, 0.072, 0.108], { couche: 'uni', couleur: C.brique }); const m = rep('mannequin', l, [7, 1.6, -2]); m.position.set(7.45, 1.53, -2.65); m.rotation.y = -PI / 2 + 0.9; reperes.mannequin.halo.position.set(7.2, 1.25, -2.4); }
    rep('distributeur', null); reperes.distributeur.halo.position.set(36.46, 1.62, 14.78);
    rep('micro', null); reperes.micro.halo.position.set(16.2, 1.0, 0.6);
  }

  // --- Cycle de vie --------------------------------------------------------------------

  function init() {
    matieres = creerMatieres(rendu.renderer);
    matieres.commun = matieres.materiau(false);
    const occ = [];
    const lots = { occ };
    for (const z of [...zones.map((q) => q.id), 'sol']) lots[z] = new Lot(occ);
    murs(lots);
    salle(lots['grande-salle'], lots.sol); reserve(lots.reserve); passage(lots.passage); couloir(lots.couloir); sas(lots.sas);
    veilleuse(lots['grande-salle'], 5.8, 2.84, 0, '+z'); veilleuse(lots['grande-salle'], 34, 2.66, 2.9, '-x'); veilleuse(lots['grande-salle'], 34, 2.88, 17.3, '-x'); veilleuse(lots['grande-salle'], 0, 2.62, 20.9, '+x');
    for (const x of [10.5, 24]) veilleuse(lots['grande-salle'], x, 2.05, 22, '-z', '#ffb35a');
    cuisson = creerCuisson(occ, lumieres(), AMBIANCES, SOLEIL);
    for (const id of [...zones.map((q) => q.id), 'sol']) { const m = ajouter(lots[id], { propre: false }); m.name = `decor-${id}`; m.matrixAutoUpdate = false; }
    { // Filets des paniers, ajourés
      const l = lots_ajoures, n = 12, R = 0.23;
      for (const cx of [3.47, 34 - 3.47]) for (let i = 0; i < n; i++) for (const [y0, y1, r0, r1, t0, t1] of [[3.05, 2.82, 1, 0.78, 0, 0.5], [2.82, 2.6, 0.78, 0.62, 0.5, 1]]) {
        const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, p = (w, k, y) => [cx + Math.cos(w) * R * k, y, 9 - Math.sin(w) * R * k];
        const deb = l.n; l.quad(p(a, r1, y1), p(b, r1, y1), p(b, r0, y0), p(a, r0, y0), { region: 'filet', bord: false, pas: 9, emis: [0.12, 0.05] });
        for (let k = deb; k < l.n; k++) { const u = (516 + ((k - deb) % 2 + (i % 4)) * 62 / 1) / 1024, v = (260 + ((k - deb) < 2 ? t1 : t0) * 248) / 1024; l.uv[k * 2] = u; l.uv[k * 2 + 1] = v; }
      }
      ajouter(l, { double: true });
    }
    creerObjets(); creerMobiles();
    { // Poussière dans la lumière des caissons
      const n = 170, p = new Float32Array(n * 3), h = hasard(9); for (let i = 0; i < n; i++) { p[i * 3] = 1 + h() * 31; p[i * 3 + 1] = 0.4 + h() * 4.6; p[i * 3 + 2] = 1 + h() * 15; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ map: spriteTex(), color: 0xffb968, size: 0.045, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      poussiere = new THREE.Points(g, m); racine.add(poussiere); jetables.push(g, m);
    }
    scene.add(racine);
    rendu.definirEclairage?.((x, z) => { const s = cuisson.sonde(x, 1.1, z), c = courant, f = matieres.uniforms.fatigue.value; return [0, 1, 2].map((k) => 0.34 + (s.A[k] * 1.15 + s.B[k] * c + s.C * f * [1, 0.82, 0.56][k]) * 0.95 + (k ? 0.04 : 0)); });

    const on = (n, f) => desabonner.push(bus.on(n, f));
    on('partie:preparer', remettre);
    on('courant:retabli', () => { courantCible = 1; tCourant = 0; });
    on('objet:pris', ({ id }) => { if (objets[id]) objets[id].pris = true; });
    on('porte:manivelle', ({ active, progression: p }) => { progression = p; manivelle.userData.active = active; });
    on('obstacle:etat', ({ id, etat: e, duree }) => {
      if (id === 'chariot') { const c = mobiles.chariot; c.de = c.m.position.z; c.vers = e === 'bloquant' ? c.dz : 0; c.duree = duree || 0.001; c.t = 0; }
      if (id === 'porte-coupe-feu') { porteCible = e === 'ouverte' ? 1 : 0; dureePorte = duree || 0.001; }
      if (id === 'jacques-gradins') tasBallons.visible = e === 'present';
    });
    remettre();
  }

  function remettre() {
    courant = etat?.courant ? 1 : 0; courantCible = courant; tCourant = 0; progression = progressionVue = 0; porteOuverte = porteCible = etat?.porteOuverte ? 1 : 0;
    for (const id in objets) { objets[id].pris = false; objets[id].place = null; }
    const c = mobiles.chariot; c.m.position.z = c.de = c.vers = 0; c.t = 1;
    tasBallons.visible = false; manivelle.userData.active = false; manivelle.visible = false;
    animer(0);
  }

  function animer(dt) {
    temps += dt;
    const doucement = reduire(), cam = contexte.camera?.position;
    // Courant : 1,5 s d'allumage, deux hésitations au plus
    if (courant !== courantCible) {
      tCourant += dt; const t = tCourant / 1.5;
      if (t >= 1) courant = courantCible;
      else courant = doucement ? t : t < 0.3 ? 0.55 : t < 0.5 ? 0.12 : t < 0.68 ? 0.8 : t < 0.8 ? 0.35 : lerp(0.35, 1, (t - 0.8) / 0.2);
    }
    const u = matieres.uniforms;
    u.courant.value = courant;
    // Néon fatigué : au plus un creux par demi-seconde
    let f = 1;
    if (!doucement) { const k = Math.floor(temps * 2), r = Math.abs(Math.sin(k * 78.23) * 43758.5) % 1, d = temps * 2 - k; if (r < 0.45 && d < 0.35) f = 0.15; }
    u.fatigue.value = courant * f;
    neonFatigue.material.color.setRGB(0.06 + 1.6 * courant * f, 0.045 + 1.35 * courant * f, 0.03 + 0.95 * courant * f);
    u.caissons.value = 1;

    const c = mobiles.chariot;
    if (c.t < 1) { c.t = Math.min(1, c.t + dt / c.duree); c.m.position.z = lerp(c.de, c.vers, doux(c.t)); }
    if (porteOuverte !== porteCible) porteOuverte = porteCible > porteOuverte ? Math.min(1, porteOuverte + dt / dureePorte) : 0;
    progressionVue += (progression - progressionVue) * Math.min(1, dt * 2.5);
    mobiles.porte.m.position.y = Math.max(progressionVue * 0.14, doux(porteOuverte) * 2.2);
    mobiles.porte.m.visible = porteOuverte < 1;
    manivelle.visible = manivelle.userData.active || progressionVue > 0.01; manivelle.rotation.y = -progressionVue * 40;
    levier.rotation.x = lerp(0.9, -0.5, courant); fusiblePose.visible = courantCible > 0;
    const vert = courantCible > 0 || porteCible > 0;
    voyant.material.color.setHex(vert ? 0x7dff6a : 0xff3a1c); haloVoyant.material.color.setHex(vert ? 0x5fdc4c : 0xff3a1c);
    haloVoyant.material.opacity = 0.5 + (doucement ? 0 : 0.12 * Math.sin(temps * 2.2));

    for (const id in objets) {
      const o = objets[id]; if (!o.pris && etat?.objets?.includes(id)) o.pris = true;
      placer(id);
      const v = !!o.place && !o.pris; o.m.visible = o.halo.visible = v;
      if (!v) continue;
      const d = cam ? cam.distanceTo(o.m.position) : 9, l = Math.max(0, Math.min(1, (4 - d) / 0.8));
      o.m.material.uniforms.lisere.value = l;
      o.halo.material.opacity = (0.16 + 0.2 * l) * (doucement ? 1 : 0.85 + 0.15 * Math.sin(temps * 2));
    }
    const tires = etat?.evenementsTires || [], joues = etat?.evenementsJoues || [], a = (liste, id) => liste.some((e) => (e?.id ?? e) === id);
    for (const id in reperes) {
      const r = reperes[id]; r.actif = a(tires, id) && !a(joues, id); r.halo.visible = r.actif;
      r.halo.material.opacity = doucement ? 0.6 : 0.5 + 0.25 * Math.sin(temps * 3);
      if (r.m) r.m.material.uniforms.lisere.value = r.actif && cam ? Math.max(0, Math.min(1, (4 - cam.distanceTo(r.halo.position)) / 0.8)) * 0.6 : 0;
      if (r.rabats) { const o = r.actif ? 1.9 : 0.02; r.rabats[0].rotation.x = -o * 0.9; r.rabats[1].rotation.x = o; }
    }
    const tel = reperes.telephone; tel.m.rotation.y = tel.actif && !doucement && temps % 3 < 1.3 ? Math.sin(temps * 46) * 0.07 : 0;
    const tete = reperes.mannequin; tete.m.rotation.y = -PI / 2 + 0.9 + (tete.actif ? Math.sin(temps * 0.35) * 0.35 : 0);
    poussiere.visible = !doucement; poussiere.position.set(Math.sin(temps * 0.11) * 0.7, Math.sin(temps * 0.17) * 0.25, Math.cos(temps * 0.09) * 0.7);
  }

  return {
    init,
    update(dt) { animer(dt); },
    detruire() {
      desabonner.forEach((f) => f?.()); scene.remove(racine);
      racine.traverse((o) => { o.geometry?.dispose?.(); });
      jetables.forEach((j) => j.dispose()); matieres.detruire(); rendu.definirEclairage?.(null);
    },
  };
}

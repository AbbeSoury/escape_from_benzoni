// Décor du rez-de-chaussée (0). API : en tête de ../socle.js.
// Parti pris : le hall de level-00-ground-floor.png, la nuit, rideau baissé. Le jour est dessiné derrière dès le
// départ : ouvrir une sortie, c'est le découvrir.
import * as THREE from 'three';
import { COULEURS as C, rotation as rot, lerp, doux } from '../socle.js';

const PI = Math.PI, T = PI / 2;
const NOIR = '#2b211f', CUIR = '#a93322', CHROME = '#b3a894', ACIER = '#59646a', NOYER = '#8a4322', FEUILLE = '#4f6135';
const o = (couche) => (couleur, plus) => ({ couche, couleur, ombre: false, ...plus });
const uni = o('uni'), met = o('metal'), vin = o('vinyle'), boi = o('bois');

export function creerDecorHall(socle) {
  const { lot, plaque, boiteDe, hasard: H, donnees } = socle;
  const { aplat, disque, texte, usure, forme, hasard } = socle.outils;
  const vivants = [];
  const ici = (l, x, z, a, fn, y = 0) => l.avec(rot(x, z, a, y), fn);

  // --- Architecture : bandes orange et crème de l'illustration, boiseries, granito -------------------------------
  const bandes = (h, bas = NOYER) => [[0, 0.14, C.nuit, 'uni'], [0.14, 1.1, bas, 'bois'], [1.1, 1.32, '#e8c690'], [1.32, 1.58, '#e08a2c'], [1.58, 1.8, C.brique], [1.8, h, '#c9ab84']];
  socle.mursEtSols({
    hall: { murs: bandes(4.2), sol: { couleur: '#a08a78', brillant: 1 }, plafond: { couleur: '#8f745a', pas: 1.4 } },
    palier: { murs: [[0, 1.2, '#8d7a62'], [1.2, 1.3, C.clair, 'uni'], [1.3, 3, '#c4a985']], plafond: { couleur: '#8a745c' } },
    couloir: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.1, NOYER, 'bois'], [1.1, 1.24, C.orange, 'uni'], [1.24, 2.8, '#bfa27c']], sol: { couleur: '#7a4a34', brillant: 0.7 }, plafond: { couleur: '#7d6552' } },
    bureau: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.2, '#6d3219', 'bois'], [1.2, 1.26, C.clair, 'uni'], [1.26, 3, '#a8552e']], sol: { couleur: '#5a3527', brillant: 0.5 }, plafond: { couleur: '#7d5b45' } },
    archives: { murs: [[0, 3, '#8c7a66']], sol: { couleur: '#77685a' }, plafond: { couche: 'beton', couleur: '#6a5b4c' } },
    buvette: { murs: [[0, 1.3, '#c98a4a', 'faience'], [1.3, 1.4, C.brique, 'uni'], [1.4, 3, '#cfa777']], sol: { couleur: '#b98f6d', brillant: 0.6 }, plafond: { couleur: '#8d745c' } },
    cuisine: { murs: [[0, 1.8, '#c9c0ac', 'faience'], [1.8, 3, '#a8977e']], sol: { couleur: '#96897a', brillant: 0.6 }, plafond: { couleur: '#7f7263' } },
    loge: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.1, '#5d6b52'], [1.1, 1.18, C.clair, 'uni'], [1.18, 3, '#b59f7c']], sol: { couleur: '#5f5344' }, plafond: { couleur: '#7d6b58' } },
    club: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.4, '#d08a58', 'bois'], [1.4, 1.48, C.creme, 'uni'], [1.48, 1.7, C.brique], [1.7, 3, '#e6cba6']], sol: { couleur: '#e0b080', brillant: 0.7 }, plafond: { couleur: '#cbb096' } },
    quai: { murs: [[0, 1.1, '#6c6a62'], [1.1, 1.3, '#e0a030', 'uni'], [1.3, 3.2, '#97866f']], sol: { couleur: '#6f655a' }, plafond: { couche: 'beton', couleur: '#63574b' } },
    parking: { murs: [[0, 0.9, '#5c5a55'], [0.9, 1.1, C.orange, 'uni'], [1.1, 3.2, '#857765']], sol: { couleur: '#5a544d' }, plafond: { couche: 'beton', couleur: '#5a5047' } },
  });
  socle.tableaux(); socle.portesFixes(); socle.panneaux({ sans: ['SORTIE'] });
  // Veilleuses dont la source est un meuble.
  const meubles = [[16.5, 19.75], [9.8, 12.6], [19.9, 10.5], [3.6, 2.5], [19.5, 2.4], [0.5, 11.6], [16.5, 23], [37, 16.7]];
  socle.ilots({ sans: (i) => meubles.some(([x, z]) => i.position[0] === x && i.position[2] === z) });

  // --- Images propres au niveau ------------------------------------------------------------------------------------
  const arbre = (k, x, y, r, c) => { aplat(k, '#3a2016', x - r * 0.1, y, r * 0.2, r * 1.6); for (let i = 0; i < 9; i++) disque(k, c, x + Math.cos(i * 2.4) * r * 0.55, y + Math.sin(i * 2.4) * r * 0.4, r * (0.42 + (i % 3) * 0.1)); };
  const R = {
    aube: socle.peindre('aube', 760, 330, (k, l, h) => {
      ['#e8863a', '#ee9a48', '#f3b05c', '#f8c878', '#fcdc9c', '#ffeec4'].forEach((c, i) => aplat(k, c, -3, i * 36, l + 6, 40));
      disque(k, '#fff6da', l * 0.5, 196, 46); aplat(k, '#c98a4c', -3, 214, l + 6, 40); aplat(k, '#8f7a5a', -3, 246, l + 6, h - 240);
      for (let i = 0; i < 9; i++) aplat(k, i % 2 ? '#b5713a' : '#a5602e', 20 + i * 86, 176 - (i * 37) % 40, 60, 60); // la ville
      arbre(k, 90, 150, 74, '#8a7a2c'); arbre(k, 668, 142, 80, '#9a7a24'); arbre(k, 250, 178, 44, '#a88a34'); arbre(k, 520, 176, 46, '#94802c');
      forme(k, '#e8b468', [[l * 0.43, h + 3], [l * 0.57, h + 3], [l * 0.52, 246], [l * 0.48, 246]]); usure(k, hasard(3), l, h, 20);
    }),
    chrono: socle.peindre('grandChrono', 300, 300, (k, l) => {
      const c = l / 2; aplat(k, '#6d3219', -3, -3, l + 6, l + 6); disque(k, '#271411', c, c, 146); disque(k, '#F3D7A0', c, c, 132); disque(k, '#D95A24', c, c, 60); disque(k, '#F3D7A0', c, c, 50);
      for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * PI; k.save(); k.translate(c, c); k.rotate(a); aplat(k, '#271411', -(i % 5 ? 1.5 : 4), -128, i % 5 ? 3 : 8, i % 5 ? 10 : 24); k.restore(); }
      for (let i = 1; i <= 12; i++) texte(k, String(i * 5), c + Math.sin(i / 12 * 2 * PI) * 90, c - Math.cos(i / 12 * 2 * PI) * 90, 24, 40, '#54201B'); texte(k, 'SANS FIN', c, c + 30, 13, 90, '#A83225');
    }),
    heures: socle.peindre('heures', 200, 250, (k, l, h) => { aplat(k, '#f1e2bd', -3, -3, l + 6, h + 6); texte(k, 'HORAIRES', l / 2, 26, 26, l - 30, '#A83225'); ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'].forEach((j, i) => { texte(k, j, 58, 62 + i * 25, 14, 90, '#271411'); texte(k, '0 h — 24 h', 146, 62 + i * 25, 14, 90, '#A83225'); }); usure(k, hasard(4), l, h, 20); }),
    ecrans: socle.peindre('surveillance', 330, 120, (k, l, h) => { aplat(k, '#1b0f0c', -3, -3, l + 6, h + 6); for (let i = 0; i < 3; i++) { const x = 8 + i * 108; aplat(k, '#41573f', x, 10, 98, 86); for (let j = 0; j < 14; j++) aplat(k, '#374b36', x, 12 + j * 6, 98, 2); forme(k, '#22301f', [[x + 8, 92], [x + 38, 48], [x + 60, 48], [x + 90, 92]]); } disque(k, '#141d12', 270, 52, 7); forme(k, '#141d12', [[258, 88], [262, 60], [278, 60], [282, 88]]); }), // sur le troisième, quelqu'un
    flipper: socle.peindre('fronton', 260, 200, (k, l, h) => { aplat(k, '#7a1c14', -3, -3, l + 6, h + 6); for (let i = 6; i > 0; i--) disque(k, i % 2 ? '#F49A3C' : '#D95A24', l / 2, h * 0.62, i * 20); texte(k, 'SANS FIN', l / 2, 34, 42, l - 20, '#FFE8BD'); texte(k, '1. PHI  2. PHI  3. PHI', l / 2, h - 16, 16, l - 20, '#FFE8BD'); }),
    photos: socle.peindre('photos', 90, 300, (k, l, h) => { aplat(k, '#f4e8cc', -3, -3, l + 6, h + 6); for (let i = 0; i < 4; i++) { const y = 8 + i * 73; aplat(k, '#a5673c', 8, y, l - 16, 64); disque(k, i === 3 ? '#cbb496' : '#d9a878', l / 2, y + 26, 14); forme(k, i === 3 ? '#d8d0c0' : '#3a2016', [[l / 2 - 15, y + 22], [l / 2 - 10, y + 8], [l / 2 + 10, y + 8], [l / 2 + 15, y + 22]]); forme(k, '#c8501f', [[14, y + 64], [22, y + 44], [l - 22, y + 44], [l - 14, y + 64]]); } }),
    pointeuse: socle.peindre('pointeuse', 160, 200, (k, l, h) => { aplat(k, '#5b6256', -3, -3, l + 6, h + 6); disque(k, '#f1e2bd', l / 2, 66, 50); k.strokeStyle = '#271411'; k.lineWidth = 6; k.beginPath(); k.moveTo(l / 2, 32); k.lineTo(l / 2, 66); k.lineTo(l / 2 + 26, 78); k.stroke(); aplat(k, '#150a07', 34, 136, l - 68, 12); texte(k, 'DÉPART', l / 2, 174, 24, l - 30, '#F3D7A0'); }),
    lecteur: socle.peindre('lecteurBadge', 120, 170, (k, l, h) => { aplat(k, '#3a2f2b', -3, -3, l + 6, h + 6); aplat(k, '#e8d9b8', 14, 14, l - 28, 60); texte(k, 'BADGE', l / 2, 44, 26, l - 36, '#A83225'); aplat(k, '#0c0504', 14, 104, l - 28, 12); disque(k, '#7a1c10', l / 2, 142, 10); }),
    rideau: socle.peindre('commandeRideau', 180, 220, (k, l, h) => { aplat(k, '#e0a030', -3, -3, l + 6, h + 6); aplat(k, '#271411', 10, 10, l - 20, 46); texte(k, 'RIDEAU', l / 2, 34, 32, l - 34, '#F3B14C'); disque(k, '#271411', l / 2, 128, 40); disque(k, '#b9b2a4', l / 2, 128, 28); aplat(k, '#150a07', l / 2 - 4, 112, 8, 32); texte(k, 'NE PAS OUVRIR', l / 2, 196, 17, l - 20, '#54201B'); }),
    afficheur: socle.peindre('numero', 200, 96, (k, l, h) => { aplat(k, '#150a07', -3, -3, l + 6, h + 6); texte(k, '411', l / 2, h / 2, 74, l - 20, '#ff7a30'); }),
    plaqueAuto: socle.peindre('immat', 200, 48, (k, l, h) => { aplat(k, '#1b0f0c', -3, -3, l + 6, h + 6); texte(k, '1978 PHI 00', l / 2, h / 2 + 1, 30, l - 14, '#F3D7A0'); }),
  };

  const affiche = (l, r, x, y, z, f, L = 0.72, h = 1.12) => plaque(l, r, x, y, z, L, h, f, { epaisseur: 0.025, cote: C.creme });
  const pied = (l, x, z, h, e = 0.05, c = NOIR) => l.boite([x - e / 2, 0, z - e / 2, x + e / 2, h, z + e / 2], met(c));
  const table = (l, [x0, , z0, x1, h, z1], c = NOYER) => { l.boite([x0, h - 0.05, z0, x1, h, z1], { couche: 'bois', couleur: c, pas: 0.4 }); for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) pied(l, x, z, h - 0.05); };
  const chaise = (l, x, z, a, c = CUIR) => ici(l, x, z, a, () => { l.boite([-0.2, 0.42, -0.2, 0.2, 0.47, 0.2], vin(c)); l.boite([-0.2, 0.6, -0.21, 0.2, 0.9, -0.17], vin(c)); for (const s of [-0.17, 0.17]) { l.boite([s - 0.015, 0, -0.2, s + 0.015, 0.9, -0.17], met(CHROME)); l.boite([s - 0.015, 0, 0.16, s + 0.015, 0.42, 0.19], met(CHROME)); } });
  const cartons = (l, x0, x1, y, z0, z1, haut) => { for (let x = x0; x < x1 - 0.2;) { const w = Math.min(x1 - x, 0.26 + H() * 0.24); if (H() < 0.85) l.boite([x + 0.01, y, z0 + 0.04, x + w - 0.01, y + haut * (0.55 + H() * 0.4), z1 - 0.04], { region: 'carton', couleur: H() < 0.5 ? '#ffffff' : '#cdae82', ombre: false, pas: 0.9 }); x += w; } };
  function rayonnage(l, [x0, , z0, x1, h, z1], garnir = true) { // tablettes de bois, montants d'acier, boîtes d'archives
    const longZ = z1 - z0 > x1 - x0;
    for (const x of [x0, x1 - 0.04]) for (const z of longZ ? [z0, (z0 + z1) / 2, z1 - 0.04] : [z0, z1 - 0.04]) l.boite([x, 0, z, x + 0.04, h, z + 0.04], met(ACIER));
    for (const y of [0.1, 0.62, 1.14, 1.66]) {
      l.boite([x0, y, z0, x1, y + 0.03, z1], { couche: 'bois', couleur: '#8f6238', pas: 0.8 });
      if (!garnir) continue;
      if (!longZ) { cartons(l, x0 + 0.05, x1 - 0.05, y + 0.03, z0, z1, 0.44); continue; }
      for (let z = z0 + 0.06; z < z1 - 0.3;) { const w = 0.3 + H() * 0.2; if (H() < 0.88) l.boite([x0 + 0.05, y + 0.03, z, x1 - 0.05, y + 0.25 + H() * 0.18, Math.min(z + w, z1 - 0.05)], { region: 'carton', couleur: H() < 0.5 ? '#ffffff' : '#c7a679', ombre: false, pas: 0.9 }); z += w + 0.03; }
    }
  }
  function monstera(l, [x0, , z0, x1, , z1]) { // la plante de l'illustration : la nuit, des mains
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2; l.boite([x - 0.27, 0.06, z - 0.27, x + 0.27, 0.6, z + 0.27], { couche: 'beton', couleur: '#b59c80', pas: 0.4 }); l.boite([x - 0.24, 0, z - 0.24, x + 0.24, 0.06, z + 0.24], uni(NOIR));
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, r = 0.2 + H() * 0.25, y = 0.95 + H() * 0.75, p = [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
      l.cylindre([x, 0.58, z], p, 0.013, uni('#3a4526', { cotes: 5, bouts: false }));
      const c = Math.cos(a), s = Math.sin(a), g = 0.15 + H() * 0.07, d = 0.3, t = [p[0] + c * d, y - 0.12, p[2] + s * d], couleur = H() < 0.5 ? FEUILLE : '#61713a';
      for (const k of [-1, 1]) for (const [u, v] of [[0, 0.45], [0.5, 1]]) { const m = (q, e) => [lerp(p[0], t[0], q) - s * g * e * k, lerp(y, t[1], q) + 0.03 * e, lerp(p[2], t[2], q) + c * g * e * k]; l.quad(m(u, 0), m(v, 0), m(v, 0.8 - v * 0.5), m(u + 0.05, 1 - u * 0.4), uni(couleur, { bord: false })); l.quad(m(v, 0), m(u, 0), m(u + 0.05, 1 - u * 0.4), m(v, 0.8 - v * 0.5), uni(couleur, { bord: false })); }
    }
  }

  hall(); palier(); couloir(); bureau(); archives(); buvette(); cuisine(); loge(); club(); quai(); parking(); dehors(); objets();

  // Le tic-tac : l'aiguille du grand chronomètre bat la seconde tant qu'on ne l'a pas arrêté.
  return { update(dt, c) { for (const f of vivants) f(dt, c); } };

  // --- Hall ---------------------------------------------------------------------------------------------------------
  function hall() {
    const l = lot('hall'), sol = socle.lotSol();
    for (const x of [10.6, 14.4, 18.6, 22.4]) l.boite([x - 0.1, 3.95, 9.3, x + 0.1, 4.2, 20], { couche: 'plafond', couleur: '#7a5038', pas: 2, faces: ['+x', '-x', '-y'], ombre: false });
    for (const [x, z] of [[12, 14.6], [21, 14.6], [16.5, 11.4], [16.5, 17.6]]) socle.neon('hall', x, 3.7, z, 1.6, 'x', { fil: 4.2 });
    // Granito : joints de laiton
    for (let x = 9.1; x < 25; x += 2.3) sol.quad([x, 0.005, 20], [x + 0.025, 0.005, 20], [x + 0.025, 0.005, 9.3], [x, 0.005, 9.3], met('#b98d4a'));
    sol.quad([14.6, 0.009, 19.6], [18.4, 0.009, 19.6], [18.4, 0.009, 18.2], [14.6, 0.009, 18.2], vin('#4a2a22', { pas: 0.5 }));
    // Comptoir d'accueil, plateau de marbre
    for (const id of ['comptoir', 'comptoir-aile']) { const b = boiteDe(id); l.boite([b[0] + 0.05, 0, b[2] + 0.05, b[3] - 0.05, 1.03, b[5] - 0.05], { couche: 'bois', couleur: '#b0562a', pas: 0.45 }); l.boite([b[0], 1.03, b[2], b[3], 1.1, b[5]], { couche: 'beton', couleur: '#e2cfae', pas: 0.45, ombre: false }); l.boite([b[0] + 0.03, 0, b[2] + 0.03, b[3] - 0.03, 0.1, b[5] - 0.03], uni(NOIR)); }
    for (let z = 12.5; z < 16; z += 0.55) l.boite([10.14, 0.12, z, 10.165, 1.0, z + 0.03], uni('#54201B'));
    { const [x, , z] = [9.8, 1.5, 12.6]; l.cylindre([x, 1.1, z], [x, 1.13, z], 0.1, met(NOIR)); l.cylindre([x, 1.12, z], [x, 1.42, z], 0.013, met(CHROME)); l.cylindre([x, 1.4, z], [x, 1.56, z], 0.15, uni('#D95A24', { r2: 0.07, cotes: 14, emis: [0.9, 0] })); l.cylindre([x, 1.385, z], [x, 1.4, z], 0.13, uni('#ffe2ae', { cotes: 14, emis: [2.4, 0] })); }
    { // La coupe de l'illustration
      const x = 11.6, z = 16; l.boite([x - 0.1, 1.1, z - 0.1, x + 0.1, 1.2, z + 0.1], uni(NOIR)); l.cylindre([x, 1.2, z], [x, 1.32, z], 0.05, met('#c9962e', { r2: 0.025 })); l.cylindre([x, 1.32, z], [x, 1.56, z], 0.05, met('#d9a63a', { r2: 0.13, cotes: 14 })); for (const s of [-1, 1]) l.cylindre([x + s * 0.12, 1.5, z], [x + s * 0.17, 1.4, z], 0.012, met('#d9a63a')); }
    socle.interaction('registre', (q) => { q.boite([-0.2, -0.05, -0.28, 0.2, -0.015, 0.28], vin('#54201B')); q.boite([-0.18, -0.015, -0.26, 0.18, 0.005, 0.26], uni('#f1e2bd')); q.boite([-0.004, 0.004, -0.26, 0.004, 0.008, 0.26], uni('#8B7663')); for (let i = 0; i < 8; i++) for (const s of [-0.1, 0.08]) q.boite([s - 0.05, 0.005, -0.2 + i * 0.05, s + (s > 0 ? -0.03 : 0.05), 0.007, -0.195 + i * 0.05], uni('#54201B', { bord: false })); });
    // Piliers
    for (const id of ['pilier-o', 'pilier-e']) { const b = boiteDe(id); l.boite(b, { couche: 'beton', couleur: '#c2a47c', pas: 0.5 }); l.boite([b[0] - 0.03, 0, b[2] - 0.03, b[3] + 0.03, 0.9, b[5] + 0.03], { couche: 'bois', couleur: NOYER, pas: 0.5 }); l.boite([b[0] - 0.012, 1.4, b[2] - 0.012, b[3] + 0.012, 1.62, b[5] + 0.012], uni(C.orange)); }
    affiche(l, 'affiche2', 13.612, 2.3, 12.7, '+x', 0.5, 0.78);
    // Banquette de skaï
    { const [x0, , z0, x1, , z1] = boiteDe('banquette'), n = 4, w = (z1 - z0) / n; for (let i = 0; i < n; i++) { l.boite([x0, 0.34, z0 + i * w + 0.01, x1 - 0.18, 0.48, z0 + (i + 1) * w - 0.01], { couche: 'vinyle', couleur: CUIR, pas: 0.5 }); l.boite([x1 - 0.2, 0.42, z0 + i * w + 0.01, x1 - 0.04, 0.9, z0 + (i + 1) * w - 0.01], { couche: 'vinyle', couleur: CUIR, pas: 0.5 }); } for (const z of [z0 + 0.15, (z0 + z1) / 2, z1 - 0.15]) { pied(l, x0 + 0.12, z, 0.34); pied(l, x1 - 0.12, z, 0.42); } l.boite([x0 + 0.05, 0.3, z0 + 0.1, x1 - 0.05, 0.34, z1 - 0.1], met(NOIR)); }
    // Distributeur de tickets et afficheur : numéro 411
    plaque(l, R.afficheur, 25.2, 2.15, 15, 0.9, 0.43, '-x', { emis: [-0.55, 0], epaisseur: 0.1 });
    socle.repere('attente', (q) => { q.boite([-0.06, -0.52, -0.09, 0.03, -0.514, 0.09], uni('#f4e8cc')); q.boite([-0.05, -0.513, -0.05, 0, -0.511, 0.05], uni(C.brique)); }, null, { halo: [22.3, 0.62, 15.2] });
    for (const id of ['plante-o', 'plante-e']) monstera(l, boiteDe(id));
    // Tourniquets
    for (const id of ['tourniquet-o', 'tourniquet-e']) { const [x0, , z0, x1, h, z1] = boiteDe(id), z = (z0 + z1) / 2; for (const x of [x0 + 0.1, x1 - 0.1]) l.boite([x - 0.1, 0, z0, x + 0.1, h, z1], { couche: 'metal', couleur: '#6d6a64', pas: 0.5 }); for (const y of [0.35, 0.65, 0.93]) l.cylindre([x0 + 0.1, y, z], [x1 - 0.1, y, z], 0.022, met(CHROME)); }
    { // Photomaton : rideau orange, enseigne allumée
      const b = boiteDe('photomaton'), [x0, , z0, x1, h, z1] = b; l.boite(b, { couche: 'metal', couleur: '#b8552a', pas: 0.45 }); l.boite([x0, h - 0.32, z1, x1, h - 0.02, z1 + 0.06], { ...uni('#271411'), par: { '+z': { region: socle.texte('PHOTOS', { l: 400, h: 72, taille: 60, fond: '#F3D7A0', encre: '#A83225' }), emis: [1.6, 0] } } });
      plaque(l, R.photos, x0 + 0.24, 1.3, z1, 0.24, 0.8, '+z', { emis: [0.25, 0] }); plaque(l, 'affiche4', x0, 1.2, (z0 + z1) / 2, 0.6, 0.9, '-x');
      socle.repere('photomaton', (q) => q.boite([-0.03, 0, -0.01, 0.03, 0.2, 0.01], { ...uni('#f4e8cc'), par: { '+z': { region: R.photos } } }), (m, actif, { temps }) => { m.visible = actif; m.position.y = 1.05 - Math.min(0.12, (temps % 4) * 0.06); }, { halo: [19.5, 1.35, 10.5] });
      socle.cachette('photomaton', (q) => { for (let i = 0; i < 7; i++) q.boite([i * 0.1, 0.35, i % 2 ? 0 : 0.03, i * 0.1 + 0.1, 1.72, i % 2 ? 0.02 : 0.05], vin(i % 2 ? '#c8501f' : '#d8662c')); });
    }
    affiche(l, 'affiche1', 25.2, 1.95, 18.7, '-x', 0.9, 1.35); affiche(l, 'affiche3', 6.8, 1.95, 14.6, '+x', 0.9, 1.35); plaque(l, R.heures, 6.8, 1.7, 10.1, 0.72, 0.9, '+x', { cote: C.creme });

    // --- La façade : le jour est là, derrière le fer ---------------------------------------------------------------
    const z = 19.985, fenetres = [[8.2, 12.6], [21.5, 24.8]], cadre = met('#33251f');
    for (const [a, b] of fenetres) { l.quad([b, 0.9, z], [a, 0.9, z], [a, 3.3, z], [b, 3.3, z], { region: R.aube, emis: [-1.15, 0], pas: 2, bord: false }); for (let i = 0; i <= 3; i++) { const x = lerp(a, b, i / 3); l.boite([x - 0.04, 0.86, 19.9, x + 0.04, 3.34, 20], cadre); } for (const y of [0.84, 2.3, 3.3]) l.boite([a, y, 19.9, b, y + 0.06, 20], cadre); }
    plaque(l, socle.texte('SORTIE', { l: 300, h: 88, taille: 64, fond: '#3f5a35', encre: '#FFF3D0' }), 16.5, 2.62, 19.99, 0.95, 0.28, '-z', { emis: [1.5, 0], epaisseur: 0.12 });
    l.boite([14.4, 2.25, 19.82, 18.6, 2.44, 20], { couche: 'metal', couleur: '#4a3c36', pas: 0.6 }); // coffre du rideau
    sol.quad([14.55, 0.012, 20.02], [18.45, 0.012, 20.02], [18.45, 0.012, 19.93], [14.55, 0.012, 19.93], uni('#FFD9A0', { emis: [-1.6, 0], bord: false })); // le fil de lumière, au ras du sol
    const jour = socle.halo([16.5, 1.3, 19.7], '#ffcf8a', 7, 0);
    const lames = (q, x0, x1, y0, y1, zr) => { q.boite([x0, y0, zr, x1, y1, zr + 0.03], { couche: 'metal', couleur: '#7d7468', pas: 0.5 }); for (let y = y0 + 0.09; y < y1; y += 0.13) q.boite([x0, y, zr - 0.016, x1, y + 0.028, zr], met('#5b524a', { pas: 1 })); q.boite([x0, y0, zr - 0.03, x1, y0 + 0.09, zr + 0.03], met('#3a302b')); };
    const volets = fenetres.map(([a, b]) => { const q = socle.nouveauLot(); lames(q, a - 0.05, b + 0.05, 0.86, 3.36, 19.86); return socle.ajouterMaillage(q, { eclairage: 'sonde', p: [(a + b) / 2, 1.6, 19.3], propre: false }); });
    const rouler = (m, haut, k) => { m.scale.y = Math.max(0.02, 1 - k); m.position.y = haut * (1 - m.scale.y); }; // il s'enroule par le haut
    socle.mobile('porte-hall', (q) => lames(q, 14.5, 18.5, 0.05, 2.2, 20.08), (m, { vers, t }) => {
      const k = vers === 'ouverte' ? t : 0; rouler(m, 2.2, k); volets.forEach((v) => rouler(v, 3.36, k)); jour.opacite = 0.5 * doux(k);
    });
    socle.interaction('lecteur', (q) => q.avec(rot(0, 0, PI), () => q.boite([-0.12, -0.17, -0.05, 0.12, 0.17, 0.06], { ...met('#3a2f2b'), par: { '+z': { region: R.lecteur } } })));
    socle.voyant([19.2, 1.19, 19.86], () => (socle.drapeau('rideau') ? '#7cff6a' : socle.drapeau('rideau-arme') ? '#ff9a30' : '#5a0d06'), 0.16);
  }

  // --- Palier et couloir ----------------------------------------------------------------------------------------------
  function palier() {
    const l = lot('palier'); plaque(l, 'escalier', 18.5, 1.7, 3, 0.5, 1.07, '-x'); affiche(l, 'affiche4', 15.5, 1.75, 2.4, '+x');
    socle.tuyau(l, [[15.65, 2.75, 0], [15.65, 2.75, 6.4]], 0.06); for (let i = 0; i < 2; i++) l.boite([18.1, 0, 0.5 + i * 0.5, 18.5, 0.42, 0.95 + i * 0.5], { region: 'carton', ombre: false });
  }
  function couloir() {
    const l = lot('couloir'); socle.tuyau(l, [[0, 2.62, 6.86], [34, 2.62, 6.86]], 0.07); socle.tuyau(l, [[0, 2.68, 8.85], [34, 2.68, 8.85]], 0.045, C.acier);
    affiche(l, 'affiche1', 8, 1.7, 6.7, '+z'); affiche(l, 'affiche3', 18.8, 1.7, 6.7, '+z'); affiche(l, 'affiche2', 13.2, 1.7, 9, '-z'); affiche(l, 'affiche4', 26.6, 1.7, 9, '-z'); plaque(l, 'grille', 7.4, 2.2, 9, 0.7, 0.45, '-z');
    const b = boiteDe('placard-couloir'); l.boite(b, { couche: 'bois', couleur: '#7a4226', pas: 0.5 }); l.boite([b[0] + 0.02, 0.06, b[5], b[0] + 0.76, 1.94, b[5] + 0.02], boi('#8f5230')); l.boite([12.8, 2, 6.75, 13.3, 2.3, 7.2], { region: 'trouves', ombre: false });
    socle.cachette('placard-couloir', (q) => { q.boite([0, 0.06, -0.03, 0.72, 1.94, 0], { couche: 'bois', couleur: '#8f5230', pas: 0.6 }); q.sphere([0.64, 1, 0.03], 0.03, met(CHROME)); });
    // Le seau de Jacques, au milieu de son œuvre
    l.cylindre([16, 0, 8.8], [16, 0.3, 8.8], 0.12, met('#5d7078', { r2: 0.16, cotes: 12 }));
  }

  // --- Bureau de Philippe : tout y mesure quelque chose ------------------------------------------------------------------
  function bureau() {
    const l = lot('bureau'), b = boiteDe('bureau-coach'), [x0, , z0, x1, h, z1] = b;
    l.boite([x0, h - 0.06, z0, x1, h, z1], { couche: 'bois', couleur: '#5a2a16', pas: 0.4 }); for (const [p, q] of [[x0 + 0.05, x0 + 0.6], [x1 - 0.6, x1 - 0.05]]) l.boite([p, 0, z0 + 0.08, q, h - 0.06, z1 - 0.08], { couche: 'bois', couleur: '#6d3219', pas: 0.5 }); l.boite([x0 + 0.6, 0.25, z1 - 0.14, x1 - 0.6, h - 0.06, z1 - 0.1], boi('#6d3219'));
    l.boite([x0 + 0.5, h, z0 + 0.3, x1 - 0.5, h + 0.008, z1 - 0.2], vin('#3f4a35')); for (let i = 0; i < 8; i++) l.boite([4.42 + H() * 0.02, h + i * 0.02, 2.2, 4.68 + H() * 0.02, h + 0.018 + i * 0.02, 2.5], uni(i % 2 ? '#e6d3a8' : '#f3e4c2'));
    { const x = 3.6, z = 2.5; l.cylindre([x, h, z], [x, h + 0.02, z], 0.1, met(NOIR)); l.cylindre([x, h, z], [x, 1.34, z], 0.012, met('#d99a35')); l.boite([x - 0.17, 1.33, z - 0.07, x + 0.17, 1.44, z + 0.07], uni('#75805B', { emis: [0.8, 0] })); l.boite([x - 0.15, 1.315, z - 0.06, x + 0.15, 1.33, z + 0.06], uni('#ffe2ae', { emis: [2.4, 0] })); }
    chaise(l, 3.6, 1.62, 0, NOIR); chaise(l, 3.3, 3.75, PI); // une pour lui, une pour toi
    // Le grand chronomètre, et cent petits
    socle.interaction('chronometre', (q) => { q.cylindre([0, 0.15, -0.05], [0, 0.15, 0.06], 0.68, { ...boi('#54201B'), cotes: 28 }); q.quad([-0.62, -0.47, 0.066], [0.62, -0.47, 0.066], [0.62, 0.77, 0.066], [-0.62, 0.77, 0.066], { region: R.chrono, emis: [0.35, 0] }); q.cylindre([0, 0.8, 0], [0, 0.95, 0], 0.07, met('#d99a35')); });
    const aiguille = socle.nouveauLot(); aiguille.boite([-0.014, -0.1, 0, 0.014, 0.48, 0.012], uni('#A83225')); aiguille.cylindre([0, 0, 0], [0, 0, 0.02], 0.045, uni('#271411'));
    const m = socle.ajouterMaillage(aiguille, { eclairage: 'sonde', p: [3.6, 1.6, 1], propre: false, ombre: false }); m.position.set(3.6, 1.65, 0.125);
    let t = 0; vivants.push((dt) => { if (!socle.drapeau('chrono')) t += dt; m.rotation.z = -Math.floor(t) * PI / 30; });
    for (let i = 0; i < 26; i++) { const c = i % 13, r = Math.floor(i / 13), x = 0.45 + c * 0.58; if (Math.abs(x - 3.6) < 0.95) continue; plaque(l, 'chrono', x, 2.05 - r * 0.42, 0, 0.42, 0.24, '+z'); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) plaque(l, 'dossard', 0, 2.3 - j * 0.5, 0.6 + i * 0.5, 0.36, 0.4, '+x');
    { const c = boiteDe('classeurs-coach'), n = 4, w = (c[5] - c[2]) / n; l.boite(c, { couche: 'metal', couleur: '#5b6256', pas: 0.5 }); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const z = c[2] + i * w; l.boite([c[3], 0.04 + j * 0.365, z + 0.02, c[3] + 0.014, 0.38 + j * 0.365, z + w - 0.02], met('#6d7466')); l.boite([c[3] + 0.014, 0.24 + j * 0.365, z + 0.14, c[3] + 0.035, 0.27 + j * 0.365, z + w - 0.14], met(CHROME)); } }
    { const c = boiteDe('armoire-coach'); socle.casiers(c, { faces: ['-x'], couleur: '#d8b58a', beants: 0 }); }
    plaque(l, 'coachs', 8, 2.35, 5.2, 1.5, 0.26, '-x'); affiche(l, 'affiche2', 8, 1.8, 0.75, '-x', 0.6, 0.94);
  }

  function archives() {
    const l = lot('archives'); for (const id of ['rayon-a', 'rayon-b', 'rayon-c']) rayonnage(l, boiteDe(id));
    // Un tiroir qui dépasse, à hauteur de main
    socle.repere('dossiers', (q) => { q.boite([-0.3, -0.12, -0.2, 0.05, 0.1, 0.2], { region: 'carton' }); for (let i = 0; i < 6; i++) q.boite([-0.27 + i * 0.05, 0.08, -0.16, -0.255 + i * 0.05, 0.18, 0.16], uni(i % 2 ? '#f1e2bd' : '#D95A24')); }, (m, actif, { temps, reduit }) => { m.position.x = 12.15 - (actif ? (reduit ? 0.06 : 0.06 + 0.04 * Math.sin(temps * 1.3)) : -0.18); });
    for (let i = 0; i < 4; i++) l.boite([8.32 + i * 0.05, 0, 5.75, 8.8 + i * 0.04, 0.3 + i * 0.3, 6.35 - i * 0.08], { region: 'carton', ombre: false }); plaque(l, 'mixte', 11.4, 1.8, 0, 0.9, 0.62, '+z');
    socle.tuyau(l, [[8.3, 2.7, 0.3], [15.2, 2.7, 0.3]], 0.06);
  }

  function buvette() {
    const l = lot('buvette'), b = boiteDe('bar'), [x0, , z0, x1, h, z1] = b;
    l.boite([x0 + 0.04, 0, z0, x1 - 0.04, h - 0.06, z1 - 0.04], { couche: 'bois', couleur: '#a5532a', pas: 0.45 }); l.boite([x0, h - 0.06, z0, x1, h, z1], { couche: 'vinyle', couleur: '#e0a04a', pas: 0.45, ombre: false }); for (let z = 0.4; z < 4; z += 0.6) l.boite([x0 + 0.02, 0.15, z, x0 + 0.045, 0.98, z + 0.3], vin('#7a2c18'));
    for (const z of [1, 1.9, 2.8, 3.7]) { l.cylindre([21.85, 0, z], [21.85, 0.7, z], 0.025, met(CHROME)); l.cylindre([21.85, 0.7, z], [21.85, 0.77, z], 0.17, vin(CUIR, { cotes: 14 })); l.cylindre([21.85, 0, z], [21.85, 0.03, z], 0.16, met(CHROME, { cotes: 14 })); }
    { l.boite([22.5, h, 0.15, 23, h + 0.42, 0.75], met('#b9b2a4')); l.boite([22.42, h + 0.3, 0.2, 22.5, h + 0.36, 0.7], met(NOIR)); for (let i = 0; i < 4; i++) l.cylindre([22.6 + (i % 2) * 0.18, h, 1.5 + i * 0.2], [22.6 + (i % 2) * 0.18, h + 0.1, 1.5 + i * 0.2], 0.035, uni('#e8d9b8', { cotes: 10 })); l.boite([22.65, h, 0.92, 22.87, h + 0.08, 1.1], uni('#8a2c1c')); } // percolateur, tasses, téléphone
    for (const y of [1.55, 1.95]) { l.boite([26.75, y, 0.3, 27, y + 0.03, 2.3], boi('#7a4226')); for (let z = 0.4; z < 2.2; z += 0.14) if (H() < 0.8) { const c = ['#5d6b2c', '#8a3a1c', '#c98a2c', '#4a2a1a'][Math.floor(H() * 4)]; l.cylindre([26.87, y + 0.03, z], [26.87, y + 0.2, z], 0.04, uni(c, { cotes: 8 })); l.cylindre([26.87, y + 0.2, z], [26.87, y + 0.29, z], 0.015, uni(c, { cotes: 6 })); } }
    { const f = boiteDe('flipper'), [a0, , c0, a1, , c1] = f; for (const x of [a0 + 0.12, a1 - 0.12]) for (const z of [c0 + 0.1, c1 - 0.1]) pied(l, x, z, 0.75, 0.06, CHROME); l.boite([a0 + 0.35, 0.72, c0, a1, 0.98, c1], { couche: 'bois', couleur: '#7a1c14', pas: 0.4 }); l.boite([a0 + 0.37, 0.98, c0 + 0.03, a1 - 0.04, 1.0, c1 - 0.03], uni('#d8773a', { emis: [0.5, 0] })); for (let i = 0; i < 7; i++) l.cylindre([a0 + 0.55 + (i % 4) * 0.2, 1.0, c0 + 0.2 + (i % 3) * 0.2], [a0 + 0.55 + (i % 4) * 0.2, 1.05, c0 + 0.2 + (i % 3) * 0.2], 0.05, uni(i % 2 ? '#FFE8BD' : '#A83225', { emis: [0.9, 0], cotes: 10 })); l.boite([a0, 0.72, c0, a0 + 0.32, 2.0, c1], { couche: 'bois', couleur: '#7a1c14', par: { '+x': { region: R.flipper, emis: [1.5, 0] } } }); }
    socle.repere('flipper', (q) => q.sphere([0, 0, 0], 0.03, met('#e8e0d0', { cotes: 10 })), (m, actif, { temps, reduit }) => { m.visible = actif; const k = reduit ? 0 : temps; m.position.set(19.65 + 0.35 * Math.sin(k * 2.1), 1.04, 2.6 + 0.28 * Math.sin(k * 3.3)); }, { halo: [19.6, 1.3, 2.7] });
    const tb = boiteDe('tables-buvette'); table(l, tb, '#c98a4a'); chaise(l, 24.8, 4.85, 0, C.orange); affiche(l, 'affiche1', 18.8, 1.9, 4.6, '+x'); affiche(l, 'affiche3', 25, 1.95, 0, '+z');
    plaque(l, socle.texte('ON FERME QUAND IL A FINI', { l: 620, h: 72, taille: 44, fond: '#54201B', encre: '#F3D7A0' }), 24.9, 2.6, 0, 2.4, 0.28, '+z');
  }

  function cuisine() {
    const l = lot('cuisine'), b = boiteDe('plan-travail'), [x0, , z0, x1, h, z1] = b;
    l.boite([x0, h - 0.05, z0, x1, h, z1], met('#c9c2b2', { pas: 0.4 })); l.boite([x0 + 0.05, 0.2, z0 + 0.05, x1 - 0.05, 0.24, z1 - 0.05], met('#8d8a84')); for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) pied(l, x, z, h, 0.05, '#8d8a84');
    for (const [x, r] of [[29.8, 0.2], [30.2, 0.15]]) { l.cylindre([x, 0.24, 2.7], [x, 0.5, 2.7], r, met('#a59d8e', { cotes: 14 })); }
    l.boite([31.2, h, 2.4, 31.75, h + 0.03, 2.8], boi('#c99a5a')); for (let i = 0; i < 5; i++) { const x = 29.6 + i * 0.42; l.cylindre([x, 2.35, 2.7], [x, 2.1, 2.7], 0.008, met(CHROME)); l.cylindre([x, 2.1, 2.7], [x, 1.96, 2.7], 0.05 + 0.04 * (i % 2), met('#b9b2a4', { cotes: 12 })); } l.boite([29.4, 2.35, 2.67, 31.6, 2.39, 2.73], met(NOIR)); for (const x of [29.5, 31.5]) l.boite([x, 2.39, 2.69, x + 0.02, 3, 2.71], met(NOIR));
    rayonnage(l, boiteDe('etagere-cuisine'));
    { const c = boiteDe('chambre-froide'); l.boite(c, { couche: 'metal', couleur: '#b5ad9c', pas: 0.45 }); for (const z of [4.62, 5.1]) l.boite([c[0] - 0.02, 0.2, z + 0.36, c[0], 1.9, z + 0.4], met(NOIR)); socle.cachette('chambre-froide', (q) => { q.boite([0, 0.08, -0.06, 0.72, 2.02, 0], { couche: 'metal', couleur: '#c9c2b2', pas: 0.6 }); q.boite([0.58, 0.95, 0, 0.66, 1.2, 0.06], met(NOIR)); }); }
    plaque(l, 'grille', 27.3, 2.4, 1.2, 0.7, 0.45, '+x'); socle.tuyau(l, [[27.3, 2.75, 6.2], [34, 2.75, 6.2]], 0.07);
  }

  function loge() {
    const l = lot('loge'), b = boiteDe('bureau-loge'), h = b[4]; table(l, b, '#8f6238');
    // Trois écrans : c'est eux, la veilleuse
    l.avec(rot(0.28, 11.6, T, h), () => { l.boite([-0.62, 0.3, -0.2, 0.62, 0.72, 0.16], { ...met('#46505a'), par: { '+z': { region: R.ecrans, emis: [1.5, 0] } } }); l.boite([-0.5, 0, -0.14, 0.5, 0.3, 0.08], met('#3a302b')); });
    socle.interaction('standard', (q) => { q.boite([-0.16, -0.14, -0.2, 0.2, -0.05, 0.2], met('#8a2c1c')); for (let i = 0; i < 8; i++) q.boite([0.0 + (i % 2) * 0.08, -0.05, -0.16 + Math.floor(i / 2) * 0.08, 0.05 + (i % 2) * 0.08, -0.035, -0.11 + Math.floor(i / 2) * 0.08], uni(i === 3 ? '#ffb040' : '#F3D7A0', { emis: i === 3 ? [1.2, 0] : [0, 0] })); q.boite([-0.14, -0.05, -0.17, -0.07, 0.0, 0.17], uni(NOIR)); for (const s of [-0.16, 0.12]) q.boite([-0.15, -0.05, s, -0.06, 0.03, s + 0.05], uni(NOIR)); });
    socle.interaction('tableau-rideau', (q) => q.avec(rot(0, 0, T), () => q.boite([-0.24, -0.3, -0.05, 0.24, 0.3, 0.08], { ...met('#c98a2c'), par: { '+z': { region: R.rideau } } })));
    socle.voyant([0.16, 1.82, 9.8], () => (socle.drapeau('rideau-arme') ? '#7cff6a' : '#ff3a1c'), 0.18); l.boite([0, 1.7, 9.78, 0.03, 3, 9.82], met('#8f2417'));
    l.boite([5.6, 1.1, 13.93, 6.35, 1.9, 14], { ...boi('#6d4326') }); for (let i = 0; i < 12; i++) { const x = 5.68 + (i % 6) * 0.115, y = 1.78 - Math.floor(i / 6) * 0.36; l.boite([x - 0.005, y, 13.9, x + 0.005, y + 0.02, 13.93], met(CHROME)); if (i !== 4) l.boite([x - 0.015, y - 0.14, 13.905, x + 0.015, y, 13.915], met('#d99a35')); } // une clé manque
    chaise(l, 1.35, 11.7, -T, '#75805B'); affiche(l, 'affiche4', 0, 1.8, 13.4, '+x', 0.6, 0.94); plaque(l, 'plan', 5, 1.75, 9.3, 0.9, 0.68, '+z'); l.boite([5.7, 0, 9.3, 6.4, 0.5, 9.8], { region: 'carton' });
  }

  function club() {
    const l = lot('club'), tb = boiteDe('table-club'); table(l, tb, '#c98f60');
    { const [x0, , z0, x1, , z1] = boiteDe('canape-club'); l.boite([x0 + 0.02, 0.1, z0 + 0.02, x1, 0.42, z1], { couche: 'vinyle', couleur: '#b58a48', pas: 0.5 }); l.boite([x0 + 0.02, 0.42, z0 + 0.02, x1, 0.8, z0 + 0.25], { couche: 'vinyle', couleur: '#b58a48', pas: 0.5 }); for (const x of [x0 + 0.02, x1 - 0.18]) l.boite([x, 0.42, z0 + 0.1, x + 0.18, 0.6, z1], vin('#8a6228')); }
    { const b = boiteDe('penderie'); l.boite(b, { couche: 'bois', couleur: '#a5643c', pas: 0.5 }); l.boite([b[3], 0.05, 18.44, b[3] + 0.02, 1.95, 18.8], boi('#b5764a')); socle.cachette('penderie', (q) => { q.boite([0, 0.05, -0.03, 0.72, 1.95, 0], { couche: 'bois', couleur: '#b5764a', pas: 0.6 }); q.sphere([0.64, 1, 0.03], 0.03, met('#d99a35')); }); }
    // Les chaises d'une réunion qui n'a pas eu lieu, toutes tournées vers la porte
    for (const [x, z] of [[2.7, 18.45], [3.6, 18.5], [2.6, 15.85]]) chaise(l, x, z, T); for (const [x, z] of [[4.4, 16.4], [4.35, 17.7]]) if (x > 4.38) chaise(l, 4.42, z, T, NOIR);
    socle.repere('repondeur', (q) => { q.boite([-0.16, -0.15, -0.13, 0.12, -0.06, 0.13], met('#46505a')); for (const s of [-0.06, 0.06]) q.cylindre([-0.02, -0.06, s], [-0.02, -0.045, s], 0.045, uni('#F3D7A0', { cotes: 12 })); }, null, { halo: [3.85, 0.95, 16.6] });
    let nuit = 0; const rouge = socle.voyant([3.98, 0.9, 16.7], () => (Math.floor(nuit * 1.2) % 2 ? '#ff2a10' : '#2a0503'), 0.12); vivants.push((dt, { reduit }) => { nuit = reduit ? 1 : nuit + dt; rouge.visible = !socle.contexte.etat?.evenementsJoues?.some((e) => e.id === 'repondeur') && !!socle.contexte.etat?.evenementsTires?.includes('repondeur'); });
    for (let i = 0; i < 5; i++) { const z = 14.9 + i * 0.85; if (z > 18) break; plaque(l, i % 2 ? 'medaillon' : 'dossard', 0, 2, z, 0.5, 0.5, '+x', { cote: '#5a3020' }); } affiche(l, 'affiche3', 3, 2, 20, '-z', 0.9, 1.35); plaque(l, 'tableau', 5.6, 2.1, 20, 1.1, 0.55, '-z');
  }

  function quai() {
    const l = lot('quai'), b = boiteDe('palettes');
    for (let i = 0; i < 6; i++) { const y = i * 0.15; for (let k = 0; k < 5; k++) l.boite([b[0] + 0.1, y + 0.1, b[2] + 0.05 + k * 0.33, b[3] - 0.05, y + 0.13, b[2] + 0.3 + k * 0.33], boi('#a5764c', { pas: 1 })); for (const x of [b[0] + 0.1, 32.95, b[3] - 0.15]) l.boite([x, y, b[2] + 0.05, x + 0.1, y + 0.1, b[5] - 0.05], boi('#7d5533', { pas: 1 })); } l.boite([32.3, 0.93, 9.45, 33.7, 1.5, 10.6], { region: 'carton' });
    l.boite([31.95, 0.7, 10.05, 32.1, 0.96, 10.4], boi('#8f6238')); // la cale où repose le levier
    const c = boiteDe('caisses-quai'); for (const [p, q, y0, y1] of [[25.52, 26.35, 0, 0.6], [26.37, 27.18, 0, 0.6], [25.6, 26.5, 0.6, 1.18]]) { l.boite([p, y0, c[2] + 0.02, q, y1, c[5]], { couche: 'bois', couleur: '#96683c' }); for (let i = 0; i < 4; i++) l.cylindre([p + 0.12 + i * 0.19, y1 - 0.02, 13.05], [p + 0.12 + i * 0.19, y1 + 0.06, 13.05], 0.03, uni('#4f6135', { cotes: 7 })); }
    socle.repere('monte-charge', (q) => q.boite([-0.04, -0.26, -0.05, 0.06, -0.1, 0.05], uni('#f1e2bd')), (m, actif, { temps, reduit }) => { m.visible = actif; m.position.x = 33.86 + (reduit ? 0 : 0.03 * Math.sin(temps * 5)); }, { halo: [33.8, 1.4, 12.4] });
    plaque(l, R.pointeuse, 34, 1.42, 12.4, 0.48, 0.6, '-x', { epaisseur: 0.16 }); socle.tuyau(l, [[25.5, 2.95, 9.5], [34, 2.95, 9.5]], 0.09); plaque(l, 'service', 27, 2, 9.3, 1.3, 0.23, '+z');
    socle.mobile('porte-quai'); socle.mobile('porte-parking');
  }

  function parking() {
    const l = lot('parking'), sol = socle.lotSol(), [x0, , z0, x1, , z1] = boiteDe('voiture'), xm = (x0 + x1) / 2;
    for (const x of [27.5, 29.8]) sol.quad([x, 0.008, 19.8], [x + 0.08, 0.008, 19.8], [x + 0.08, 0.008, 15.1], [x, 0.008, 15.1], uni('#e8d9b8', { bord: false }));
    for (let i = 0; i < 6; i++) l.boite([25.5 + i * 1.4, 2.95, 13.8, 25.7 + i * 1.4, 3.2, 20], { couche: 'beton', couleur: '#6b5f52', pas: 2, ombre: false });
    { // La voiture de Philippe : brune, propre, à plat depuis 1978
      const t = met('#8a4a22', { pas: 0.4, brillant: 0.7 }), v = { couche: 'miroir', couleur: '#8a7f70', brillant: 2, ombre: false, pas: 0.6 };
      l.boite([x0, 0.32, z0, x1, 0.78, z1], { ...t, ombre: true }); l.boite([x0 + 0.02, 0.5, z0 - 0.02, x1 - 0.02, 0.56, z1 + 0.02], met('#e0a04a'));
      const a = z0 + 1.15, b = z1 - 0.75, u = 0.14, P = (x, y, z) => [x, y, z]; // cabine en trapèze
      l.quad(P(x1 - 0.06, 0.78, a), P(x0 + 0.06, 0.78, a), P(x0 + u, 1.34, a + 0.5), P(x1 - u, 1.34, a + 0.5), v); l.quad(P(x0 + 0.06, 0.78, b), P(x1 - 0.06, 0.78, b), P(x1 - u, 1.34, b - 0.35), P(x0 + u, 1.34, b - 0.35), v);
      l.quad(P(x0 + 0.06, 0.78, a), P(x0 + 0.06, 0.78, b), P(x0 + u, 1.34, b - 0.35), P(x0 + u, 1.34, a + 0.5), v); l.quad(P(x1 - 0.06, 0.78, b), P(x1 - 0.06, 0.78, a), P(x1 - u, 1.34, a + 0.5), P(x1 - u, 1.34, b - 0.35), v);
      l.boite([x0 + u - 0.02, 1.33, a + 0.46, x1 - u + 0.02, 1.4, b - 0.31], t); for (const x of [x0 + 0.05, x1 - 0.05]) l.boite([x - 0.03, 0.78, a + 1.05, x + 0.03, 1.35, a + 1.13], t);
      for (const z of [z0 + 0.75, z1 - 0.75]) for (const [p, q] of [[x0 - 0.01, x0 + 0.2], [x1 - 0.2, x1 + 0.01]]) { l.cylindre([p, 0.28, z], [q, 0.28, z], 0.3, uni(NOIR, { cotes: 16 })); const e = p < xm ? p - 0.006 : q + 0.006; l.cylindre([e, 0.28, z], [(p + q) / 2, 0.28, z], 0.16, met(CHROME, { cotes: 12 })); }
      for (const x of [x0 + 0.25, x1 - 0.25]) { l.cylindre([x, 0.6, z0 - 0.02], [x, 0.6, z0 + 0.02], 0.12, uni('#FFE8BD', { cotes: 14 })); l.boite([x - 0.14, 0.56, z1, x + 0.14, 0.7, z1 + 0.02], uni('#8f1c10')); } l.boite([x0 + 0.42, 0.5, z0 - 0.03, x1 - 0.42, 0.7, z0], met(NOIR)); l.boite([x0 - 0.02, 0.3, z0 - 0.06, x1 + 0.02, 0.4, z0 + 0.02], met(CHROME)); plaque(l, R.plaqueAuto, xm, 0.42, z0 - 0.06, 0.55, 0.13, '-z');
      l.boite([xm - 0.35, 0.8, a - 0.35, xm + 0.35, 0.802, a - 0.3], uni(NOIR));
    }
    { const [a0, , c0, a1, h, c1] = boiteDe('benne'); l.boite([a0, 0.12, c0, a1, h, c1], { couche: 'metal', couleur: '#4f6135', pas: 0.5 }); l.boite([a0 - 0.02, h - 0.1, c0 - 0.03, a1 + 0.02, h, c1], met('#3a4526')); for (const x of [a0 + 0.3, a0 + 1.7]) l.boite([x, 0.12, c0 - 0.03, x + 0.08, h, c0], met('#3a4526')); socle.cachette('benne', (q) => q.boite([0, 0.2, -0.03, 0.72, 1.2, 0], { couche: 'metal', couleur: '#5d7040' })); }
    socle.mobile('portail', (q) => { q.boite([34.1, 0.05, 15.2, 34.14, 2.2, 18.2], { couche: 'metal', couleur: '#7d7468', pas: 0.5 }); for (let y = 0.12; y < 2.2; y += 0.2) q.boite([34.06, y, 15.2, 34.1, y + 0.05, 18.2], met('#5b524a')); q.boite([34.05, 0.05, 15.2, 34.17, 0.15, 18.2], uni('#e0a030')); }, (m, { vers, t }) => { const k = vers === 'ouverte' ? t : 0; m.scale.y = Math.max(0.02, 1 - k); m.position.y = 2.2 * (1 - m.scale.y); jour.opacite = 0.45 * doux(k); });
    const jour = socle.halo([33.8, 1.2, 16.7], '#ffcf8a', 5, 0);
    sol.quad([33.94, 0.012, 18.15], [34.04, 0.012, 18.15], [34.04, 0.012, 15.25], [33.94, 0.012, 15.25], uni('#FFD9A0', { emis: [-1.6, 0], bord: false }));
    socle.interaction('portail', (q) => { q.boite([-0.03, -0.14, -0.1, 0.05, 0.14, 0.1], met('#3a302b')); q.boite([-0.04, -0.09, -0.06, -0.03, -0.02, 0.06], uni('#e8d9b8')); }); socle.voyant([33.88, 1.37, 14.8], () => (socle.drapeau('portail') ? '#7cff6a' : '#ff2a10'), 0.2);
    affiche(l, 'affiche2', 25.5, 1.8, 15, '+x'); socle.neon('parking', 30.4, 2.85, 16, 1.5, 'z');
  }

  function objets() {
    const O = socle.MODELES, M = Math.PI / 2;
    socle.objet('sifflet', O.sifflet, { y: 0.482, rotation: [0, 0.6, 0] }); socle.objet('gourde', O.gourde, { y: 0.802, rotation: [0, 0.4, 0] });
    socle.objet('plan', O.plan, { dx: -0.04, rotation: [0, M, 0], sonde: [16.2, 1.5, 4.2] });
    socle.objet('cle-rideau', (l) => { // petite clé, grosse étiquette
      l.cylindre([-0.09, 0.012, 0], [-0.09, 0.026, 0], 0.045, met('#e0a83a', { cotes: 14 })); l.boite([-0.06, 0.012, -0.01, 0.1, 0.026, 0.01], met('#e0a83a')); for (const x of [0.05, 0.08]) l.boite([x, 0.012, 0.01, x + 0.016, 0.026, 0.035], met('#e0a83a'));
      l.boite([-0.27, 0, -0.05, -0.11, 0.012, 0.05], uni('#f4e8cc')); l.boite([-0.25, 0.012, -0.02, -0.14, 0.014, 0.02], uni(C.brique));
    }, { poses: { archives: { y: 0.004, rotation: [0, 0.5, 0], echelle: 1.3 }, club: { y: 0.802, rotation: [0, 0.4, 0], echelle: 1.2 } } });
    socle.objet('badge-double', (l) => { // recopié à la main, plastifié au ruban adhésif
      l.boite([-0.1, 0, -0.065, 0.1, 0.01, 0.065], uni('#f4e8cc')); l.boite([-0.1, 0.01, -0.065, 0.1, 0.012, -0.03], uni(C.orange)); l.boite([-0.08, 0.01, -0.015, -0.02, 0.012, 0.045], uni('#5a3020')); for (const z of [0, 0.025]) l.boite([0, 0.01, z, 0.08, 0.012, z + 0.008], uni('#54201B'));
      for (const x of [-0.085, 0.045]) l.avec(rot(x, 0, 0.5, 0.012), () => l.boite([-0.03, 0, -0.08, 0.02, 0.002, 0.08], uni('#d8c48c')));
    }, { poses: { coach: { y: 0.81, rotation: [0, 0.3, 0], echelle: 1.2 }, cuisine: { y: 0.902, rotation: [0, -0.4, 0], echelle: 1.2 } } });
    socle.objet('pied-de-biche', (l) => { // couché le long de x
      l.cylindre([-0.32, 0.02, 0], [0.28, 0.02, 0], 0.018, met('#c8402a')); l.cylindre([0.28, 0.02, 0], [0.35, 0.06, 0], 0.018, met('#c8402a')); l.cylindre([0.35, 0.06, 0], [0.36, 0.13, 0], 0.018, met('#d8d0c0', { r2: 0.008 })); l.boite([-0.39, 0.008, -0.024, -0.31, 0.026, 0.024], met('#d8d0c0'));
    }, { poses: { palettes: { y: 0.965, dx: 0.12, rotation: [0, M, 0], sonde: [31.6, 1.2, 10.2] }, cuisine: { y: 1.172, dz: -0.01, sonde: [29.4, 1.1, 1.1] } } });
    socle.objet('telecommande', (l) => { // un seul bouton, qui a beaucoup servi
      l.boite([-0.05, 0, -0.09, 0.05, 0.035, 0.09], uni('#3a2f2b')); l.boite([-0.04, 0.035, -0.08, 0.04, 0.038, 0.08], met('#c9a35a')); l.cylindre([0, 0.038, 0.02], [0, 0.052, 0.02], 0.026, uni('#e0442a', { cotes: 14, emis: [0.5, 0] })); l.cylindre([0.035, 0.02, -0.09], [0.035, 0.02, -0.26], 0.005, met(CHROME));
    }, { poses: { coach: { y: 0.81, rotation: [0, 0.5, 0], echelle: 1.2 }, club: { y: 0.802, rotation: [0, 1.2, 0], echelle: 1.2 } } });
  }

  // --- Dehors : une aube peinte, comme sur une affiche ----------------------------------------------------------------------
  function dehors() {
    const e = { emis: [-1.15, 0], pas: 3, bord: false, ombre: false };
    { const l = lot('parvis'); l.quad([20.5, 0, 23.99], [12.5, 0, 23.99], [12.5, 4.2, 23.99], [20.5, 4.2, 23.99], { ...e, region: R.aube }); l.quad([12.51, 0, 24], [12.51, 0, 20.3], [12.51, 4.2, 20.3], [12.51, 4.2, 24], { ...e, couche: 'uni', couleur: '#eda556' }); l.quad([20.49, 0, 20.3], [20.49, 0, 24], [20.49, 4.2, 24], [20.49, 4.2, 20.3], { ...e, couche: 'uni', couleur: '#eda556' }); l.quad([12.5, 4.19, 20.3], [20.5, 4.19, 20.3], [20.5, 4.19, 24], [12.5, 4.19, 24], { ...e, couche: 'uni', couleur: '#e8863a' }); }
    { const l = lot('rue'); l.quad([37.99, 0, 14], [37.99, 0, 19.4], [37.99, 3.6, 19.4], [37.99, 3.6, 14], { ...e, region: R.aube }); l.quad([34.3, 0, 14.01], [38, 0, 14.01], [38, 3.6, 14.01], [34.3, 3.6, 14.01], { ...e, couche: 'uni', couleur: '#eda556' }); l.quad([38, 0, 19.39], [34.3, 0, 19.39], [34.3, 3.6, 19.39], [38, 3.6, 19.39], { ...e, couche: 'uni', couleur: '#eda556' }); l.quad([34.3, 3.59, 14], [38, 3.59, 14], [38, 3.59, 19.4], [34.3, 3.59, 19.4], { ...e, couche: 'uni', couleur: '#e8863a' }); }
  }
}

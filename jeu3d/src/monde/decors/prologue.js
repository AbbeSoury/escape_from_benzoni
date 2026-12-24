// Décor de l'introduction : le local du coach, et ce qu'il y a derrière l'armoire. API : en tête de ../socle.js.
// Parti pris : devant, un bureau trop bien rangé ; derrière, le même soin, pour onze absents. Rien de sanglant.
import { COULEURS as C, rotation as rot, lerp, doux } from '../socle.js';

const PI = Math.PI;
const NOIR = '#2b211f', CHROME = '#b3a894', NOYER = '#8a4322', FER = '#59646a';
const o = (couche) => (couleur, plus) => ({ couche, couleur, ombre: false, ...plus });
const uni = o('uni'), met = o('metal'), boi = o('bois'), vin = o('vinyle');
const RESERVE = 2; // rang de la zone, pour que les bougies s'éteignent avec elle
const NOMS = ['ROGER', 'LUCIEN', 'MARCEL', 'RENÉ', 'BERNARD', 'YVON', 'SERGE', 'ALAIN', 'DIDIER', 'PATRICK', 'GÉRARD', 'VALENTIN'];

export function creerDecorPrologue(socle) {
  const { lot, plaque, boiteDe, hasard: H } = socle;
  const { aplat, disque, texte, usure, forme, hasard } = socle.outils;

  socle.mursEtSols({
    couloir: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.1, NOYER, 'bois'], [1.1, 1.24, C.orange, 'uni'], [1.24, 2.8, '#bfa27c']], sol: { couleur: '#7a4a34', brillant: 0.7 }, plafond: { couleur: '#7d6552' } },
    bureau: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.2, '#6d3219', 'bois'], [1.2, 1.26, C.clair, 'uni'], [1.26, 2.8, '#a8552e']], sol: { couleur: '#5a3527', brillant: 0.5 }, plafond: { couleur: '#7d5b45' } },
    reserve: { murs: [[0, 2.8, '#85705c']], sol: { couleur: '#6b5a4c' }, plafond: { couche: 'beton', couleur: '#5f4f42' } },
    passage: { murs: [[0, 1.1, '#5d6b52'], [1.1, 2.8, '#8f7c66']], sol: { couleur: '#6b5f52' }, plafond: { couche: 'beton', couleur: '#5a4c40' } },
  });
  socle.portesFixes(); socle.panneaux();
  socle.ilots({ sans: (i) => i.zone === 'bureau' || i.zone === 'reserve' });

  // --- Images ------------------------------------------------------------------------------------------------------
  const croix = (k, x, y, r, e = 7) => { k.strokeStyle = '#b3261a'; k.lineWidth = e; k.lineCap = 'round'; for (const s of [-1, 1]) { k.beginPath(); k.moveTo(x - r, y - r * s); k.lineTo(x + r, y + r * s); k.stroke(); } };
  const buste = (k, x, y, t, i) => {
    const peau = ['#d9a878', '#c98f62', '#e2b88c'][i % 3], poil = ['#3a2016', '#6a3a1c', '#241613', '#8a5a2c'][i % 4];
    forme(k, i % 2 ? '#c8501f' : '#a83225', [[x - t, y + t * 2.3], [x - t * 0.8, y + t * 0.9], [x + t * 0.8, y + t * 0.9], [x + t, y + t * 2.3]]);
    disque(k, poil, x, y - t * 0.16, t * 0.72); disque(k, peau, x, y + t * 0.1, t * 0.58);
    aplat(k, poil, x - t * 0.3, y + t * 0.28, t * 0.6, t * 0.14); // la moustache était au règlement
  };
  const R = {
    photo: socle.peindre('photoEquipe', 440, 210, (k, l, h) => {
      aplat(k, '#5a3520', -3, -3, l + 6, h + 6); aplat(k, '#e6cfa2', 10, 10, l - 20, h - 20); aplat(k, '#b98a5a', 16, 16, l - 32, h - 62);
      for (let i = 0; i < 6; i++) buste(k, 62 + i * 62, 46, 19, i);
      for (let i = 0; i < 5; i++) buste(k, 48 + i * 66, 96, 21, i + 6);
      k.setLineDash([7, 5]); k.strokeStyle = '#b3261a'; k.lineWidth = 4; k.strokeRect(l - 78, 72, 46, 74); k.setLineDash([]);
      for (let i = 0; i < 6; i++) croix(k, 62 + i * 62, 48, 15); for (let i = 0; i < 5; i++) croix(k, 48 + i * 66, 98, 17);
      texte(k, 'LE CLUB, AU COMPLET', l / 2, h - 28, 21, l - 50, '#54201B'); usure(k, hasard(11), l, h, 26);
    }),
    fiche: socle.peindre('ficheDouze', 150, 200, (k, l, h) => { aplat(k, '#f4e8cc', -3, -3, l + 6, h + 6); texte(k, 'VALENTIN', l / 2, 24, 24, l - 20, '#271411'); aplat(k, '#c89a6a', 14, 44, 50, 60); disque(k, '#e2b88c', 39, 70, 14); for (let i = 0; i < 5; i++) aplat(k, '#9a7a5a', 74, 50 + i * 12, 62, 3); texte(k, 'N° 12', l / 2, 130, 36, l - 20, '#b3261a'); texte(k, 'CE SOIR', l / 2, 170, 24, l - 20, '#b3261a'); }),
    journal: socle.peindre('journal', 230, 300, (k, l, h) => {
      aplat(k, '#d8c49a', -3, -3, l + 6, h + 6); texte(k, 'LE PETIT DÉPARTEMENT', l / 2, 20, 18, l - 16, '#271411'); aplat(k, '#271411', 8, 34, l - 16, 3);
      texte(k, 'ONZIÈME', l / 2, 62, 38, l - 16, '#271411'); texte(k, 'DISPARITION', l / 2, 98, 34, l - 16, '#271411'); aplat(k, '#a08058', 12, 122, 100, 90); buste(k, 62, 148, 26, 10);
      for (let i = 0; i < 9; i++) aplat(k, '#7a6040', 122, 126 + i * 10, 96 - (i * 17) % 30, 3); for (let i = 0; i < 6; i++) aplat(k, '#7a6040', 12, 226 + i * 11, l - 24 - (i * 23) % 60, 3);
      k.strokeStyle = '#b3261a'; k.lineWidth = 5; k.beginPath(); k.ellipse(l / 2, 80, l * 0.46, 40, -0.04, 0, 7); k.stroke(); usure(k, hasard(5), l, h, 20);
    }),
    coupure: socle.peindre('coupure', 170, 120, (k, l, h) => { aplat(k, '#cdb98e', -3, -3, l + 6, h + 6); texte(k, 'DISPARU', l / 2, 22, 28, l - 16, '#271411'); aplat(k, '#a08058', 10, 42, 56, 66); buste(k, 38, 60, 15, 3); for (let i = 0; i < 6; i++) aplat(k, '#7a6040', 76, 46 + i * 11, 84 - (i * 19) % 26, 3); }),
    carnet: socle.peindre('carnetOuvert', 260, 170, (k, l, h) => {
      aplat(k, '#f1e2bd', -3, -3, l + 6, h + 6); aplat(k, '#c9b088', l / 2 - 2, 0, 4, h);
      for (let i = 0; i < 11; i++) { const g = i < 6, x = g ? 12 : l / 2 + 12, y = 20 + (g ? i : i - 6) * 24; texte(k, `${i + 1}. ${NOMS[i]}`, x, y, 13, 76, '#271411', 'left'); croix(k, x + 98, y, 6, 3); }
      texte(k, '12.', l / 2 + 12, 142, 18, 30, '#b3261a', 'left'); texte(k, 'CE SOIR', l / 2 + 38, 142, 18, 80, '#b3261a', 'left');
    }),
    plan: socle.peindre('planTerrain', 400, 230, (k, l, h) => { // le terrain, vu du dessus, avec onze croix numérotées
      aplat(k, '#c9854a', -3, -3, l + 6, h + 6); k.strokeStyle = '#f4e8cc'; k.lineWidth = 4; k.strokeRect(20, 20, l - 40, h - 60); k.beginPath(); k.moveTo(l / 2, 20); k.lineTo(l / 2, h - 40); k.stroke();
      for (const [x, a] of [[20, -PI / 2], [l - 20, PI / 2]]) { k.beginPath(); k.arc(x, (h - 20) / 2, 56, a, a + PI); k.stroke(); }
      for (let i = 0; i < 11; i++) { const x = 60 + (i % 6) * 56, y = i < 6 ? 62 : 136; croix(k, x, y, 9, 5); texte(k, String(i + 1), x + 17, y - 9, 14, 20, '#271411'); }
      disque(k, '#f4e8cc', 348, 136, 17); texte(k, '12', 348, 138, 19, 30, '#b3261a'); texte(k, 'PLAN DE JEU', l / 2, h - 18, 24, l - 40, '#54201B'); usure(k, hasard(8), l, h, 24);
    }),
    bande: socle.peindre('facadeMagneto', 220, 130, (k, l, h) => { aplat(k, '#3a2f2b', -3, -3, l + 6, h + 6); for (const x of [62, 158]) { disque(k, '#b9b2a4', x, 54, 42); disque(k, '#5a3520', x, 54, 34); disque(k, '#e6d3a8', x, 54, 13); for (let i = 0; i < 3; i++) disque(k, '#241613', x + Math.cos(i * 2.1) * 24, 54 + Math.sin(i * 2.1) * 24, 6); } aplat(k, '#e6d3a8', 60, 104, 100, 18); texte(k, 'SÉANCE 12', 110, 114, 14, 92, '#b3261a'); }),
  };

  couloir(); bureau(); armoire(); places(); table(); murs(); passage();
  return {};

  function chaise(l, x, z, a) { l.avec(rot(x, z, a), () => { l.boite([-0.2, 0.42, -0.2, 0.2, 0.47, 0.2], vin('#7a2c1c')); l.boite([-0.2, 0.6, -0.21, 0.2, 0.9, -0.17], vin('#7a2c1c')); for (const s of [-0.17, 0.17]) { l.boite([s - 0.015, 0, -0.2, s + 0.015, 0.9, -0.17], met(CHROME)); l.boite([s - 0.015, 0, 0.16, s + 0.015, 0.42, 0.19], met(CHROME)); } }); }

  function couloir() {
    const l = lot('couloir');
    socle.neon('couloir', 1.3, 2.68, 9, 1.4, 'z'); socle.neon('couloir', 1.3, 2.68, 5, 1.4, 'z');
    socle.tuyau(l, [[0.14, 2.6, 0], [0.14, 2.6, 12]], 0.06);
    plaque(l, 'affiche1', 0, 1.7, 8.2, 0.72, 1.12, '+x', { cote: C.creme }); plaque(l, 'affiche3', 2.6, 1.7, 6.4, 0.72, 1.12, '-x', { cote: C.creme });
    plaque(l, socle.texte('ON NE PART PAS. ON FAIT UNE PAUSE.', { l: 560, h: 72, taille: 34 }), 0, 1.75, 5, 1.9, 0.25, '+x');
    plaque(l, 'moinsTrois', 1.3, 1.6, 0, 0.9, 0.9, '+z');
  }

  function bureau() {
    const l = lot('bureau'), [x0, , z0, x1, h, z1] = boiteDe('bureau-coach');
    l.boite([x0, h - 0.06, z0, x1, h, z1], { couche: 'bois', couleur: '#5a2a16', pas: 0.4 }); for (const [p, q] of [[x0 + 0.05, x0 + 0.55], [x1 - 0.55, x1 - 0.05]]) l.boite([p, 0, z0 + 0.06, q, h - 0.06, z1 - 0.06], { couche: 'bois', couleur: '#6d3219', pas: 0.5 });
    l.boite([x0 + 0.3, h, z0 + 0.12, x1 - 0.5, h + 0.008, z1 - 0.15], vin('#3f4a35'));
    { const x = 6.6, z = 4.2; l.cylindre([x, h, z], [x, h + 0.02, z], 0.1, met(NOIR)); l.cylindre([x, h, z], [x, 1.22, z], 0.012, met('#d99a35')); l.boite([x - 0.17, 1.21, z - 0.07, x + 0.17, 1.32, z + 0.07], uni('#75805B', { emis: [0.8, 0] })); l.boite([x - 0.15, 1.195, z - 0.06, x + 0.15, 1.21, z + 0.06], uni('#ffe2ae', { emis: [2.4, 0] })); }
    for (let i = 0; i < 5; i++) l.cylindre([5.4 + i * 0.09, h, 4.5], [5.4 + i * 0.09, h + 0.13, 4.5], 0.012, uni('#b3261a', { cotes: 6 })); // cinq stylos rouges, alignés
    chaise(l, 6.1, 5.2, PI); socle.neon('bureau', 6.2, 2.68, 2.2, 1.4, 'x');
    socle.interaction('fiche-coach', (q) => q.avec(rot(0, 0, PI), () => q.boite([-0.12, -0.035, -0.16, 0.12, -0.02, 0.16], { ...uni('#f4e8cc'), par: { '+y': { region: R.fiche, couleur: '#ffffff' } } }))); // à l'endroit pour qui entre
    socle.interaction('photo-equipe', (q) => q.boite([-0.55, -0.27, -0.05, 0.55, 0.27, -0.015], { ...uni(NOIR), par: { '+z': { region: R.photo, couleur: '#ffffff' } } }));
    { const c = boiteDe('classeurs'), n = 4, w = (c[3] - c[0]) / n; l.boite(c, { couche: 'metal', couleur: '#5b6256', pas: 0.5 }); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const x = c[0] + i * w; l.boite([x + 0.02, 0.04 + j * 0.34, c[5], x + w - 0.02, 0.35 + j * 0.34, c[5] + 0.014], met('#6d7466')); l.boite([x + 0.14, 0.22 + j * 0.34, c[5] + 0.014, x + w - 0.14, 0.25 + j * 0.34, c[5] + 0.035], met(CHROME)); } }
    for (let i = 0; i < 5; i++) plaque(l, 'chrono', 3.6 + i * 0.62, 1.95, 6, 0.44, 0.25, '-z');
    plaque(l, 'affiche2', 8.5, 1.7, 6, 0.72, 1.12, '-z', { cote: C.creme });
    // Le sol est usé en arc de cercle, exactement là où l'armoire glisse.
    const sol = socle.lotSol(); for (const x of [9.08, 9.36]) sol.quad([x, 0.007, 1.95], [x + 0.05, 0.007, 1.95], [x + 0.05, 0.007, 0.1], [x, 0.007, 0.1], uni('#b98d62', { bord: false }));
  }

  function armoire() {
    socle.mobile('armoire', (q, b) => {
      const [x0, , z0, x1, h, z1] = b, m = (z0 + z1) / 2;
      q.boite([x0 + 0.02, 0, z0, x1, h, z1], { couche: 'bois', couleur: '#7a4226', pas: 0.5 });
      for (const [a, c] of [[z0 + 0.03, m - 0.01], [m + 0.01, z1 - 0.03]]) q.boite([x0, 0.08, a, x0 + 0.02, h - 0.06, c], { couche: 'bois', couleur: '#8f5230', pas: 0.5 });
      for (const s of [-0.08, 0.08]) q.sphere([x0 - 0.02, 1.1, m + s], 0.028, met(CHROME));
      q.boite([x0 - 0.005, 1.62, m - 0.5, x0, 1.8, m + 0.5], { ...uni(C.creme), par: { '-x': { region: socle.texte('TENUES', { l: 300, h: 60, taille: 40 }), couleur: '#ffffff' } } });
    }, (m, { vers, t }) => { m.position.z = vers === 'ouverte' ? lerp(0, -1.85, doux(t)) : 0; });
  }

  // Douze places de vestiaire, au cordeau. Une bougie par absent.
  function places() {
    const l = lot('reserve'), [x0, , , x1, h, z1] = boiteDe('places'), w = (x1 - x0) / 12, bois = { couche: 'bois', couleur: '#7d4a2a', pas: 0.5 };
    l.boite([x0, 0, 0, x1, h, 0.03], { couche: 'bois', couleur: '#5f3820', pas: 0.5 });
    l.boite([x0, 0.4, 0, x1, 0.45, z1], bois); l.boite([x0, 1.72, 0, x1, 1.76, z1], bois); l.boite([x0, h - 0.04, 0, x1, h, z1], bois);
    for (let i = 0; i <= 12; i++) { const x = Math.min(x1 - 0.03, x0 + i * w); l.boite([x, 0, 0, x + 0.03, h, z1], bois); }
    for (let i = 0; i < 12; i++) {
      const x = x0 + (i + 0.5) * w + 0.015, toi = i === 11;
      l.boite([x - 0.2, 1.79, z1 - 0.01, x + 0.2, 1.93, z1 + 0.012], { ...uni(C.creme), par: { '+z': { region: socle.texte(NOMS[i], { l: 160, h: 52, taille: 32, fond: toi ? '#fff3d0' : '#cdb58a', encre: toi ? '#b3261a' : '#3b211b' }), couleur: '#ffffff', emis: toi ? [0.5, 0] : undefined } } });
      l.cylindre([x, 1.55, 0.03], [x, 1.55, 0.12], 0.012, met(CHROME)); // la patère
      if (toi) continue;
      // Chaussures, sifflet, dossard plié, bougie
      const c = ['#e0632a', '#f1e2bd', '#5d7078', '#a83225', '#75805B'][Math.floor(H() * 5)];
      for (const s of [-0.075, 0.075]) { l.boite([x + s - 0.045, 0.45, 0.14, x + s + 0.045, 0.475, 0.4], uni('#f4e8cc')); l.boite([x + s - 0.04, 0.475, 0.15, x + s + 0.04, 0.53, 0.39], uni(c)); l.boite([x + s - 0.04, 0.53, 0.15, x + s + 0.04, 0.57, 0.25], uni(c)); }
      l.boite([x - 0.006, 1.24, 0.1, x + 0.006, 1.55, 0.115], uni(C.brique)); l.cylindre([x, 1.21, 0.09], [x, 1.21, 0.125], 0.032, uni('#e8b23c', { cotes: 12 })); l.boite([x, 1.216, 0.092, x + 0.075, 1.24, 0.123], uni('#e8b23c'));
      l.boite([x - 0.14, 0.72, 0.03, x + 0.14, 1.06, 0.045], { ...uni(C.creme), par: { '+z': { region: socle.texte(String(i + 1), { l: 90, h: 110, taille: 76, fond: '#f1e2bd', encre: '#b3261a' }), couleur: '#ffffff' } } });
      l.cylindre([x + 0.13, 0.45, 0.42], [x + 0.13, 0.45 + 0.05 + 0.1 * (i / 11), 0.42], 0.022, uni('#f4e8cc', { cotes: 10 })); // plus l'absent est ancien, plus elle est basse
      const y = 0.52 + 0.1 * (i / 11); l.sphere([x + 0.13, y + 0.02, 0.42], 0.013, uni('#ffd98a', { emis: [3, 0], cotes: 6 }));
      if (i % 2 === 0) { const f = socle.halo([x + 0.13, y + 0.03, 0.44], '#ff9a3c', 0.42, 0.5); f.zone = RESERVE; }
    }
  }

  function table() {
    const l = lot('reserve'), [x0, , z0, x1, h, z1] = boiteDe('table-carnet');
    l.boite([x0, h - 0.05, z0, x1, h, z1], { couche: 'bois', couleur: NOYER, pas: 0.35 }); for (const x of [x0 + 0.07, x1 - 0.07]) for (const z of [z0 + 0.07, z1 - 0.07]) l.boite([x - 0.03, 0, z - 0.03, x + 0.03, h - 0.05, z + 0.03], met(NOIR));
    const [lx, ly, lz] = [13.9, 2, 2.85]; l.cylindre([lx, ly + 0.14, lz], [lx, 2.8, lz], 0.01, met(NOIR)); l.cylindre([lx, ly, lz], [lx, ly + 0.15, lz], 0.2, met('#8f3520', { r2: 0.05, cotes: 16 })); l.sphere([lx, ly, lz], 0.05, uni('#ffe2ae', { emis: [2.6, 0], cotes: 10 }));
    socle.interaction('carnet', (q) => { q.boite([-0.2, -0.05, -0.15, 0.2, -0.035, 0.15], vin('#54201B')); q.boite([-0.19, -0.035, -0.135, 0.19, -0.02, 0.135], { ...uni('#f1e2bd'), par: { '+y': { region: R.carnet, couleur: '#ffffff' } } }); });
    socle.interaction('magneto', (q) => { q.boite([-0.24, -0.15, -0.16, 0.24, 0, 0.16], { ...met('#4a3c36'), par: { '+y': { region: R.bande, couleur: '#ffffff' } } }); for (let i = 0; i < 4; i++) q.boite([-0.16 + i * 0.09, -0.06, 0.16, -0.1 + i * 0.09, -0.02, 0.18], uni(i ? '#d0c6b2' : '#b3261a')); });
    socle.voyant([14.4, 0.95, 3.02], () => (socle.drapeau('bande') && !socle.drapeau('noir') ? '#ff3a20' : '#4a0d06'), 0.16);
    chaise(l, 13.9, 3.75, PI);
  }

  function murs() {
    const l = lot('reserve');
    socle.interaction('coupures', (q) => q.avec(rot(0, 0, PI), () => {
      const feuille = (r, x, y, L, h, e) => q.boite([x - L / 2, y - h / 2, -0.05, x + L / 2, y + h / 2, -0.035 + e], { ...uni('#cdb98e'), par: { '+z': { region: r, couleur: '#ffffff' } } });
      for (let i = 0; i < 10; i++) feuille(R.coupure, -0.78 + (i % 5) * 0.39, i < 5 ? 0.52 : -0.5, 0.35, 0.25, 0.002 * i); feuille(R.journal, 0, 0.02, 0.6, 0.76, 0.03);
      for (const [x, y] of [[-0.78, 0.52], [-0.39, 0.52], [0.39, 0.52], [0.78, 0.52], [-0.78, -0.5], [0.78, -0.5]]) { const L = Math.hypot(x, y - 0.1), a = Math.atan2(y - 0.1, x); q.cylindre([0, 0.1, 0.002], [Math.cos(a) * L, 0.1 + Math.sin(a) * L, 0.002], 0.005, uni('#b3261a', { cotes: 4 })); }
    }));
    plaque(l, R.plan, 15.8, 1.55, 3.6, 1.7, 0.98, '-x', { cote: NOIR });
    plaque(l, socle.texte('SÉANCES TERMINÉES', { l: 420, h: 64, taille: 40, fond: '#54201B', encre: '#F3D7A0' }), 15.8, 2.3, 3.6, 1.7, 0.26, '-x');
    for (const [x, z, k] of [[10.1, 4.6, 0.36], [10.15, 5.1, 0.3]]) l.boite([x - 0.22, 0, z - 0.2, x + 0.22, k, z + 0.2], { region: 'carton', ombre: false });
    // Une pelle, propre. Très propre.
    l.cylindre([15.6, 0.35, 5.7], [15.66, 1.5, 5.86], 0.018, boi('#c99a5a')); l.boite([15.48, 0.02, 5.62, 15.72, 0.36, 5.65], met('#c9c2b2')); l.boite([15.6, 1.48, 5.78, 15.74, 1.52, 5.94], met(FER));
  }

  function passage() {
    const l = lot('passage'); socle.tuyau(l, [[11.15, 2.6, 6.3], [11.15, 2.6, 10]], 0.06, C.acier);
    plaque(l, 'terrain', 14.6, 1.7, 8, 1.4, 0.34, '-x'); plaque(l, 'grille', 11, 1.9, 8.4, 0.7, 0.45, '+x');
  }
}

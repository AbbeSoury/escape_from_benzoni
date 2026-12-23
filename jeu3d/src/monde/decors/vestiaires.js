// Décor des vestiaires (-2). API : en tête de ../socle.js.
// Lieu vide et désaffecté depuis 1974 : ni personne, ni silhouette, ni vêtement au sol.
import * as THREE from 'three';
import { COULEURS as C, rotation as rot, lerp, borne, doux } from '../socle.js';

const PI = Math.PI, T = PI / 2;
const ANGLE = { '+z': 0, '+x': T, '-z': PI, '-x': -T };
const LARGEUR = 0.46; // d'une porte de casier
const BOSSES = [[0.12, 1.25, 0.12, 0.045], [0.33, 0.95, 0.15, 0.05], [0.2, 0.55, 0.16, 0.045], [0.34, 1.5, 0.09, 0.03]]; // casiers cabossés
const FER = '#6b625a', FONTE = '#4a3c35', ROUILLE = '#8a4326', CUIVRE = '#a85c36', PIPE = '#5a5450', EMAIL = '#e6d9bc';

export function creerDecorVestiaires(socle) {
  const { donnees, lot, plaque, boiteDe, occulter, hasard: H, tuyau } = socle;
  const Z = Object.fromEntries(donnees.zones.map((z) => [z.id, z]));
  const vivant = []; // (dt, c) à chaque image
  const uni = (couleur, o) => ({ couche: 'uni', couleur, ombre: false, ...o }), met = (couleur, o) => ({ couche: 'metal', couleur, ombre: false, ...o }), boi = (couleur, o) => ({ couche: 'bois', couleur, ombre: false, ...o });
  // Repère local posé contre un mur : +x à droite quand on le regarde, +z vers la pièce.
  const au = (l, x, z, face, fn, y = 0) => l.avec(rot(x, z, ANGLE[face], y), fn);
  const IMG = peindreTout();

  const bandes = (haut, bas = C.petroleClair, murs = '#c3ad8c') => [[0, 0.12, C.nuit, 'uni'], [0.12, 1.08, bas], [1.08, 1.2, C.clair, 'uni'], [1.2, 1.38, C.brique, 'uni'], [1.38, haut, murs]];
  const carreaux = { couche: 'carrelage', couleur: '#d8b48c', brillant: 0.55, pas: 0.5 };
  socle.mursEtSols({
    chaufferie: { murs: [[0, 0.9, '#5b4438'], [0.9, 0.96, C.nuit, 'uni'], [0.96, 4, '#8d7059']], sol: { couche: 'metal', couleur: '#5f5148', brillant: 0.3 }, plafond: { couche: 'beton', couleur: '#5d483b' } },
    douches: { murs: [[0, 0.1, '#54443a', 'uni'], [0.1, 2.15, '#d3cdb4', 'faience'], [2.15, 2.21, C.brique, 'uni'], [2.21, 3, '#8f7f69']], sol: { ...carreaux, couleur: '#a98d74', brillant: 0.9 }, plafond: { couche: 'beton', couleur: '#77614e' } },
    sanitaires: { murs: [[0, 0.1, '#54443a', 'uni'], [0.1, 1.75, '#ead9b4', 'faience'], [1.75, 1.87, C.orange, 'uni'], [1.87, 3, '#b39c7d']], sol: { ...carreaux, couleur: '#c8a684', brillant: 0.7 }, plafond: { couleur: '#7d6550' } },
    'couloir-nord': { murs: bandes(3), sol: carreaux, plafond: { couleur: '#6f5745' } },
    vestiaire: { murs: bandes(3.4, C.petroleClair, '#b39c7d'), sol: { ...carreaux, couleur: '#e6c098' }, plafond: { couleur: '#8a6a54' } },
    infirmerie: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.3, C.sauge], [1.3, 1.38, C.creme, 'uni'], [1.38, 3, '#d8c7a2']], sol: { ...carreaux, couleur: '#dcc3a0' }, plafond: { couleur: '#8d745c' } },
    loge: { murs: [[0, 0.1, C.nuit, 'uni'], [0.1, 0.98, '#8a5230', 'bois'], [0.98, 1.04, '#5a3220', 'bois'], [1.04, 3, '#8f6c48']], sol: { couche: 'parquet', couleur: '#b98662', brillant: 0.5 }, plafond: { couleur: '#7a5f49' } },
    'couloir-sud': { murs: bandes(3), sol: carreaux, plafond: { couleur: '#6f5745' } },
    'couloir-est': { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.08, '#46565e'], [1.08, 1.38, C.brique, 'uni'], [1.38, 3, '#a58d74']], sol: { couleur: '#84705c', brillant: 0.25 }, plafond: { couche: 'beton', couleur: '#6b5646' } },
    escalier: { murs: [[0, 0.12, C.nuit, 'uni'], [0.12, 1.4, C.brique], [1.4, 3, '#d8bd90']], sol: { couleur: '#8a7560' }, plafond: { couche: 'beton', couleur: '#8a7058' } },
    cabine: { murs: [[0, 0.1, C.nuit, 'uni'], [0.1, 1, '#8e3524', 'vinyle'], [1, 1.06, '#c99a4a', 'metal'], [1.06, 2.4, '#a9693a', 'bois']], sol: { couche: 'vinyle', couleur: '#5b3428', brillant: 0.5 }, plafond: { couche: 'metal', couleur: '#8d8272', pas: 0.6 } },
  });
  socle.panneaux({ sans: donnees.panneaux.map((p) => p.texte) }); for (const p of donnees.panneaux) pancarte(p);
  socle.tableaux(); socle.portesFixes();
  socle.ilots({ sans: (o) => ['chaufferie', 'infirmerie', 'loge'].includes(o.zone) }); // foyer et lampes de bureau

  rangeesDeCasiers(); vestiaire(); chaufferie(); douches(); sanitaires(); infirmerie(); loge(); couloirs(); escalierEtAscenseur(); objetsEtReperes(); solMouille(); patine();

  return {
    update(dt, c) { for (const f of vivant) f(dt, c); },
  };

  // =====================================================================================
  // Outils du niveau
  // Petites plaques : les planches du niveau sont comptées (deux de 1024²).
  function mot(t, fond, encre, l = 20 + t.length * 16, h = 36) { return socle.texte(t, { l: Math.min(600, l), h, taille: h * 0.66, fond, encre }); }
  function pancarte({ texte: t, position: [x, y, z], face }) {
    const s = face[0] === '+' ? 1 : -1, enZ = face[1] === 'z', l = lot(socle.zone(x + (enZ ? 0 : s * 0.3), 1.5, z + (enZ ? s * 0.3 : 0)).id);
    if (t.length < 3) { // numéro d'un casier cabossé : grand, sur l'étiquette
      au(l, x, z, face, () => { l.boite([-0.1, y - 0.075, 0.018, 0.1, y + 0.075, 0.024], uni('#e8d5a8')); [...t].forEach((c, i) => { const q = IMG.chiffres, a = (i - 1) * 0.085; l.quad([a, y - 0.055, 0.026], [a + 0.085, y - 0.055, 0.026], [a + 0.085, y + 0.055, 0.026], [a, y + 0.055, 0.026], { region: [q[0], q[1] + Number(c) * 30, q[2], 30, q[4]], bord: false }); }); });
      return;
    }
    const sortie = /ESCALIER/.test(t), L = Math.min(600, 20 + t.length * 20), r = mot(t, sortie ? '#3f5a35' : C.creme, sortie ? '#FFF3D0' : '#6d1f16', L, 48), v = donnees.ilots.find((o) => Math.hypot(o.position[0] - x, o.position[2] - z) < 0.6 && Math.abs(o.position[1] - y) < 0.3);
    plaque(l, r, x - (enZ ? 0 : s * 0.02), v ? v.position[1] + 0.26 : y, z - (enZ ? s * 0.02 : 0), L * 0.24 / 48, 0.24, face, { emis: sortie ? [0.5, 0.2] : undefined, couleur: sortie ? '#ffffff' : '#d8c8ac' });
  }
  function texteDans(k, t, x, y, s, m, c) { socle.outils.texte(k, t, x, y, s, m, c); }

  function peindreTout() {
    const { aplat, disque, usure, arcs, hasard, forme } = socle.outils, p = socle.peindre;
    const rouille = (k, h, l, ha, n, r0 = 3, r1 = 16) => { for (let i = 0; i < n; i++) { const x = h() * l, y = h() < 0.6 ? ha - h() * h() * ha * 0.5 : h() * ha, r = r0 + h() * h() * r1; for (let j = 0; j < 7; j++) { k.globalAlpha = 0.35 + h() * 0.4; disque(k, ['#5e2a16', '#7b4025', '#3d190f', '#8f5230'][Math.floor(h() * 4)], x + (h() - 0.5) * r * 2, y + (h() - 0.5) * r * 1.6, r * (0.2 + h() * 0.5)); } if (h() < 0.5) { k.globalAlpha = 0.35; aplat(k, '#5e2a16', x, y, 1.5 + h() * 3, 14 + h() * 60); } } k.globalAlpha = 1; };
    const porte = (graine, base, clair, n) => p(`casier${graine}`, 150, 420, (k, l, ha) => {
      const h = hasard(graine); aplat(k, base, -3, -3, l + 6, ha + 6); aplat(k, clair, 9, 9, l - 18, ha - 18); k.strokeStyle = '#3d1610'; k.lineWidth = 4; k.strokeRect(8, 8, l - 16, ha - 16);
      for (const y0 of [34, 330]) for (let i = 0; i < 4; i++) { const y = y0 + i * 17; aplat(k, '#260e0a', 38, y, l - 76, 8); aplat(k, '#f08a4a', 38, y + 8, l - 76, 2.5); aplat(k, '#7a2a18', 38, y - 2, l - 76, 2); }
      for (let i = 0; i < 26; i++) { k.globalAlpha = 0.10; aplat(k, h() < 0.5 ? '#ffb27a' : '#4a160d', h() * l, h() * ha, 4 + h() * 30, 10 + h() * 90); } k.globalAlpha = 1;
      rouille(k, h, l, ha, n); usure(k, h, l, ha, 46); aplat(k, 'rgba(38,14,10,.35)', 0, ha - 26, l, 26);
    });
    const alpha = (nom, l, h, f) => p(nom, l, h, f), feuille = (k, l, h, c = '#efe0b8') => { aplat(k, c, -3, -3, l + 6, h + 6); };
    // Les plus hautes d'abord ; les textes des deux tableaux d'affichage sont peints ici, à la clé que le socle
    // redemandera, pour remplir les rangs sans perte.
    const I = {}, tableau = (t, h, taille, fond, encre) => socle.texte(t, { l: 512, h, taille, fond, encre });
    I.portes = [porte(11, '#a83c20', '#c04a28', 5), porte(12, '#9a3520', '#b34325', 14), porte(13, '#8a3220', '#9d3f26', 30)];
    I.appel = p('appel', 400, 420, (k, l, ha) => {
        [['LE REPOS EST UN EXERCICE', C.creme, '#7a2119', 336], ['PERTES : PIED GAUCHE SEULEMENT', C.brique, '#FFE8BD', 380]].forEach(([t, a, b, y]) => { aplat(k, a, 0, y, l, 40); texteDans(k, t, l / 2, y + 21, 24, l - 24, b); }); ha = 330;
        const h = hasard(33); aplat(k, '#26342f', -3, -3, l + 6, ha + 3); k.globalAlpha = 0.10; for (let i = 0; i < 22; i++) aplat(k, '#e8e0c8', h() * l, h() * ha, 60 * h() + 20, 10); k.globalAlpha = 1;
        texteDans(k, 'PRÉSENTS', l / 2, 24, 30, 240, '#f3e6c4');
        ['MARCEL', 'RENÉ', 'GILBERT', 'YVETTE', 'ROLAND', 'COLETTE', 'ANDRÉ', 'SERGE', 'JANINE', 'LUCIEN', 'NICOLE', 'GASTON', 'DENISE', 'ARMAND', 'HUGUETTE', 'EDMOND', 'SIMONE', 'FERNAND', 'ODILE', 'RAYMOND'].forEach((n, i) => {
          const x = i < 10 ? 16 : l / 2 + 10, y = 60 + (i % 10) * 22; texte70(k, n, x, y, '#d8ccac'); k.strokeStyle = '#e0452c'; k.lineWidth = 3.5; k.beginPath(); const u = x + 142; k.moveTo(u, y - 7); k.lineTo(u + 15, y + 7); k.moveTo(u + 15, y - 8); k.lineTo(u, y + 8); k.stroke(); });
        texteDans(k, 'VALENTIN', 130, 300, 34, 220, '#fff3d0'); k.strokeStyle = '#fff3d0'; k.lineWidth = 4; k.strokeRect(290, 280, 40, 38);
      });
    { const [c, x, y, l] = I.appel; I.appel = [c, x, y, l, 330]; I.repos = [c, x, y + 336, l, 40]; I.pertes = [c, x, y + 380, l, 40]; }
    I.cadran = p('cadran', 90, 90, (k, l) => { aplat(k, '#4a3a32', -3, -3, l + 6, l + 6); disque(k, '#14100e', 45, 45, 42); disque(k, '#e9dcc0', 45, 45, 38); disque(k, '#2a1a15', 45, 45, 26); k.strokeStyle = '#2a1a15'; k.lineWidth = 2; for (let i = 0; i < 30; i++) { const a = i * PI / 15; k.beginPath(); k.moveTo(45 + Math.cos(a) * 36, 45 + Math.sin(a) * 36); k.lineTo(45 + Math.cos(a) * (i % 3 ? 31 : 28), 45 + Math.sin(a) * (i % 3 ? 31 : 28)); k.stroke(); } forme(k, '#a83225', [[45, 0], [39, 10], [51, 10]]); });
    I.moinsDeux = alpha('moinsDeux', 330, 260, (k, l, ha) => { const h = hasard(5); texteDans(k, '-2', l / 2, ha / 2 + 12, 270, l - 10, '#a83225'); k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 220; i++) { k.globalAlpha = 1; k.fillRect(h() * l, h() * ha, 1 + h() * 7, 1 + h() * 4); } k.globalCompositeOperation = 'source-over'; });
    I.plan = p('planNiveau', 330, 250, (k, l, ha) => {
        feuille(k, l, ha, '#f1e0b6'); texteDans(k, 'NIVEAU -2, PLAN D’ÉVACUATION', l / 2, 16, 18, l - 16, '#7a2119'); const s = 7.7, X = (v) => 20 + v * s, Y = (v) => 32 + v * s;
        k.strokeStyle = '#34424A'; k.lineWidth = 2.6; for (const z of donnees.zones) { const [a, b, c, d] = z.rect; if (z.id === 'chaufferie') aplat(k, '#e2a06a', X(a), Y(b), (c - a) * s, (d - b) * s); k.strokeRect(X(a), Y(b), (c - a) * s, (d - b) * s); }
        for (const o of donnees.obstacles) if (o.genre === 'casiers') aplat(k, '#c4512a', X(o.boite[0]), Y(o.boite[2]), (o.boite[3] - o.boite[0]) * s, Math.max(3, (o.boite[5] - o.boite[2]) * s));
        for (const o of donnees.ouvertures) { const [a, b] = o.de, [c, d] = o.a; aplat(k, '#f1e0b6', X(a) - 2, Y(b) - 2, Math.max(5, (c - a) * s), Math.max(5, (d - b) * s)); }
        disque(k, '#4d6a3c', X(37.2), Y(26), 7); disque(k, '#a83225', X(38), Y(10.8), 5); texteDans(k, 'LOGE', X(31.5), Y(19), 11, 40, '#34424A'); texteDans(k, 'SOINS', X(31.5), Y(12.7), 11, 44, '#34424A'); texteDans(k, 'FEU', X(5), Y(3.5), 12, 40, '#7a2119'); usure(k, hasard(3), l, ha, 30);
      });
    I.slogan = p('slogan', 180, 260, (k, l, ha) => { aplat(k, '#e9c583', -3, -3, l + 6, ha + 6); aplat(k, C.brique, 10, 10, l - 20, ha - 20); arcs(k, l / 2, 150, 78, 15, ['#D95A24', '#F49A3C', '#F3D7A0'], PI, 2 * PI); texteDans(k, 'LA SORTIE', l / 2, 176, 28, l - 34, '#ffe8bd'); texteDans(k, 'SE MÉRITE', l / 2, 206, 28, l - 34, '#ffe8bd'); texteDans(k, 'ENCORE UN TOUR', l / 2, 234, 16, l - 40, '#F49A3C'); usure(k, hasard(71), l, ha, 70); });
    I.moisi = p('moisi', 200, 200, (k, l) => { const h = hasard(21); for (let i = 0; i < 1500; i++) { const a = h() * 6.3, r = 98 * Math.pow(h(), 0.8) * (0.6 + 0.4 * Math.sin(a * 3 + 1)); if (r > 0) disque(k, ['#5a553c', '#6b6348', '#4a4230'][i % 3], l / 2 + Math.cos(a) * r, l / 2 + Math.sin(a) * r, 0.7 + h() * h() * 4.6 * (1 - r / 120)); } });
    I.chiffres = p('chiffres', 300, 40, (k, l, ha) => { feuille(k, l, ha, '#e8d5a8'); for (let i = 0; i < 10; i++) texteDans(k, String(i), i * 30 + 15, 22, 34, 28, '#3a1712'); });
    I.carnet = p('carnet', 120, 90, (k, l, ha) => { feuille(k, l, ha, '#f6e8c0'); aplat(k, '#a9905f', l / 2 - 1, 0, 3, ha); for (let i = 0; i < 6; i++) { aplat(k, '#7a6a52', 8, 14 + i * 11, 40, 2); aplat(k, '#7a6a52', 68, 14 + i * 11, 38 - (i % 3) * 8, 2); } });
    I.semelle = alpha('semelle', 40, 96, (k, l, ha) => { for (const [y, r, w] of [[26, 22, 17], [72, 16, 13]]) { k.fillStyle = '#2b1a14'; k.beginPath(); k.ellipse(l / 2, y, w, r, 0, 0, 7); k.fill(); } k.globalCompositeOperation = 'destination-out'; for (let y = 4; y < ha; y += 8) k.fillRect(0, y, l, 2.6); k.globalCompositeOperation = 'source-over'; });
    tableau('LOCAUX 0 — 9 VISITEURS', 192, 60, '#1b0f0c', '#8a4a26');
    I.registre = p('registre', 200, 130, (k, l, ha) => { feuille(k, l, ha); aplat(k, '#b9a27a', l / 2 - 3, 0, 6, ha); texteDans(k, 'REGISTRE DES BLESSÉS', l / 4 + 2, 14, 11, l / 2 - 14, '#7a2119'); texteDans(k, 'A REPRIS', l * 0.75, 14, 11, 80, '#7a2119'); for (let i = 0; i < 9; i++) { aplat(k, '#a08a68', 8, 30 + i * 11, 78, 1.6); aplat(k, '#a08a68', l / 2 + 10, 30 + i * 11, 50, 1.6); if (i < 8) { k.strokeStyle = '#a83225'; k.lineWidth = 2; k.strokeRect(l - 24, 24 + i * 11, 8, 8); k.beginPath(); k.moveTo(l - 24, 28 + i * 11); k.lineTo(l - 20, 32 + i * 11); k.lineTo(l - 13, 22 + i * 11); k.stroke(); } } k.strokeRect(l - 24, 112, 8, 8); });
    I.foyer = p('foyer', 220, 150, (k, l, ha) => { const h = hasard(55), d = k.createLinearGradient(0, ha, 0, 0); d.addColorStop(0, '#ffc45e'); d.addColorStop(0.3, '#ff7a24'); d.addColorStop(0.65, '#b32a12'); d.addColorStop(1, '#3a0d08'); k.fillStyle = d; k.fillRect(-3, -3, l + 6, ha + 6); for (let i = 0; i < 34; i++) { const x = h() * l, q = 30 + h() * 90, e = 8 + h() * 16; k.globalAlpha = 0.55; forme(k, ['#ff9a38', '#e0451a', '#ffd070', '#7a1a0c'][i % 4], [[x - e, ha], [x + (h() - 0.5) * 24, ha - q], [x + e, ha]]); } k.globalAlpha = 1; });
    tableau('VALENTIN', 192, 120, '#140805', '#ff8436');
    I.papier = p('papier', 200, 200, (k, l) => { const h = hasard(66); aplat(k, '#a9713a', -3, -3, l + 6, l + 6); for (const [x, y] of [[0, 0], [l, 0], [0, l], [l, l], [l / 2, l / 2]]) ['#5e2c1a', '#c98a44', '#8e3a20', '#d9ac66', '#5e2c1a'].forEach((c, i) => disque(k, c, x, y, l * (0.35 - i * 0.07))); for (const [x, y] of [[l / 2, 0], [0, l / 2], [l, l / 2], [l / 2, l]]) { disque(k, '#75805b', x, y, 20); disque(k, '#a9713a', x, y, 10); } usure(k, h, l, l, 60); });
    I.buee = p('buee', 260, 200, (k, l, ha) => { const h = hasard(44); aplat(k, '#7f8a83', -3, -3, l + 6, ha + 6); for (let i = 0; i < 70; i++) { k.globalAlpha = 0.12; disque(k, h() < 0.5 ? '#aab3a8' : '#566059', h() * l, h() * ha, 10 + h() * 34); } k.globalAlpha = 1; k.strokeStyle = '#1f2623'; k.lineWidth = 5; for (let r = 0; r < 3; r++) for (let g = 0; g < 4; g++) { const x = 24 + g * 56, y = 34 + r * 50, fin = r === 2 && g === 3; for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(x + i * 9, y); k.lineTo(x + i * 9 + h() * 3, y + 32 + h() * 5); k.stroke(); } if (!fin) { k.beginPath(); k.moveTo(x - 6, y + 28); k.lineTo(x + 34, y + 6); k.stroke(); } } for (let i = 0; i < 9; i++) { k.globalAlpha = 0.5; aplat(k, '#39423d', h() * l, h() * ha * 0.6, 2, 30 + h() * 70); } k.globalAlpha = 1; });
    tableau('LOCAUX 0 — 9 VISITEURS', 183, 60, '#1b0f0c', '#8a4a26');
    I.vue = p('vue', 130, 182, (k, l, ha) => { feuille(k, l, ha, '#f3e6c4'); [['E', 48], ['N C', 34], ['O R E', 26], ['U N T O', 18], ['U R E N C', 13], ['O R E U N T', 9]].reduce((y, [t, s]) => { texteDans(k, t, l / 2, y + s / 2, s, l - 14, '#271411'); return y + s + 8; }, 12); aplat(k, '#a83225', 0, ha - 10, l, 5); });
    I.boutons = p('boutons', 80, 170, (k, l, ha) => { aplat(k, '#b9a27a', -3, -3, l + 6, ha + 6); ['0', '-1', '-2', '-3'].forEach((t, i) => { disque(k, '#271411', 40, 24 + i * 41, 18); disque(k, i === 1 ? '#f49a3c' : '#e8d9b8', 40, 24 + i * 41, 14); texteDans(k, t, 40, 25 + i * 41, 15, 24, '#271411'); }); });
    I.coffret = p('coffret', 150, 180, (k, l, ha) => { aplat(k, '#5f6656', -3, -3, l + 6, ha + 6); k.strokeStyle = '#271411'; k.lineWidth = 5; k.strokeRect(6, 6, l - 12, ha - 12); aplat(k, C.creme, 16, 15, l - 32, 30); texteDans(k, 'RELAIS', l / 2, 31, 22, l - 44, '#7a2119'); aplat(k, '#1b0f0c', 26, 58, l - 52, 116); for (let i = 0; i < 4; i++) { aplat(k, '#a85c36', 36 + i * 22, 66, 8, 30); aplat(k, '#c9b48a', 36 + i * 22, 140, 8, 24); } usure(k, hasard(8), l, ha, 30); });
    tableau('VALENTIN', 183, 120, '#140805', '#ff8436');
    I.note = p('note', 120, 150, (k, l, ha) => { feuille(k, l, ha, '#f3e2ae'); aplat(k, '#a83225', 0, 0, l, 22); texteDans(k, 'CONSIGNE', l / 2, 12, 16, l - 10, '#fff0cc'); for (let i = 0; i < 9; i++) aplat(k, '#6b5238', 10, 36 + i * 12, l - 20 - ((i * 37) % 30), 2.4); });
    I.fiche = p('fiche', 150, 100, (k, l, ha) => { feuille(k, l, ha, '#f0dfb2'); texteDans(k, 'VALENTIN, 27 ANS', l / 2, 20, 16, l - 14, '#7a2119'); for (let i = 0; i < 3; i++) aplat(k, '#a08a68', 12, 36 + i * 9, l - 30 - i * 16, 2); texteDans(k, 'SOUHAITE ARRÊTER', l / 2, 74, 16, l - 14, '#3a1712'); k.strokeStyle = '#a83225'; k.lineWidth = 3; k.strokeRect(5, 5, l - 10, ha - 10); forme(k, '#2b130c', [[l, 0], [l - 24, 0], [l, 26]]); });
    I.calendrier = p('calendrier', 110, 150, (k, l, ha) => { feuille(k, l, ha); aplat(k, C.brique, 0, 0, l, 56); arcs(k, l / 2, 60, 46, 9, ['#D95A24', '#F49A3C', '#F3D7A0'], PI, 2 * PI); texteDans(k, 'JUIN 1974', l / 2, 70, 15, l - 12, '#3a1712'); for (let i = 0; i < 28; i++) { const x = 10 + (i % 7) * 13, y = 86 + Math.floor(i / 7) * 14; aplat(k, i > 13 ? '#e2d0a4' : '#c9b48a', x, y, 10, 10); if (i < 14) { k.strokeStyle = '#a83225'; k.lineWidth = 2; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 10, y + 10); k.stroke(); } } });
    I.jauge = p('jauge', 90, 90, (k, l) => { aplat(k, '#4a3c35', -3, -3, l + 6, l + 6); disque(k, '#c99a4a', 45, 45, 43); disque(k, '#f3e6c4', 45, 45, 36); k.strokeStyle = '#a83225'; k.lineWidth = 7; k.beginPath(); k.arc(45, 45, 28, 5.6, 7.1); k.stroke(); k.strokeStyle = '#271411'; k.lineWidth = 4; k.beginPath(); k.moveTo(45, 45); k.lineTo(68, 34); k.stroke(); disque(k, '#271411', 45, 45, 6); });
    return I;
    function texte70(k, t, x, y, c) { texteDans(k, t, x + 66, y, 19, 128, c); }
  }

  // Irrégularités : bosses en coordonnées locales [x, y, rayon, profondeur], normales comprises.
  function cabosser(l, n0, bosses) {
    const M = l.matrice || new THREE.Matrix4(), I = M.clone().invert(), p = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = n0; i < l.n; i++) {
      p.fromArray(l.pos, i * 3).applyMatrix4(I); n.fromArray(l.nor, i * 3).transformDirection(I); if (n.z < 0.9) continue;
      let gx = 0, gy = 0;
      for (const [x, y, r, d] of bosses) { const dx = p.x - x, dy = p.y - y, e = d * Math.exp(-(dx * dx + dy * dy) / (r * r)); p.z -= e; gx += -2 * dx / (r * r) * e; gy += -2 * dy / (r * r) * e; }
      n.set(gx * 1.6, gy * 1.6, 1).normalize(); p.applyMatrix4(M).toArray(l.pos, i * 3); n.transformDirection(M).toArray(l.nor, i * 3);
    }
  }

  // Une porte de casier : charnière en 0,0,0, vantail vers +x, face vers +z.
  function vantail(l, w, haut, { v = 0, t = '#ffffff', poignee = true, numero = 0, bosses = null, fin = 0.12, dos = true } = {}) {
    const n0 = l.n;
    l.boite([0.006, 0.09, 0, w - 0.006, haut, 0.02], { ...met('#7c2d1c', { pas: 2 }), faces: dos ? ['+z', '-z', '+x', '-x', '+y', '-y'] : ['+z', '+x', '-x'], par: { '+z': { region: IMG.portes[v], couleur: t, pas: bosses ? fin : 0.65 }, '-z': { couleur: '#54241a', pas: 0.65 } } });
    if (bosses) cabosser(l, n0, bosses);
    if (poignee) { const o = met('#cfc4b0', { bord: false }); l.boite([w - 0.085, 1.0, 0.02, w - 0.05, 1.13, 0.026], { ...o, couleur: C.nuit, faces: ['+z'] }); l.boite([w - 0.078, 1.01, 0.02, w - 0.058, 1.08, 0.044], { ...o, faces: ['+z', '+x', '-x', '+y'] }); }
    if (numero) { const s = String(numero), e = 0.034; [...s].forEach((c, i) => { const r = IMG.chiffres, x = w / 2 + (i - s.length / 2) * e; l.quad([x, 1.52, 0.0225], [x + e, 1.52, 0.0225], [x + e, 1.572, 0.0225], [x, 1.572, 0.0225], { region: [r[0], r[1] + Number(c) * 30, r[2], 30, r[4]], bord: false, pas: 1 }); }); }
  }
  // Intérieur vide d'un casier ouvert, creusé derrière la face.
  function creux(l, w, haut, prof, contenu = 0) {
    const o = met('#4a2218', { pas: 0.6 }), e = 0.015;
    l.quad([e, 0.09, -prof], [w - e, 0.09, -prof], [w - e, haut, -prof], [e, haut, -prof], o);
    l.quad([e, 0.09, 0], [e, 0.09, -prof], [e, haut, -prof], [e, haut, 0], o); l.quad([w - e, 0.09, -prof], [w - e, 0.09, 0], [w - e, haut, 0], [w - e, haut, -prof], o);
    l.quad([e, 0.09, 0], [w - e, 0.09, 0], [w - e, 0.09, -prof], [e, 0.09, -prof], o); l.quad([e, haut, -prof], [w - e, haut, -prof], [w - e, haut, 0], [e, haut, 0], o);
    for (const x of [0, w - e]) l.quad([x, 0.09, 0], [x + e, 0.09, 0], [x + e, haut, 0], [x, haut, 0], met('#7c2d1c'));
    const penche = contenu === 3; l.quad([e, 1.6, 0], [w - e, penche ? 1.42 : 1.6, 0], [w - e, penche ? 1.42 : 1.6, -prof], [e, 1.6, -prof], met('#6b3322')); l.quad([w - e, penche ? 1.42 : 1.6, 0], [e, 1.6, 0], [e, 1.585, 0], [w - e, penche ? 1.405 : 1.585, 0], met('#8a4326'));
    if (!penche) for (const x of [0.14, 0.32]) l.boite([x, 1.44, -prof, x + 0.012, 1.47, -prof + 0.06], met('#a79a88', { bord: false }));
    if (contenu === 1) l.sphere([w / 2, 0.19, -prof / 2], 0.095, { cotes: 9, tour: 1.4 });
    if (contenu === 2) l.boite([0.06, 0.1, -prof + 0.05, w - 0.08, 0.36, -0.1], { region: 'carton', ombre: false });
  }

  function rangeesDeCasiers() {
    const l = lot('vestiaire'); let numero = 21;
    const speciaux = { 'casier-14': [3, '-z', 15.5], 'casier-12': [14, '+z', 13], 'casier-17': [20, '+z', 16.4], tape: [13, '+z', 19.8] };
    for (const o of donnees.obstacles) {
      if (o.genre !== 'casiers') continue;
      const b = boiteDe(o.id), [x0, , z0, x1, h, z1] = b, n = Math.round((x1 - x0) / LARGEUR), w = (x1 - x0) / n, simple = z1 - z0 < 0.6, corps = met('#7c2d1c');
      occulter(b);
      l.boite([x0, h - 0.03, z0, x1, h, z1], { ...corps, couleur: '#6d2a1c' }); l.boite([x0 + 0.02, 0, z0 + 0.03, x1 - 0.02, 0.09, z1 - 0.03], uni('#2a1410'));
      for (const f of ['-x', '+x']) l.quad(...(f === '-x' ? [[x0, 0.09, z0], [x0, 0.09, z1], [x0, h, z1], [x0, h, z0]] : [[x1, 0.09, z1], [x1, 0.09, z0], [x1, h, z0], [x1, h, z1]]), { ...corps, couleur: '#8f3520', pas: 0.4 });
      for (const f of simple ? [z0 < 12 ? '+z' : '-z'] : ['-z', '+z']) {
        const zf = f === '+z' ? z1 : z0;
        for (let i = 0; i < n; i++) {
          const s0 = x0 + i * w, xc = s0 + w / 2, haut = h - 0.035, dans = (x, z) => Math.abs(x - xc) < w / 2 && Math.abs(z - zf) < 0.2;
          const cache = donnees.cachettes.find((c) => dans(c.position[0], c.position[2]) && (c.sortie[1] > c.position[2]) === (f === '+z'));
          const sp = Object.keys(speciaux).find((k) => speciaux[k][1] === f && dans(speciaux[k][0], speciaux[k][2])), num = sp || cache || H() < 0.12 ? 0 : numero++;
          const t = H(), v = t < 0.5 ? 0 : t < 0.82 ? 1 : 2, k = 0.8 + H() * 0.26, teinte = [k, k * (0.92 + H() * 0.12), k * 0.95];
          if (cache) { // le socle dessine l'ouverture noire et tient la porte entrouverte
            socle.casiers(f === '+z' ? [s0, 0.02, zf - 0.42, s0 + w, h - 0.004, zf] : [s0, 0.02, zf, s0 + w, h - 0.004, zf + 0.42], { faces: [f], corps: '#5a241a' });
            socle.cachette(cache.id, (q, { w: lw, haut: lh }) => { vantail(q, lw, lh, { v: 1, t: [1.08, 0.98, 0.9] }); q.boite([lw * 0.3, 1.28, 0.02, lw * 0.7, 1.34, 0.022], uni('#e8d5a8', { faces: ['+z'] })); });
            continue;
          }
          const u = f === '+z' ? s0 : s0 + w, prof = simple ? 0.42 : 0.43;
          au(l, u, zf, f, () => {
            if (sp === 'casier-14' || sp === 'tape') { creux(l, w, haut, prof, 3); return; }
            const beant = !sp && H() < 0.13;
            if (beant) {
              creux(l, w, haut, prof, Math.floor(H() * 5.5)); const q = H();
              // Vantail arraché, rabattu à plat, ou pendu à une seule charnière : jamais entrouvert, ce signe est réservé aux cachettes
              if (q < 0.45 && i > 0) l.avec(new THREE.Matrix4().makeTranslation(0, 0, 0.03).multiply(new THREE.Matrix4().makeRotationY(-2.98)), () => vantail(l, w, haut, { v: 2, t: teinte }));
              else if (q < 0.7) l.avec(new THREE.Matrix4().makeTranslation(0.03, -0.05, 0.02).multiply(new THREE.Matrix4().makeRotationY(-0.62)).multiply(new THREE.Matrix4().makeRotationZ(-0.055)), () => vantail(l, w, haut - 0.02, { v: 2, t: teinte }));
              return;
            }
            l.quad([0, 0.09, -0.06], [w, 0.09, -0.06], [w, haut + 0.005, -0.06], [0, haut + 0.005, -0.06], uni('#2a100b', { bord: false, pas: 3 }));
            vantail(l, w, haut, { v: sp ? 1 : v, t: teinte, numero: num, dos: false, fin: sp ? 0.075 : 0.12, bosses: sp ? BOSSES : H() < 0.09 ? [[0.1 + H() * 0.25, 0.5 + H() * 0.9, 0.17, 0.035]] : null });
          });
        }
      }
      // Ce qu'on a posé dessus et jamais repris
      for (let x = x0 + 0.4; x < x1 - 0.7; x += 0.8 + H() * 1.6) { const q = H(), zc = (z0 + z1) / 2, d = simple ? 0.2 : 0.3; if (q < 0.42) l.avec(rot(x + 0.3, zc, (H() - 0.5) * 0.7, h), () => { l.boite([-0.3, 0, -d, 0.3, 0.2 + H() * 0.25, d], { region: 'carton', ombre: false }); }); else if (q < 0.55) l.sphere([x, h + 0.09, zc], 0.095, { cotes: 9, tour: H() * 6, aplati: 0.8 }); else if (q < 0.66) sac(x + 0.3, h, zc); }
    }
    for (const id of ['banc-a', 'banc-b', 'banc-c', 'banc-d']) socle.banc(boiteDe(id), { couleur: '#c9854a' });
    function sac(x, y, z) { const r = 0.15, c = { couche: 'vinyle', cotes: 12 }; l.cylindre([x - 0.28, y + r, z], [x + 0.28, y + r, z], r, { ...c, couleur: '#8e2a1e' }); for (const s of [-0.1, 0.04]) l.cylindre([x + s, y + r, z], [x + s + 0.05, y + r, z], r + 0.003, { ...c, couleur: C.creme, bouts: false }); for (const s of [-1, 1]) l.cylindre([x - 0.12, y + 2 * r, z + s * 0.05], [x + 0.12, y + 2 * r + 0.02, z + s * 0.05], 0.012, { couche: 'uni', couleur: C.nuit, cotes: 5 }); }

    // Casier 14 : cadran, puis la porte s'ouvre
    const w14 = 6 / 13, x14 = 6 * w14 + w14;
    let ouvert = 0;
    socle.interaction('casier-14', (q) => { vantail(q, w14, 1.965, { v: 2, poignee: false, fin: 0.075, bosses: BOSSES }); q.cylindre([w14 - 0.12, 1.06, 0.015], [w14 - 0.12, 1.06, 0.05], 0.056, { couche: 'metal', couleur: '#9a8f7e', cotes: 14 }); q.quad([w14 - 0.17, 1.01, 0.052], [w14 - 0.07, 1.01, 0.052], [w14 - 0.07, 1.11, 0.052], [w14 - 0.17, 1.11, 0.052], { region: IMG.cadran, bord: false }); q.boite([w14 - 0.15, 0.9, 0.02, w14 - 0.09, 0.97, 0.045], met('#cfc4b0')); },
      (m, { progression, active, dt, temps, reduit }) => { const c = socle.drapeau('casier-14') ? 1.95 : progression * 0.13; ouvert = dt > 0 ? ouvert + (c - ouvert) * Math.min(1, dt * 5) : c; m.rotation.y = PI - ouvert - (active && !reduit ? Math.abs(Math.sin(temps * 9)) * 0.02 : 0); }, { position: [x14, 0, 15.48], sonde: [3, 1.3, 14.9] });
    // Casier sans poignée ni numéro : la porte tressaute, trois coups puis un silence
    const wt = 6.5 / 14, xt = 9 + 8 * wt;
    socle.repere('casier-qui-tape', (q) => vantail(q, wt, 1.965, { v: 2, t: '#a88a80', poignee: false, bosses: [[0.2, 1.2, 0.13, -0.05], [0.27, 0.9, 0.11, -0.045], [0.16, 0.65, 0.1, -0.03]], fin: 0.075 }),
      (m, actif, { temps, reduit }) => { const u = temps % 3.4, c = u < 1.35 ? u % 0.45 : 1; m.rotation.y = actif ? -(reduit ? 0.02 : c < 0.16 ? Math.sin(c / 0.16 * PI) * 0.085 : 0.004) : 0; }, { position: [xt, 0, 19.815], halo: [13, 1.2, 20.02], sonde: [13, 1.2, 20.4] });
  }

  // --- Pièces ---------------------------------------------------------------------------------
  function decal(region, x, y, z, w, h, face, couleur = '#e6d8b8') { const l = socle.lotAjoure(); au(l, x, z, face, () => l.quad([-w / 2, y - h / 2, 0.012], [w / 2, y - h / 2, 0.012], [w / 2, y + h / 2, 0.012], [-w / 2, y + h / 2, 0.012], { region, couleur, bord: false, pas: 0.6 })); }
  function coulure(x, y, z, w, h, face, couleur = '#8d6c4a') { // y : milieu ; fuseaux de rouille, un peu plus sombres que le mur
    const l = lot(socle.zone(x + (face[1] === 'x' ? (face[0] === '+' ? 0.2 : -0.2) : 0), 1, z + (face[1] === 'z' ? (face[0] === '+' ? 0.2 : -0.2) : 0)).id), haut = y + h / 2, n = 5 + Math.floor(H() * 4);
    au(l, x, z, face, () => { for (let i = 0; i < n; i++) { const a = (H() - 0.5) * w, e = 0.008 + H() * H() * 0.05, q = haut - h * (0.25 + 0.75 * H()), t = H() < 0.5 ? couleur : teinteDe(couleur, 0.78), d = 0.0035 + i * 0.0006; l.quad([a - e * 0.2, q, d], [a + e * 0.15, q, d], [a + e, haut, d], [a - e, haut, d], { couche: 'beton', couleur: t, bord: false, pas: 0.7 }); } });
  }
  function teinteDe(hex, k) { const c = new THREE.Color(hex).multiplyScalar(k); return [c.r, c.g, c.b]; }
  function auSol(region, x, z, w, h, a, couleur = '#ffffff', y = 0.009) { const l = socle.lotAjoure(); l.avec(rot(x, z, a, y), () => l.quad([-w / 2, 0, h / 2], [w / 2, 0, h / 2], [w / 2, 0, -h / 2], [-w / 2, 0, -h / 2], { region, couleur, bord: false, pas: 0.8 })); }
  function siphon(x, z, r = 0.16) { const s = socle.lotSol(); s.quad([x - r, 0.007, z + r], [x + r, 0.007, z + r], [x + r, 0.007, z - r], [x - r, 0.007, z - r], { region: 'grille', couleur: '#8a7a68' }); auSol(IMG.moisi, x + 0.1, z - 0.05, 1.3, 1.1, x, '#c8b08c', 0.0055); }
  function radiateur(l, x, z, face, L, h = 0.62) { au(l, x, z, face, () => { const n = Math.round(L / 0.08), c = met('#9c8a70', { pas: 0.8, bord: false }); for (let i = 0; i < n; i++) l.boite([-L / 2 + i * 0.08, 0.12, 0.03, -L / 2 + i * 0.08 + 0.055, 0.12 + h, 0.14], { ...c, faces: ['+z', '+x', '-x', '+y'] }); for (const y of [0.17, 0.07 + h]) l.cylindre([-L / 2 - 0.1, y, 0.085], [L / 2 + 0.05, y, 0.085], 0.025, { couleur: '#7d6a54', cotes: 6 }); l.cylindre([-L / 2 - 0.1, 0, 0.085], [-L / 2 - 0.1, 0.17, 0.085], 0.02, { couleur: '#7d6a54', cotes: 6 }); l.cylindre([L / 2 + 0.03, 0.17, 0.085], [L / 2 + 0.11, 0.17, 0.085], 0.035, { couche: 'uni', couleur: C.brique }); }); }
  function volant(l, r, c = '#c23422') { const n = 14; for (let i = 0; i < n; i++) { const p = (a) => [Math.cos(a) * r, Math.sin(a) * r, 0]; l.cylindre(p(i / n * 2 * PI), p((i + 1) / n * 2 * PI), r * 0.1, { couche: 'metal', couleur: c, cotes: 6, bouts: false }); } for (let i = 0; i < 3; i++) { const a = i * PI / 3; l.cylindre([Math.cos(a) * r, Math.sin(a) * r, 0], [-Math.cos(a) * r, -Math.sin(a) * r, 0], r * 0.07, { couche: 'metal', couleur: c, cotes: 5, bouts: false }); } l.cylindre([0, 0, -0.06], [0, 0, 0.03], r * 0.18, { couche: 'metal', couleur: '#8d7a64', cotes: 8 }); }
  // Néon mort, tombé d'un côté
  function neonPendu(zone, x, z, y, haut, a = 0) { const l = lot(zone); l.avec(rot(x, z, a, y).multiply(new THREE.Matrix4().makeRotationZ(-0.3)), () => { l.boite([-0.75, 0, -0.14, 0.75, 0.1, 0.14], met('#a08767')); l.boite([-0.68, -0.05, -0.04, 0.68, 0, 0.04], uni('#d8c8a8')); }); l.avec(rot(x, z, a), () => { l.cylindre([-0.68, y + 0.3, 0], [-0.68, haut, 0], 0.01, uni(C.nuit, { cotes: 4 })); let p = [0.7, haut, 0]; for (const q of [[0.78, haut - 0.3, 0.05], [0.7, y + 0.2, 0.02], [0.72, y - 0.1, 0]]) { l.cylindre(p, q, 0.007, uni(C.nuit, { cotes: 4, bouts: false })); p = q; } }); }
  function fils(l, x, z, haut, n = 4) { for (let i = 0; i < n; i++) { let p = [x + (H() - 0.5) * 0.3, haut, z + (H() - 0.5) * 0.3]; const L = 0.4 + H() * 0.7; for (let j = 0; j < 4; j++) { const q = [p[0] + (H() - 0.5) * 0.12, p[1] - L / 4, p[2] + (H() - 0.5) * 0.12]; l.cylindre(p, q, 0.008, uni(['#2a1a15', '#5a1a12', '#2a1a15'][i % 3], { cotes: 4, bouts: false })); p = q; } } }
  function trou(l, x, z, haut, a, b) { l.quad([x - a, haut - 0.006, z - b], [x + a, haut - 0.006, z - b], [x + a, haut - 0.006, z + b], [x - a, haut - 0.006, z + b], uni('#120807')); l.avec(rot(x + a * 0.7, z, 0.3, haut - 0.22).multiply(new THREE.Matrix4().makeRotationZ(-0.7)), () => l.boite([-0.3, 0, -b * 0.7, 0.3, 0.02, b * 0.7], { couche: 'plafond', couleur: '#8d745c', ombre: false })); fils(l, x - a * 0.4, z, haut); }
  function extincteur(l, x, z, face) { au(l, x, z, face, () => { l.cylindre([0, 0.7, 0.1], [0, 1.2, 0.1], 0.075, { couche: 'uni', couleur: '#b32d1f', cotes: 12 }); l.cylindre([0, 1.2, 0.1], [0, 1.29, 0.1], 0.035, { couleur: C.nuit, r2: 0.02 }); l.cylindre([0.03, 1.25, 0.1], [0.12, 0.85, 0.12], 0.012, uni(C.nuit, { cotes: 5 })); l.boite([-0.09, 0.95, 0.02, 0.09, 0.99, 0.18], met(FER)); }); }
  function affiche(l, r, x, z, face, y = 1.95) { plaque(l, r, x, y, z, 0.72, 1.06, face, { epaisseur: 0.02, cote: C.creme, couleur: '#cdbda4' }); }

  function vestiaire() {
    const l = lot('vestiaire'), [x0, z0, x1, z1] = Z.vestiaire.rect, h = Z.vestiaire.hauteur;
    for (const x of [4.6, 11.4, 18.9, 23.6]) l.boite([x - 0.13, h - 0.3, z0, x + 0.13, h, z1], { couche: 'beton', couleur: '#7d6552', pas: 0.9, faces: ['+x', '-x', '-y'] });
    // Gaine de ventilation, au-dessus de l'allée la plus sombre
    l.boite([x0, 2.62, 17.32, x1, 3.06, 17.92], { couche: 'metal', couleur: '#77695a', pas: 0.9 }); for (let x = 1.4; x < x1; x += 2.3) l.boite([x, 2.6, 17.3, x + 0.05, 3.08, 17.94], met('#5a4d42', { faces: ['+x', '-x', '+z', '-z', '-y'] }));
    for (const x of [6.2, 14.7, 20.4]) l.quad([x, 2.612, 17.42], [x + 0.7, 2.612, 17.42], [x + 0.7, 2.612, 17.82], [x, 2.612, 17.82], { region: 'grille', couleur: '#a89882' });
    tuyau(l, [[x0, 3.12, 10.1], [x1, 3.12, 10.1]], 0.09, CUIVRE); tuyau(l, [[x0, 2.92, 10.04], [x1, 2.92, 10.04]], 0.045, PIPE); tuyau(l, [[0.14, 2.96, z0], [0.14, 2.96, z1]], 0.07, PIPE);
    tuyau(l, [[26.85, 3.1, z0], [26.85, 3.1, 17.4], [26.85, 0.05, 17.4]], 0.06, ROUILLE); tuyau(l, [[x0, 3.08, 21.86], [x1, 3.08, 21.86]], 0.1, ROUILLE); tuyau(l, [[10.2, 3.08, 21.86], [10.2, 0.05, 21.86]], 0.05, PIPE); tuyau(l, [[21.3, 3.08, 21.86], [21.3, 0.05, 21.86]], 0.06, CUIVRE);
    tuyau(l, [[13.7, 3.12, 10.05], [13.7, 0.05, 10.05]], 0.06, CUIVRE); tuyau(l, [[7, 3.2, z0], [7, 3.2, z1]], 0.05, PIPE);
    socle.neon('vestiaire', 6.5, 3.02, 11.2, 1.5, 'x', { fil: h }); socle.neon('vestiaire', 21.4, 3.02, 11.2, 1.5, 'x', { fil: h, mort: true }); socle.neon('vestiaire', 8.6, 3.02, 14.3, 1.5, 'x', { fil: h }); socle.neon('vestiaire', 21.6, 3.02, 14.3, 1.5, 'x', { fil: h }); socle.neon('vestiaire', 12.6, 3.02, 20.7, 1.5, 'x', { fil: h }); socle.neon('vestiaire', 5.2, 3.02, 20.7, 1.5, 'x', { fil: h, mort: true });
    neonPendu('vestiaire', 12.4, 16.95, 2.5, h, 0.1); neonPendu('vestiaire', 24.4, 11.1, 2.5, h, 0.4); trou(l, 9.4, 11.3, h, 0.5, 0.4); trou(l, 17.2, 18.2, h, 0.45, 0.35); fils(l, 3, 14.2, h, 5);
    // Tableau d'appel : cadre, rebord, éponge
    plaque(l, IMG.appel, 17.5, 1.62, z0, 1.9, 1.55, '+z', { epaisseur: 0.035, cote: '#7c4c2c' }); l.boite([16.5, 0.8, z0, 18.5, 0.84, z0 + 0.12], boi('#8a5a34')); l.boite([16.8, 0.84, z0 + 0.03, 16.97, 0.89, z0 + 0.09], uni('#7d6a54'));
    for (const [x, z, f, L] of [[0, 13.2, '+x', 1.4], [0, 20.8, '+x', 1.2], [27, 12.4, '-x', 1.4], [27, 15.6, '-x', 1.2]]) radiateur(l, x, z, f, L);
    affiche(l, IMG.slogan, 0, 11.6, '+x', 2); affiche(l, 'affiche1', 27, 14, '-x', 2); affiche(l, 'affiche4', 24.6, 9.9, '+z', 2); affiche(l, IMG.slogan, 27, 21, '-x', 2);
    // Patères vides le long du mur est
    l.boite([26.96, 1.62, 10.3, 27, 1.76, 11.6], boi('#9a6238')); for (let i = 0; i < 6; i++) l.boite([26.86, 1.66, 10.4 + i * 0.21, 26.96, 1.69, 10.43 + i * 0.21], met(C.acier));
    for (const [x, z] of [[9.4, 14.2], [16, 11.3], [4.6, 17.7], [18, 17.6], [6, 20.7], [23.5, 20.7]]) siphon(x, z);
    for (const [x, z, f, s] of [[0.8, 9.9, '+z', 1.2], [4.2, 9.9, '+z', 1], [18.9, 9.9, '+z', 1], [0, 15, '+x', 1.3], [0, 18.2, '+x', 1.5], [27, 13, '-x', 1.3], [27, 20.2, '-x', 1.2], [2, 22, '-z', 1.4], [5.5, 22, '-z', 1], [25.3, 22, '-z', 1.3]]) { coulure(x, 2.75 - s * 0.3, z, 0.6 * s, 1.5 * s, f); if (H() < 0.6) decal(IMG.moisi, x + (f[1] === 'z' ? 0.3 : 0), 0.35, z + (f[1] === 'x' ? 0.3 : 0), 1.3, 0.7, f); }
  }

  function chaufferie() {
    const l = lot('chaufferie'), z1 = 7, h = 4;
    { // Chaudière : corps riveté, foyer, cheminée
      const b = boiteDe('chaudiere'), cx = 6.1, cy = 1.42, r = 1.12; occulter([5.1, 0, 1.75, 7.1, 2.45, 4.05]);
      l.boite([4.75, 0, 1.6, 7.45, 0.4, 4.12], { couche: 'beton', couleur: '#5d463a', ombre: false, pas: 0.5 });
      l.cylindre([cx, cy, 1.65], [cx, cy, 4.05], r, { couleur: '#7a3a26', cotes: 24, pas: 0.6 }); for (const z of [1.8, 2.5, 3.2, 3.9]) l.cylindre([cx, cy, z], [cx, cy, z + 0.08], r + 0.03, { couleur: '#3e2a24', cotes: 24 });
      l.cylindre([cx, cy, 4.05], [cx, cy, 4.12], r - 0.12, { couleur: '#4a302a', cotes: 24 }); for (let i = 0; i < 20; i++) { const a = i * PI / 10; l.sphere([cx + Math.cos(a) * (r - 0.05), cy + Math.sin(a) * (r - 0.05), 4.06], 0.035, { couche: 'metal', couleur: '#9a7a60', cotes: 6 }); }
      // Cadre du foyer et grille ; la braise est un maillage à part, elle respire
      const o = met('#2f211c'); l.boite([cx - 0.62, 0.52, 4.1, cx + 0.62, 0.62, 4.2], o); l.boite([cx - 0.62, 1.2, 4.1, cx + 0.62, 1.3, 4.2], o); for (const x of [cx - 0.62, cx + 0.52]) l.boite([x, 0.62, 4.1, x + 0.1, 1.2, 4.2], o);
      for (let i = 0; i < 8; i++) l.boite([cx - 0.46 + i * 0.125, 0.62, 4.155, cx - 0.425 + i * 0.125, 1.2, 4.185], o); l.boite([cx - 0.52, 0.89, 4.15, cx + 0.52, 0.93, 4.195], o);
      l.boite([cx - 0.4, 0.42, 4.1, cx + 0.4, 0.5, 4.2], met('#1d1210')); 
      for (const [x, y] of [[cx - 0.42, 1.82], [cx + 0.42, 1.82]]) { l.cylindre([x, y, 4.1], [x, y, 4.17], 0.14, { couleur: '#c99a4a', cotes: 14 }); l.quad([x - 0.11, y - 0.11, 4.175], [x + 0.11, y - 0.11, 4.175], [x + 0.11, y + 0.11, 4.175], [x - 0.11, y + 0.11, 4.175], { region: IMG.jauge, bord: false }); }
      l.cylindre([cx, 2.4, 2.4], [cx, h, 2.4], 0.3, { couleur: '#4f3a31', cotes: 14 }); l.cylindre([cx, 3.1, 2.4], [cx, 3.2, 2.4], 0.34, { couleur: '#2f211c', cotes: 14 });
      l.boite([b[0], 0, 2.35, 5.05, 1.95, 3.45], { couche: 'metal', couleur: '#4b5a5f', pas: 0.5 }); // armoire de commande : la consigne y est collée
      plaque(l, IMG.note, b[0], 1.5, 2.9, 0.34, 0.43, '-x', { epaisseur: 0.012, cote: '#d8c48e' }); for (const [z, c] of [[2.55, '#a83225'], [3.25, '#5f6a4a']]) l.cylindre([b[0] - 0.03, 1.72, z], [b[0], 1.72, z], 0.04, { couche: 'uni', couleur: c, cotes: 10 });
      l.boite([7.15, 0, 2, b[3], 1.3, 3.6], { couche: 'metal', couleur: '#54463d', pas: 0.5 }); for (const z of [2.3, 2.8, 3.3]) l.cylindre([7.4, 1.3, z], [7.4, 1.75, z], 0.05, { couleur: CUIVRE });
      tuyau(l, [[7.4, 1.72, 2.8], [7.4, 3.5, 2.8], [10, 3.5, 2.8]], 0.12, CUIVRE); tuyau(l, [[7.4, 1.72, 3.3], [7.4, 3.2, 3.3], [7.4, 3.2, 7]], 0.08, ROUILLE); tuyau(l, [[7.4, 1.72, 2.3], [7.4, 3.75, 2.3], [7.4, 3.75, 0.2], [0, 3.75, 0.2]], 0.07, PIPE);
      tuyau(l, [[4.85, 1.95, 2.6], [4.85, 3.4, 2.6], [0.9, 3.4, 2.6], [0.9, 3.4, 1.1], [0.9, 1.8, 1.1]], 0.09, CUIVRE);
      const lf = socle.nouveauLot(); lf.quad([-0.53, -0.3, 0], [0.53, -0.3, 0], [0.53, 0.3, 0], [-0.53, 0.3, 0], { region: IMG.foyer, emis: [2.1, 0], pas: 0.4, bord: false });
      const feu = socle.ajouterMaillage(lf, { eclairage: 'sonde', p: [cx, 0.9, 4.6], ombre: false }); feu.position.set(cx, 0.91, 4.14);
      const lueur = socle.halo([cx, 0.8, 4.42], '#e8451c', 2.6, 0.4), zi = donnees.zones.findIndex((z) => z.id === 'chaufferie'), base = feu.material.uniforms.eclat, u = socle.matieres.uniforms.zonesLum.value;
      lueur.zone = zi;
      // La seule lumière qui respire du niveau : 0,28 Hz, et toute la pièce avec elle
      vivant.push((dt, { temps, reduit }) => { const k = reduit ? 0.85 : 0.72 + 0.28 * Math.sin(temps * 2 * PI * 0.28); base.value = 0.55 + 0.55 * k; u[zi].x *= 0.6 + 0.45 * k; lueur.opacite = 0.22 + 0.25 * k; });
    }
    { // Cuve d'huile chaude : trappe à hauteur de main
      const b = boiteDe('cuve'); occulter([0, 0, 0, 1.3, 1.8, 2.2]);
      const o = { couche: 'metal', couleur: '#6a5a4c', pas: 0.4 }; for (const [y0, y1, z0, z2] of [[0, 0.85, 0, 2.2], [1.4, 1.8, 0, 2.2], [0.85, 1.4, 0, 0.7], [0.85, 1.4, 1.5, 2.2]]) l.boite([0, y0, z0, 1.6, y1, z2], { ...o, ombre: false });
      l.quad([1.1, 0.85, 1.5], [1.1, 0.85, 0.7], [1.1, 1.4, 0.7], [1.1, 1.4, 1.5], met('#2c1a14')); l.quad([1.1, 0.9, 1.5], [1.6, 0.9, 1.5], [1.6, 0.9, 0.7], [1.1, 0.9, 0.7], { couche: 'uni', couleur: '#3a2410', brillant: 1, bord: false });
      for (const y of [0.28, 1.55]) for (let z = 0.15; z < 2.2; z += 0.24) l.sphere([1.6, y, z], 0.028, { couche: 'metal', couleur: '#9a8a76', cotes: 6 }); l.boite([0, 0.42, 0, 1.63, 0.5, 2.23], met('#3e2f28')); l.boite([0, 1.72, 0, 1.64, 1.82, 2.24], met('#3e2f28'));
      l.cylindre([1.6, 0.62, 1.95], [1.74, 0.62, 1.95], 0.03, { couleur: '#c99a4a' }); plaque(l, IMG.jauge, 1.6, 1.58, 0.35, 0.24, 0.24, '+x', { epaisseur: 0.05 });
      plaque(l, mot('HUILE CHAUDE', '#F3B14C', '#271411'), 1.6, 1.52, 1.1, 0.8, 0.16, '+x', { epaisseur: 0.01 });
      let a = 0; socle.interaction('cuve', (q) => { q.boite([0, 0, 0, 0.82, 0.57, 0.035], met('#8a5236')); q.boite([0.6, 0.2, 0.035, 0.7, 0.36, 0.08], met('#cfc4b0')); for (const y of [0.08, 0.45]) q.boite([-0.03, y, -0.01, 0.12, y + 0.05, 0.05], met('#3e2f28')); },
        (m, { dt }) => { const c = socle.moteur('trempage') ? 0.22 : socle.drapeau('cle-reprise') || socle.drapeau('trempee') ? 1.5 : 0; a = dt > 0 ? a + (c - a) * Math.min(1, dt * 3) : c; m.rotation.y = T - a; }, { position: [1.61, 0.84, 1.51], sonde: [2.1, 1.1, 1.1] });
      const bain = socle.halo([1.75, 1.1, 1.1], '#ff8a2a', 1.3, 0.5); vivant.push((dt, { temps, reduit }) => { bain.visible = socle.moteur('trempage') || (socle.drapeau('trempee') && !socle.drapeau('cle-reprise')); bain.opacite = reduit ? 0.45 : 0.4 + 0.15 * Math.sin(temps * 2.6); });
    }
    { // Treuil de l'ascenseur
      const b = boiteDe('treuil'), y = 0.85; occulter([8.9, 0, 6, 9.9, 1.1, 6.9]);
      l.boite([b[0], 0, 5.95, b[3], 0.35, z1], { couche: 'beton', couleur: '#6b5446', ombre: false }); for (const x of [8.88, 9.82]) l.boite([x, 0.35, 6.1, x + 0.1, 1.15, 6.75], met('#4b5a5f'));
      l.cylindre([8.92, 1.24, 6.88], [8.92, 4, 6.88], 0.012, { couleur: '#8d8a84', cotes: 5 }); l.boite([9.05, 0.35, 6.45, 9.75, 0.75, 6.95], met('#7a3a26')); for (let i = 0; i < 6; i++) l.boite([9.1 + i * 0.11, 0.38, 6.42, 9.13 + i * 0.11, 0.72, 6.45], met('#3e2a24'));
      l.cylindre([9.3, 0.5, 6.1], [9.3, 0.5, 6.45], 0.1, { couleur: '#8d8a84', cotes: 12 }); plaque(l, mot('TREUIL', '#F3B14C', '#271411'), 10, 1.75, 6.4, 0.6, 0.18, '-x', { epaisseur: 0.01 });
      const lt = socle.nouveauLot(); lt.cylindre([-0.42, 0, 0], [0.42, 0, 0], 0.17, { couleur: '#8d7a64', cotes: 14 }); for (const x of [-0.42, 0.38]) lt.cylindre([x, 0, 0], [x + 0.04, 0, 0], 0.26, { couleur: '#5a4a40', cotes: 16 }); for (let i = 0; i < 12; i++) lt.cylindre([-0.36 + i * 0.06, 0, 0], [-0.32 + i * 0.06, 0, 0], 0.18, { couleur: i % 2 ? '#b0a694' : '#7d7264', cotes: 12 }); lt.boite([-0.44, 0.16, -0.03, -0.42, 0.25, 0.03], uni(C.brique));
      const tambour = socle.ajouterMaillage(lt, { eclairage: 'sonde', p: [9.4, 1.3, 5.7] }); tambour.position.set(9.4, 1.05, 6.3); vivant.push((dt) => { if (socle.moteur('ascenseur')) tambour.rotation.x += dt * 3; });
      socle.interaction('treuil', (q) => { for (const s of [-1, 1]) q.boite([-0.03, -0.6, s * 0.2 - 0.008, 0.03, 0, s * 0.2 + 0.008], uni('#2c2320')); for (const [y0, r] of [[0, 0.2], [-0.6, 0.2]]) for (let i = 0; i < 8; i++) { const a = i * PI / 8 + (y0 ? PI : 0), c = a + PI / 8; q.cylindre([0, y0 + Math.sin(a) * r, Math.cos(a) * r], [0, y0 + Math.sin(c) * r, Math.cos(c) * r], 0.022, uni('#2c2320', { cotes: 5, bouts: false })); } },
        (m, { progression }) => { const p = socle.drapeau('treuil') ? 1 : progression; m.visible = p > 0.02; m.scale.setScalar(Math.max(0.01, 0.6 + 0.4 * p)); }, { position: [9.3, 1.08, 6.27], sonde: [9.4, 1.2, 5.6] });
      socle.voyant([9.9, 1.35, 5.98], () => (socle.drapeau('treuil') ? '#5fdc4c' : '#6a1408'), 0.32); l.boite([9.85, 1.15, 6.0, 9.98, 1.42, 6.1], met('#5b6256'));
    }
    // Tuyauterie, outils, sacs de charbon contre les murs
    tuyau(l, [[0, 3.55, 6.8], [10, 3.55, 6.8]], 0.13, CUIVRE); tuyau(l, [[0, 3.25, 6.86], [10, 3.25, 6.86]], 0.05, PIPE); tuyau(l, [[0.12, 3.5, 2.6], [0.12, 3.5, 7]], 0.08, ROUILLE); for (const x of [1.4, 5.6]) tuyau(l, [[x, 3.5, 6.86], [x, 0.05, 6.86]], 0.05, PIPE);
    tuyau(l, [[9.86, 3.5, 0.2], [9.86, 0.05, 0.2]], 0.09, CUIVRE); tuyau(l, [[9.8, 3.1, 0], [9.8, 3.1, 7]], 0.07, ROUILLE); for (const y of [0.5, 0.8]) tuyau(l, [[2.2, y, 0.1], [9.8, y, 0.1]], 0.05, PIPE);
    for (const x of [3, 4.4, 5.8]) { l.avec(new THREE.Matrix4().makeTranslation(x, 1.15, 0.16), () => volant(l, 0.13)); l.cylindre([x, 0.8, 0.1], [x, 1.15, 0.1], 0.025, { couleur: PIPE }); }
    l.boite([6.8, 1.75, 0, 8.4, 1.85, 0.04], boi('#7c4c2c')); for (const [x, c, L] of [[7, '#8d8a84', 1.1], [7.4, '#6d655c', 1.2], [7.8, '#8d8a84', 0.9], [8.2, '#6d655c', 1]]) { l.cylindre([x, 1.8, 0.07], [x, 1.8 - L, 0.07], 0.016, { couleur: c, cotes: 6 }); l.boite([x - 0.09, 1.72 - L, 0.04, x + 0.09, 1.95 - L, 0.08], met(c)); }
    for (const [x, z, f, s] of [[0, 4.2, '+x', 1.6], [2.4, 0, '+z', 1.4], [8.9, 0, '+z', 1.6], [6.6, 7, '-z', 1.5], [10, 4.7, '-x', 1.5]]) coulure(x, 2.4, z, 0.8 * s, 1.6 * s, f, '#7a6050');
    for (let i = 0; i < 26; i++) auSol(IMG.fiche, 5 + H() * 2.3, 4.35 + H() * H() * 1.6, 0.17, 0.11, H() * 6, ['#d8c8a8', '#a08a70', '#5a4636'][i % 3], 0.008 + i * 0.0004);
    // Terre et suie : le sol noircit autour du foyer
    socle.neon('chaufferie', 2.6, 3.0, 5, 1.6, 'x', { fil: h }); socle.neon('chaufferie', 8.8, 3.0, 4.2, 1.6, 'z', { fil: h });
  }

  function pomme(l, x, z, face, haut = 2.05) { au(l, x, z, face, () => { l.cylindre([0, 0.95, 0.05], [0, haut, 0.05], 0.018, { couleur: ROUILLE, cotes: 6 }); l.cylindre([0, haut, 0.05], [0, haut + 0.05, 0.24], 0.018, { couleur: ROUILLE, cotes: 6 }); l.cylindre([0, haut + 0.06, 0.22], [0, haut - 0.04, 0.3], 0.03, { r2: 0.085, couleur: '#7d4a30', cotes: 12 }); for (const s of [-0.09, 0.09]) { l.cylindre([s, 1.0, 0], [s, 1.0, 0.09], 0.035, { couleur: '#9a8a76', cotes: 8 }); } l.cylindre([-0.12, 0.98, 0.05], [0.12, 0.98, 0.05], 0.02, { couleur: ROUILLE, cotes: 6 }); }); }

  function douches() {
    const l = lot('douches'); socle.cloisons({ couleur: '#cfc9b0', chant: '#8a765f' });
    // Alcôves vides : pomme rouillée, coulure, porte-savon ébréché
    for (const x of [13.8, 15.3, 16.8, 18.3]) { pomme(l, x, 0, '+z'); coulure(x + 0.02, 0.62, 0, 0.42, 0.9, '+z'); l.boite([x + 0.32, 1.1, 0, x + 0.52, 1.13, 0.1], { couche: 'faience', couleur: '#e6d9bc', ombre: false }); siphon(x, 0.75, 0.11); }
    for (const [x, f] of [[14.4, '+z'], [16.5, '+z'], [18.6, '+z'], [15.4, '-z'], [17.6, '-z']]) { pomme(l, x, f === '+z' ? 3.4 : 3, f, 1.86); coulure(x, 0.6, f === '+z' ? 3.4 : 3, 0.4, 0.9, f); }
    tuyau(l, [[10.3, 2.5, 0.09], [22, 2.5, 0.09]], 0.06, ROUILLE); tuyau(l, [[10.3, 2.68, 0.09], [22, 2.68, 0.09]], 0.04, PIPE); for (const x of [13.8, 15.3, 16.8, 18.3]) tuyau(l, [[x, 2.5, 0.09], [x, 2, 0.06]], 0.02, ROUILLE);
    tuyau(l, [[13.45, 2.78, 3.2], [13.45, 2.1, 3.2], [19.55, 2.1, 3.2], [19.55, 2.78, 3.2]], 0.05, ROUILLE); tuyau(l, [[10.3, 2.8, 3.2], [22, 2.8, 3.2]], 0.1, CUIVRE); tuyau(l, [[10.3, 2.82, 6.8], [22, 2.82, 6.8]], 0.08, ROUILLE); tuyau(l, [[12.2, 2.82, 6.85], [12.2, 0.05, 6.85]], 0.05, ROUILLE); tuyau(l, [[21.85, 2.8, 3.2], [21.85, 0.1, 3.2]], 0.07, CUIVRE);
    // Caniveau
    const s = socle.lotSol(); for (let x = 10.9; x < 21.4; x += 0.62) s.quad([x, 0.007, 4.55], [x + 0.6, 0.007, 4.55], [x + 0.6, 0.007, 4.33], [x, 0.007, 4.33], { region: 'grille', couleur: '#7d6a58' });
    for (const [x, z, f] of [[12, 0, '+z'], [20.4, 0, '+z'], [10.3, 5.2, '+x'], [22, 1.8, '-x'], [18, 7, '-z'], [12.8, 7, '-z'], [20, 7, '-z'], [10.3, 1, '+x']]) { decal(IMG.moisi, x, 0.5 + H() * 0.4, z, 1.7, 1.2, f); coulure(x + (f[1] === 'z' ? 0.5 : 0), 2, z, 0.7, 1.8, f, '#a88a70'); decal(IMG.moisi, x, 2.7, z, 1.8, 0.9, f); }
    // Carreaux tombés : le mortier à nu
    for (const [x, y, z, f, n] of [[11.4, 1.3, 0, '+z', 5], [21, 1.1, 7, '-z', 6], [19.6, 1.6, 0, '+z', 4], [16.8, 1.2, 3.4, '+z', 4], [13.2, 0.7, 7, '-z', 5]]) au(l, x, z, f, () => { for (let i = 0; i < n * 2; i++) { const a = Math.round((H() - 0.5) * 6) * 0.1, c = Math.round((H() - 0.5) * 5) * 0.1; l.quad([a, y + c, 0.006], [a + 0.1, y + c, 0.006], [a + 0.1, y + c + 0.1, 0.006], [a, y + c + 0.1, 0.006], { couche: 'beton', couleur: '#5a4336' }); } });
    plaque(l, mot('EAU COUPÉE', '#a83225', '#FFE8BD'), 22, 1.75, 2.6, 0.9, 0.24, '-x', { epaisseur: 0.012 });
    trou(l, 12.6, 5.3, 3, 0.6, 0.45); fils(l, 20.6, 2, 3, 4); socle.neon('douches', 14, 2.84, 5.6, 1.5, 'x', { mort: true }); neonPendu('douches', 18.6, 5.7, 2.25, 3, 0.2); socle.neon('douches', 20.8, 2.84, 1.6, 1.4, 'x');
  }

  function sanitaires() {
    const l = lot('sanitaires');
    { // Placards à balais : portes de bois à lames, cadenassées ; une seule est entrouverte
      const b = boiteDe('placards-balais'), [x0, , , x1, h, z1] = b; l.boite(b, { couche: 'bois', couleur: '#6b3f28', pas: 0.6 });
      const porteBois = (q, w, haut, c = '#a5683c') => { q.boite([0, 0.05, 0, w, haut, 0.03], boi(c, { pas: 0.6 })); for (let i = 0; i < 6; i++) { q.boite([0.1, 1.25 + i * 0.09, 0.03, w - 0.1, 1.28 + i * 0.09, 0.045], boi('#5a321f', { faces: ['+z', '+y', '-y'] })); } q.boite([0.1, 0.2, 0.03, w - 0.1, 1.05, 0.04], boi('#b87a48')); q.boite([w - 0.09, 1.0, 0.03, w - 0.05, 1.14, 0.06], met('#cfc4b0')); };
      for (const x of [25.05, 26, 27.5, 28.5, 29.5, 30.5, 31.25]) { const w = x === 27.5 ? 0.62 : 0.72; l.boite([x - w / 2 - 0.05, 0, z1, x - w / 2, h - 0.02, z1 + 0.04], boi('#4f2c1c')); l.boite([x + w / 2, 0, z1, x + w / 2 + 0.05, h - 0.02, z1 + 0.04], boi('#4f2c1c'));
        if (x !== 27.5) l.avec(rot(x - w / 2, z1, 0), () => { porteBois(l, w, 2.03, ['#94592f', '#8a5230', '#a06238'][Math.floor(H() * 3)]); l.boite([w - 0.13, 0.86, 0.03, w - 0.02, 0.97, 0.06], met('#c99a4a')); }); }
      socle.cachette('balais', (q, { w, haut }) => porteBois(q, w, haut, '#b87440'));
      plaque(l, mot('BALAIS', C.petrole, '#FFE8BD'), 26.75, 1.75, z1 + 0.01, 0.42, 0.13, '+z', { epaisseur: 0.012 });
      for (const [x, w] of [[25.2, 0.5], [28.8, 0.6], [30.6, 0.45]]) l.boite([x, h, 0.4, x + w, h + 0.32, 1.1], { region: 'carton', ombre: false });
    }
    { const b = boiteDe('cloison-lavabos'); l.boite(b, { couche: 'faience', couleur: '#ead9b4', pas: 0.5, par: { '+y': { couche: 'uni', couleur: '#8a765f' } } }); for (const [x, f] of [[29.3, '+z'], [31.6, '+z'], [30.4, '-z']]) decal(IMG.moisi, x, 0.4, f === '+z' ? b[5] : b[2], 1.2, 0.8, f); plaque(l, IMG.slogan, 30.5, 1.25, b[5], 0.62, 0.9, '+z', { epaisseur: 0.012, couleur: '#c8b496' }); }
    { // Lavabos, robinets, miroirs embués
      const b = boiteDe('lavabos'), [x0, , z0, x1, , z1] = b, n = 5, w = (x1 - x0) / n; occulter([x0, 0.55, z0 + 0.1, x1, 0.86, z1]);
      l.boite([x0, 0.8, 6.86, x1, 1.02, z1], { couche: 'faience', couleur: '#ead9b4', ombre: false });
      for (let i = 0; i < n; i++) {
        const c = x0 + (i + 0.5) * w, e = met(EMAIL, { couche: 'uni' }), a0 = c - 0.4, a1 = c + 0.4;
        l.boite([a0, 0.62, z0, a1, 0.9, z0 + 0.06], e); l.boite([a0, 0.62, 6.8, a1, 0.9, 6.86], e); l.boite([a0, 0.62, z0, a0 + 0.06, 0.9, 6.86], e); l.boite([a1 - 0.06, 0.62, z0, a1, 0.9, 6.86], e);
        l.quad([a0 + 0.06, 0.72, 6.8], [a1 - 0.06, 0.72, 6.8], [a1 - 0.06, 0.72, z0 + 0.06], [a0 + 0.06, 0.72, z0 + 0.06], uni('#b89a72', { pas: 0.2 })); l.quad([c - 0.06, 0.723, 6.68], [c + 0.06, 0.723, 6.68], [c + 0.06, 0.723, 6.56], [c - 0.06, 0.723, 6.56], uni('#2a1610')); 
        l.quad([a1, 0.62, z0], [a0, 0.62, z0], [a0, 0.62, 6.86], [a1, 0.62, 6.86], uni('#6b5a48')); l.cylindre([c, 0.62, 6.65], [c, 0.3, 6.65], 0.035, { couleur: ROUILLE }); l.cylindre([c, 0.3, 6.65], [c, 0.3, 7], 0.035, { couleur: ROUILLE });
        l.cylindre([c, 0.9, 6.88], [c, 1.08, 6.88], 0.02, { couleur: '#a79a88' }); l.cylindre([c, 1.07, 6.88], [c, 1.05, 6.68], 0.017, { couleur: '#a79a88' }); l.cylindre([c, 1.05, 6.69], [c, 1.0, 6.68], 0.02, { couleur: ROUILLE }); for (const s of [-0.12, 0.12]) l.cylindre([c + s, 0.96, 6.86], [c + s, 0.98, 6.79], 0.03, { couleur: '#a79a88', cotes: 6 });
        const bat = i === 1; l.boite([c - 0.42, 1.2, 6.96, c + 0.42, 1.98, 7], met('#5a4a40')); l.quad([c + 0.39, 1.23, 6.955], [c - 0.39, 1.23, 6.955], [c - 0.39, 1.95, 6.955], [c + 0.39, 1.95, 6.955], bat ? { region: IMG.buee, pas: 0.3 } : { couche: 'miroir', couleur: i === 3 ? '#a89a88' : '#ffffff', brillant: 2, pas: 0.3 });
        coulure(c + 0.1, 0.55, 6.99, 0.4, 0.8, '-z'); }
    }
    // Vanne de vapeur : le volant tourne pendant l'effort
    tuyau(l, [[22.42, 2.7, 1.6], [22.42, 0.1, 1.6]], 0.075, CUIVRE); tuyau(l, [[22.42, 2.7, 0.1], [22.42, 2.7, 4.1]], 0.06, ROUILLE); l.cylindre([22.42, 1.1, 1.6], [22.56, 1.1, 1.6], 0.05, { couleur: '#8d7a64' }); l.boite([22.33, 0.98, 1.48, 22.51, 1.22, 1.72], met('#5a4a40')); plaque(l, mot('VAPEUR', '#a83225', '#FFE8BD'), 22.3, 1.62, 1.15, 0.5, 0.15, '+x', { epaisseur: 0.012 });
    let tour = 0; socle.interaction('vanne', (q) => volant(q, 0.19, '#d23a26'), (m, { progression, dt }) => { const c = (socle.drapeau('vanne') ? 1 : progression) * 11; tour = dt > 0 ? tour + (c - tour) * Math.min(1, dt * 4) : c; m.rotation.set(tour, T, 0, 'YXZ'); m.rotation.set(0, T, tour, 'YXZ'); }, { position: [22.62, 1.1, 1.6], sonde: [23, 1.2, 1.6] });
    // Relais de l'ascenseur
    plaque(l, IMG.coffret, 35.7, 1.42, 5.6, 0.5, 0.64, '-x', { epaisseur: 0.12, cote: '#5b6256' }); l.cylindre([35.64, 1.72, 5.75], [35.64, 3, 5.75], 0.025, { couleur: C.acier });
    socle.interaction('relais', (q) => { q.boite([-0.03, 0, 0, 0.03, 0.2, 0.05], uni('#d23a26')); q.boite([-0.07, 0.17, 0, 0.07, 0.23, 0.06], uni('#2c2320')); }, (m, { progression }) => { m.rotation.y = -T; m.scale.y = lerp(-1, 1, socle.drapeau('relais') ? 1 : progression) || 0.01; }, { position: [35.57, 1.36, 5.6], sonde: [35.1, 1.4, 5.6] });
    socle.voyant([35.52, 1.7, 5.42], () => (socle.drapeau('relais') ? '#5fdc4c' : socle.drapeau('treuil') ? '#ffb030' : '#6a1408'), 0.3);
    tuyau(l, [[22.3, 2.75, 6.8], [35.7, 2.75, 6.8]], 0.08, ROUILLE); tuyau(l, [[22.3, 2.88, 0.2], [35.7, 2.88, 0.2]], 0.07, PIPE); tuyau(l, [[33.8, 2.75, 6.85], [33.8, 0.05, 6.85]], 0.05, PIPE); tuyau(l, [[27.4, 2.75, 6.85], [27.4, 0.05, 6.85]], 0.06, ROUILLE);
    radiateur(l, 33.6, 0, '+z', 1.4); siphon(26, 4.6); siphon(30.6, 5.3); siphon(33.7, 3); affiche(l, 'affiche2', 34.9, 7, '-z');
    // Balai-brosse et seau, contre le mur
    l.cylindre([23.1, 0.1, 6.6], [22.95, 1.45, 6.93], 0.014, { couche: 'bois', couleur: C.boisClair, cotes: 6 }); l.boite([22.95, 0, 6.5, 23.28, 0.08, 6.6], boi('#8a5a34')); l.cylindre([23.65, 0, 6.72], [23.65, 0.28, 6.72], 0.11, { r2: 0.15, couleur: '#7d8a8c', cotes: 12 });
    for (const [x, z, f] of [[23.4, 0, '+z'], [32.6, 0, '+z'], [35.7, 4.4, '-x'], [24, 7, '-z'], [34.2, 7, '-z'], [22.3, 3.4, '+x']]) { coulure(x, 2.1, z, 0.8, 1.7, f, '#b09078'); decal(IMG.moisi, x, 0.4, z, 1.4, 0.9, f); }
    socle.neon('sanitaires', 25.6, 2.84, 3.6, 1.5, 'x'); socle.neon('sanitaires', 30.6, 2.84, 5.1, 1.5, 'x'); socle.neon('sanitaires', 33.8, 2.84, 2.8, 1.5, 'x', { mort: true }); trou(l, 28.2, 3, 3, 0.45, 0.35);
  }

  function lampeDeBureau(l, x, y, z, a, c) { l.avec(rot(x, z, a, y), () => { l.cylindre([0, 0, 0], [0, 0.03, 0], 0.1, { couleur: C.nuit, cotes: 12 }); l.cylindre([0, 0.03, 0], [-0.1, 0.26, 0], 0.012, { couleur: '#c99a4a', cotes: 6 }); l.cylindre([-0.1, 0.26, 0], [0.06, 0.44, 0], 0.012, { couleur: '#c99a4a', cotes: 6 }); l.cylindre([0.05, 0.48, 0], [0.15, 0.33, 0], 0.05, { r2: 0.13, couche: 'uni', couleur: c, cotes: 14, bouts: false }); l.sphere([0.13, 0.36, 0], 0.055, { couche: 'uni', couleur: '#ffe8bd', emis: [2.8, 0], cotes: 8 }); }); }
  // Lit de fer, vide, bordé au carré : une couverture parfaitement plate
  function lit(b, h, couverture) { const l = lot(socle.zoneDeBoite(b)), [x0, , z0, x1, , z1] = b, o = met('#b9ad96'); occulter([x0, 0.2, z0, x1, h, z1]);
    for (const x of [x0, x1 - 0.04]) { const H1 = x === x0 ? h + 0.42 : h + 0.22; for (const z of [z0, z1 - 0.04]) l.boite([x, 0, z, x + 0.04, H1, z + 0.04], o); l.boite([x, H1 - 0.04, z0, x + 0.04, H1, z1], o); for (let i = 1; i < 6; i++) { const z = lerp(z0, z1, i / 6); l.boite([x + 0.01, h, z - 0.01, x + 0.03, H1 - 0.04, z + 0.01], o); } }
    l.boite([x0 + 0.04, h - 0.2, z0 + 0.02, x1 - 0.04, h - 0.03, z1 - 0.02], { couche: 'vinyle', couleur: '#d8c7a2', ombre: false }); l.boite([x0 + 0.55, h - 0.24, z0, x1 - 0.05, h, z1], { couche: 'vinyle', couleur: couverture, ombre: false, pas: 0.4 }); l.boite([x0 + 0.42, h - 0.22, z0 + 0.004, x0 + 0.56, h + 0.006, z1 - 0.004], uni('#efe0be')); l.boite([x0 + 0.07, h - 0.03, z0 + 0.14, x0 + 0.38, h + 0.06, z1 - 0.14], uni('#efe0be')); }

  function infirmerie() {
    const l = lot('infirmerie'), [x0, z0, x1, z1] = Z.infirmerie.rect;
    lit(boiteDe('lit-a'), 0.58, '#7d3426'); lit(boiteDe('lit-b'), 0.58, '#5d6d72');
    { const b = boiteDe('bureau-infirmerie'), [a, , c, d, , e] = b; l.boite([a, 0.74, c, d, 0.8, e], { couche: 'bois', couleur: '#a5703c' }); for (const x of [a, d - 0.5]) l.boite([x, 0, c + 0.04, x + 0.5, 0.74, e - 0.03], { couche: 'metal', couleur: '#8d9a90', pas: 0.4 }); for (const x of [a + 0.18, d - 0.32]) for (const y of [0.18, 0.42, 0.64]) l.boite([x, y, e - 0.03, x + 0.14, y + 0.025, e - 0.005], met('#cfc4b0')); lampeDeBureau(l, 32.92, 0.8, 10.2, -0.7, C.sauge); l.boite([32.35, 0.8, 10.1, 32.65, 0.86, 10.45], uni(C.creme)); l.cylindre([33.55, 0.8, 10.2], [33.55, 0.93, 10.2], 0.045, uni('#7a3a20', { cotes: 10 })); l.boite([33.3, 0.8, 10.4, 33.6, 0.82, 10.5], met('#a79a88')); }
    { // Armoire à pharmacie : étagères ouvertes, flacons, croix
      const b = boiteDe('pharmacie'), [a, , c, d, h, e] = b, o = met('#d8c8a4'); occulter([a, 0, c + 0.1, d, h, e]);
      l.boite([a, 0, c, d, 1.16, e], { ...o, pas: 0.4 }); l.boite([a, 1.16, e - 0.02, d, h, e], o); for (const x of [a, 34.62, d - 0.03]) l.boite([x, 1.16, c, x + 0.03, h, e], o); l.boite([a, h - 0.05, c, d, h, e], o); l.boite([a, 1.52, c + 0.06, d, 1.545, e], o);
      l.boite([34.33, 0.03, c - 0.012, 34.36, 1.14, c], met('#4a3c35')); for (const x of [34.24, 34.42]) l.boite([x, 0.6, c - 0.03, x + 0.03, 0.74, c], met('#8d8a84'));
      for (const s of [[0.05, 0.17], [0.17, 0.05]]) l.boite([33.95 - s[0], 0.75 - s[1], c - 0.01, 33.95 + s[0], 0.75 + s[1], c], uni(C.brique));
      for (const [y, x9, xb] of [[1.545, a + 0.08, d - 0.06], [1.16, a + 0.08, 33.95]]) for (let x = x9; x < xb; x += 0.075 + H() * 0.05) { const r = 0.022 + H() * 0.018, hh = 0.07 + H() * 0.14; l.cylindre([x, y, 15.38 + H() * 0.1], [x, y + hh, 15.4], r, uni(['#7a3a20', '#4f5f4a', '#e6d9bc', '#a85c36'][Math.floor(H() * 4)], { cotes: 7 })); l.cylindre([x, y + hh, 15.4], [x, y + hh + 0.025, 15.4], r * 0.6, uni(C.nuit, { cotes: 6 })); }
    }
    plaque(l, IMG.vue, x0, 1.85, 10.9, 0.62, 0.95, '+x', { epaisseur: 0.015, cote: C.creme }); // lettres : ENCORE UN TOUR ENCORE UN T…
    l.boite([x0, 0.4, 12.4, x0 + 0.03, 2.15, 12.52], boi(C.boisClair)); for (let i = 0; i < 16; i++) l.boite([x0 + 0.03, 0.5 + i * 0.1, 12.4, x0 + 0.034, 0.508 + i * 0.1, i % 5 ? 12.45 : 12.5], uni(C.nuit, { faces: ['+x'] })); l.boite([x0, 1.7, 12.38, x0 + 0.22, 1.73, 12.54], boi('#7c4c2c')); // toise
    plaque(l, IMG.repos, 30.3, 2.2, z1, 1.5, 0.25, '-z', { epaisseur: 0.012 });
    // Rail et rideau tirés contre le mur, plats
    l.cylindre([27.3, 2.35, 13.2], [30.2, 2.35, 13.2], 0.014, { couleur: '#a79a88', cotes: 6 }); l.cylindre([30.2, 2.35, 13.2], [30.2, 2.35, 15.6], 0.014, { couleur: '#a79a88', cotes: 6 }); for (let i = 0; i < 9; i++) l.boite([27.33 + i * 0.045, 0.5, 13.17 + (i % 2) * 0.035, 27.37 + i * 0.045, 2.34, 13.2 + (i % 2) * 0.035], { couche: 'vinyle', couleur: i % 2 ? '#c9b58e' : '#b39f7a', ombre: false });
    radiateur(l, 32, z1, '-z', 1.1); tuyau(l, [[x0, 2.84, 15.4], [x1, 2.84, 15.4]], 0.07, PIPE); tuyau(l, [[35.55, 2.84, 15.45], [35.55, 0.05, 15.45]], 0.05, PIPE); tuyau(l, [[x0, 2.84, 10.05], [x1, 2.84, 10.05]], 0.05, ROUILLE);
    affiche(l, 'affiche3', 31.6, z0, '+z'); for (const [x, z, f] of [[35.7, 11, '-x'], [28.3, z0, '+z'], [x0, 14.9, '+x'], [35, z0, '+z']]) coulure(x, 2.2, z, 0.7, 1.6, f, '#b09078'); siphon(30.6, 12.4); socle.neon('infirmerie', 31.5, 2.84, 12.4, 1.5, 'x'); socle.neon('infirmerie', 28.6, 2.84, 12, 1.2, 'z', { mort: true });
  }

  function loge() {
    const l = lot('loge'), [x0, z0, x1, z1] = Z.loge.rect;
    // Papier peint fané, un lé sur trois décollé ou arraché
    const le = (x, z, face, n) => au(l, x, z, face, () => { for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { if (H() < 0.12) continue; const a = i * 0.98, y = 1.04 + j * 0.98; l.quad([a, y, 0.006], [a + 0.98, y, 0.006], [a + 0.98, y + 0.98, 0.006], [a, y + 0.98, 0.006], { region: IMG.papier, couleur: ['#c9b9a0', '#b5a48c', '#a8967e'][Math.floor(H() * 3)], bord: false, pas: 0.33 }); } });
    le(x0, z0, '+z', 8); le(x1, z1, '-z', 8); le(x0, 17.95, '+x', 2); le(x0, z1, '+x', 2); le(x1, 15.95, '-x', 1); le(x1, 19.15, '-x', 2);
    { // Bureau
      const b = boiteDe('bureau-gardien'), [a, , c, d, , e] = b; l.boite([a, 0.74, c, d, 0.8, e], { couche: 'bois', couleur: '#9a6238', pas: 0.4 }); for (const x of [a + 0.03, d - 0.55]) l.boite([x, 0, c, x + 0.52, 0.74, e - 0.05], { couche: 'bois', couleur: '#7c4c2c', pas: 0.4 }); l.boite([a, 0.55, c, d, 0.74, c + 0.05], boi('#6b3f28'));
      for (const x of [a + 0.22, d - 0.36]) for (const y of [0.16, 0.38, 0.6]) l.boite([x, y, e - 0.05, x + 0.14, y + 0.025, e - 0.02], met('#c99a4a')); lampeDeBureau(l, 30.92, 0.8, 16.25, -0.5, C.brique);
      l.boite([31.15, 0.8, 16.1, 31.5, 0.84, 16.5], uni('#c9b48a')); l.cylindre([30.25, 0.8, 16.2], [30.25, 0.9, 16.2], 0.045, uni(EMAIL, { cotes: 10 })); 
      // Téléphone : il peut sonner
      l.boite([31.88, 0.8, 16.2, 32.12, 0.88, 16.42], uni('#2c2320')); l.cylindre([32, 0.88, 16.33], [32, 0.905, 16.34], 0.07, { couche: 'uni', couleur: C.creme, cotes: 12 }); l.boite([31.86, 0.92, 16.2, 32.14, 0.96, 16.25], uni('#2c2320')); for (const x of [31.86, 32.08]) l.boite([x, 0.88, 16.19, x + 0.06, 0.93, 16.27], uni('#2c2320'));
    }
    { // Tableau de clés : vingt crochets, aucune clé
      const x = 33.7, y = 1.75; l.boite([x - 0.6, y - 0.42, z0, x + 0.6, y + 0.42, z0 + 0.04], boi('#b98a52')); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const a = x - 0.45 + i * 0.225, c = y + 0.26 - r * 0.19; l.boite([a - 0.008, c, z0 + 0.04, a + 0.008, c + 0.016, z0 + 0.09], met('#d8c8a4')); l.boite([a - 0.045, c + 0.03, z0 + 0.04, a + 0.045, c + 0.065, z0 + 0.044], uni(C.creme, { faces: ['+z'] })); l.boite([a - 0.018, c - 0.09, z0 + 0.04, a + 0.018, c, z0 + 0.042], uni('#8a5f35', { faces: ['+z'], bord: false })); } }
    lit(boiteDe('lit-camp'), 0.48, '#4f5a3f');
    { const b = boiteDe('table-loge'), [a, , c, d, , e] = b; l.boite([a, 0.75, c, d, 0.8, e], { couche: 'bois', couleur: '#b9763f' }); for (const x of [a + 0.03, d - 0.08]) for (const z of [c + 0.03, e - 0.08]) l.boite([x, 0, z, x + 0.05, 0.75, z + 0.05], boi('#6b3f28')); l.cylindre([31.55, 0.8, 20.5], [31.55, 1.0, 20.5], 0.05, uni('#7d8a8c', { cotes: 10 })); l.boite([31.45, 0.8, 20.05, 31.65, 0.83, 20.3], uni('#d8c8a4')); }
    { // Armoire du gardien : la cachette est au milieu
      const b = boiteDe('armoire-loge'), [a, , c, d, h, e] = b; l.boite(b, { couche: 'bois', couleur: '#7c4c2c', pas: 0.5 }); l.boite([a - 0.04, h, c - 0.04, d, h + 0.06, e], boi('#5a321f')); for (const [q, w] of [[a + 0.04, 0.42], [d - 0.46, 0.42]]) { l.boite([q, 0.12, c - 0.02, q + w, h - 0.06, c], boi('#8f5a34')); l.boite([q + 0.06, 0.25, c - 0.028, q + w - 0.06, 0.9, c - 0.02], boi('#a5683c')); l.boite([q + 0.06, 1.05, c - 0.028, q + w - 0.06, 1.8, c - 0.02], boi('#a5683c')); }
      socle.cachette('loge', (q, { w, haut }) => { q.boite([0, 0.12, 0, w, haut - 0.02, 0.025], boi('#a5683c', { pas: 0.5 })); q.boite([0.07, 0.25, 0.025, w - 0.07, 0.9, 0.034], boi('#c08048')); q.boite([0.07, 1.05, 0.025, w - 0.07, 1.78, 0.034], boi('#c08048')); q.boite([w - 0.06, 0.95, 0.025, w - 0.03, 1.08, 0.055], met('#d9a94a')); });
      l.boite([a + 0.2, h + 0.06, c + 0.1, a + 0.8, h + 0.36, e - 0.1], { region: 'carton', ombre: false }); }
    plaque(l, IMG.calendrier, 28.6, 1.7, z0, 0.42, 0.57, '+z', { epaisseur: 0.012, cote: C.creme }); affiche(l, 'affiche1', 32, z1, '-z');
    { const x = 29.6, y = 2.2; l.cylindre([x, y, z0], [x, y, z0 + 0.07], 0.19, { couche: 'uni', couleur: C.nuit, cotes: 18 }); l.cylindre([x, y, z0 + 0.07], [x, y, z0 + 0.075], 0.165, { couche: 'uni', couleur: '#efe0be', cotes: 18 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; l.boite([x + Math.sin(a) * 0.14 - 0.008, y + Math.cos(a) * 0.14 - 0.008, z0 + 0.075, x + Math.sin(a) * 0.14 + 0.008, y + Math.cos(a) * 0.14 + 0.008, z0 + 0.08], uni(C.nuit, { faces: ['+z'] })); } l.cylindre([x, y, z0 + 0.083], [x - 0.06, y + 0.05, z0 + 0.083], 0.007, uni(C.nuit, { cotes: 4 })); l.cylindre([x, y, z0 + 0.083], [x, y + 0.13, z0 + 0.083], 0.005, uni(C.nuit, { cotes: 4 })); } // arrêtée à vingt-deux heures
    { const s = socle.lotSol(), g = (x, z, w, h, c, y) => s.quad([x, y, z + h], [x + w, y, z + h], [x + w, y, z], [x, y, z], { couche: 'vinyle', couleur: c, bord: false, pas: 0.4 }); g(29.8, 17.3, 3.4, 2, '#5a241a', 0.005); g(29.95, 17.45, 3.1, 1.7, '#a5552c', 0.006); g(30.15, 17.65, 2.7, 1.3, '#7a3a20', 0.007); }
    tuyau(l, [[x0, 2.86, 21.8], [x1, 2.86, 21.8]], 0.07, ROUILLE); radiateur(l, 27.3, 21.0, '+x', 1); coulure(31, 2.4, z1, 0.9, 1.1, '-z', '#a08060'); coulure(x1, 2.2, 20.4, 0.9, 1.4, '-x', '#a08060'); socle.neon('loge', 31.2, 2.84, 18.8, 1.4, 'x');
  }

  function couloirs() {
    { // Nord
      const l = lot('couloir-nord'), n = 7.3, s = 9.6;
      tuyau(l, [[0, 2.84, 7.46], [35.7, 2.84, 7.46]], 0.1, CUIVRE); tuyau(l, [[0, 2.88, 7.7], [35.7, 2.88, 7.7]], 0.05, PIPE); tuyau(l, [[0, 2.86, 9.46], [35.7, 2.86, 9.46]], 0.07, ROUILLE); for (const [x, z] of [[6.4, 7.42], [17.2, 7.42], [28.2, 7.42], [12.4, 9.48], [26, 9.48]]) tuyau(l, [[x, 2.84, z], [x, 0.05, z]], 0.055, x === 17.2 ? CUIVRE : PIPE);
      for (const [x, z, f] of [[7.4, n, '+z'], [19.6, n, '+z'], [32, n, '+z'], [9.5, s, '-z'], [24, s, '-z']]) radiateur(l, x, z, f, 1.3);
      affiche(l, IMG.slogan, 12, n, '+z'); affiche(l, 'affiche3', 18.6, s, '-z'); affiche(l, 'affiche2', 23.2, n, '+z'); affiche(l, IMG.slogan, 33.2, s, '-z'); affiche(l, 'affiche4', 5.4, s, '-z'); extincteur(l, 16.4, n, '+z');
      for (const [x, z, f] of [[1.6, n, '+z'], [9.6, n, '+z'], [21, n, '+z'], [30.4, n, '+z'], [35.7, 9.45, '-x'], [7.6, s, '-z'], [16, s, '-z'], [27.4, s, '-z'], [0, 7.6, '+x']]) { coulure(x, 2.2, z, 0.8, 1.7, f, '#b09078'); decal(IMG.moisi, x, 0.3, z, 1.4, 0.7, f); }
      for (const x of [5, 13, 21, 29, 34]) socle.neon('couloir-nord', x, 2.86, 8.5, 1.5, 'x', { mort: x === 13 || x === 29 }); trou(l, 18.4, 8.6, 3, 0.5, 0.4); neonPendu('couloir-nord', 25.8, 8.6, 2.4, 3, 0.05); siphon(11.3, 8.6); siphon(24, 8.5); siphon(33.2, 8.5);
      plaque(l, 'grille', 22.6, 0.45, n, 0.6, 0.4, '+z'); plaque(l, 'grille', 34.6, 2.3, n, 0.6, 0.4, '+z');
    }
    { // Sud : le départ
      const l = lot('couloir-sud'), n = 22.3, s = 24.6;
      decal(IMG.moinsDeux, 6.15, 1.75, n, 2.15, 1.7, '+z'); decal(IMG.moinsDeux, 26, 2.05, s, 1.2, 0.95, '-z');
      tuyau(l, [[0, 2.84, 24.42], [35.7, 2.84, 24.42]], 0.11, CUIVRE); tuyau(l, [[5.6, 3, 24.5], [5.6, 2.62, 24.5], [35.7, 2.62, 24.5]], 0.05, PIPE); tuyau(l, [[0, 2.88, 22.46], [35.7, 2.88, 22.46]], 0.07, ROUILLE);
      for (const [x, z] of [[1.4, 22.44], [12.6, 22.44], [20.8, 22.44], [30, 22.44], [10.6, 24.46], [24.4, 24.46]]) tuyau(l, [[x, 2.84, z], [x, 0.05, z]], 0.055, z > 24 ? CUIVRE : PIPE);
      for (const [x, z, f] of [[3.4, n, '+z'], [16.6, n, '+z'], [8, s, '-z'], [21.2, s, '-z'], [31.8, s, '-z']]) radiateur(l, x, z, f, 1.3);
      affiche(l, IMG.slogan, 11.2, n, '+z'); affiche(l, 'affiche1', 14.4, n, '+z'); affiche(l, 'affiche2', 18.6, s, '-z'); affiche(l, 'affiche4', 25, n, '+z'); affiche(l, 'affiche3', 32.6, n, '+z'); extincteur(l, 24.2, n, '+z'); plaque(l, 'grille', 19.8, 0.45, n, 0.6, 0.4, '+z');
      socle.banc(boiteDe('banc-couloir'), { couleur: '#c9854a' });
      { const b = boiteDe('bac-linge'), [x0, , z0, x1, h, z1] = b, o = met('#52666e'); occulter([x0, 0.2, z0, x1, h, z1]); // bac de blanchisserie, couvercle fermé
        l.boite([x0 + 0.03, 0.18, z0 + 0.03, x1 - 0.03, h - 0.08, z1 - 0.03], { couche: 'vinyle', couleur: '#a8946c', ombre: false, pas: 0.4 }); for (const x of [x0, x1 - 0.04]) for (const z of [z0, z1 - 0.04]) { l.boite([x, 0.1, z, x + 0.04, h, z + 0.04], o); l.cylindre([x + 0.02, 0.05, z], [x + 0.02, 0.05, z + 0.04], 0.05, uni(C.nuit, { cotes: 8 })); } l.boite([x0 - 0.02, h - 0.08, z0, x1 + 0.02, h - 0.03, z1 + 0.02], boi('#8a5a34')); l.boite([x0, 0.16, z0, x1, 0.2, z1], o); }
      for (const [x, z, f] of [[2.4, n, '+z'], [13.4, n, '+z'], [21.6, n, '+z'], [28.8, n, '+z'], [34.6, n, '+z'], [6.8, s, '-z'], [16.4, s, '-z'], [28, s, '-z'], [34, s, '-z'], [0, 22.6, '+x']]) { coulure(x, 2.2, z, 0.8, 1.7, f, '#b09078'); decal(IMG.moisi, x, 0.3, z, 1.4, 0.7, f); }
      for (const x of [7, 14, 20.5, 27, 33]) socle.neon('couloir-sud', x, 2.86, 23.4, 1.5, 'x', { mort: x === 14 || x === 27 }); neonPendu('couloir-sud', 17.4, 23.3, 2.4, 3, -0.1); trou(l, 10.6, 23.4, 3, 0.5, 0.4); siphon(6.6, 23.5); siphon(19.4, 23.4); siphon(30.4, 23.5);
      // Des semelles mouillées sortent de l'escalier, longent le couloir et s'arrêtent devant un mur
      for (let i = 0; i < 20; i++) auSol(IMG.semelle, 5.2 + i * 0.52, 23.62 + (i % 2 ? 0.1 : -0.1) - Math.max(0, i - 15) * 0.2, 0.12, 0.29, -T + (i > 15 ? 0.5 : 0) + (H() - 0.5) * 0.12, '#8a6a50');
    }
    { // Est
      const l = lot('couloir-est'), w = 36, e = 38.4;
      tuyau(l, [[38.24, 2.82, 0], [38.24, 2.82, 24.6]], 0.11, CUIVRE); tuyau(l, [[38.02, 2.88, 0], [38.02, 2.88, 24.6]], 0.05, PIPE); tuyau(l, [[36.12, 2.86, 0], [36.12, 2.86, 24.6]], 0.08, ROUILLE); for (const [x, z] of [[38.26, 5.2], [38.26, 14.6], [38.26, 22], [36.12, 6.6], [36.12, 21]]) tuyau(l, [[x, 2.82, z], [x, 0.05, z]], 0.06, x > 37 ? CUIVRE : PIPE);
      for (const z of [3.6, 9, 14, 20.2]) l.boite([w, 2.55, z - 0.14, e, 3, z + 0.14], { couche: 'beton', couleur: '#6b5646', faces: ['+z', '-z', '-y'] });
      { const b = boiteDe('brancard'), [x0, , z0, x1, h, z1] = b, o = met('#a79a88'); // civière pliante, toile tendue, sangles : vide
        for (const x of [x0 + 0.04, x1 - 0.06]) { l.cylindre([x, h - 0.1, z0], [x, h - 0.1, z1], 0.022, { couche: 'bois', couleur: C.boisClair, cotes: 8 }); for (const [a, c] of [[z0 + 0.2, z1 - 0.35], [z1 - 0.2, z0 + 0.35]]) l.cylindre([x, h - 0.12, a], [x, 0.1, c], 0.014, { couleur: '#8d8a84', cotes: 6 }); for (const z of [z0 + 0.35, z1 - 0.35]) l.cylindre([x - 0.02, 0.07, z], [x + 0.02, 0.07, z], 0.07, uni(C.nuit, { cotes: 10 })); }
        l.boite([x0 + 0.05, h - 0.11, z0 + 0.18, x1 - 0.05, h - 0.09, z1 - 0.18], { couche: 'vinyle', couleur: '#b5a27c', dessous: true, pas: 0.3 }); for (const z of [z0 + 0.6, z1 - 0.6]) { l.boite([x0 + 0.03, h - 0.092, z, x1 - 0.03, h - 0.08, z + 0.05], uni('#6b2a1c')); l.boite([x1 - 0.3, h - 0.08, z - 0.008, x1 - 0.23, h - 0.072, z + 0.058], o); } }
      affiche(l, IMG.slogan, w, 10.8, '+x'); affiche(l, 'affiche2', e, 3, '-x'); affiche(l, 'affiche3', e, 16.4, '-x'); extincteur(l, e, 12.6, '-x'); radiateur(l, e, 8.2, '-x', 1.4); radiateur(l, e, 20.4, '-x', 1.3); decal(IMG.moinsDeux, w, 1.95, 5.6, 1.5, 1.18, '+x');
      for (const [x, z, f] of [[e, 1.4, '-x'], [e, 6.6, '-x'], [e, 13.8, '-x'], [e, 23.4, '-x'], [w, 1, '+x'], [w, 11.4, '+x'], [w, 16.8, '+x'], [w, 20.4, '+x'], [36.2, 24.6, '-z'], [38.2, 0, '+z']]) { coulure(x, 2, z, 0.8, 1.7, f, '#a08068'); decal(IMG.moisi, x, 0.3, z, 1.3, 0.7, f); }
      for (const z of [2.6, 7.8, 13, 18.6, 23]) socle.neon('couloir-est', 37.2, 2.84, z, 1.5, 'z', { mort: z === 13 }); neonPendu('couloir-est', 37.3, 16, 2.4, 3, T); siphon(37.3, 6); siphon(37.2, 19.6);
    }
  }

  function escalierEtAscenseur() {
    { // Volée qui monte dans la lumière
      const l = lot('escalier'); for (let i = 0; i < 9; i++) { const z = 26.2 + i * 0.2; l.boite([36, 0, z, 38.4, (i + 1) * 0.175, i === 8 ? 28 : z + 0.24], { couche: 'beton', couleur: '#a08870', ombre: i % 3 === 0, faces: ['-z', '+y'], pas: 0.4 }); l.boite([36, (i + 1) * 0.175 - 0.03, z - 0.012, 38.4, (i + 1) * 0.175 + 0.002, z + 0.04], uni('#c98a3a', { faces: ['-z', '+y'] })); }
      for (const x of [36.1, 38.3]) { l.cylindre([x, 0.95, 26.1], [x, 2.5, 27.9], 0.025, { couleur: C.brique, cotes: 8 }); l.cylindre([x, 0.95, 26.1], [x, 0, 26.1], 0.02, { couleur: C.brique }); }
      plaque(l, mot('-1', '#3f5a35', '#FFF3D0'), 37.2, 2.35, 28, 0.9, 0.66, '-z', { emis: [0.5, 0.3] }); socle.neon('escalier', 37.2, 2.86, 25.9, 1.3, 'x');
      // Porte rouillée à hublot : la lumière d'en haut y filtre
      socle.mobile('porte-escalier', (q) => { q.boite([0.01, 0.015, -0.04, 1.39, 2.19, 0.04], { couche: 'metal', couleur: '#8a4a30', ombre: false, dessous: true, pas: 0.4 }); for (const s of [[0.08, 0.12, 1.32, 0.95], [0.08, 1.08, 1.32, 2.08]]) for (const f of [1, -1]) { const z = f * 0.05; q.boite([s[0], s[1], Math.min(z, z - f * 0.01), s[2], s[3], Math.max(z, z - f * 0.01)], met('#7a3d28', { pas: 0.4 })); }
        for (const f of [1, -1]) { q.boite([0.42, 1.42, f > 0 ? 0.05 : -0.066, 0.98, 1.88, f > 0 ? 0.066 : -0.05], met('#2f211c')); q.quad(...(f > 0 ? [[0.47, 1.47, 0.068], [0.93, 1.47, 0.068], [0.93, 1.83, 0.068], [0.47, 1.83, 0.068]] : [[0.93, 1.47, -0.068], [0.47, 1.47, -0.068], [0.47, 1.83, -0.068], [0.93, 1.83, -0.068]]), uni('#ffcf86', { emis: [0.75, 0] })); for (let i = 1; i < 4; i++) q.boite([0.47 + i * 0.115 - 0.006, 1.47, f > 0 ? 0.068 : -0.076, 0.47 + i * 0.115 + 0.006, 1.83, f > 0 ? 0.076 : -0.068], met('#2f211c')); } },
        (m, { de, vers, t }) => { const n = (e) => (e === 'ouverte' ? 1 : 0), k = lerp(n(de), n(vers), doux(t)); m.position.set(36.5, 0, 24.75); m.rotation.y = -k * 1.5; });
      socle.interaction('porte-escalier', (q) => { q.boite([-0.09, -0.16, 0, 0.09, 0.14, 0.05], met('#4f3a30')); q.cylindre([0, 0.05, 0.05], [0, 0.05, 0.1], 0.03, { couleur: '#cfa04a', cotes: 8 }); q.boite([-0.16, 0.035, 0.09, 0.02, 0.065, 0.115], met('#cfa04a')); q.cylindre([0, -0.08, 0.05], [0, -0.08, 0.056], 0.026, uni('#120807', { cotes: 10 })); },
        (m, { progression, active, temps, reduit }) => { m.visible = socle.etatMobile('porte-escalier') !== 'ouverte'; m.rotation.y = PI; m.rotation.z = -progression * 0.5 + (active && !reduit ? Math.sin(temps * 11) * 0.03 : 0); }, { position: [37.74, 1.06, 24.7], sonde: [37.6, 1.2, 24.2] });
    }
    { // Ascenseur de service
      const l = lot('cabine'), p = lot('couloir-sud'); for (const z of [22.42, 24.48]) l.cylindre([-2.3, 0.95, z + (z < 23 ? 0.06 : -0.06)], [-0.5, 0.95, z + (z < 23 ? 0.06 : -0.06)], 0.02, { couleur: '#c99a4a', cotes: 8 }); l.quad([-2.39, 1.12, 24.2], [-2.39, 1.12, 22.7], [-2.39, 2.1, 22.7], [-2.39, 2.1, 24.2], { couche: 'miroir', couleur: '#e8dcc4', brillant: 2, pas: 0.4 }); plaque(l, IMG.boutons, -0.75, 1.3, 24.5, 0.2, 0.42, '-z', { epaisseur: 0.02, emis: [0.4, 0] });
      const porteLot = (q) => { const o = { couche: 'metal', couleur: '#7d7468', ombre: false, dessous: true, pas: 0.4 }; q.boite([-0.03, 0.01, 0, 0.0, 2.19, 0.72], o); q.boite([-0.06, 0.01, 0.7, -0.03, 2.19, 1.42], { ...o, couleur: '#6c6358' }); for (const [x, z] of [[0.0, 0.08], [-0.03, 0.8]]) { q.boite([x, 0.15, z, x + 0.012, 2.05, z + 0.54], met('#94897a')); q.boite([x + 0.012, 1.2, z + 0.17, x + 0.02, 1.85, z + 0.37], met('#2f241f')); } q.boite([0.012, 0.85, 0.63, 0.04, 1.15, 0.67], met('#cfc4b0')); };
      socle.mobile('porte-ascenseur', porteLot, (m, { de, vers, t }) => { const n = (e) => (e === 'ouverte' ? 1 : 0), k = lerp(n(de), n(vers), doux(t)); m.position.set(-0.1, 0, 22.79 - k * 1.39); });
      const o = met('#5a5046'); p.boite([0, 0, 22.68, 0.05, 2.34, 22.8], o); p.boite([0, 0, 24.2, 0.05, 2.34, 24.28], o); p.boite([0, 2.22, 22.68, 0.05, 2.34, 24.28], o); for (let i = 0; i < 5; i++) p.boite([0.052, 0.02 + i * 0.09, 22.69, 0.056, 0.07 + i * 0.09, 22.79], uni(i % 2 ? C.nuit : '#F3B14C', { faces: ['+x'] }));
      plaque(p, mot('EN PANNE', '#fff0cc', '#A83225'), 0.0, 1.62, 22.5, 0.3, 0.1, '+x', { epaisseur: 0.01 });
      // Quatre voyants d'étage au-dessus des portes, puis le lecteur
      ['-3', '-2', '-1', '0'].forEach((_, i) => { const z = 23.95 - i * 0.3; p.cylindre([0.05, 2.28, z], [0.07, 2.28, z], 0.04, uni('#2c2320', { cotes: 10 })); socle.voyant([0.1, 2.28, z], () => { const r = socle.contexte.etat?.moteurs?.ascenseur, d = donnees.moteurs.ascenseur.duree; if (socle.etatMobile('porte-ascenseur') === 'ouverte') return i === 1 ? '#5fdc4c' : '#140604'; if (!(r > 0)) return '#1a0704'; return Math.floor((1 - r / d) * 3.999) === 3 - i || (r < d * 0.12 && i === 1) ? '#ffb030' : '#1a0704'; }, 0.24); });
      socle.interaction('ascenseur', (q) => { q.boite([-0.09, -0.17, 0, 0.09, 0.17, 0.05], met('#5b6256')); q.boite([-0.06, -0.12, 0.05, 0.06, -0.06, 0.056], uni('#120807')); q.boite([-0.07, -0.02, 0.05, 0.07, 0.03, 0.054], uni(C.creme)); q.cylindre([0, 0.1, 0.05], [0, 0.1, 0.062], 0.03, uni(C.nuit, { cotes: 10 })); }, (m) => { m.rotation.y = T; }, { position: [0.0, 1.2, 24.42], sonde: [0.6, 1.2, 24] });
      // Le voyant clignote, puis renonce : deux éclats lents toutes les six secondes, jamais plus d'un par seconde
      let clin = 0; vivant.push((dt, { temps }) => { clin = temps; }); socle.voyant([0.1, 1.3, 24.42], () => { if (socle.drapeau('porte')) return '#5fdc4c'; if (socle.drapeau('relais')) return '#ffb030'; if (socle.reduit()) return '#7a1a0a'; const u = clin % 6; return u < 2.4 && u % 1.2 < 0.5 ? '#ff2a14' : '#2a0805'; }, 0.34);
    }
  }

  // --- Objets et repères d'événements ---------------------------------------------------------
  function objetsEtReperes() {
    socle.objet('sifflet', socle.MODELES.sifflet, { y: 0.452, rotation: [0, 0.6, 0] });
    socle.objet('plan', (l) => { l.boite([-0.42, -0.32, 0, 0.42, 0.32, 0.012], uni(C.creme, { par: { '+z': { region: IMG.plan, couleur: '#ffffff' } } })); for (const x of [-0.38, 0.38]) l.sphere([x, 0.28, 0.016], 0.016, { couche: 'uni', couleur: C.brique, cotes: 6 }); }, { dx: 0.035, rotation: [0, -T, 0], sonde: [37.8, 1.5, 10.8] });
    socle.objet('burette', socle.MODELES.burette, { poses: { pharmacie: { y: 1.165, dz: 0.2, rotation: [0, 2.6, 0], echelle: 1.15, sonde: [34.3, 1.3, 14.9] }, bureau: { y: 0.802, dz: -0.25, rotation: [0, 0.7, 0], echelle: 1.15 } } });
    socle.objet('courroie', socle.MODELES.courroie, { poses: { lavabos: { y: 0.9, dz: 0.1, dx: 0, rotation: [0, 0.2, 0], echelle: 1.15 }, 'lit-camp': { y: 0.485, dz: 0.35, rotation: [0, 0.6, 0], echelle: 1.15 } } });
    // Carnet du gardien, posé dans la lumière
    socle.interaction('note-gardien', (l) => { l.boite([-0.2, 0, -0.14, 0.2, 0.02, 0.14], uni('#7a2119')); l.quad([-0.18, 0.024, 0.12], [0.18, 0.024, 0.12], [0.18, 0.024, -0.12], [-0.18, 0.024, -0.12], { region: IMG.carnet }); l.cylindre([0.1, 0.035, 0.1], [0.2, 0.035, -0.06], 0.007, uni(C.orange, { cotes: 6 })); }, (m) => { m.rotation.y = 0.12; }, { position: [30.55, 0.8, 16.68], sonde: [30.6, 1.2, 16.9] });

    // Robinet qui goutte : une goutte grossit, tombe, recommence
    socle.repere('lavabos', (l) => l.sphere([0, 0, 0], 0.02, { couche: 'uni', couleur: '#d8e4dc', cotes: 7 }), (m, actif, { temps, reduit }) => { const u = (temps % 1.6) / 1.6, chute = borne((u - 0.62) / 0.16); m.visible = actif && chute < 1; m.scale.setScalar(reduit ? 0.8 : u < 0.62 ? 0.3 + u : 0.9); m.position.y = 0.985 - (reduit ? 0 : chute * chute * 0.25); }, { position: [29.65, 0.985, 6.68], halo: [29.65, 1.12, 6.55], sonde: [29.7, 1.2, 6.2] });
    // Registre des blessés, ouvert sur une tablette
    { const l = lot('infirmerie'); l.boite([34.68, 1.14, 14.86, 35.16, 1.165, 15.2], boi('#a5703c')); l.boite([34.7, 0.9, 15.05, 34.73, 1.14, 15.1], met('#5a4a40')); l.boite([35.1, 0.9, 15.05, 35.13, 1.14, 15.1], met('#5a4a40')); }
    socle.repere('pharmacie', (l) => { l.boite([-0.23, 0, -0.15, 0.23, 0.025, 0.15], uni('#7a2119')); l.quad([-0.21, 0.03, 0.135], [0.21, 0.03, 0.135], [0.21, 0.03, -0.135], [-0.21, 0.03, -0.135], { region: IMG.registre }); }, (m) => { m.rotation.set(0.18, PI, 0, 'YXZ'); }, { position: [34.92, 1.2, 15.0], halo: [34.92, 1.38, 14.95], sonde: [34.9, 1.4, 14.6] });
    // Magnétophone à bandes : les bobines tournent
    { const corps = (l) => { l.boite([-0.27, 0, -0.2, 0.27, 0.13, 0.2], met('#8a5236', { couche: 'bois' })); l.boite([-0.26, 0.13, -0.19, 0.26, 0.145, 0.19], met('#a79a88')); l.boite([-0.08, 0.145, 0.06, 0.08, 0.18, 0.13], met('#3a2c28')); for (let i = 0; i < 5; i++) l.boite([-0.16 + i * 0.07, 0.145, 0.145, -0.11 + i * 0.07, 0.165, 0.18], uni(i === 1 ? '#d23a26' : C.creme)); };
      socle.repere('magnetophone', corps, (m) => { m.rotation.y = PI; }, { position: [32.1, 0.8, 20.25], halo: [32.1, 1.08, 20.2], sonde: [32.1, 1.3, 19.8] });
      const bobines = [-0.13, 0.13].map((x) => { const l = socle.nouveauLot(); l.cylindre([0, 0, 0], [0, 0.012, 0], 0.115, { couche: 'uni', couleur: '#5a2a1c', cotes: 18 }); l.cylindre([0, 0.012, 0], [0, 0.02, 0], 0.035, { couche: 'uni', couleur: '#d8c8a4', cotes: 10 }); for (let i = 0; i < 3; i++) l.avec(rot(0, 0, i * 2 * PI / 3, 0.013), () => l.boite([0.035, 0, -0.018, 0.105, 0.004, 0.018], uni('#cfc4b0'))); const m = socle.ajouterMaillage(l, { eclairage: 'sonde', p: [32.1, 1.3, 19.8], ombre: false }); m.position.set(32.1 + x, 0.95, 20.3); return m; });
      const tourne = () => { const e = socle.contexte.etat, a = (t) => (t || []).some((q) => (q?.id ?? q) === 'magnetophone'); return a(e?.evenementsTires) && !a(e?.evenementsJoues); };
      let v = 0; vivant.push((dt, { reduit }) => { v = tourne() ? (reduit ? 0.5 : 1.6) : 0; for (const b of bobines) b.rotation.y -= dt * v; }); socle.voyant([32.28, 1.0, 20.08], () => (v ? '#ff2a14' : '#240805'), 0.26); }
    // Fiches derrière la grille : la vôtre est sur le dessus de la pile
    { const l = lot('chaufferie'); l.boite([6.85, 0.42, 4.1, 7.35, 0.46, 4.42], met('#4a3c35')); l.boite([6.9, 0, 4.3, 6.94, 0.42, 4.34], met('#4a3c35')); l.boite([7.27, 0, 4.3, 7.31, 0.42, 4.34], met('#4a3c35')); for (let i = 0; i < 26; i++) l.avec(rot(7.1, 4.26, (H() - 0.5) * 0.35, 0.46 + i * 0.011), () => l.boite([-0.17, 0, -0.11, 0.17, 0.009, 0.11], uni(i % 3 ? '#d8c49a' : '#b89a6c'))); }
    socle.repere('chaudiere', (l) => { l.quad([-0.19, 0, 0.125], [0.19, 0, 0.125], [0.19, 0, -0.125], [-0.19, 0, -0.125], { region: IMG.fiche }); l.quad([-0.19, -0.004, -0.125], [0.19, -0.004, -0.125], [0.19, -0.004, 0.125], [-0.19, -0.004, 0.125], uni('#d8c49a')); }, (m, actif, { temps, reduit }) => { m.rotation.set(0.28 + (actif && !reduit ? Math.sin(temps * 1.7) * 0.05 : 0), 0.15, 0); }, { position: [7.1, 0.81, 4.27], halo: [7.1, 1, 4.4], sonde: [7, 1.1, 4.8] });
    // Craie posée sur le rebord du tableau d'appel
    socle.repere('registre', (l) => { l.cylindre([-0.05, 0.015, 0], [0.05, 0.015, 0], 0.014, uni('#fff6e0', { cotes: 8 })); }, null, { position: [17.95, 0.84, 9.98], halo: [17.95, 1.02, 10.05], sonde: [17.6, 1.4, 10.4] });

    // Guichet de Jacques : table pliante, lampe sous le menton, chaussettes roulées et rayées
    socle.mobile('jacques-chaussettes', (l) => {
      const x0 = 17.5, x1 = 17.88; l.boite([x0, 0.72, 22.42, x1, 0.77, 24.48], boi('#b98a52', { dessous: true, pas: 0.4 })); l.boite([x0 - 0.012, 0.36, 22.5, x0, 0.72, 24.4], uni(C.brique, { par: { '-x': { region: IMG.pertes, couleur: '#ffffff' } } }));
      for (const z of [22.6, 24.26]) for (const x of [x0 + 0.03, x1 - 0.07]) l.boite([x, 0, z, x + 0.04, 0.72, z + 0.04], met(C.petrole));
      for (let i = 0; i < 40; i++) { const x = x0 + 0.06 + (i % 4) * 0.085, z = 22.56 + Math.floor(i / 4) * 0.19, c = ['#efe0be', C.brique, C.clair, C.petroleClair][(i * 7) % 4]; l.sphere([x, 0.805, z], 0.038, { couche: 'uni', couleur: c, cotes: 7 }); }
      l.cylindre([17.7, 0.77, 23.75], [17.7, 0.95, 23.75], 0.05, { couche: 'uni', couleur: '#ffcf86', emis: [-0.9, 0], cotes: 10 }); l.cylindre([17.7, 0.95, 23.75], [17.7, 1.0, 23.75], 0.055, { couleur: C.petrole, cotes: 10 });
    }, (m, { vers }) => { m.visible = vers === 'present'; });
  }

  // --- Eau, crasse ------------------------------------------------------------------------------
  function solMouille() {
    const s = socle.lotSol(), teinteSol = { carrelage: '#7a5c44', beton: '#4a3a30', metal: '#3a2c26', parquet: '#6a4630' };
    // Flaque : le même sol, assombri et verni, découpé en bandes
    for (const [x, z, rx, rz] of [[12, 1.7, 1.1, 0.9], [15.8, 2.2, 1.5, 0.5], [17.6, 5.6, 1.7, 0.7], [20.6, 3.4, 0.9, 1.3], [12.4, 5.4, 1.2, 0.8], [26.2, 3.9, 1.1, 0.7], [30.2, 5.6, 1.6, 0.55], [34, 3.6, 0.9, 0.8], [14.8, 8.4, 1.2, 0.6], [25, 8.7, 1, 0.5], [3.2, 8.4, 0.9, 0.5], [31.5, 8.4, 0.9, 0.45], [8.9, 14.2, 0.9, 0.7], [18.3, 14.4, 1.2, 0.6], [15.9, 17.7, 0.8, 0.6], [2.4, 17.5, 0.9, 0.5], [22.6, 17.6, 1, 0.5], [16.6, 11.1, 1.1, 0.5], [6, 23.3, 1, 0.55], [15.5, 23.2, 1.2, 0.5], [22.8, 23.6, 1, 0.5], [30, 23.4, 1.1, 0.5], [37.1, 4.8, 0.6, 1.3], [37.4, 11.6, 0.6, 1.1], [37.1, 20.6, 0.6, 1.2], [37.3, 23.6, 0.7, 0.6], [3.2, 5.2, 0.9, 0.6]]) {
      const sol = socle.zone(x, 0.1, z).sol, n = 14, g = H() * 9, bord = (t, c) => Math.sqrt(Math.max(0, 1 - t * t)) * (0.85 + 0.2 * Math.sin(t * 3 + g + c) + 0.05 * Math.sin(t * 7 + g * 2 - c)), n0 = s.n;
      for (let i = 0; i < n; i++) { const a = -Math.cos(PI * i / n), b = -Math.cos(PI * (i + 1) / n); s.quad([x - rx * bord(b, 0), 0.0045, z + b * rz], [x + rx * bord(b, 2) + 0.004, 0.0045, z + b * rz], [x + rx * bord(a, 2) + 0.004, 0.0045, z + a * rz], [x - rx * bord(a, 0), 0.0045, z + a * rz], { couche: sol, couleur: teinteSol[sol] || '#5a4636', brillant: 1, bord: false, normale: [0, 1, 0], pas: 0.6 }); }
      const e = { carrelage: 2, beton: 4, metal: 2, parquet: 3.2 }[sol] || 2; for (let i = n0; i < s.n; i++) { s.uv[i * 2] = s.pos[i * 3] / e; s.uv[i * 2 + 1] = s.pos[i * 3 + 2] / e; }
    }
  }

  // Saleté par sommet : grandes taches, pied des murs et angles noircis. Rien ne coûte pendant le jeu.
  function patine() {
    const f = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
    const bruit = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = doux(x - i), v = doux(y - j), w = doux(z - k), m = (a) => lerp(lerp(f(i, j, a), f(i + 1, j, a), u), lerp(f(i, j + 1, a), f(i + 1, j + 1, a), u), v); return lerp(m(k), m(k + 1), w); };
    for (const l of [socle.lotSol(), ...donnees.zones.map((z) => lot(z.id))]) for (let i = 0; i < l.n; i++) {
      if (l.emis[i * 2] || l.emis[i * 2 + 1]) continue;
      const x = l.pos[i * 3], y = l.pos[i * 3 + 1], z = l.pos[i * 3 + 2], mur = Math.abs(l.nor[i * 3 + 1]) < 0.5;
      let k = 0.60 + 0.62 * (0.65 * bruit(x * 0.8 + 7, y * 0.7, z * 0.8) + 0.35 * bruit(x * 2.3, y * 1.4 + 3, z * 2.3));
      if (mur) k *= 0.62 + 0.38 * borne(y / 0.55);
      const t = borne((0.95 - k) * 0.55); l.cou[i * 4] *= k; l.cou[i * 4 + 1] *= k * (1 - 0.22 * t); l.cou[i * 4 + 2] *= k * (1 - 0.4 * t);
    }
  }
}

// Matières peintes du gymnase. Tout est dessiné par code, dans un tableau de textures :
// le décor fixe d'une zone tient ainsi dans un seul appel de dessin.
import * as THREE from 'three';

const S = 1024;
export const COUCHES = {
  beton: 0, parquet: 1, bois: 2, metal: 3, vinyle: 4, carrelage: 5,
  affiches: 6, signes: 7, divers: 8, jardin: 9, plafond: 10, uni: 11,
};
// Mètres couverts par une répétition de chaque matière.
export const PAS = { beton: 4, parquet: 3.2, bois: 1.6, metal: 2, vinyle: 2, carrelage: 2, plafond: 3, uni: 1 };

// Zones des couches « planches » : [x, y, largeur, hauteur] en pixels.
export const REGIONS = {
  affiche1: ['affiches', 4, 4, 244, 376], affiche2: ['affiches', 260, 4, 244, 376],
  affiche3: ['affiches', 516, 4, 244, 376], affiche4: ['affiches', 772, 4, 244, 376],
  casier: ['affiches', 4, 396, 184, 496], distributeur: ['affiches', 200, 396, 264, 504],
  porte: ['affiches', 476, 396, 240, 528], porteCF: ['affiches', 728, 396, 288, 396],
  mixte: ['affiches', 728, 804, 288, 200],
  vestiaires: ['signes', 4, 4, 504, 120], reserve: ['signes', 516, 4, 504, 120],
  terrain: ['signes', 4, 132, 504, 120], couloir: ['signes', 516, 132, 504, 120],
  jardinPlaque: ['signes', 4, 260, 504, 88], coachs: ['signes', 516, 260, 504, 88],
  service: ['signes', 4, 356, 504, 88], issue: ['signes', 516, 356, 504, 88],
  disjoncteur: ['signes', 4, 452, 248, 344], plan: ['signes', 260, 452, 372, 280],
  trouves: ['signes', 640, 452, 380, 248], chrono: ['signes', 4, 804, 372, 212],
  dossard: ['signes', 384, 740, 248, 276], panne: ['signes', 640, 708, 248, 104],
  passage: ['signes', 640, 820, 380, 92], fleche: ['signes', 896, 708, 124, 104],
  micro: ['signes', 640, 920, 380, 92],
  moinsTrois: ['divers', 4, 4, 504, 504], tableau: ['divers', 516, 4, 504, 248],
  filet: ['divers', 516, 260, 248, 248], ballon: ['divers', 772, 260, 248, 248],
  planche: ['divers', 4, 516, 504, 344], telephone: ['divers', 516, 516, 180, 248],
  carton: ['divers', 704, 516, 316, 248], medaillon: ['divers', 516, 772, 248, 248],
  bouton: ['divers', 772, 772, 124, 124], escalier: ['divers', 904, 772, 116, 248],
  jardin1: ['jardin', 0, 0, 1024, 508], jardin2: ['jardin', 0, 516, 1024, 508],
};

export function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POLICE = '"Arial Black", "Franklin Gothic Heavy", Impact, "Liberation Sans", "DejaVu Sans", sans-serif';

function toile() {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  return c.getContext('2d', { willReadFrequently: true });
}

// Dessine en débordant proprement d'un bord à l'autre, pour que la matière se répète.
function tuile(g, x, y, r, dessin) {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
    if (x + dx + r < 0 || x + dx - r > S || y + dy + r < 0 || y + dy - r > S) continue;
    g.save(); g.translate(x + dx, y + dy); dessin(g); g.restore();
  }
}

function coups(g, h, n, couleurs, lMin, lMax, epMin, epMax, alpha, angle = 0, ecart = Math.PI) {
  for (let i = 0; i < n; i++) {
    const l = lMin + h() * (lMax - lMin), e = epMin + h() * (epMax - epMin), a = angle + (h() - 0.5) * ecart;
    const c = couleurs[Math.floor(h() * couleurs.length)], b = (h() - 0.5) * l * 0.35, al = alpha * (0.4 + h() * 0.6);
    tuile(g, h() * S, h() * S, l, (k) => {
      k.rotate(a); k.globalAlpha = al; k.strokeStyle = c; k.lineWidth = e; k.lineCap = 'round';
      k.beginPath(); k.moveTo(-l / 2, 0); k.quadraticCurveTo(0, b, l / 2, 0); k.stroke();
    });
  }
  g.globalAlpha = 1;
}

function taches(g, h, n, couleur, rMin, rMax, alpha) {
  for (let i = 0; i < n; i++) {
    const r = rMin + h() * h() * (rMax - rMin), al = alpha * (0.3 + h() * 0.7);
    tuile(g, h() * S, h() * S, r * 1.4, (k) => {
      k.scale(1, 0.6 + 0.4 * ((i % 5) / 4)); k.globalAlpha = al;
      const d = k.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, couleur); d.addColorStop(0.65, couleur); d.addColorStop(1, `${couleur}00`);
      k.fillStyle = d; k.beginPath(); k.arc(0, 0, r, 0, 7); k.fill();
    });
  }
  g.globalAlpha = 1;
}

function grain(g, h, force, x = 0, y = 0, l = S, ha = S) {
  const im = g.getImageData(x, y, l, ha), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (h() - 0.5) * force;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(im, x, y);
}

function beton(g, h) {
  g.fillStyle = '#d6d0c6'; g.fillRect(0, 0, S, S);
  coups(g, h, 520, ['#ebe6da', '#c2bbb0', '#b5aca0', '#e2dbcd', '#ccbfae'], 60, 260, 14, 50, 0.2, Math.PI / 2, 1.2);
  coups(g, h, 700, ['#a3998c', '#f2ecdf', '#b3a797'], 10, 60, 2, 8, 0.2, Math.PI / 2, 2.2);
  // Coulures
  for (let i = 0; i < 46; i++) {
    const x = h() * S, y = h() * S, l = 120 + h() * 420, e = 3 + h() * 13, c = h() < 0.35 ? '#7d5136' : '#8a7f73', al = 0.10 + h() * 0.13;
    tuile(g, x, y, l, (k) => {
      const d = k.createLinearGradient(0, 0, 0, l);
      d.addColorStop(0, `${c}00`); d.addColorStop(0.1, c); d.addColorStop(1, `${c}00`);
      k.fillStyle = d; k.globalAlpha = al;
      k.beginPath(); k.moveTo(-e / 2, 0); k.lineTo(e / 2, 0); k.lineTo(e * 0.15, l); k.lineTo(-e * 0.15, l); k.fill();
    });
  }
  g.globalAlpha = 1;
  // Joints de coffrage, tous les 2 m, et trous de banches
  for (const p of [0, S / 2]) {
    g.fillStyle = 'rgba(80,58,46,.55)'; g.fillRect(p, 0, 4, S); g.fillRect(0, p + 256, S, 3);
    g.fillStyle = 'rgba(255,250,235,.4)'; g.fillRect(p + 4, 0, 3, S); g.fillRect(0, p + 259, S, 2);
    for (const q of [60, 452, 572, 964]) {
      g.fillStyle = 'rgba(92,68,54,.5)'; g.beginPath(); g.arc(p + 90, q, 5, 0, 7); g.closePath(); g.arc(p + 420, q, 5, 0, 7); g.fill();
    }
  }
  taches(g, h, 300, '#6e6257', 1, 4, 0.3);
  taches(g, h, 160, '#fff8e8', 1, 5, 0.5);
  grain(g, h, 20);
}

function parquet(g, h) {
  const rangs = 32, H = S / rangs;
  const tons = ['#c27238', '#b8652f', '#cc7e42', '#ad5a28', '#c06d34', '#a9552a', '#d0874a'];
  for (let r = 0; r < rangs; r++) {
    let x = -h() * 400; const debut = x;
    while (x < debut + S - 1) {
      let l = 230 + h() * 300;
      if (x + l > debut + S - 150) l = debut + S - x;
      const ton = tons[Math.floor(h() * tons.length)], y = r * H, sg = h() * 1e6;
      for (const dx of [0, S]) {
        const k = hasard(sg);
        g.save(); g.beginPath(); g.rect(x + dx, y, l, H); g.clip();
        g.fillStyle = ton; g.fillRect(x + dx, y, l, H);
        for (let i = 0; i < 13; i++) {
          g.strokeStyle = k() < 0.55 ? 'rgba(84,32,16,.24)' : 'rgba(255,196,120,.20)';
          g.lineWidth = 0.8 + k() * 2.6;
          const yy = y + k() * H, o = (k() - 0.5) * 9;
          g.beginPath(); g.moveTo(x + dx, yy); g.bezierCurveTo(x + dx + l * 0.3, yy + o, x + dx + l * 0.6, yy - o, x + dx + l, yy + o * 0.4); g.stroke();
        }
        if (k() < 0.22) { g.fillStyle = 'rgba(70,26,12,.4)'; g.beginPath(); g.ellipse(x + dx + l * k(), y + H * (0.3 + k() * 0.4), 9, 4, 0, 0, 7); g.fill(); }
        g.restore();
        g.fillStyle = 'rgba(52,18,10,.8)'; g.fillRect(x + dx, y, 2.4, H);
      }
      x += l;
    }
    g.fillStyle = 'rgba(52,18,10,.72)'; g.fillRect(0, r * H, S, 2.4);
    g.fillStyle = 'rgba(255,205,140,.26)'; g.fillRect(0, r * H + 2.6, S, 2);
  }
  coups(g, h, 90, ['#ffe0b0', '#5a2614'], 30, 200, 1, 2.4, 0.22, 0.2, 2.6);
  grain(g, h, 14);
}

function bois(g, h) {
  g.fillStyle = '#e3cfae'; g.fillRect(0, 0, S, S);
  coups(g, h, 260, ['#f3e4c6', '#c9ad84', '#b9966b'], 200, 620, 8, 30, 0.3, 0, 0.03);
  coups(g, h, 620, ['#8a5f3c', '#fff1d4', '#a57850'], 120, 600, 1, 4, 0.4, 0, 0.04);
  for (let i = 0; i < 9; i++) tuile(g, h() * S, h() * S, 60, (k) => {
    k.strokeStyle = 'rgba(104,64,36,.45)'; k.lineWidth = 2.5;
    for (let r = 5; r < 30; r += 7) { k.beginPath(); k.ellipse(0, 0, r * 2, r * 0.7, 0, 0, 7); k.stroke(); }
  });
  taches(g, h, 60, '#7c5030', 2, 9, 0.3);
  grain(g, h, 14);
}

function metal(g, h) {
  g.fillStyle = '#d9d5cd'; g.fillRect(0, 0, S, S);
  coups(g, h, 260, ['#eeebe3', '#c0bab0', '#cac2b4'], 80, 320, 14, 60, 0.2, 0.9, 1);
  coups(g, h, 160, ['#fffaf0', '#8f857a'], 20, 120, 1, 2.4, 0.4, 0.4, 2.4);
  for (let i = 0; i < 60; i++) {
    const r = 2 + h() * h() * 13;
    tuile(g, h() * S, h() * S, r * 2, (k) => {
      k.fillStyle = '#7b4a30'; k.globalAlpha = 0.55; k.beginPath(); k.ellipse(0, 0, r, r * 0.6, h() * 3, 0, 7); k.fill();
    });
  }
  grain(g, h, 12);
}

function vinyle(g, h) {
  g.fillStyle = '#d2cec8'; g.fillRect(0, 0, S, S);
  coups(g, h, 300, ['#e9e5de', '#b7b1a9', '#c5beb4'], 60, 280, 16, 70, 0.22, 0.4, 2.6);
  coups(g, h, 220, ['#8b837b', '#f7f3ea'], 16, 90, 1, 3, 0.42, 0, 6);
  for (const y of [0, S / 2]) {
    g.fillStyle = 'rgba(50,34,30,.6)'; g.fillRect(0, y, S, 5);
    g.fillStyle = 'rgba(255,255,245,.45)';
    for (let x = 0; x < S; x += 32) g.fillRect(x + 6, y + 14, 18, 3);
  }
  grain(g, h, 14);
}

function carrelage(g, h) {
  const n = 10, c = S / n, tons = ['#d8c4a0', '#cfb890', '#dfcdab', '#c8b088', '#d3bd98'];
  g.fillStyle = '#6f5a48'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * c, y = j * c;
    g.fillStyle = (i + j) % 5 === 0 && h() < 0.5 ? '#a9714c' : tons[Math.floor(h() * tons.length)];
    g.fillRect(x + 3, y + 3, c - 6, c - 6);
    g.fillStyle = 'rgba(255,246,222,.35)'; g.fillRect(x + 3, y + 3, c - 6, 3); g.fillRect(x + 3, y + 3, 3, c - 6);
    g.fillStyle = 'rgba(70,40,26,.3)'; g.fillRect(x + 3, y + c - 6, c - 6, 3);
    if (h() < 0.07) {
      g.strokeStyle = 'rgba(70,44,32,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, y + h() * c);
      g.lineTo(x + c * 0.5, y + h() * c); g.lineTo(x + c - 5, y + h() * c); g.stroke();
    }
  }
  coups(g, h, 260, ['#8a6d53', '#f5e6c8', '#a88b6c'], 60, 260, 10, 50, 0.13);
  taches(g, h, 160, '#5b4030', 1, 7, 0.4);
  grain(g, h, 14);
}

function plafond(g, h) {
  g.fillStyle = '#b9a894'; g.fillRect(0, 0, S, S);
  const n = 8, H = S / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${h() < 0.5 ? '70,40,26' : '235,210,170'},${0.06 + h() * 0.14})`; g.fillRect(0, i * H, S, H);
    g.fillStyle = 'rgba(40,18,12,.7)'; g.fillRect(0, i * H, S, 6);
  }
  coups(g, h, 380, ['#8d745f', '#d6c4ab', '#6f5644'], 80, 420, 2, 12, 0.3, 0, 0.05);
  taches(g, h, 14, '#5e4030', 30, 120, 0.25);
  grain(g, h, 16);
}

function uni(g, h) {
  g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, S, S);
  coups(g, h, 300, ['#f6f2ea', '#cfc9bf'], 60, 260, 16, 60, 0.18);
  grain(g, h, 12);
}

// --- Planches : affiches, signalétique, objets ---------------------------------------

function dans(g, nom, dessin) {
  const [, x, y, l, h] = REGIONS[nom];
  g.save(); g.translate(x, y); g.beginPath(); g.rect(-2, -2, l + 4, h + 4); g.clip(); dessin(g, l, h); g.restore();
}
function aplat(g, c, x, y, l, h) { g.fillStyle = c; g.fillRect(x, y, l, h); }
function disque(g, c, x, y, r) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function forme(g, c, pts) { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
function texte(g, t, x, y, taille, lMax, c, align = 'center') {
  g.fillStyle = c; g.textAlign = align; g.textBaseline = 'middle';
  let s = taille; g.font = `900 ${s}px ${POLICE}`;
  while (g.measureText(t).width > lMax && s > 8) { s -= 1; g.font = `900 ${s}px ${POLICE}`; }
  g.fillText(t, x, y);
}
function usure(g, h, l, ha, n = 60) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = h() < 0.5 ? 'rgba(255,240,205,.16)' : 'rgba(60,24,14,.16)';
    g.save(); g.translate(h() * l, h() * ha); g.rotate(h() * 3); g.fillRect(0, 0, 8 + h() * l * 0.2, 1 + h() * 5); g.restore();
  }
}
function arcs(g, x, y, r0, ep, cs, a0, a1) {
  cs.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = ep + 1; g.beginPath(); g.arc(x, y, r0 - i * ep, a0, a1); g.stroke(); });
}

function affiches(g, h) {
  aplat(g, '#54201B', 0, 0, S, S);
  const cadre = (k, l, ha, fond) => { aplat(k, '#f3e2bd', -2, -2, l + 4, ha + 4); aplat(k, fond, 12, 12, l - 24, ha - 24); k.beginPath(); k.rect(12, 12, l - 24, ha - 24); k.clip(); };
  dans(g, 'affiche1', (k, l, ha) => { // ballon et soleil
    cadre(k, l, ha, '#D95A24'); disque(k, '#F49A3C', l / 2, 150, 96); disque(k, '#FFD27A', l / 2, 150, 66);
    forme(k, '#A83225', [[0, 250], [l, 190], [l, ha], [0, ha]]); forme(k, '#54201B', [[0, 310], [l, 262], [l, ha], [0, ha]]);
    disque(k, '#A83225', l / 2, 150, 44); k.strokeStyle = '#271411'; k.lineWidth = 5;
    k.beginPath(); k.arc(l / 2, 150, 44, 0, 7); k.moveTo(l / 2 - 44, 150); k.lineTo(l / 2 + 44, 150); k.moveTo(l / 2, 106); k.lineTo(l / 2, 194); k.stroke();
    k.beginPath(); k.arc(l / 2 - 56, 150, 36, -0.9, 0.9); k.stroke(); k.beginPath(); k.arc(l / 2 + 56, 150, 36, 2.25, 4.05); k.stroke();
    usure(k, h, l, ha);
  });
  dans(g, 'affiche2', (k, l, ha) => { // haltère
    cadre(k, l, ha, '#e9c583'); arcs(k, l / 2, ha + 20, 260, 34, ['#A83225', '#D95A24', '#F49A3C', '#FFD27A'], 3.1, 6.4);
    k.save(); k.translate(l / 2, 150); k.rotate(-0.5); aplat(k, '#271411', -90, -8, 180, 16);
    for (const s of [-1, 1]) { aplat(k, '#34424A', s * 62 - 13, -52, 26, 104); aplat(k, '#271411', s * 88 - 10, -36, 20, 72); } k.restore();
    usure(k, h, l, ha);
  });
  dans(g, 'affiche3', (k, l, ha) => { // piste
    cadre(k, l, ha, '#34424A'); disque(k, '#F3D7A0', 176, 86, 44);
    ['#A83225', '#D95A24', '#F49A3C', '#F3D7A0'].forEach((c, i) => {
      k.strokeStyle = c; k.lineWidth = 25; k.beginPath(); k.moveTo(24 + i * 26, ha); k.bezierCurveTo(30 + i * 26, 210, 120 + i * 26, 230, 150 + i * 26, 0); k.stroke();
    });
    usure(k, h, l, ha);
  });
  dans(g, 'affiche4', (k, l, ha) => { // anneaux et formes
    cadre(k, l, ha, '#75805B'); forme(k, '#F3D7A0', [[12, 12], [l, 12], [12, 230]]); forme(k, '#A83225', [[l, ha], [l, 170], [40, ha]]);
    k.lineWidth = 13; k.strokeStyle = '#271411'; k.beginPath(); k.arc(88, 196, 38, 0, 7); k.stroke();
    k.beginPath(); k.arc(160, 196, 38, 0, 7); k.stroke(); k.lineWidth = 6; k.beginPath(); k.moveTo(88, 0); k.lineTo(88, 158); k.moveTo(160, 0); k.lineTo(160, 158); k.stroke();
    usure(k, h, l, ha);
  });
  dans(g, 'casier', (k, l, ha) => {
    aplat(k, '#c4512a', -2, -2, l + 4, ha + 4); aplat(k, '#d8683a', 10, 8, l - 20, ha - 18);
    k.strokeStyle = '#54201B'; k.lineWidth = 5; k.strokeRect(8, 7, l - 16, ha - 16);
    for (let i = 0; i < 6; i++) { aplat(k, '#54201B', 48, 44 + i * 15, l - 96, 7); aplat(k, '#F49A3C', 48, 51 + i * 15, l - 96, 2); aplat(k, '#54201B', 48, 390 + i * 15, l - 96, 7); }
    aplat(k, '#271411', l - 44, 226, 17, 56); aplat(k, '#d8d0c0', l - 41, 232, 11, 28); aplat(k, '#F3D7A0', 60, 158, l - 120, 30); usure(k, h, l, ha, 80);
  });
  dans(g, 'distributeur', (k, l, ha) => {
    aplat(k, '#A83225', -2, -2, l + 4, ha + 4); aplat(k, '#F3D7A0', 14, 14, l - 28, 62);
    arcs(k, l / 2, 108, 88, 12, ['#A83225', '#D95A24', '#F49A3C'], 3.3, 6.1);
    aplat(k, '#271411', 14, 90, 176, 300); aplat(k, '#4d6a62', 22, 98, 160, 284);
    for (let r = 0; r < 4; r++) {
      aplat(k, '#271411', 22, 158 + r * 70, 160, 8);
      for (let c = 0; c < 4; c++) {
        k.strokeStyle = '#cfc4ae'; k.lineWidth = 3; k.beginPath(); k.ellipse(42 + c * 40, 146 + r * 70, 14, 9, 0, 0, 7); k.stroke();
      }
    }
    aplat(k, '#D95A24', 110, 186, 24, 40); aplat(k, '#FFE8BD', 114, 176, 16, 12); // la gourde
    aplat(k, '#271411', 202, 96, 48, 130); aplat(k, '#8B7663', 208, 104, 36, 40);
    for (let i = 0; i < 9; i++) aplat(k, '#F3D7A0', 209 + (i % 3) * 13, 156 + Math.floor(i / 3) * 18, 9, 12);
    aplat(k, '#271411', 26, 414, 156, 62); aplat(k, '#54201B', 34, 422, 140, 28); aplat(k, '#d8d0c0', 214, 246, 24, 6); usure(k, h, l, ha, 50);
  });
  const porte = (k, l, ha, a, b) => {
    aplat(k, a, -2, -2, l + 4, ha + 4); aplat(k, b, 12, 12, l - 24, ha - 18); k.strokeStyle = '#1d2529'; k.lineWidth = 5; k.strokeRect(10, 10, l - 20, ha - 14);
  };
  dans(g, 'porte', (k, l, ha) => {
    porte(k, l, ha, '#2b373e', '#3c4c55'); aplat(k, '#1d2529', 66, 62, l - 132, 150); aplat(k, '#d9a259', 74, 70, l - 148, 134); aplat(k, '#1d2529', l / 2 - 3, 70, 6, 134);
    aplat(k, '#2b373e', 40, ha - 120, l - 80, 70); aplat(k, '#d8c8a4', 24, 276, 14, 56); aplat(k, '#d8c8a4', 24, 296, 46, 10); usure(k, h, l, ha, 90);
  });
  dans(g, 'porteCF', (k, l, ha) => {
    porte(k, l, ha, '#7a2119', '#a83225');
    for (let i = -4; i < 14; i++) forme(k, i % 2 ? '#271411' : '#F3B14C', [[i * 40, ha - 70], [i * 40 + 40, ha - 70], [i * 40 + 10, ha - 24], [i * 40 - 30, ha - 24]]);
    aplat(k, '#54201B', 30, 150, l - 60, 40); aplat(k, '#d8c8a4', 36, 160, l - 72, 14);
    texte(k, 'COUPE-FEU', l / 2, 66, 40, l - 60, '#F3D7A0'); usure(k, h, l, ha, 110);
  });
  dans(g, 'mixte', (k, l, ha) => { // tableau de marque plié : bandes neutres
    aplat(k, '#F3D7A0', -2, -2, l + 4, ha + 4); ['#A83225', '#D95A24', '#F49A3C'].forEach((c, i) => aplat(k, c, 0, 60 + i * 28, l, 28)); usure(k, h, l, ha, 40);
  });
}

function signes(g, h) {
  aplat(g, '#271411', 0, 0, S, S);
  const plaque = (nom, t, fond, encre, taille = 62) => dans(g, nom, (k, l, ha) => {
    aplat(k, fond, -2, -2, l + 4, ha + 4); k.strokeStyle = encre; k.lineWidth = 5; k.strokeRect(9, 9, l - 18, ha - 18);
    for (const x of [20, l - 20]) disque(k, '#8B7663', x, ha / 2, 5);
    texte(k, t, l / 2, ha / 2 + 3, taille, l - 64, encre); usure(k, h, l, ha, 26);
  });
  plaque('vestiaires', 'VESTIAIRES -2', '#F3D7A0', '#7a2119'); plaque('reserve', 'RÉSERVE', '#A83225', '#FFE8BD');
  plaque('terrain', 'TERRAIN -3', '#F3D7A0', '#7a2119'); plaque('couloir', 'COULOIR', '#34424A', '#FFE8BD');
  plaque('jardinPlaque', 'VUE SUR JARDIN (PEINTE)', '#F3D7A0', '#271411', 44); plaque('coachs', 'COACHS', '#34424A', '#FFE8BD', 54);
  plaque('service', 'SERVICE', '#34424A', '#FFE8BD', 54); plaque('issue', 'SORTIE', '#4d6a3c', '#FFF3D0', 58);
  dans(g, 'disjoncteur', (k, l, ha) => {
    aplat(k, '#6d7466', -2, -2, l + 4, ha + 4); k.strokeStyle = '#271411'; k.lineWidth = 6; k.strokeRect(8, 8, l - 16, ha - 16);
    aplat(k, '#F3D7A0', 20, 20, l - 40, 44); texte(k, 'DISJONCTEUR', l / 2, 43, 28, l - 56, '#7a2119');
    aplat(k, '#271411', 26, 82, l - 52, 132);
    for (let i = 0; i < 4; i++) { aplat(k, i === 2 ? '#120a08' : '#d8c8a4', 38 + i * 45, 96, 34, 100); if (i !== 2) aplat(k, '#A83225', 48 + i * 45, 118, 14, 40); }
    forme(k, '#F3B14C', [[l / 2, 232], [l / 2 + 52, 322], [l / 2 - 52, 322]]); forme(k, '#271411', [[l / 2 + 6, 254], [l / 2 - 16, 290], [l / 2, 290], [l / 2 - 8, 314], [l / 2 + 18, 278], [l / 2 + 2, 278]]);
  });
  dans(g, 'plan', (k, l, ha) => {
    aplat(k, '#f1e0b6', -2, -2, l + 4, ha + 4); k.strokeStyle = '#34424A'; k.lineWidth = 5; k.strokeRect(24, 96, 270, 150); k.strokeRect(294, 60, 44, 190);
    k.strokeRect(24, 52, 96, 44); k.strokeRect(120, 72, 174, 24); k.lineWidth = 3; k.beginPath(); k.arc(159, 171, 26, 0, 7); k.moveTo(159, 96); k.lineTo(159, 246); k.stroke();
    aplat(k, '#D95A24', 60, 226, 80, 14); aplat(k, '#D95A24', 180, 226, 80, 14); disque(k, '#A83225', 316, 236, 9); texte(k, 'PLAN DU SOUS-SOL', l / 2, 27, 26, l - 40, '#7a2119');
  });
  dans(g, 'trouves', (k, l, ha) => {
    aplat(k, '#c99a62', -2, -2, l + 4, ha + 4); usure(k, h, l, ha, 70); aplat(k, '#e7d3a2', l / 2 - 26, -2, 52, ha + 4);
    aplat(k, '#c99a62', 24, 60, l - 48, 136); texte(k, 'OBJETS TROUVÉS', l / 2, 94, 40, l - 60, '#54201B'); texte(k, 'NE PAS TROUVER', l / 2, 156, 36, l - 80, '#A83225');
  });
  dans(g, 'chrono', (k, l, ha) => {
    aplat(k, '#34424A', -2, -2, l + 4, ha + 4); aplat(k, '#1d1210', 16, 16, l - 32, ha - 32);
    texte(k, 'VALENTIN :', l / 2, 62, 46, l - 60, '#F49A3C'); texte(k, 'JAMAIS TERMINÉ', l / 2, 144, 46, l - 56, '#ff7a45');
  });
  dans(g, 'dossard', (k, l, ha) => {
    aplat(k, '#F3D7A0', -2, -2, l + 4, ha + 4); aplat(k, '#A83225', 0, 0, l, 30); aplat(k, '#A83225', 0, ha - 30, l, 30);
    texte(k, 'VALENTIN', l / 2, 100, 50, l - 24, '#271411'); texte(k, 'TITULAIRE', l / 2, 176, 44, l - 30, '#A83225');
  });
  dans(g, 'panne', (k, l, ha) => { aplat(k, '#fff0cc', -2, -2, l + 4, ha + 4); texte(k, 'EN PANNE', l / 2, 34, 36, l - 24, '#A83225'); texte(k, 'DEPUIS HIER', l / 2, 74, 28, l - 24, '#271411'); });
  plaque('passage', 'PASSAGE TECHNIQUE', '#F3B14C', '#271411', 44); plaque('micro', 'RÉSERVÉ À PHILIPPE', '#F3D7A0', '#271411', 40);
  dans(g, 'fleche', (k, l, ha) => { aplat(k, '#4d6a3c', -2, -2, l + 4, ha + 4); forme(k, '#FFF3D0', [[14, 40], [66, 40], [66, 16], [112, 52], [66, 88], [66, 64], [14, 64]]); });
}

function divers(g, h) {
  g.clearRect(0, 0, S, S);
  dans(g, 'moinsTrois', (k, l) => {
    const c = l / 2; ['#A83225', '#D95A24', '#F49A3C', '#f0dcb0'].forEach((co, i) => disque(k, co, c, c, c - 6 - i * 26));
    texte(k, '-3', c - 8, c + 14, 270, 300, '#7a2119'); usure(k, h, l, l, 60);
    k.globalCompositeOperation = 'destination-in'; disque(k, '#000', c, c, c - 6); k.globalCompositeOperation = 'source-over';
  });
  dans(g, 'tableau', (k, l, ha) => {
    aplat(k, '#271411', -2, -2, l + 4, ha + 4); k.strokeStyle = '#8B7663'; k.lineWidth = 8; k.strokeRect(8, 8, l - 16, ha - 16);
    texte(k, 'LOCAUX', 130, 48, 38, 200, '#F3D7A0'); texte(k, 'VISITEURS', l - 130, 48, 38, 200, '#F3D7A0');
    for (const [x, n] of [[56, '0'], [138, '0'], [298, '9'], [380, '9']]) { aplat(k, '#120a08', x, 84, 72, 110); texte(k, n, x + 36, 144, 96, 70, '#ff8a3d'); aplat(k, '#271411', x, 137, 72, 4); }
    disque(k, '#ff8a3d', l / 2, 118, 8); disque(k, '#ff8a3d', l / 2, 158, 8); aplat(k, '#54201B', 40, 208, l - 80, 14);
  });
  dans(g, 'filet', (k, l, ha) => {
    k.clearRect(-2, -2, l + 4, ha + 4); k.strokeStyle = '#fff3d8'; k.lineWidth = 9;
    for (let i = -1; i <= 8; i++) { k.beginPath(); k.moveTo(i * l / 8, 0); k.lineTo((i + 4) * l / 8, ha); k.moveTo((i + 4) * l / 8, 0); k.lineTo(i * l / 8, ha); k.moveTo((i - 4) * l / 8, 0); k.lineTo(i * l / 8, ha); k.moveTo(i * l / 8, 0); k.lineTo((i - 4) * l / 8, ha); k.stroke(); }
  });
  dans(g, 'ballon', (k, l, ha) => {
    aplat(k, '#dd6a2b', -2, -2, l + 4, ha + 4); usure(k, h, l, ha, 60); k.strokeStyle = '#3a1710'; k.lineWidth = 6;
    for (const x of [0, l / 4, l / 2, 3 * l / 4, l]) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, ha); k.stroke(); }
    k.beginPath(); k.moveTo(0, ha / 2); k.lineTo(l, ha / 2); k.stroke();
  });
  dans(g, 'planche', (k, l, ha) => {
    aplat(k, '#271411', -2, -2, l + 4, ha + 4); aplat(k, '#A83225', 8, 8, l - 16, ha - 16); aplat(k, '#efe0c0', 26, 26, l - 52, ha - 52);
    k.strokeStyle = '#A83225'; k.lineWidth = 13; k.strokeRect(l / 2 - 84, ha - 176, 168, 118); usure(k, h, l, ha, 80);
    for (const [x, y] of [[42, 42], [l - 42, 42], [42, ha - 42], [l - 42, ha - 42]]) disque(k, '#8B7663', x, y, 5);
  });
  dans(g, 'telephone', (k, l, ha) => {
    aplat(k, '#34424A', -2, -2, l + 4, ha + 4); disque(k, '#F3D7A0', l / 2, 146, 66); disque(k, '#271411', l / 2, 146, 26);
    for (let i = 0; i < 10; i++) disque(k, '#271411', l / 2 + Math.cos(i * 0.55 - 0.7) * 48, 146 + Math.sin(i * 0.55 - 0.7) * 48, 9);
    aplat(k, '#1d2529', 20, 16, l - 40, 30); usure(k, h, l, ha, 20);
  });
  dans(g, 'carton', (k, l, ha) => { aplat(k, '#c08f58', -2, -2, l + 4, ha + 4); usure(k, h, l, ha, 90); aplat(k, '#dcc38c', 0, ha / 2 - 20, l, 40); });
  dans(g, 'medaillon', (k, l) => { aplat(k, '#F3D7A0', -2, -2, l + 4, l + 4); arcs(k, l / 2, l / 2, 110, 24, ['#A83225', '#D95A24', '#F49A3C'], 0, 7); });
  dans(g, 'bouton', (k, l) => { aplat(k, '#8B7663', -2, -2, l + 4, l + 4); disque(k, '#271411', l / 2, l / 2, 46); disque(k, '#e8d9b8', l / 2, l / 2, 36); });
  dans(g, 'escalier', (k, l, ha) => { // montée vue de face : marches qui rétrécissent vers une lueur
    aplat(k, '#4a2a20', -2, -2, l + 4, ha + 4);
    const n = 11; let y = ha; const X = (t) => 2 + t * 26;
    const d = k.createLinearGradient(0, 0, 0, 80); d.addColorStop(0, '#ffe0a0'); d.addColorStop(1, '#d98a45');
    forme(k, d, [[28, 0], [l - 28, 0], [l - 28, 84], [28, 84]]);
    for (let i = 0; i < n; i++) {
      const t = i / n, hm = 22 - i * 1.5, c = 0.55 + 0.45 * t, x = X(t);
      aplat(k, `rgb(${120 * c + 40 * t},${62 * c + 40 * t},${40 * c + 20 * t})`, x, y - hm, l - 2 * x, hm);
      aplat(k, `rgb(${235 * c},${180 * c},${115 * c})`, x, y - hm, l - 2 * x, hm * 0.34);
      y -= hm;
    }
    k.strokeStyle = '#F49A3C'; k.lineWidth = 4; k.beginPath(); k.moveTo(3, 150); k.lineTo(27, 26); k.moveTo(l - 3, 150); k.lineTo(l - 27, 26); k.stroke();
  });
}

function jardin(g, h) {
  for (const [nom, d] of [['jardin1', 0], ['jardin2', 1]]) dans(g, nom, (k, l, ha) => {
    const c = k.createLinearGradient(0, 0, 0, ha);
    c.addColorStop(0, '#f6e6bd'); c.addColorStop(0.45, '#fbdc9a'); c.addColorStop(1, '#f7b75c');
    k.fillStyle = c; k.fillRect(-2, -2, l + 4, ha + 4);
    disque(k, '#fff3cf', d ? 250 : 770, 130, 54);
    // Collines puis massifs, en aplats de plus en plus denses
    k.fillStyle = '#e0a04a'; k.beginPath(); k.moveTo(0, ha); for (let x = 0; x <= l; x += 32) k.lineTo(x, 300 + Math.sin(x / 130 + d * 2) * 34); k.lineTo(l, ha); k.fill();
    const massif = (y, n, r, tons) => { for (let i = 0; i < n; i++) { const x = h() * l, yy = y + Math.sin(x / 90 + d * 3) * 46 + h() * (ha - y); disque(k, tons[Math.floor(h() * tons.length)], x, yy, r * (0.5 + h() * 0.8)); } };
    massif(330, 220, 36, ['#c99a36', '#b98a34', '#d9ac44']); massif(390, 260, 28, ['#94822f', '#a78e33', '#7f7430', '#c79f3b']);
    k.strokeStyle = '#6b4a24'; k.lineWidth = 7; for (let i = 0; i < 6; i++) { const x = 70 + i * 178 + h() * 40; k.beginPath(); k.moveTo(x, ha); k.quadraticCurveTo(x + 14, 420, x - 6, 300); k.stroke(); for (let j = 0; j < 26; j++) disque(k, ['#b3942f', '#d8b04a', '#8f7f2e'][j % 3], x + (h() - 0.5) * 130, 280 + (h() - 0.5) * 120, 9 + h() * 20); }
    massif(460, 150, 18, ['#6f6a2b', '#8b7c30', '#D95A24', '#5e5b28']);
  });
}

// --- Assemblage ----------------------------------------------------------------------

const VERTEX = `
  in vec3 couleur; in float couche; in vec4 bord; in vec3 lumA; in vec3 lumB; in float lumC; in float soleil; in vec2 emis; in float brillant;
  out vec2 vUv; out vec3 vCouleur; out vec4 vBord; out vec3 vA; out vec3 vB; out float vC; out float vSol; out vec2 vEmis; out vec3 vMonde; out float vBri;
  flat out float vCouche;
  void main(){
    vUv = uv; vCouleur = couleur; vCouche = couche; vBord = bord; vA = lumA; vB = lumB; vC = lumC; vSol = soleil; vEmis = emis; vBri = brillant;
    vec4 m = modelMatrix * vec4(position, 1.); vMonde = m.xyz;
    gl_Position = projectionMatrix * viewMatrix * m;
  }`;

const FRAGMENT = `
  precision highp sampler2DArray;
  uniform sampler2DArray carte; uniform float courant, fatigue, lisere, caissons;
  in vec2 vUv; in vec3 vCouleur; in vec4 vBord; in vec3 vA; in vec3 vB; in float vC; in float vSol; in vec2 vEmis; in vec3 vMonde; in float vBri;
  flat in float vCouche;
  const vec3 SOL = vec3(.57, -.47, .72); // direction des rayons des caissons
  const vec3 AMBRE = vec3(1., .56, .22);
  float bande(float v, float a, float b, float f){ return smoothstep(a - f, a + f, v) * (1. - smoothstep(b - f, b + f, v)); }
  // Vitres du mur nord (u = x) et du mur ouest (u = z) : même dessin que la géométrie.
  float vitres(float u, float y, float periode, float centre, float demi, float limite, float f){
    float k = mod(u - centre + periode * .5, periode) - periode * .5;
    float m = bande(k, -demi, demi, f) * bande(y, 3.45, 5.75, f) * bande(u, .4, limite, f);
    float t = demi * 2. / 5., g = abs(mod(k + demi, t) - t * .5);
    float barre = 1. - smoothstep(t * .5 - .05 - f, t * .5 - .02 + f, g) * step(f, .3);
    barre *= 1. - .9 * (1. - smoothstep(.03, .05 + f, abs(y - 4.6))) * step(f, .3);
    return m * barre;
  }
  float fenetres(vec3 p, vec3 d, float f0){
    float s = 0.;
    if (d.z < -.001) { float t = -p.z / d.z; vec3 h = p + d * t; s += vitres(h.x, h.y, 6.4, 7.8, 2.45, 33.6, f0 + t * .006); }
    if (d.x < -.001) { float t = -p.x / d.x; vec3 h = p + d * t; if (h.z > 0. && h.z < 19.6) s += vitres(h.z, h.y, 4.8, 2.9, 1.85, 19.4, f0 + t * .006); }
    return s;
  }
  void main(){
    vec4 tx = texture(carte, vec3(vUv, vCouche));
    #ifdef AJOURE
    if (tx.a < .5) discard;
    #endif
    vec3 alb = tx.rgb * vCouleur;
    vec3 V = cameraPosition - vMonde; float dist = length(V); V /= dist;
    // Trait d'encre sur les arêtes, comme dans l'illustration
    float trait = 0., clair = 0.;
    if (vBord.z > 0.) {
      vec2 d2 = min(vBord.xy, vBord.zw - vBord.xy); float d = min(d2.x, d2.y);
      float px = fwidth(vBord.x) + fwidth(vBord.y);
      float w = max(.007, px * .6); w = min(w, min(vBord.z, vBord.w) * .22);
      trait = 1. - smoothstep(w * .6, w * 1.5, d);
      clair = (1. - smoothstep(w * 2., w * 4.5, d)) * (1. - trait);
    }
    alb *= 1. + .28 * clair; alb = mix(alb, alb * .22 + vec3(.006, .002, .001), trait * .85 * (1. - lisere));
    float grand = texture(carte, vec3(vMonde.xz * .043 + vMonde.y * .031, 3.)).r;
    // Lumière peinte : trois états additionnés, légèrement posés en aplats
    vec3 L = vA * caissons + vB * courant + vec3(1., .82, .56) * vC * fatigue;
    float l = max(L.r, max(L.g, L.b)) + .0001;
    float q = l * 5. + (tx.g - .5) * .35 + (grand - .6) * .8;
    float marche = (floor(q) + smoothstep(.25, .75, fract(q))) / 5.;
    L *= mix(1., clamp(marche / l, .6, 1.5), .5);
    if (vSol > .002) L += AMBRE * vSol * fenetres(vMonde, -SOL, .035) * mix(1.75, 1.0, courant) * caissons * (.82 + .3 * tx.g);
    L *= .82 + .3 * grand;
    L += vec3(.052, .024, .018); // les ombres restent brun rouge
    vec3 col = alb * L;
    col += alb * (vEmis.x * caissons + vEmis.y * courant);
    if (vBri > 0.) {
      // Vernis : reflets étirés des caissons, des néons et des murs, sans rendu supplémentaire
      float lame = floor(vMonde.z / .1);
      float n1 = fract(sin(lame * 12.99) * 43758.5) - .5, n2 = tx.r - .5;
      vec3 N = normalize(vec3(n1 * .014 + n2 * .012, 1., n1 * .030 + n2 * .02));
      vec3 R = reflect(-V, N); R.y = max(R.y, .02);
      float fr = .05 + .72 * pow(1. - clamp(V.y, 0., 1.), 3.2);
      vec3 inv = max(vec3(34., 7., 22.) * step(0., R) - vMonde, -vMonde * step(R, vec3(0.)));
      vec3 tt = (mix(vec3(0.), vec3(34., 7., 22.), step(0., R)) - vMonde) / R;
      float t = min(tt.x, min(tt.y, tt.z)); vec3 H = vMonde + R * t;
      vec3 mur = mix(vec3(.30, .055, .035), vec3(.40, .25, .14), smoothstep(1.4, 1.75, H.y)); mur = mix(mur, vec3(.10, .045, .025), smoothstep(5.8, 6.8, H.y));
      float eclat = max(vA.r * caissons, .08) * .8 + vB.r * courant * .75;
      vec3 ref = mur * eclat;
      ref += vec3(1., .50, .15) * fenetres(vMonde, R, .14) * (1. - smoothstep(17.4, 18.1, vMonde.z)) * 1.1 * caissons;
      float tn = (5.2 - vMonde.y) / R.y; vec2 hn = vMonde.xz + R.xz * tn;
      vec2 kn = vec2(mod(hn.x - 4.6, 6.4) - 3.2, mod(hn.y - 1.7, 6.2) - 3.1);
      ref += vec3(1., .84, .56) * bande(kn.x, -1.2, 1.2, .25) * bande(kn.y, -.2, .2, .22) * step(4.6, hn.x) * step(hn.x, 30.2) * step(0., hn.y) * step(hn.y, 22.) * courant * 1.7;
      float use = smoothstep(.35, .75, grand) * .35 + .65;
      col = mix(col, ref, fr * vBri * use * (.75 + .5 * tx.r));
    }
    // Liseré des objets utiles, à moins de 4 m
    if (lisere > 0.) { float f = pow(1. - abs(dot(normalize(cross(dFdx(vMonde), dFdy(vMonde))), V)), 2.); col = mix(col, vec3(1., .84, .52), lisere * max(trait * .9, f * .12)) + alb * lisere * .22; }
    col = mix(vec3(.021, .0085, .006), col, exp(-dist * .011));
    col = col / (1. + max(col - .55, 0.) * .5); // hautes lumières adoucies
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }`;

export function creerMatieres(renderer) {
  const dessins = [beton, parquet, bois, metal, vinyle, carrelage, affiches, signes, divers, jardin, plafond, uni];
  const donnees = new Uint8Array(S * S * 4 * dessins.length);
  const g = toile();
  dessins.forEach((d, i) => {
    g.globalAlpha = 1; g.clearRect(0, 0, S, S);
    d(g, hasard(70 + i * 13));
    donnees.set(g.getImageData(0, 0, S, S).data, i * S * S * 4);
  });
  const carte = new THREE.DataArrayTexture(donnees, S, S, dessins.length);
  carte.format = THREE.RGBAFormat;
  carte.type = THREE.UnsignedByteType;
  carte.colorSpace = THREE.SRGBColorSpace;
  carte.wrapS = carte.wrapT = THREE.RepeatWrapping;
  carte.magFilter = THREE.LinearFilter;
  carte.minFilter = THREE.LinearMipmapLinearFilter;
  carte.generateMipmaps = true;
  carte.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  carte.needsUpdate = true;

  const communs = { carte: { value: carte }, courant: { value: 0 }, fatigue: { value: 0 }, caissons: { value: 1 } };
  const materiaux = [];
  // ajoure : double face et découpe par transparence, réservé aux filets et à l'emblème
  // (la découpe empêche la carte graphique d'éviter les pixels cachés).
  function materiau(double = false) {
    const m = new THREE.ShaderMaterial({
      uniforms: { ...communs, lisere: { value: 0 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT,
      defines: double ? { AJOURE: 1 } : {}, side: double ? THREE.DoubleSide : THREE.FrontSide,
    });
    materiaux.push(m);
    return m;
  }
  return { uniforms: communs, materiau, detruire() { carte.dispose(); materiaux.forEach((m) => m.dispose()); } };
}

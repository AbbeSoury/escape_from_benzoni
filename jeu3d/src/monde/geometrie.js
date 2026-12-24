// Construction du décor : volumes, puis « cuisson » de la lumière dans les sommets.
// Interne à monde/. La lumière du niveau ne coûte donc rien pendant le jeu.
import * as THREE from 'three';
import { COUCHES, PAS, REGIONS } from './materiaux.js';

const S = 1024;
const couleurs = new Map();
export function teinte(hex) {
  if (Array.isArray(hex)) return hex;
  if (!couleurs.has(hex)) { const c = new THREE.Color(hex); couleurs.set(hex, [c.r, c.g, c.b]); }
  return couleurs.get(hex);
}

const FACES = { // coin, droite, haut, vus de face
  '+z': (a) => [[a[0], a[1], a[5]], [a[3], a[1], a[5]], [a[3], a[4], a[5]], [a[0], a[4], a[5]]],
  '-z': (a) => [[a[3], a[1], a[2]], [a[0], a[1], a[2]], [a[0], a[4], a[2]], [a[3], a[4], a[2]]],
  '+x': (a) => [[a[3], a[1], a[5]], [a[3], a[1], a[2]], [a[3], a[4], a[2]], [a[3], a[4], a[5]]],
  '-x': (a) => [[a[0], a[1], a[2]], [a[0], a[1], a[5]], [a[0], a[4], a[5]], [a[0], a[4], a[2]]],
  '+y': (a) => [[a[0], a[4], a[5]], [a[3], a[4], a[5]], [a[3], a[4], a[2]], [a[0], a[4], a[2]]],
  '-y': (a) => [[a[0], a[1], a[2]], [a[3], a[1], a[2]], [a[3], a[1], a[5]], [a[0], a[1], a[5]]],
};
// Une région est un nom de REGIONS, ou le tableau rendu par socle.peindre() et socle.texte().
const regionDe = (r) => (!r ? null : Array.isArray(r) ? r : REGIONS[r]);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mix = (a, b, t) => a + (b - a) * t;

export class Lot {
  constructor(occulteurs) {
    this.pos = []; this.nor = []; this.uv = []; this.cou = []; this.couche = []; this.bord = []; this.emis = []; this.idx = [];
    this.occulteurs = occulteurs || null;
    this.matrice = null;
    this.n = 0;
  }

  avec(matrice, fn) {
    const avant = this.matrice;
    this.matrice = avant ? avant.clone().multiply(matrice) : matrice;
    fn();
    this.matrice = avant;
  }

  sommet(p, n, u, v, c, o, b) {
    let q = p, m = n;
    if (this.matrice) {
      const a = new THREE.Vector3(...p).applyMatrix4(this.matrice), d = new THREE.Vector3(...n).transformDirection(this.matrice);
      q = [a.x, a.y, a.z]; m = [d.x, d.y, d.z];
    }
    this.pos.push(...q); this.nor.push(...m); this.uv.push(u, v); this.cou.push(c[0], c[1], c[2], o.brillant || 0);
    this.couche.push(o.couche); this.bord.push(...b); this.emis.push(...o.emis);
    return this.n++;
  }

  // Quadrilatère : bas gauche, bas droite, haut droite, haut gauche, vus de face.
  quad(p00, p10, p11, p01, opt = {}) {
    const region = regionDe(opt.region);
    const nomCouche = region ? region[0] : (opt.couche || 'uni');
    const o = { couche: COUCHES[nomCouche], emis: opt.emis || [0, 0], brillant: opt.brillant || 0 };
    const L = dist(p00, p10), H = dist(p00, p01), pas = opt.pas || 0.7;
    const nu = Math.max(1, Math.ceil(L / pas)), nv = Math.max(1, Math.ceil(H / pas));
    const a = new THREE.Vector3(p10[0] - p00[0], p10[1] - p00[1], p10[2] - p00[2]);
    const b = new THREE.Vector3(p01[0] - p00[0], p01[1] - p00[1], p01[2] - p00[2]);
    const n = opt.normale || a.clone().cross(b).normalize().toArray();
    a.normalize(); b.normalize();
    const c = teinte(opt.couleur || '#ffffff'), ech = opt.ech || PAS[nomCouche] || 1;
    const couche = opt.fil ? opt.fil === 'v' : (nomCouche === 'bois' && H > L); // fil du bois dans la longueur
    const du = opt.decalage || 0;
    const bord = opt.bord !== false;
    const base = this.n;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv;
      const p = [0, 1, 2].map((k) => mix(mix(p00[k], p10[k], s), mix(p01[k], p11[k], s), t));
      let u, v;
      if (region) { u = (region[1] + 1 + (opt.miroir ? 1 - s : s) * (region[3] - 2)) / S; v = (region[2] + 1 + (1 - t) * (region[4] - 2)) / S; }
      else {
        u = (p[0] * a.x + p[1] * a.y + p[2] * a.z) / ech + du; v = -(p[0] * b.x + p[1] * b.y + p[2] * b.z) / ech + du * 0.37;
        if (couche) { const x = u; u = v; v = x; }
      }
      this.sommet(p, n, u, v, c, o, bord ? [s * L, t * H, L, H] : [0, 0, 0, 0]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = base + j * (nu + 1) + i;
      this.idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
    }
  }

  // par : réglages propres à une face, ex. { '+z': { region: 'porte' } } ; null supprime la face.
  boite(b, opt = {}) {
    const alea = opt.couche === 'bois' ? ((b[0] * 7.3 + b[1] * 3.1 + b[2] * 5.7) % 1) : 0;
    for (const f in FACES) {
      if (opt.faces && !opt.faces.includes(f)) continue;
      if (f === '-y' && b[1] < 0.02 && !this.matrice && !opt.dessous) continue;
      const p = opt.par && f in opt.par ? opt.par[f] : {};
      if (p === null) continue;
      const q = FACES[f](b), r = { ...opt, decalage: alea, ...p };
      this.quad(q[0], q[1], q[2], q[3], r);
    }
    if (opt.ombre !== false && this.occulteurs) {
      const d = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((x, y) => x - y);
      if (this.matrice) {
        if (!opt.ombre) return;
        const bb = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])).applyMatrix4(this.matrice);
        this.occulteurs.push([...bb.min.toArray(), ...bb.max.toArray()]);
      } else if (d[1] > 0.16) this.occulteurs.push(b);
    }
  }

  cylindre(a, b, r, opt = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), axe = B.clone().sub(A), L = axe.length(); axe.normalize();
    const u = new THREE.Vector3(Math.abs(axe.y) > 0.9 ? 1 : 0, Math.abs(axe.y) > 0.9 ? 0 : 1, 0).cross(axe).normalize(), v = axe.clone().cross(u);
    const n = opt.cotes || 8, r2 = opt.r2 ?? r, c = teinte(opt.couleur || '#fff');
    const region = regionDe(opt.region);
    const nom = region ? region[0] : (opt.couche || 'metal'), o = { couche: COUCHES[nom], emis: opt.emis || [0, 0], brillant: 0 }, ech = PAS[nom] || 1;
    const nl = Math.max(1, Math.ceil(L / (opt.pas || 1.2))), base = this.n;
    for (let j = 0; j <= nl; j++) for (let i = 0; i <= n; i++) {
      const w = i / n * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w));
      const p = A.clone().addScaledVector(axe, L * j / nl).addScaledVector(d, mix(r, r2, j / nl));
      const tu = region ? (region[1] + 2 + i / n * (region[3] - 4)) / S : L * j / nl / ech + (a[0] + a[2]) * 0.3;
      const tv = region ? (region[2] + 2 + (1 - j / nl) * (region[4] - 4)) / S : i / n * Math.max(r * 6.28, 0.1) / ech;
      this.sommet(p.toArray(), d.toArray(), tu, tv, c, o, [0, 0, 0, 0]);
    }
    for (let j = 0; j < nl; j++) for (let i = 0; i < n; i++) {
      const k = base + j * (n + 1) + i;
      this.idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1);
    }
    if (opt.bouts !== false) for (const [C, R, s] of [[A, r, -1], [B, r2, 1]]) {
      if (R < 0.004) continue;
      const m = this.sommet(C.toArray(), axe.clone().multiplyScalar(s).toArray(), 0.5, 0.5, c, { ...o, couche: region ? COUCHES.uni : o.couche }, [0, 0, 0, 0]);
      for (let i = 0; i <= n; i++) {
        const w = i / n * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(w) * R).addScaledVector(v, Math.sin(w) * R).add(C);
        this.sommet(d.toArray(), axe.clone().multiplyScalar(s).toArray(), 0.5 + Math.cos(w) * 0.05, 0.5 + Math.sin(w) * 0.05, c, { ...o, couche: region ? COUCHES.uni : o.couche }, [0, 0, 0, 0]);
        if (i) this.idx.push(...(s > 0 ? [m, m + i, m + i + 1] : [m, m + i + 1, m + i]));
      }
    }
  }

  sphere(c, r, opt = {}) {
    const nu = opt.cotes || 12, nv = Math.ceil(nu * 0.66), coul = teinte(opt.couleur || '#fff'), base = this.n;
    const region = regionDe(opt.region || 'ballon'), uni = opt.couche;
    const o = { couche: uni ? COUCHES[uni] : COUCHES[region[0]], emis: opt.emis || [0, 0], brillant: 0 }, tour = opt.tour || 0, ap = opt.aplati || 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = i / nu * Math.PI * 2 + tour, b = j / nv * Math.PI - Math.PI / 2, d = [Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)];
      this.sommet([c[0] + d[0] * r, c[1] + d[1] * r * ap, c[2] + d[2] * r], d, uni ? i / nu * 0.3 : (region[1] + 2 + i / nu * (region[3] - 4)) / S,
        uni ? j / nv * 0.2 : (region[2] + 2 + (1 - j / nv) * (region[4] - 4)) / S, coul, o, [0, 0, 0, 0]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = base + j * (nu + 1) + i;
      if (j) this.idx.push(k, k + 1, k + nu + 2);
      if (j < nv - 1 || true) this.idx.push(k, k + nu + 2, k + nu + 1);
    }
  }

  // Secteur d'anneau posé au sol (y constant).
  anneau(cx, cz, y, r0, r1, a0, a1, opt = {}) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r1 / 0.22));
    for (let i = 0; i < n; i++) {
      const a = mix(a0, a1, i / n), b = mix(a0, a1, (i + 1) / n), P = (r, w) => [cx + Math.cos(w) * r, y, cz - Math.sin(w) * r];
      this.quad(P(r1, a), P(r1, b), P(r0, b), P(r0, a), { ...opt, bord: false, normale: [0, 1, 0] });
    }
  }

  // sonde : lumière d'un seul point pour tout l'objet, afin qu'il puisse bouger.
  geometrie(cuisson, sonde) {
    const g = new THREE.BufferGeometry(), n = this.n;
    const f = (nom, a, k) => g.setAttribute(nom, new THREE.Float32BufferAttribute(a, k));
    const A = new Float32Array(n * 3), B = new Float32Array(n * 3), V = new Float32Array(n * 4), Z = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { Z[i * 4 + 2] = this.emis[i * 2]; Z[i * 4 + 3] = this.emis[i * 2 + 1]; }
    if (!sonde) cuisson.cuire(this.pos, this.nor, A, B, V, Z);
    f('position', this.pos, 3); f('normal', this.nor, 3); f('uv', this.uv, 2); f('couleur', this.cou, 4); f('couche', this.couche, 1);
    f('bord', this.bord, 4); f('lumA', A, 3); f('lumB', B, 3); f('lumV', V, 4); f('zonage', Z, 4);
    if (sonde) appliquerSonde(g, sonde);
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

export function appliquerSonde(g, s) {
  const n = g.attributes.normal, { lumA, lumB, lumV, zonage } = g.attributes;
  for (let i = 0; i < n.count; i++) {
    const k = 0.78 + 0.25 * n.getY(i) + 0.1 * n.getX(i);
    lumA.setXYZ(i, s.A[0] * k, s.A[1] * k, s.A[2] * k); lumB.setXYZ(i, s.B[0] * k, s.B[1] * k, s.B[2] * k);
    lumV.setXYZW(i, s.V[0] * k, s.V[1] * k, s.V[2] * k, s.V[3] * k); zonage.setX(i, s.zone); zonage.setY(i, s.voisine);
  }
  lumA.needsUpdate = lumB.needsUpdate = lumV.needsUpdate = zonage.needsUpdate = true;
}

// --- Lumière précalculée -------------------------------------------------------------

function touche(b, ox, oy, oz, ix, iy, iz, tMax) { // renvoie la distance d'entrée, ou -1
  let t0 = 0, t1 = tMax, a, c;
  a = (b[0] - ox) * ix; c = (b[3] - ox) * ix; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return -1;
  a = (b[1] - oy) * iy; c = (b[4] - oy) * iy; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return -1;
  a = (b[2] - oz) * iz; c = (b[5] - oz) * iz; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c;
  return t0 > t1 ? -1 : t0;
}
const inv = (x) => 1 / (Math.abs(x) < 1e-6 ? 1e-6 : x);

// lumieres : { p, c, i, r, k, zone, neon }. zoneEn(x, y, z) → numéro de zone.
// Chaque sommet garde les îlots de sa zone (A), ses néons (B) et la zone voisine la plus présente (V).
export function creerCuisson(occulteurs, lumieres, zoneEn, ambianceNeon) {
  // Rétrécit un peu les volumes pour qu'une face ne se fasse pas d'ombre à elle-même.
  const occ = occulteurs.map((b) => [b[0] + 0.012, b[1] - 0.02, b[2] + 0.012, b[3] - 0.012, b[4] - 0.012, b[5] - 0.012]);
  for (const l of lumieres) {
    l.occ = occ.filter((b) => {
      const dx = Math.max(b[0] - l.p[0], 0, l.p[0] - b[3]), dy = Math.max(b[1] - l.p[1], 0, l.p[1] - b[4]), dz = Math.max(b[2] - l.p[2], 0, l.p[2] - b[5]);
      return dx * dx + dy * dy + dz * dz < l.r * l.r && dx * dx + dy * dy + dz * dz > 1e-5;
    });
  }
  const R = 1.4, C = 2, cases = new Map(), cle = (x, z) => x * 1000 + z;
  for (const b of occ) for (let x = Math.floor((b[0] - R) / C); x <= Math.floor((b[3] + R) / C); x++) for (let z = Math.floor((b[2] - R) / C); z <= Math.floor((b[5] + R) / C); z++) {
    const k = cle(x, z); if (!cases.has(k)) cases.set(k, []); cases.get(k).push(b);
  }
  const D = [], nd = 16;
  for (let i = 0; i < nd; i++) { const y = 1 - (i + 0.5) / nd * 0.96, r = Math.sqrt(1 - y * y), a = i * 2.39996; D.push([Math.cos(a) * r, y, Math.sin(a) * r]); }

  function occlusion(x, y, z, nx, ny, nz) {
    const liste = cases.get(cle(Math.floor(x / C), Math.floor(z / C)));
    if (!liste) return 1;
    // Repère autour de la normale
    let tx, ty, tz; if (Math.abs(ny) < 0.9) { const k = Math.hypot(nz, nx); tx = nz / k; ty = 0; tz = -nx / k; } else { tx = 1; ty = 0; tz = 0; }
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
    let s = 0, w = 0;
    for (const d of D) {
      const dx = tx * d[0] + nx * d[1] + bx * d[2], dy = ty * d[0] + ny * d[1] + by * d[2], dz = tz * d[0] + nz * d[1] + bz * d[2];
      const ix = inv(dx), iy = inv(dy), iz = inv(dz); let m = R;
      if (dy < 0 && ny < 0.5) m = Math.min(m, y * -iy); // le sol compte aussi
      for (const b of liste) { const t = touche(b, x, y, z, ix, iy, iz, m); if (t >= 0) m = t; }
      s += d[1] * (1 - m / R) ** 1.3; w += d[1];
    }
    return 1 - 0.82 * s / w;
  }

  function directe(l, x, y, z, nx, ny, nz, avecNormale) {
    const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > l.r * l.r) return 0;
    const d = Math.sqrt(d2) + 1e-4;
    let k = 1;
    if (avecNormale) { k = ((nx * dx + ny * dy + nz * dz) / d + 0.22) / 1.22; if (k <= 0) return 0; }
    if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d; k *= Math.max(0, Math.min(1, (c + 0.15) / 0.8)); if (k <= 0) return 0; }
    const ix = inv(dx), iy = inv(dy), iz = inv(dz);
    for (const b of l.occ) if (touche(b, x, y, z, ix, iy, iz, 1) >= 0) return 0;
    const f = 1 - d2 / (l.r * l.r);
    return l.i * k * f * f / (1 + d2 * (l.k ?? 0.12));
  }

  // Contributions d'un point : { A, B, V, zone, voisine }
  function recevoir(x, y, z, nx, ny, nz, zone, avecNormale) {
    const h = 0.8 + 0.2 * ny, A = [0, 0, 0], am = ambianceNeon[zone], B = [am[0] * h, am[1] * h, am[2] * h], autres = new Map();
    for (const l of lumieres) {
      const q = directe(l, x, y, z, nx, ny, nz, avecNormale) * (avecNormale ? 1 : 0.7); if (q <= 0) continue;
      let t;
      if (l.zone === zone) t = l.neon ? B : A;
      else {
        if (!autres.has(l.zone)) autres.set(l.zone, [0, 0, 0, 0]);
        t = autres.get(l.zone);
        if (l.neon) { t[3] += q; continue; }
      }
      t[0] += l.c[0] * q; t[1] += l.c[1] * q; t[2] += l.c[2] * q;
    }
    let V = [0, 0, 0, 0], voisine = zone, max = 0;
    for (const [id, t] of autres) { const m = t[0] + t[1] + t[3]; if (m > max) { max = m; V = t; voisine = id; } }
    return { A, B, V, zone, voisine };
  }

  function cuire(pos, nor, A, B, V, Z) {
    const memo = new Map();
    for (let i = 0, n = pos.length / 3; i < n; i++) {
      const nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
      const x = pos[i * 3] + nx * 0.03, y = pos[i * 3 + 1] + ny * 0.03, z = pos[i * 3 + 2] + nz * 0.03;
      const k = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)},${Math.round(nx * 9)},${Math.round(ny * 9)},${Math.round(nz * 9)}`;
      let v = memo.get(k);
      if (!v) {
        v = recevoir(x, y, z, nx, ny, nz, zoneEn(x + nx * 0.05, y, z + nz * 0.05), true);
        const clair = v.A[0] + v.A[1] + v.V[0] + v.V[3] + v.B[0] > 0.004 ? occlusion(x, y, z, nx, ny, nz) : 1; // inutile dans le noir
        for (const t of [v.A, v.B, v.V]) for (let j = 0; j < t.length; j++) t[j] *= clair;
        memo.set(k, v);
      }
      for (let j = 0; j < 3; j++) { A[i * 3 + j] = v.A[j]; B[i * 3 + j] = v.B[j]; }
      for (let j = 0; j < 4; j++) V[i * 4 + j] = v.V[j];
      Z[i * 4] = v.zone; Z[i * 4 + 1] = v.voisine;
    }
  }

  const sondes = new Map();
  function sonde(x, y, z) {
    const k = `${Math.round(x * 4)},${Math.round(y * 4)},${Math.round(z * 4)}`;
    if (!sondes.has(k)) sondes.set(k, recevoir(x, y, z, 0, 0, 0, zoneEn(x, y, z), false));
    return sondes.get(k);
  }

  // Pour un personnage : ce qui l'éclaire de face et ce qui ne fait que le découper, vu de la caméra.
  function personnage(x, z, cam, niveaux) {
    const face = [0, 0, 0], contre = [0, 0, 0], cx = cam.x - x, cz = cam.z - z, cl = Math.hypot(cx, cz) || 1;
    for (const l of lumieres) {
      const allume = l.neon ? niveaux[l.zone].y : niveaux[l.zone].x; if (allume <= 0) continue;
      const q = directe(l, x, 1.3, z, 0, 0, 0, false) * allume; if (q <= 0) continue;
      const dx = l.p[0] - x, dz = l.p[2] - z, d = Math.hypot(dx, dz) || 1, a = (dx * cx + dz * cz) / (d * cl); // 1 : la lumière vient de notre côté
      const f = Math.max(0.006, Math.min(1, a * 0.7 + 0.35)), b = Math.max(0, Math.min(1, 0.5 - a));
      for (let j = 0; j < 3; j++) { face[j] += l.c[j] * q * f * 0.75; contre[j] += l.c[j] * q * b * 1.6; }
    }
    return { face, contre };
  }
  // Rien de fixe entre a et b ? (halos)
  function libre(a, b) {
    const ix = inv(b.x - a.x), iy = inv(b.y - a.y), iz = inv(b.z - a.z);
    for (const o of occ) if (touche(o, a.x, a.y, a.z, ix, iy, iz, 0.97) >= 0) return false;
    return true;
  }
  return { cuire, sonde, personnage, libre };
}

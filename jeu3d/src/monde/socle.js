// SOCLE COMMUN DES TROIS NIVEAUX
// Un constructeur de décor (monde/decors/<id>.js) reçoit un socle et n'apporte que des formes et des
// matières. Le socle fait le reste : murs, îlots, néons, cuisson de la lumière, objets à leur
// emplacement, portes et chariots qui bougent, repères qui respirent, liserés, incidents, vapeur, libération.
//
// EXEMPLE
//   export function creerDecorSalles(socle) {
//     const { plaque, boiteDe } = socle;
//     socle.mursEtSols({ foyer: { murs: [[0, 1.1, '#5d7078', 'faience'], [1.1, 3, '#d3bd98']], sol: { couche: 'vinyle', couleur: '#8a4a30', brillant: 0.6 } } });
//     const lot = socle.lot('foyer');                                          // décor fixe : un seul appel de dessin par zone
//     lot.boite(boiteDe('canape'), { couche: 'vinyle', couleur: '#a83225' });  // boiteDe() déclare l'obstacle traité
//     plaque(lot, 'affiche2', 36.2, 1.9, 8.8, 0.72, 1.12, '+z');
//     socle.casiers(boiteDe('placard-nord')); socle.panneaux();
//     socle.repere('velo', (l) => l.cylindre([-.2, 0, 0], [.2, 0, 0], .02), (m, actif, { temps }) => { if (actif) m.rotation.x = temps; });
//     return { update(dt, c) {}, remettre() {}, detruire() {} };               // tout est facultatif
//   }
// Tout ce qui n'est pas traité reçoit une version par défaut : on peut donc avancer pièce par pièce.
//
// CONVENTIONS. Mètres, X est, Z sud. Boîte [x0,y0,z0,x1,y1,z1]. Une face se nomme par sa normale : '+z', '-x'…
// La géométrie se décrit d'abord ; la lumière se cuit à la fin, quand tous les volumes sont connus. Les
// maillages rendus par ajouterMaillage() sont donc utilisables aussitôt (position, visible), mais vides jusque-là.
//
// DESSINER. Un Lot (geometrie.js) accumule des volumes :
//   lot.boite(b, o)  lot.quad(basG, basD, hautD, hautG, o)  lot.cylindre(a, b, rayon, o)  lot.sphere(c, rayon, o)
//   lot.anneau(cx, cz, y, r0, r1, a0, a1, o)  lot.avec(matrice, fn)
//   o : couche (matière), couleur (teinte, multiplie la matière), region (image, voir REGIONS dans materiaux.js),
//       pas (finesse de la lumière cuite, 0,7 m par défaut), bord: false (sans trait d'encre), ombre: false (n'assombrit
//       pas ses voisins), par: { '+z': {…}, '-z': null } (réglage ou retrait d'une face), faces: ['+z'], brillant (0..1 vernis ;
//       2 = miroir terni : veilleuses et tache de lampe en retard de 0,4 s), emis: [îlots, néons] (s'éteint avec la
//       zone) ou emis: [-n, 0] (voyant : toujours allumé).
//   Matières : beton parquet bois metal vinyle carrelage (beige) faience (petits carreaux bleu-gris) plafond uni miroir ;
//              filet (mailles : lot ajouré seulement).
//   Images utiles : porte porteCF casier casierNoir (béant) grille (aération) distributeur affiche1..4 carton telephone…
//
// API
//   lot(zone), lotSol()                 décor fixe d'une zone ; surfaces au sol, qui n'ont pas à faire d'ombre
//   lotAjoure()                         filets, grillages, lettres : découpés par transparence, double face
//   nouveauLot(), ajouterMaillage(lot, { eclairage: 'cuit' | 'sonde', p, ajoure, propre, ombre, parent })
//                                       maillage séparé. 'sonde' : éclairé d'après le seul point p, pour ce qui bouge.
//                                       propre : matériau à lui (uniforms lisere, eclat, revele).
//   mursEtSols({ zone: { murs: [[y0, y1, couleur, matiere]], sol: {…}, plafond: {…} } })   murs, linteaux, sols, plafonds
//   casiers(boite, { faces, couleur, beants })  banc(boite, o)  cage(boite, o)  cloisons(o)  miroir(boite)
//   caisse(boite, o)                    volume simple, matière au choix
//   plaque(lot, region, x, y, z, l, h, face, o)   panneau contre un mur ; x, y, z = centre, sur le mur
//   neon(zone, x, y, z, longueur, 'x' | 'z', { fil, mort })   tube, et sa lumière à l'état 2. Sans appel : pose automatique.
//   ilots({ sans: (ilot, i) => bool })  veilleuses sans applique (la source est un meuble : vitrine, foyer…)
//   tuyau(lot, [[x,y,z], …], rayon, couleur)
//   panneaux({ sans: ['texte'] }), tableaux(), portesFixes()   depuis les données ; appelés d'office si vous ne le faites pas
//   texte('MOT', { fond, encre, l, h, taille })  peindre(nom, l, h, (g, l, h) => …)   régions propres au niveau, deux planches de 1024²
//   halo([x,y,z], couleur, taille, opacite)  → { position, couleur, taille, opacite, visible }
//   voyant([x,y,z], couleur | () => couleur, taille)
//   objet(id, (lot) => …, { poses: { emplacement: { y, dx, dz, rotation: [x,y,z], echelle } } })   modèle posé en 0,0,0
//   mobile(id, (lot, boiteDepart) => …, (maillage, { de, vers, t, dt, temps }) => …)   modèle à sa place de départ, en mètres du monde
//   repere(idEvenement, (lot) => …, (maillage, actif, { dt, temps, reduit }) => …, { halo: [x,y,z] })   modèle centré sur `objet`
//   interaction(id, (lot) => …, (maillage, { dt, temps, progression, active }) => …, { position })   liseré à moins de 4 m
//   cachette(id, (lot) => …)            porte entrouverte ; charnière en 0,0,0, vantail vers +x, face vers +z
//   drapeau(id), objetPris(id), etatMobile(id), moteur(id), zone(x, y, z), reduit()
//   surBus(nom, fn), jeter(ressource)   désabonnés et libérés avec le niveau
import * as THREE from 'three';
import { hasard } from './materiaux.js';
import { Lot, creerCuisson, appliquerSonde, teinte } from './geometrie.js';

const PI = Math.PI, HAUT_PORTE = 2.2;
export const COULEURS = {
  creme: '#F3D7A0', brique: '#A83225', orange: '#D95A24', clair: '#F49A3C', petrole: '#34424A', petroleClair: '#5d7078',
  nuit: '#3b211b', brun: '#54201B', mur: '#c3ae92', acier: '#8d8a84', bois: '#b9622f', boisClair: '#d69a57', sauge: '#75805B',
};
const C = COULEURS;
export const rotation = (cx, cz, a, y = 0) => new THREE.Matrix4().makeTranslation(cx, y, cz).multiply(new THREE.Matrix4().makeRotationY(a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const doux = (t) => { const x = borne(t); return x * x * (3 - 2 * x); };
const ANGLE_FACE = { '+z': 0, '+x': PI / 2, '-z': PI, '-x': -PI / 2 };
const faceVers = (dx, dz) => (Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? '+x' : '-x') : (dz > 0 ? '+z' : '-z'));

const SOLS = {
  parquet: { couche: 'parquet', couleur: '#e0ab80', brillant: 0.9 }, vinyle: { couche: 'vinyle', couleur: '#8d4a34', brillant: 0.6 },
  beton: { couche: 'beton', couleur: '#8a735e' }, metal: { couche: 'metal', couleur: '#6f665e', brillant: 0.25 }, carrelage: { couche: 'carrelage', couleur: '#e6c39c', brillant: 0.5 },
};

export function creerSocle(contexte, donnees, matieres) {
  const { bus, scene, options, etat, rendu } = contexte;
  const racine = new THREE.Group(); racine.name = donnees.id;
  const desabonner = [], jetables = [], attente = [], occulteurs = [], lumieres = [], animations = [];
  const H = hasard(1974 + (Number(donnees.niveau) || 0));
  let cuisson = null, temps = 0;
  const reduit = () => !!options?.valeurs?.reduireEffets;
  const jeter = (r) => { jetables.push(r); return r; };
  const surBus = (nom, fn) => { desabonner.push(bus.on(nom, fn)); };
  matieres.commencerNiveau();

  // --- Zones -------------------------------------------------------------------------
  const zones = donnees.zones, numero = Object.fromEntries(zones.map((z, i) => [z.id, i]));
  const dansRect = (r, x, z, m = 0) => x >= r[0] - m && x <= r[2] + m && z >= r[1] - m && z <= r[3] + m;
  // Une zone contenue dans une autre (sous les gradins) a sa lumière, mais ni sol ni murs à elle.
  const pieces = zones.filter((a) => !zones.some((b) => a !== b && b.rect[0] <= a.rect[0] && b.rect[1] <= a.rect[1] && b.rect[2] >= a.rect[2] && b.rect[3] >= a.rect[3]));
  const pieceEn = (x, z) => pieces.find((q) => dansRect(q.rect, x, z));
  function zoneEn(x, y, z) {
    for (let i = 0; i < zones.length; i++) if (dansRect(zones[i].rect, x, z) && (pieces.includes(zones[i]) || y <= zones[i].hauteur)) return i;
    let m = 1e9, r = 0;
    pieces.forEach((q) => { const d = Math.max(q.rect[0] - x, x - q.rect[2], 0) + Math.max(q.rect[1] - z, z - q.rect[3], 0); if (d < m) { m = d; r = numero[q.id]; } });
    return r;
  }
  const niveaux = zones.map(() => ({ x: 0, y: 0, cx: 0, cy: 0, v: 1 }));

  // --- Lots et maillages -------------------------------------------------------------
  const lots = {}; let sol = null, ajoure = null;
  const nouveauLot = () => new Lot();
  const lot = (id) => { if (!(id in numero)) throw new Error(`Zone inconnue : ${id}`); return (lots[id] ??= new Lot(occulteurs)); };
  const lotSol = () => (sol ??= new Lot());
  const lotAjoure = () => (ajoure ??= new Lot());

  function ajouterMaillage(l, { eclairage = 'cuit', p = null, ajoure: trous = false, propre = eclairage !== 'cuit', ombre = true, parent = racine } = {}) {
    const mat = propre ? jeter(matieres.materiau(trous)) : trous ? matieres.communAjoure : matieres.commun;
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    if (ombre) m.layers.enable(trous ? rendu.lampe.COUCHE_OMBRE_AJOUREE : rendu.lampe.COUCHE_OMBRE);
    parent.add(m);
    const faire = () => {
      let s = null;
      if (eclairage !== 'cuit') { if (!p) { m.updateWorldMatrix(true, false); p = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld).toArray(); } s = cuisson.sonde(...p); }
      m.geometry.dispose(); m.geometry = l.geometrie(cuisson, s);
    };
    if (cuisson) faire(); else attente.push(faire);
    return m;
  }
  const reeclairer = (m, x, y, z) => { if (cuisson && m.geometry.attributes.lumA) appliquerSonde(m.geometry, cuisson.sonde(x, y, z)); };

  // --- Obstacles ---------------------------------------------------------------------
  const traites = new Set();
  const obstacle = (id) => donnees.obstacles.find((o) => o.id === id);
  function boiteDe(id) { const o = obstacle(id); if (!o) throw new Error(`Obstacle inconnu : ${id}`); traites.add(id); return o.boite; }
  const zoneDeBoite = (b) => zones[zoneEn((b[0] + b[3]) / 2, 0.5, (b[2] + b[5]) / 2)].id;
  const occulter = (b) => occulteurs.push([...b]);
  const dansUnMur = (x, z) => donnees.murs.some(({ boite: b }) => x > b[0] && x < b[3] && z > b[2] && z < b[5]);
  // Linteaux compris : une applique peut être posée au-dessus d'une porte.
  const surMaconnerie = (x, z) => dansUnMur(x, z) || donnees.ouvertures.some((o) => (o.axe === 'z' ? x > o.de[0] && x < o.a[0] && z > o.mur[0] && z < o.mur[1] : z > o.de[1] && z < o.a[1] && x > o.mur[0] && x < o.mur[1]));
  const facesLibres = (b) => ['+z', '-z', '+x', '-x'].filter((f) => {
    const x = f === '+x' ? b[3] + 0.12 : f === '-x' ? b[0] - 0.12 : (b[0] + b[3]) / 2, z = f === '+z' ? b[5] + 0.12 : f === '-z' ? b[2] - 0.12 : (b[2] + b[5]) / 2;
    return !dansUnMur(x, z);
  });

  // --- Architecture ------------------------------------------------------------------
  let mursFaits = false;
  function mursEtSols(BANDES = {}) {
    mursFaits = true;
    const reglage = (z) => {
      const r = BANDES[z.id] || {};
      return { murs: r.murs || [[0, 0.12, C.nuit, 'uni'], [0.12, 1.15, C.petroleClair], [1.15, 1.25, C.brique, 'uni'], [1.25, z.hauteur, '#c9b492']],
        sol: { ...(SOLS[z.sol] || SOLS.beton), bord: false, pas: 0.4, ...r.sol }, plafond: { couche: 'plafond', couleur: '#8d745c', bord: false, pas: 1, ...r.plafond } };
    };
    const R = Object.fromEntries(pieces.map((z) => [z.id, reglage(z)]));
    const coupX = [...new Set(pieces.flatMap((z) => [z.rect[0], z.rect[2]]))], coupZ = [...new Set(pieces.flatMap((z) => [z.rect[1], z.rect[3]]))];
    const pan = (b, face, yMin) => {
      const surX = face[1] === 'z', i0 = surX ? 0 : 2, i1 = surX ? 3 : 5;
      const fixe = face === '+z' ? b[5] : face === '-z' ? b[2] : face === '+x' ? b[3] : b[0], sens = face[0] === '+' ? 1 : -1;
      const cuts = [b[i0], ...(surX ? coupX : coupZ).filter((c) => c > b[i0] && c < b[i1]), b[i1]].sort((a, c) => a - c);
      for (let i = 0; i < cuts.length - 1; i++) {
        const a = cuts[i], c = cuts[i + 1], m = (a + c) / 2;
        const zone = surX ? pieceEn(m, fixe + sens * 0.05) : pieceEn(fixe + sens * 0.05, m);
        if (!zone) continue;
        for (const [y0, y1, couleur, couche = 'beton'] of R[zone.id].murs) {
          const bas = Math.max(y0, yMin), haut = Math.min(y1, zone.hauteur);
          if (haut <= bas) continue;
          const P = (s, y) => (surX ? [s, y, fixe] : [fixe, y, s]);
          const g = (surX ? sens > 0 : sens < 0) ? a : c, d = g === a ? c : a;
          lot(zone.id).quad(P(g, bas), P(d, bas), P(d, haut), P(g, haut), { couche, couleur, bord: false, pas: bas > 3 ? 1 : 0.6 });
        }
      }
    };
    for (const { boite: b } of donnees.murs) { occulteurs.push(b); for (const f of ['+z', '-z', '+x', '-x']) pan(b, f, 0); }
    const hautMax = Math.max(...pieces.map((z) => z.hauteur));
    for (const o of donnees.ouvertures) {
      const surX = o.axe === 'z', [x, z] = o.de, [x2, z2] = o.a, e = o.mur;
      const b = surX ? [x, HAUT_PORTE, e[0], x2, hautMax, e[1]] : [e[0], HAUT_PORTE, z, e[1], hautMax, z2];
      const mx = (x + x2) / 2, mz = (z + z2) / 2, la = surX ? pieceEn(mx, e[0] - 0.1) : pieceEn(e[0] - 0.1, mz), lb = surX ? pieceEn(mx, e[1] + 0.1) : pieceEn(e[1] + 0.1, mz);
      occulteurs.push(b);
      for (const f of surX ? ['+z', '-z'] : ['+x', '-x']) pan(b, f, HAUT_PORTE);
      const l = lot((la || lb).id), cad = { couche: 'metal', couleur: C.petrole, ombre: false };
      const [a0, a1] = surX ? [x, x2] : [z, z2], p0 = e[0] - 0.04, p1 = e[1] + 0.04;
      const bt = (s0, y0, s1, y1) => (surX ? [s0, y0, p0, s1, y1, p1] : [p0, y0, s0, p1, y1, s1]);
      l.boite(bt(a0 - 0.05, 0, a0 + 0.04, HAUT_PORTE + 0.07), cad); l.boite(bt(a1 - 0.04, 0, a1 + 0.05, HAUT_PORTE + 0.07), cad);
      l.boite(bt(a0 - 0.05, HAUT_PORTE - 0.03, a1 + 0.05, HAUT_PORTE + 0.07), cad);
      const q = bt(a0, 0, a1, 0);
      lotSol().quad([q[0], 0.006, q[5]], [q[3], 0.006, q[5]], [q[3], 0.006, q[2]], [q[0], 0.006, q[2]], { couche: 'metal', couleur: '#7d6450' });
    }
    for (const z of pieces) {
      const r = z.rect, h = z.hauteur;
      lotSol().quad([r[0], 0, r[3]], [r[2], 0, r[3]], [r[2], 0, r[1]], [r[0], 0, r[1]], R[z.id].sol);
      lot(z.id).quad([r[0], h, r[1]], [r[2], h, r[1]], [r[2], h, r[3]], [r[0], h, r[3]], R[z.id].plafond);
      occulteurs.push([r[0], h, r[1], r[2], h + 0.15, r[3]]);
    }
  }

  // Panneau plat posé contre un mur : centre sur le mur, face = direction regardée.
  function plaque(l, region, x, y, z, largeur, hauteur, face, opt = {}) {
    const e = opt.epaisseur ?? 0.03, L = largeur / 2, h = hauteur / 2;
    const b = face[1] === 'z' ? [x - L, y - h, face[0] === '+' ? z : z - e, x + L, y + h, face[0] === '+' ? z + e : z]
      : [face[0] === '+' ? x : x - e, y - h, z - L, face[0] === '+' ? x + e : x, y + h, z + L];
    l.boite(b, { couche: 'uni', couleur: opt.cote || C.nuit, ombre: false, ...opt, par: { [face]: { region, couleur: opt.couleur || '#ffffff', emis: opt.emis, pas: 0.5, miroir: opt.miroir } } });
  }

  function tuyau(l, points, r, couleur = '#a8603a') {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), P = (t) => a.map((v, k) => lerp(v, b[k], t));
      l.cylindre(a, b, r, { couleur, cotes: 8, pas: 1.2, bouts: false });
      for (let s = 0.7; s < L; s += 3.1) l.cylindre(P(s / L), P(Math.min(1, (s + 0.09) / L)), r * 1.35, { couleur: C.nuit, cotes: 8 });
      if (i) l.sphere(a, r * 1.25, { couche: 'metal', couleur, cotes: 8 });
    }
  }

  // --- Lumières ----------------------------------------------------------------------
  const AMBRE = teinte('#FFE8BD'), zonesNeon = new Set();
  function neon(zone, x, y, z, longueur, axe = 'x', { fil = null, mort = false } = {}) {
    const l = lot(zone), L = longueur / 2, p = (a, y0, b, a1, y1, b1) => (axe === 'x' ? [x + a, y0, z + b, x + a1, y1, z + b1] : [x + b, y0, z + a, x + b1, y1, z + a1]);
    l.boite(p(-L, y, -0.17, L, y + 0.13, 0.17), { couche: 'metal', couleur: '#b89a74', ombre: false, pas: 1.3 });
    for (const s of [-0.085, 0.085]) l.boite(p(-L + 0.06, y - 0.05, s - 0.055, L - 0.06, y - 0.002, s + 0.055), { couche: 'uni', couleur: '#ffe9c4', emis: mort ? [0, 0] : [0, 3.4], ombre: false, bord: false, pas: 1.3 });
    if (fil) for (const s of [-L + 0.3, L - 0.3]) l.boite(p(s - 0.012, y + 0.13, -0.012, s + 0.012, fil, 0.012), { couche: 'uni', couleur: C.nuit, ombre: false, pas: 2 });
    zonesNeon.add(zone);
    if (!mort) { const h = zones[numero[zone]].hauteur; lumieres.push({ neon: true, zone: numero[zone], p: [x, y - 0.12, z], c: [1, 0.83, 0.6], i: h > 5 ? 1.0 : 1.7, r: h > 5 ? 17 : 9.5, k: h > 5 ? 0.045 : 0.13 }); }
  }
  function neonsParDefaut() {
    for (const z of zones) {
      if (zonesNeon.has(z.id)) continue;
      const [x0, z0, x1, z1] = z.rect, L = x1 - x0, P = z1 - z0, n = Math.max(1, Math.round(L / 6)), m = Math.max(1, Math.round(P / 6));
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) neon(z.id, x0 + L * (i + 0.5) / n, Math.min(5.2, z.hauteur - 0.16), z0 + P * (j + 0.5) / m, 1.4, L >= P ? 'x' : 'z', { fil: z.hauteur > 5 ? z.hauteur : null });
    }
  }

  const ilots = []; let sansApplique = () => false;
  function definirIlots({ sans } = {}) { if (sans) sansApplique = sans; }
  function poserIlots() {
    donnees.ilots.forEach((o, i) => {
      const [x, y, z] = o.position, zone = numero[o.zone], brut = teinte(o.couleur), max = Math.max(...brut);
      const c = brut.map((v, k) => lerp(v / max, AMBRE[k], 0.10));
      lumieres.push({ zone, p: [x, y, z], c, i: zones[zone].hauteur > 5 ? 2.2 : 1.45, r: o.rayon * 2.6, k: 0.24 });
      const grand = halo([x, y, z], c, 1.5 + o.rayon * 0.55, 0.30), coeur = halo([x, y, z], c, 0.42, 0.95);
      grand.zone = coeur.zone = zone;
      ilots.push({ p: [x, y, z], c, zone, d: 0 });
      if (sansApplique(o, i)) return;
      // Applique grillagée, contre la surface la plus proche
      const bord = [['+z', -0.4, 0], ['-z', 0.4, 0], ['+x', 0, -0.4], ['-x', 0, 0.4]].find(([, dz, dx]) => surMaconnerie(x + dx, z + dz));
      const f = bord ? bord[0] : 'plafond', e = 0.09, a = 0.17, o2 = { couche: 'uni', couleur: c.map((v) => Math.min(1, v * 0.8 + 0.2)), emis: [2.6, 0], ombre: false }, g = { couche: 'metal', couleur: '#3a2a24', ombre: false };
      if (f === 'plafond') { lot(o.zone).boite([x - a, y - 0.05, z - a, x + a, y + 0.05, z + a], o2); lot(o.zone).boite([x - 0.03, y + 0.05, z - 0.03, x + 0.03, zones[zone].hauteur, z + 0.03], g); return; }
      const profond = () => { for (let d = 0; d < 0.45; d += 0.02) if (surMaconnerie(x + bord[2] / 0.4 * d, z + bord[1] / 0.4 * d)) return d; return 0.4; }, d = profond();
      lot(o.zone).avec(rotation(x, z, ANGLE_FACE[f], y), () => {
        lot(o.zone).boite([-a, -0.075, -d, a, 0.075, -d + e], o2);
        for (const s of [-0.09, 0, 0.09]) lot(o.zone).boite([s - 0.008, -0.095, -d, s + 0.008, 0.095, -d + e + 0.02], g);
        lot(o.zone).boite([-a - 0.03, 0.075, -d, a + 0.03, 0.11, -d + e + 0.04], g); lot(o.zone).boite([-a - 0.03, -0.11, -d, a + 0.03, -0.075, -d + 0.05], g);
      });
    });
  }

  // --- Halos : un seul appel pour tous ------------------------------------------------
  const halos = []; let maillageHalos = null;
  function halo(position, couleur, taille = 0.5, opacite = 0.5) {
    const h = { position: new THREE.Vector3(...position), couleur: new THREE.Color(), taille, opacite, visible: true, zone: null, vu: 1 };
    if (Array.isArray(couleur)) h.couleur.setRGB(...couleur); else h.couleur.set(couleur);
    halos.push(h); return h;
  }
  const voyants = [];
  function voyant(position, couleur, taille = 0.3) {
    const h = halo(position, '#ffffff', taille, 1), f = typeof couleur === 'function' ? couleur : () => couleur;
    voyants.push({ h, f }); return h;
  }
  function creerHalos() {
    const n = halos.length + 4, g = new THREE.InstancedBufferGeometry(), dyn = (k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('lieu', dyn(4)); g.setAttribute('lueur', dyn(4)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 lieu, lueur; varying vec2 v; varying vec4 l;
        void main(){ v = position.xy; l = lueur; vec4 q = viewMatrix * vec4(lieu.xyz, 1.); float d = length(q.xyz), a = min(lieu.w * .5, d * .5), k = (d - a) / d;
          q.xyz *= k; q.xy += position.xy * lieu.w * k * .5; l.a *= smoothstep(.25, 1.2, d); gl_Position = projectionMatrix * q; }`,
      fragmentShader: `varying vec2 v; varying vec4 l; void main(){ float r = length(v); float a = pow(max(1. - r, 0.), 2.4) + .9 * smoothstep(.22, .0, r); gl_FragColor = vec4(l.rgb * a * l.a, 1.);
        #include <colorspace_fragment>
        }` });
    jeter(g); jeter(m); maillageHalos = new THREE.Mesh(g, m); maillageHalos.frustumCulled = false; maillageHalos.renderOrder = 4; racine.add(maillageHalos);
  }
  function animerHalos(dt, cam) {
    const g = maillageHalos.geometry, a = g.attributes.lieu, b = g.attributes.lueur; let n = 0;
    for (const h of halos) {
      const o = h.opacite * (h.zone === null ? 1 : niveaux[h.zone].x);
      if (!h.visible || o < 0.01) continue;
      // Avancé vers l'œil pour ne pas couper le mur qui le porte : il faut donc vérifier qu'aucun mur ne le cache.
      if (cam) { const v = cuisson.libre(cam, h.position) ? 1 : 0; h.vu = dt > 0 ? h.vu + borne(v - h.vu, -dt * 9, dt * 9) : v; if (h.vu < 0.01) continue; }
      a.setXYZW(n, h.position.x, h.position.y, h.position.z, h.taille); b.setXYZW(n, h.couleur.r, h.couleur.g, h.couleur.b, o * h.vu); n++;
    }
    g.instanceCount = n; a.needsUpdate = b.needsUpdate = true;
  }

  // --- Meubles courants ---------------------------------------------------------------
  const cases = []; // portes de casiers, pour y accrocher les cachettes
  function casiers(b, { faces = null, couleur = '#ffffff', beants = 0.07, corps = '#8f3520' } = {}) {
    const l = lot(zoneDeBoite(b)), longX = b[3] - b[0] >= b[5] - b[2], L = longX ? b[3] - b[0] : b[5] - b[2], n = Math.max(1, Math.round(L / 0.46)), w = L / n;
    const f = faces || facesLibres(b).filter((q) => (q[1] === 'z') === longX);
    l.boite(b, { couche: 'metal', couleur: corps, pas: 0.6, par: Object.fromEntries(f.map((q) => [q, null])) });
    for (const face of f) for (let i = 0; i < n; i++) {
      const s0 = (longX ? b[0] : b[2]) + i * w, s1 = s0 + w, fixe = face === '+z' ? b[5] : face === '-z' ? b[2] : face === '+x' ? b[3] : b[0];
      const c = donnees.cachettes.find((q) => faceVers(q.sortie[0] - q.position[0], q.sortie[1] - q.position[2]) === face && (longX ? q.position[0] : q.position[2]) > s0 && (longX ? q.position[0] : q.position[2]) < s1 && Math.abs((longX ? q.position[2] : q.position[0]) - fixe) < 0.2);
      if (c) cases.push({ id: c.id, s0, s1, haut: b[4] - 0.03 });
      const noir = c || H() < beants, gros = face === '+z' || face === '-x', [g, d] = gros ? [s0, s1] : [s1, s0], P = (s, y) => (longX ? [s, y, fixe] : [fixe, y, s]);
      const v = 0.86 + H() * 0.2, t = teinte(couleur).map((k) => k * v);
      l.quad(P(g, 0), P(d, 0), P(d, b[4]), P(g, b[4]), { region: noir ? 'casierNoir' : 'casier', couleur: noir ? '#ffffff' : t, pas: 0.5 });
    }
  }
  function banc(b, { couleur = C.boisClair, metal = C.petrole } = {}) {
    const l = lot(zoneDeBoite(b)), longX = b[3] - b[0] >= b[5] - b[2], [s0, s1, t0, t1] = longX ? [b[0], b[3], b[2], b[5]] : [b[2], b[5], b[0], b[3]], h = b[4];
    const bt = (a, y0, c, d, y1, e) => (longX ? [a, y0, c, d, y1, e] : [c, y0, a, e, y1, d]), n = Math.max(2, Math.round((t1 - t0) / 0.2)), w = (t1 - t0) / n;
    for (let i = 0; i < n; i++) l.boite(bt(s0, h - 0.07, t0 + i * w + 0.01, s1, h, t0 + (i + 1) * w - 0.01), { couche: 'bois', couleur, pas: 0.6 });
    const pieds = Math.max(2, Math.round((s1 - s0) / 1.4) + 1), o = { couche: 'metal', couleur: metal, ombre: false };
    for (let i = 0; i < pieds; i++) { const s = lerp(s0 + 0.15, s1 - 0.15, i / (pieds - 1)); for (const t of [t0 + 0.03, t1 - 0.08]) l.boite(bt(s - 0.025, 0, t, s + 0.025, h - 0.07, t + 0.05), o); l.boite(bt(s - 0.025, h - 0.13, t0 + 0.03, s + 0.025, h - 0.07, t1 - 0.03), o); }
  }
  function filets(b, { couleur = '#9a938a', faces = ['+z', '-z', '+x', '-x', '+y'], ech = 1 } = {}) { lotAjoure().boite(b, { couche: 'filet', couleur, faces, ombre: false, bord: false, ech, pas: 1.2 }); }
  function cage(b, { couleur = '#4c5a5e', maille = '#8f8a82' } = {}) { // montants d'acier et grillage ; le contenu est à votre charge
    const l = lot(zoneDeBoite(b)), o = { couche: 'metal', couleur, ombre: false }, e = 0.05, [x0, y0, z0, x1, y1, z1] = b;
    for (const x of [x0, x1 - e]) for (const z of [z0, z1 - e]) l.boite([x, y0, z, x + e, y1, z + e], o);
    for (const y of [y0 + 0.06, (y0 + y1) / 2, y1 - e]) { for (const z of [z0, z1 - e]) l.boite([x0, y, z, x1, y + e, z + e], o); for (const x of [x0, x1 - e]) l.boite([x, y, z0, x + e, y + e, z1], o); }
    filets([x0 + 0.02, y0 + 0.08, z0 + 0.02, x1 - 0.02, y1 - 0.02, z1 - 0.02], { couleur: maille });
  }
  function miroir(b) { // panneau sur pied, tain mort
    const l = lot(zoneDeBoite(b)), longX = b[3] - b[0] >= b[5] - b[2], f = longX ? ['+z', '-z'] : ['+x', '-x'], t = { couche: 'miroir', couleur: '#ffffff', brillant: 2, bord: true, pas: 0.7 };
    l.boite([b[0], b[1] + 0.12, b[2], b[3], b[4], b[5]], { couche: 'bois', couleur: '#5a3826', par: { [f[0]]: t, [f[1]]: t }, dessous: true });
    for (const s of [0.08, 0.86]) { const o = { couche: 'metal', couleur: C.nuit, ombre: false }; const L = longX ? b[3] - b[0] : b[5] - b[2], a = (longX ? b[0] : b[2]) + s * L; l.boite(longX ? [a, 0, b[2] - 0.12, a + 0.08, 0.12, b[5] + 0.12] : [b[0] - 0.12, 0, a, b[3] + 0.12, 0.12, a + 0.08], o); }
  }
  function cloisons({ couleur = '#ffffff', couche = 'faience', chant = '#cdbb9b' } = {}) {
    for (const o of donnees.obstacles) if (/^(cloison|muret)/.test(o.id) && !traites.has(o.id)) { traites.add(o.id); lot(zoneDeBoite(o.boite)).boite(o.boite, { couche, couleur, pas: 0.5, par: { '+y': { couche: 'uni', couleur: chant } } }); }
  }
  function caisse(b, o = {}) { lot(zoneDeBoite(b)).boite(b, { couche: 'metal', couleur: '#6b6258', pas: 0.6, ...o }); }

  function decorGris() { // tout obstacle non traité garde au moins son volume exact
    cloisons();
    for (const o of donnees.obstacles) {
      if (traites.has(o.id)) continue; traites.add(o.id); const b = o.boite;
      if (o.genre === 'casiers' || /casiers/.test(o.id)) casiers(b); else if (o.genre === 'banc' || /^banc(-|$)(?!muscu)/.test(o.id)) banc(b);
      else if (o.genre === 'cage' || o.vue === false) cage(b); else if (o.genre === 'miroir') miroir(b);
      else caisse(b, /table|bureau|lit|etagere|caisses|bois|piano/.test(o.id) ? { couche: 'bois', couleur: '#a5764c' } : /canape|tapis|presse/.test(o.id) ? { couche: 'vinyle', couleur: '#8e3524' } : { couche: 'metal', couleur: '#76695b' });
    }
    return {};
  }

  // --- Signalétique, d'après les données ----------------------------------------------
  let panneauxFaits = false, tableauxFaits = false, portesFaites = false;
  const surMur = (p, face) => { const s = face[0] === '+' ? 1 : -1; return face[1] === 'z' ? [p[0], p[1], p[2] - s * 0.02] : [p[0] - s * 0.02, p[1], p[2]]; };
  const zoneDevant = (p, face) => { const s = face[0] === '+' ? 0.3 : -0.3; return zones[face[1] === 'z' ? zoneEn(p[0], p[1], p[2] + s) : zoneEn(p[0] + s, p[1], p[2])].id; };
  function panneaux({ sans = [] } = {}) {
    panneauxFaits = true;
    for (const p of donnees.panneaux || []) {
      if (sans.includes(p.texte)) continue;
      const court = p.texte.length <= 3, sortie = /SORTIE|ESCALIER|VESTIAIRES$/.test(p.texte), h = court ? 128 : 88, l = court ? 160 : Math.min(760, Math.max(260, 40 + p.texte.length * 34)), m = court ? 0.14 / 128 : 0.30 / 88;
      const r = matieres.texte(p.texte, { l, h, taille: court ? 92 : 56, fond: sortie ? '#3f5a35' : court ? '#e9d6ae' : C.creme, encre: sortie ? '#FFF3D0' : '#6d1f16' }), q = surMur(p.position, p.face);
      // Une veilleuse posée au même endroit cacherait le texte : le panneau passe au-dessus.
      const v = donnees.ilots.find((o) => Math.hypot(o.position[0] - q[0], o.position[2] - q[2]) < 0.6 && Math.abs(o.position[1] - q[1]) < 0.3); if (v) q[1] = v.position[1] + 0.31;
      plaque(lot(zoneDevant(p.position, p.face)), r, ...q, l * m, h * m, p.face, { emis: sortie ? [0.5, 0.2] : undefined });
    }
  }
  const tabl = [];
  function tableaux() {
    tableauxFaits = true;
    for (const t of donnees.tableaux || []) {
      const [L, h] = t.taille, l = lot(zoneDevant(t.position, t.face)), q = surMur(t.position, t.face), haut = Math.round(512 * h / L);
      plaque(l, L / h < 2.4 ? 'tableau' : matieres.texte('LOCAUX 0 — 9 VISITEURS', { l: 512, h: haut, taille: 60, fond: '#1b0f0c', encre: '#8a4a26' }), ...q, L, h, t.face, { epaisseur: 0.16, couleur: '#b9a48c' });
      const r = matieres.texte('VALENTIN', { l: 512, h: haut, taille: 120, fond: '#140805', encre: '#ff8436' }), v = nouveauLot(), a = ANGLE_FACE[t.face];
      v.quad([-L / 2, -h / 2, 0.175], [L / 2, -h / 2, 0.175], [L / 2, h / 2, 0.175], [-L / 2, h / 2, 0.175], { region: r, emis: [-1.5, 0], pas: 2 });
      const m = ajouterMaillage(v, { eclairage: 'sonde', p: q, propre: false, ombre: false }); m.position.set(...q); m.rotation.y = a; m.visible = false;
      const s = [Math.sin(a), Math.cos(a)], lueur = halo([q[0] + s[0] * 0.5, q[1], q[2] + s[1] * 0.5], '#ff6a20', L * 2.2, 0.35); lueur.visible = false;
      tabl.push({ m, lueur });
    }
  }
  function portesFixes() {
    portesFaites = true;
    for (const p of donnees.portesFixes || []) {
      const f = faceVers(...p.versSalle), l = lot(zones[zoneEn(p.position[0] + p.versSalle[0] * 0.3, 1, p.position[2] + p.versSalle[1] * 0.3)].id);
      l.avec(rotation(p.position[0], p.position[2], ANGLE_FACE[f]), () => {
        const cad = { couche: 'metal', couleur: C.petrole, ombre: false };
        l.boite([-0.5, 0, 0, 0.5, 2.08, 0.05], { couche: 'metal', couleur: C.petrole, ombre: false, par: { '+z': { region: 'porte', couleur: '#ffffff' } } });
        for (const s of [-0.58, 0.5]) l.boite([s, 0, 0, s + 0.08, 2.16, 0.08], cad); l.boite([-0.58, 2.08, 0, 0.58, 2.16, 0.08], cad);
      });
    }
  }

  // --- Objets à ramasser ----------------------------------------------------------------
  const objets = {};
  function objet(id, modele, opt = {}) { objets[id] = { modele, poses: opt.poses || {}, opt }; }
  function placeDe(id) {
    const fixe = donnees.interactions.find((i) => i.id === id && i.type === 'objet');
    if (fixe) return { id, p: fixe.position };
    const e = etat?.emplacements?.[id]; if (!e) return null;
    const cle = typeof e === 'string' ? e : e.id, q = donnees.emplacements[id].find((x) => x.id === cle);
    return q ? { id: q.id, p: q.position } : null;
  }
  const unObjet = (o, id) => {
    const l = nouveauLot(); o.modele(l);
    o.m = ajouterMaillage(l, { eclairage: 'sonde' }); o.m.visible = false; o.m.name = `objet-${id}`;
    o.halo = halo([0, -5, 0], '#ffb861', 0.5, 0.3); o.halo.visible = false; o.place = null; o.pris = false;
  };
  function placer(id) {
    const o = objets[id], q = placeDe(id);
    if (!q) { o.m.visible = o.halo.visible = false; o.place = null; return; }
    if (o.place === q.id) return;
    o.place = q.id;
    const [x, y, z] = q.p, a = { ...o.opt, ...o.poses[q.id] }, m = o.m;
    m.position.set(x + (a.dx || 0), a.y ?? y, z + (a.dz || 0)); m.rotation.set(...(a.rotation || [0, 0.5, 0])); m.scale.setScalar(a.echelle || 1);
    const e = a.sonde || [x, Math.max(0.35, y), z]; reeclairer(m, ...e);
    o.halo.position.set(m.position.x, Math.max(m.position.y + 0.05, 0.1), m.position.z);
  }

  // --- Mobiles, repères, interactions, cachettes ----------------------------------------
  const mobiles = {}, reperes = {}, actions = {}, caches = {}, tenue = {};
  function mobile(id, modele, animer) { mobiles[id] = { modele, animer }; }
  function repere(id, modele, animer, opt = {}) { reperes[id] = { modele, animer, opt }; }
  function interaction(id, modele, animer, opt = {}) { actions[id] = { modele, animer, opt }; }
  function cachette(id, modele) { caches[id] = { modele }; }

  const centre = (b) => [(b[0] + b[3]) / 2, (b[2] + b[5]) / 2];
  const relatif = (l, b, fn) => l.avec(new THREE.Matrix4().makeTranslation(-centre(b)[0], 0, -centre(b)[1]), fn);
  function chariotParDefaut(l, b) { // chariot à ballons de l'illustration
    const o = { couche: 'metal', couleur: '#52666e', ombre: false }, [x0, , z0, x1, h, z1] = b, r = 0.095;
    for (const x of [x0, x1 - 0.05]) for (const z of [z0, z1 - 0.05]) { l.boite([x, 0.14, z, x + 0.05, h, z + 0.05], o); l.cylindre([x + 0.025, 0.065, z], [x + 0.025, 0.065, z + 0.05], 0.065, { couche: 'uni', couleur: '#241613', cotes: 10 }); }
    for (const y of [0.2, h * 0.55, h - 0.06]) { for (const z of [z0, z1 - 0.05]) l.boite([x0, y, z, x1, y + 0.05, z + 0.05], o); for (const x of [x0, x1 - 0.05]) l.boite([x, y, z0, x + 0.05, y + 0.05, z1], o); }
    for (const y of [0.2, h * 0.55]) {
      l.boite([x0 + 0.04, y, z0 + 0.04, x1 - 0.04, y + 0.03, z1 - 0.04], { ...o, couleur: '#3a4a51' });
      const n = Math.floor((x1 - x0 - 0.12) / 0.2), m = Math.floor((z1 - z0 - 0.1) / 0.2);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (H() < 0.86) l.sphere([x0 + 0.17 + i * 0.2, y + 0.03 + r, z0 + 0.15 + j * 0.2], r, { tour: H() * 6, cotes: 8 });
    }
  }
  // Porte battante : deux vantaux, rabattus contre le mur du côté de la plus grande pièce.
  function porteBattante(id, b, sens) {
    const g = new THREE.Group(), surX = b[3] - b[0] > b[5] - b[2], L = surX ? b[3] - b[0] : b[5] - b[2], [cx, cz] = centre(b), h = b[4] - 0.04;
    if (!sens) { const a = surX ? [pieceEn(cx, cz + 0.6), pieceEn(cx, cz - 0.6)] : [pieceEn(cx + 0.6, cz), pieceEn(cx - 0.6, cz)], s = (z) => (z ? (z.rect[2] - z.rect[0]) * (z.rect[3] - z.rect[1]) : 0); sens = s(a[0]) >= s(a[1]) ? 1 : -1; }
    const e = (surX ? b[5] - b[2] : b[3] - b[0]) / 2 + 0.09;
    g.position.set(cx + (surX ? 0 : sens * e), 0, cz + (surX ? sens * e : 0)); g.rotation.y = surX ? (sens > 0 ? 0 : PI) : sens * PI / 2; racine.add(g);
    const vantaux = [-1, 1].map((s) => {
      const l = nouveauLot(), w = L / 2 - 0.02; const x0 = s < 0 ? 0 : -w;
      l.boite([x0, 0.01, -0.05, x0 + w, h, 0], { couche: 'metal', couleur: C.petrole, par: { '+z': { region: 'porte', couleur: '#ffffff', miroir: s > 0 }, '-z': { region: 'porte', couleur: '#ffffff', miroir: s < 0 } } });
      const m = ajouterMaillage(l, { eclairage: 'sonde', p: [g.position.x, 1.2, g.position.z], propre: false, parent: g }); m.position.x = s * L / 2; m.userData.s = s; return m;
    });
    return { m: g, animer: (_, { vers, de, t }) => { const o = (n) => (n === 'fermee' ? 0 : 1), k = lerp(o(de), o(vers), doux(t)); for (const v of vantaux) v.rotation.y = v.userData.s * k * PI * 0.965; } };
  }
  function creerMobiles() {
    for (const id in donnees.mobiles) {
      const d = donnees.mobiles[id], r = mobiles[id] || {}, b0 = d.etats[d.depart].boite || Object.values(d.etats).map((e) => e.boite).find(Boolean);
      const o = mobiles[id] = { ...r, de: d.depart, vers: d.depart, t: 1, duree: 1 };
      if (!r.modele && /^jacques/.test(id)) { o.m = null; continue; } // Jacques barre le passage lui-même
      if (!r.modele && /porte/.test(id)) { Object.assign(o, porteBattante(id, b0, r.sens)); continue; }
      const l = nouveauLot(), modele = r.modele || (/chariot/.test(id) ? chariotParDefaut : (q, b) => q.boite(b, { couche: 'metal', couleur: C.brique }));
      const pivot = r.modele && r.animer ? null : centre(b0); // sans animation propre : le maillage pivote autour de son centre
      if (pivot) relatif(l, b0, () => modele(l, b0)); else modele(l, b0);
      o.m = ajouterMaillage(l, { eclairage: 'sonde', p: [centre(b0)[0], 1, centre(b0)[1]] });
      if (pivot) o.m.position.set(pivot[0], 0, pivot[1]);
      o.animer = r.animer || ((m, { de, vers, t }) => {
        const A = d.etats[de].boite, B = d.etats[vers].boite; m.visible = !!(A || B) && !(t >= 1 && !B);
        const a = A || B, c = B || A; if (!a) return; const k = doux(t), p = centre(a), q = centre(c), tour = (x) => ((x[3] - x[0] > x[5] - x[2]) === (b0[3] - b0[0] > b0[5] - b0[2]) ? 0 : PI / 2);
        m.position.set(lerp(p[0], q[0], k), 0, lerp(p[1], q[1], k)); m.rotation.y = lerp(tour(a), tour(c), k);
      });
    }
  }
  function creerReperes() {
    for (const id in donnees.evenements) {
      const v = donnees.evenements[id].objet, r = reperes[id] || {}; if (!v) { delete reperes[id]; continue; }
      const o = reperes[id] = { ...r, opt: r.opt || {}, m: null, actif: false };
      if (r.modele) { const l = nouveauLot(); r.modele(l); o.m = ajouterMaillage(l, { eclairage: 'sonde', p: o.opt.sonde || [v[0], v[1] + 0.2, v[2]] }); o.m.position.set(...(o.opt.position || v)); }
      o.halo = halo(o.opt.halo || [v[0], v[1] + 0.15, v[2]], '#ff8a3a', 0.55, 0.75); o.halo.visible = false;
    }
  }
  function creerActions() {
    for (const id in actions) {
      const o = actions[id], i = donnees.interactions.find((q) => q.id === id), p = o.opt.position || i.position, l = nouveauLot(); o.modele(l);
      o.m = ajouterMaillage(l, { eclairage: 'sonde', p: o.opt.sonde || p }); o.m.position.set(...p); o.p = new THREE.Vector3(...(i?.position || p));
    }
  }
  function creerCachettes() {
    for (const c of donnees.cachettes) {
      const o = caches[c.id] ||= {}, dx = c.sortie[0] - c.position[0], dz = c.sortie[1] - c.position[2], f = faceVers(dx, dz), a = ANGLE_FACE[f], k = cases.find((q) => q.id === c.id);
      const b = donnees.obstacles.find(({ boite: q }) => dansRect([q[0], q[2], q[3], q[5]], c.position[0], c.position[2], 0.12))?.boite;
      let w = 0.62, haut = b ? b[4] - 0.05 : 1.95, px = c.position[0], pz = c.position[2];
      if (b) { if (f === '+z') pz = b[5]; else if (f === '-z') pz = b[2]; else if (f === '+x') px = b[3]; else px = b[0]; }
      if (k) { w = k.s1 - k.s0 - 0.02; haut = k.haut; if (f[1] === 'z') px = (k.s0 + k.s1) / 2; else pz = (k.s0 + k.s1) / 2; }
      if (o.modele === null) { continue; }
      const l = nouveauLot();
      if (o.modele) o.modele(l, { w, haut }); else l.boite([0, 0.03, 0, w, haut, 0.022], { couche: 'metal', couleur: '#7c2d1c', par: { '+z': { region: k || /casier/.test(c.id) ? 'casier' : 'porte', couleur: '#ffffff' } } });
      if (!k && b) lot(zones[zoneEn(px + dx * 0.4, 1, pz + dz * 0.4)].id).avec(rotation(px, pz, a), () => lot(zones[zoneEn(px + dx * 0.4, 1, pz + dz * 0.4)].id).quad([-w / 2, 0.02, 0.004], [w / 2, 0.02, 0.004], [w / 2, haut, 0.004], [-w / 2, haut, 0.004], { region: 'casierNoir' }));
      const g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = a; racine.add(g);
      o.m = ajouterMaillage(l, { eclairage: 'sonde', p: [c.sortie[0], 1.2, c.sortie[1]], parent: g }); o.m.position.set(-w / 2, 0, 0.012);
      o.p = new THREE.Vector3(px, 1.2, pz); o.ouvert = AJAR; o.cible = AJAR; o.dedans = false;
    }
  }
  const AJAR = 0.17; // rad : porte entrouverte de 5 à 8 cm, le signe d'une cachette

  // --- Vapeur -----------------------------------------------------------------------------
  const bouffees = [], jets = []; let maillageVapeur = null; const vapeurs = {};
  function creerVapeur() {
    const liste = donnees.vapeurs || [], aJets = (donnees.incidents?.vapeur || []).length > 0; if (!liste.length && !aJets) return;
    for (const v of liste) {
      const [x0, z0, x1, z1] = v.rect, n = borne(Math.round((x1 - x0) * (z1 - z0) / 8), 6, 10); vapeurs[v.id] = { v, force: 0, cible: 0 };
      for (let i = 0; i < n; i++) bouffees.push({ id: v.id, p: [lerp(x0 + 1, x1 - 1, (i + 0.5) / n), 1.0 + H() * 0.8, lerp(z0 + 1, z1 - 1, H())], t: 3 + H() * 1.4, g: H() * 9, f: 0 });
    }
    if (aJets) for (let i = 0; i < 6; i++) jets.push({ p: [0, -9, 0], t: 1.7, g: i * 1.7, f: 0 });
    const n = bouffees.length + jets.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('lieu', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('vie', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...rendu.lampe.uniforms, temps: { value: 0 } },
      vertexShader: `attribute vec4 lieu; attribute vec2 vie; varying vec2 v; varying vec2 s; varying vec3 p;
        void main(){ v = position.xy; s = vie; vec4 q = viewMatrix * vec4(lieu.xyz, 1.); q.xy += position.xy * lieu.w * vec2(.5, .42); p = (inverse(viewMatrix) * q).xyz; gl_Position = projectionMatrix * q; }`,
      fragmentShader: `uniform float temps; varying vec2 v; varying vec2 s; varying vec3 p; ${rendu.lampe.glsl}
        float h(vec2 q){ return fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); }
        float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
        void main(){
          vec2 q = v * 1.6 + s.y * 7. + vec2(temps * .05, -temps * .12);
          float a = smoothstep(1., .15, length(v)) * smoothstep(.22, .85, n(q) * .65 + n(q * 2.3) * .35) * s.x;
          vec3 V = cameraPosition - p; float d = length(V); a *= smoothstep(.4, 1.8, d);
          if (a < .01) discard;
          float e = eclatLampe(p, normalize(lampePos - p));
          gl_FragColor = vec4(vec3(.0085, .0044, .0032) + LAMPE * e * .55, a * .62);
          #include <colorspace_fragment>
        }` });
    jeter(g); jeter(m); maillageVapeur = new THREE.Mesh(g, m); maillageVapeur.frustumCulled = false; maillageVapeur.renderOrder = 3; racine.add(maillageVapeur);
  }
  function definirVapeur(id, active) { if (vapeurs[id]) vapeurs[id].cible = active ? 1 : 0; }
  function animerVapeur(dt, cam) {
    let ici = 0;
    for (const id in vapeurs) { const v = vapeurs[id]; v.force += borne(v.cible - v.force, -dt / 2.5, dt / 2.5); if (cam && dansRect(v.v.rect, cam.x, cam.z)) ici = v.force; }
    const u = rendu.lampe.uniforms.vapeurIci; u.value += (ici - u.value) * Math.min(1, dt * 3 + (dt === 0 ? 1 : 0));
    if (!maillageVapeur) return;
    for (const b of bouffees) b.f = vapeurs[b.id].force;
    const g = maillageVapeur.geometry, a = g.attributes.lieu, c = g.attributes.vie; let n = 0;
    const tous = [...bouffees, ...jets].filter((b) => b.f > 0.01); if (cam) for (const b of tous) b.d = (b.p[0] - cam.x) ** 2 + (b.p[2] - cam.z) ** 2;
    tous.sort((x, y) => y.d - x.d);
    for (const b of tous) { a.setXYZW(n, b.p[0] + Math.sin(temps * 0.21 + b.g) * 0.5, b.p[1] + Math.sin(temps * 0.17 + b.g * 2) * 0.15, b.p[2] + Math.cos(temps * 0.19 + b.g) * 0.5, b.t); c.setXY(n, b.f, b.g); n++; }
    maillageVapeur.material.uniforms.temps.value = temps % 500; g.instanceCount = n; a.needsUpdate = c.needsUpdate = true; maillageVapeur.visible = n > 0;
  }

  // --- Incidents : ce qui se voit ----------------------------------------------------------
  let ballon = null, lettres = null; const encours = {};
  function creerIncidents() {
    { const l = nouveauLot(); l.sphere([0, 0, 0], 0.095, { cotes: 14 }); ballon = ajouterMaillage(l, { eclairage: 'sonde', p: [0, 0, 0] }); ballon.visible = false; ballon.rotation.order = 'YXZ'; }
    if (donnees.incidents?.miroir) { const l = nouveauLot(), r = matieres.texte('DERRIÈRE', { fond: null, encre: '#d23a1c', l: 512, h: 120, taille: 104 }); l.quad([-0.85, -0.2, 0], [0.85, -0.2, 0], [0.85, 0.2, 0], [-0.85, 0.2, 0], { region: r, emis: [-0.45, 0], pas: 9 }); lettres = ajouterMaillage(l, { eclairage: 'sonde', p: [0, 0, 0], ajoure: true, ombre: false }); lettres.visible = false; }
  }
  const point = (p) => (Array.isArray(p) ? (p.length === 3 ? p : [p[0], 0, p[1]]) : p ? [p.x, p.y ?? 0, p.z] : null);
  function debutIncident({ id, position, duree = 5, params = {} }) {
    const p = point(params.position) || point(position), i = encours[id] = { t: 0, duree, p };
    if (id === 'ballon' && params.de) { i.de = point(params.de); i.a = point(params.a); ballon.visible = true; }
    if (id === 'tableaux') for (const t of tabl) t.m.visible = t.lueur.visible = true;
    if (id === 'jet-vapeur' && p) jets.forEach((j, k) => { j.p = [p[0] + (H() - 0.5) * 1.3, 0.5 + k * 0.34, p[2] + (H() - 0.5) * 1.3]; });
    if (id === 'miroir' && lettres) {
      const o = obstacle(params.obstacle); if (!o) return; const b = o.boite, cam = contexte.camera.position, mince = b[3] - b[0] < b[5] - b[2], [cx, cz] = centre(b), s = mince ? Math.sign(cam.x - cx) || 1 : Math.sign(cam.z - cz) || 1;
      lettres.position.set(mince ? (s > 0 ? b[3] : b[0]) + s * 0.012 : cx, 1.55, mince ? cz : (s > 0 ? b[5] : b[2]) + s * 0.012); lettres.rotation.y = mince ? s * PI / 2 : s > 0 ? 0 : PI; lettres.visible = true; lettres.material.uniforms.revele.value = 0;
    }
  }
  function finIncident({ id }) {
    const i = encours[id]; if (!i) return; delete encours[id];
    if (id === 'ballon') setTimeout(() => { if (!encours.ballon) ballon.visible = false; }, 2500); // il finit sa course sous les yeux du joueur
    if (id === 'tableaux') for (const t of tabl) t.m.visible = t.lueur.visible = false;
    if (id === 'silhouette') rendu.silhouette(0, 0, false, 0);
    if (id === 'miroir' && lettres) lettres.visible = false;
  }
  function animerIncidents(dt) {
    for (const id in encours) {
      const i = encours[id]; i.t += dt; const k = borne(i.t / i.duree);
      if (id === 'ballon' && i.de) {
        const e = 1 - (1 - k) ** 1.8, x = lerp(i.de[0], i.a[0], e), z = lerp(i.de[2], i.a[2], e), L = Math.hypot(i.a[0] - i.de[0], i.a[2] - i.de[2]);
        ballon.position.set(x, 0.1 + Math.abs(Math.sin(k * 26)) * 0.12 * (1 - k) ** 4, z); ballon.rotation.y = Math.atan2(i.a[0] - i.de[0], i.a[2] - i.de[2]); ballon.rotation.x = e * L / 0.095; reeclairer(ballon, x, 0.35, z);
      }
      if (id === 'silhouette' && i.p) rendu.silhouette(i.p[0], i.p[2], true, Math.min(1, i.t * 4, (i.duree - i.t) * 6));
      if (id === 'miroir' && lettres) lettres.material.uniforms.revele.value = reduit() ? 1 : borne(i.t / 2.6);
    }
    const jet = encours['jet-vapeur']; for (const j of jets) j.f += borne((jet && jet.t < jet.duree ? 1 : 0) - j.f, -dt, dt * 2);
  }

  // --- Finition : appelée par monde/index.js quand le constructeur a rendu la main ----------
  function terminer() {
    if (!mursFaits) mursEtSols();
    decorGris();
    for (const id of new Set([...Object.keys(donnees.emplacements || {}), ...donnees.interactions.filter((i) => i.type === 'objet').map((i) => i.id)])) objets[id] ??= { modele: MODELES[id.replace(/-\d$/, '')] || MODELES.defaut, poses: {}, opt: id === 'plan-evacuation' ? { rotation: [0, -PI / 2, 0] } : {} };
    creerMobiles(); creerReperes(); creerActions(); creerCachettes();
    for (const id in objets) unObjet(objets[id], id);
    if (!panneauxFaits) panneaux(); if (!tableauxFaits) tableaux(); if (!portesFaites) portesFixes();
    neonsParDefaut(); poserIlots(); creerIncidents();
    matieres.finirNiveau();
    cuisson = creerCuisson(occulteurs, lumieres, zoneEn, zones.map(() => [0.12, 0.092, 0.064]));
    for (const faire of attente.splice(0)) faire();
    for (const id in lots) { const m = ajouterMaillage(lots[id]); m.name = `decor-${id}`; m.matrixAutoUpdate = false; }
    if (sol) { const m = ajouterMaillage(sol, { ombre: false }); m.name = 'sols'; m.matrixAutoUpdate = false; }
    if (ajoure) { const m = ajouterMaillage(ajoure, { ajoure: true }); m.name = 'ajoure'; m.matrixAutoUpdate = false; }
    creerHalos(); creerVapeur();
    scene.add(racine);
    rendu.definirEclairage((x, z, cam) => cuisson.personnage(x, z, cam, niveaux));
  }

  // --- Vie du niveau ---------------------------------------------------------------------------
  function definirLumiere(zone, e, fondu) {
    const d = reduit() ? Math.max(1, fondu || 0) : fondu ?? 0.4;
    zones.forEach((z, i) => { if (zone !== '*' && z.id !== zone) return; const n = niveaux[i]; n.cx = e >= 1 ? 1 : 0; n.cy = e >= 2 ? 0.45 : 0; if (d <= 0) { n.x = n.cx; n.y = n.cy; } n.v = 1 / Math.max(0.01, d); });
  }
  surBus('lumiere:change', ({ zone, etat: e }) => definirLumiere(zone, e));
  surBus('vapeur:change', ({ id, active }) => definirVapeur(id, active));
  surBus('objet:pris', ({ id }) => { if (objets[id]) objets[id].pris = true; });
  surBus('obstacle:etat', ({ id, etat: e, duree }) => { const m = mobiles[id]; if (!m || !(e in donnees.mobiles[id].etats)) return; m.de = m.vers; m.vers = e; m.duree = Math.max(0.001, duree ?? donnees.mobiles[id].duree ?? 0.5); m.t = 0; });
  surBus('action:tenue', ({ id, active, progression = 0 }) => { const a = tenue[id] ??= { vue: 0 }; a.active = active; a.progression = progression; });
  surBus('cache:entre', ({ id }) => { const c = caches[id]; if (c?.m) { c.dedans = true; c.ouvert = 1.2; c.cible = 0; } });
  surBus('cache:sort', ({ id }) => { const c = caches[id]; if (c?.m) { c.dedans = false; c.m.visible = true; c.ouvert = 1.3; c.cible = AJAR; } });
  surBus('incident:debut', debutIncident);
  surBus('incident:fin', finIncident);

  function remettre() {
    zones.forEach((z) => definirLumiere(z.id, etat?.lumieres?.[z.id] ?? z.lumiere, 0));
    zones.forEach((_, i) => { niveaux[i].x = niveaux[i].cx; niveaux[i].y = niveaux[i].cy; });
    for (const id in vapeurs) { vapeurs[id].cible = (etat?.vapeurs?.[id] ?? vapeurs[id].v.actif) ? 1 : 0; vapeurs[id].force = vapeurs[id].cible; }
    for (const id in objets) { objets[id].pris = false; objets[id].place = null; }
    for (const id in mobiles) { const m = mobiles[id]; m.de = m.vers = donnees.mobiles[id].depart; m.t = 1; }
    for (const id in caches) Object.assign(caches[id], { dedans: false, ouvert: AJAR, cible: AJAR });
    for (const id in tenue) delete tenue[id];
    for (const id of Object.keys(encours)) finIncident({ id });
    ballon.visible = false; for (const j of jets) j.f = 0;
    update(0);
  }

  const P = new THREE.Vector3(), tache = new THREE.Vector3(); let tacheVue = false;
  const lisereDe = (cam, p, l = 4) => (cam ? borne((l - cam.distanceTo(p)) / 0.8) : 0);
  function update(dt) {
    temps += dt;
    const cam = contexte.camera?.position, doucement = reduit(), u = matieres.uniforms, c = { dt, temps, reduit: doucement, cam };
    niveaux.forEach((n, i) => {
      const v = dt * n.v; n.x += borne(n.cx - n.x, -v, v); n.y += borne(n.cy - n.y, -v, v); u.zonesLum.value[i].set(n.x, n.y);
    });
    if (cam) { // veilleuses reflétées par les vernis : les huit plus proches ; tache de lampe en retard
      for (const i of ilots) i.d = (i.p[0] - cam.x) ** 2 + (i.p[2] - cam.z) ** 2 + (niveaux[i.zone].x > 0.01 ? 0 : 1e6);
      ilots.sort((a, b) => a.d - b.d);
      for (let k = 0; k < 8; k++) { const i = ilots[k]; if (i && i.d < 1e6) { u.refletsP.value[k].set(...i.p, niveaux[i.zone].x); u.refletsC.value[k].set(...i.c, i.zone); } else u.refletsC.value[k].w = -1; }
      P.copy(rendu.lampe.position); if (!tacheVue || tache.distanceTo(P) > 4) { tache.copy(P); tacheVue = true; } else tache.lerp(P, 1 - Math.exp(-dt / 0.4));
      u.tachePos.value.copy(tache);
    }
    for (const id in mobiles) { const m = mobiles[id]; if (!m.m) continue; if (m.t < 1) m.t = Math.min(1, m.t + dt / m.duree); m.animer(m.m, { de: m.de, vers: m.vers, t: m.t, ...c }); }
    for (const id in objets) {
      const o = objets[id]; if (!o.pris && (etat?.objets?.includes(id) || etat?.retires?.includes(id))) o.pris = true;
      placer(id);
      const v = !!o.place && !o.pris; o.m.visible = o.halo.visible = v; if (!v) continue;
      const l = lisereDe(cam, o.m.position); o.m.material.uniforms.lisere.value = l; o.halo.opacite = (0.10 + 0.20 * l) * (doucement ? 1 : 0.85 + 0.15 * Math.sin(temps * 2));
    }
    const a = (liste, id) => (liste || []).some((e) => (e?.id ?? e) === id);
    for (const id in reperes) {
      const r = reperes[id]; r.actif = a(etat?.evenementsTires, id) && !a(etat?.evenementsJoues, id); r.halo.visible = r.actif; r.halo.opacite = doucement ? 0.5 : 0.38 + 0.24 * Math.sin(temps * 2.4);
      if (r.m) { r.m.material.uniforms.lisere.value = r.actif ? lisereDe(cam, r.halo.position) * 0.6 : 0; r.animer?.(r.m, r.actif, c); }
    }
    for (const id in actions) { const o = actions[id], t = tenue[id]; if (t) t.vue += (t.progression - t.vue) * Math.min(1, dt * 3); o.m.material.uniforms.lisere.value = lisereDe(cam, o.p) * 0.7; o.animer?.(o.m, { progression: t?.vue || 0, active: !!t?.active, ...c }); }
    for (const id in caches) { const o = caches[id]; if (!o.m) continue; o.ouvert += (o.cible - o.ouvert) * Math.min(1, dt * 5); o.m.rotation.y = -o.ouvert; o.m.visible = !(o.dedans && o.ouvert < 0.25); o.m.material.uniforms.lisere.value = lisereDe(cam, o.p); }
    for (const v of voyants) v.h.couleur.set(v.f());
    animerIncidents(dt); animerVapeur(dt, cam); animerHalos(dt, cam);
  }

  function detruire() {
    desabonner.forEach((f) => f?.()); scene.remove(racine);
    racine.traverse((o) => { o.geometry?.dispose?.(); });
    jetables.forEach((j) => j.dispose()); rendu.definirEclairage(null); rendu.silhouette(0, 0, false, 0); rendu.lampe.uniforms.vapeurIci.value = 0;
  }

  return {
    donnees, scene, racine, matieres, options, hasard: H, contexte,
    lot, lotSol, lotAjoure, nouveauLot, ajouterMaillage, reeclairer, occulter, boiteDe, facesLibres, zoneDeBoite,
    mursEtSols, plaque, tuyau, neon, ilots: definirIlots, casiers, banc, cage, filets, miroir, cloisons, caisse, decorGris, chariot: chariotParDefaut,
    panneaux, tableaux, portesFixes, texte: matieres.texte, peindre: matieres.peindre, outils: matieres.outils,
    halo, voyant, objet, mobile, repere, interaction, cachette, MODELES,
    zone: (x, y, z) => zones[zoneEn(x, y, z)], reduit,
    drapeau: (id) => !!etat?.drapeaux?.[id], moteur: (id) => (etat?.moteurs?.[id] ?? 0) > 0, objetPris: (id) => !!objets[id]?.pris, etatMobile: (id) => mobiles[id]?.vers,
    surBus, jeter, terminer, remettre, update, detruire, definirLumiere, definirVapeur,
  };
}

// --- Modèles d'objets, posés en 0,0,0. Un décor peut en redéfinir un par socle.objet(). ------------
const U = (couleur) => ({ couche: 'uni', couleur }), M = (couleur) => ({ couche: 'metal', couleur });
export const MODELES = {
  defaut(l) { l.boite([-0.12, 0, -0.08, 0.12, 0.12, 0.08], U(C.orange)); },
  sifflet(l) { l.avec(new THREE.Matrix4().makeScale(1.6, 1.6, 1.6), () => { l.cylindre([0, 0.045, -0.025], [0, 0.045, 0.025], 0.045, { ...U('#e8b23c'), cotes: 14 }); l.boite([0, 0.055, -0.02, 0.12, 0.088, 0.02], U('#e8b23c')); l.cylindre([-0.03, 0.09, -0.012], [-0.03, 0.09, 0.012], 0.018, U(C.nuit)); for (let i = 0; i < 9; i++) l.boite([-0.05 - i * 0.028, 0, Math.sin(i) * 0.03, -0.02 - i * 0.028, 0.012, Math.sin(i) * 0.03 + 0.016], U(C.brique)); }); },
  baskets(l) { for (const [z, a] of [[-0.1, 0.15], [0.1, -0.25]]) l.avec(rotation(0, z, a), () => { l.boite([-0.15, 0, -0.05, 0.15, 0.035, 0.05], U('#fff0d2')); l.boite([-0.14, 0.035, -0.045, 0.02, 0.13, 0.045], U('#e0632a')); l.boite([0.02, 0.035, -0.045, 0.14, 0.085, 0.045], U('#e0632a')); l.boite([0.11, 0.035, -0.047, 0.152, 0.07, 0.047], U('#fff0d2')); for (let i = 0; i < 3; i++) l.boite([0.03 + i * 0.03, 0.085, -0.03, 0.045 + i * 0.03, 0.095, 0.03], U('#fff0d2')); l.boite([-0.06, 0.05, -0.0465, 0, 0.11, 0.0465], U(C.creme)); }); },
  plan(l) { l.boite([-0.36, -0.27, 0, 0.36, 0.27, 0.012], { ...U(C.creme), par: { '+z': { region: 'plan' } } }); l.sphere([0, 0.24, 0.02], 0.016, { ...U(C.brique), cotes: 6 }); },
  'plan-evacuation'(l) { MODELES.plan(l); },
  fusible(l) { l.avec(new THREE.Matrix4().makeScale(1.6, 1.6, 1.6), () => { l.cylindre([-0.06, 0.04, 0], [0.06, 0.04, 0], 0.035, { ...U('#fff3dc'), cotes: 12 }); for (const s of [-1, 1]) l.cylindre([s * 0.055, 0.04, 0], [s * 0.1, 0.04, 0], 0.04, { ...M('#d99a35'), cotes: 12 }); l.boite([-0.025, 0.02, 0.022, 0.025, 0.06, 0.038], U(C.brique)); }); },
  'fusible-alarme'(l) { MODELES.fusible(l); },
  manivelle(l) { l.cylindre([0, 0, 0], [0, 0.32, 0], 0.018, M('#b9b2a4')); l.cylindre([0, 0.31, 0], [0.16, 0.31, 0], 0.018, M('#b9b2a4')); l.cylindre([0.15, 0.31, 0], [0.15, 0.45, 0], 0.028, U('#d23a26')); l.boite([-0.03, -0.02, -0.03, 0.03, 0.05, 0.03], M('#8d8a84')); },
  embout(l) { l.boite([-0.1, 0, -0.045, 0.06, 0.09, 0.045], M('#d0c6b2')); l.cylindre([0.06, 0.045, 0], [0.18, 0.045, 0], 0.03, M('#b9b2a4')); l.boite([-0.12, 0.02, -0.055, -0.08, 0.07, 0.055], U('#d23a26')); },
  pince(l) { for (const s of [-1, 1]) { l.avec(rotation(0, 0, s * 0.10), () => { l.cylindre([0, 0.03, 0], [-0.46, 0.03, 0], 0.017, { ...U('#d23a26'), cotes: 8 }); l.cylindre([-0.30, 0.03, 0], [-0.47, 0.03, 0], 0.024, { ...U('#2c2320'), cotes: 8 }); }); l.boite([0, 0.005, s * 0.012 - 0.018, 0.17, 0.055, s * 0.012 + 0.018], M('#a7a095')); } l.cylindre([0.03, 0, 0], [0.03, 0.065, 0], 0.03, M('#6d655c')); },
  cisaille(l) { MODELES.pince(l); },
  burette(l) { l.cylindre([0, 0, 0], [0, 0.11, 0], 0.075, { ...M('#a9442a'), cotes: 14, r2: 0.055 }); l.cylindre([0, 0.11, 0], [0, 0.16, 0], 0.03, M('#d99a35')); l.cylindre([0, 0.15, 0], [0.2, 0.27, 0], 0.012, { ...M('#d99a35'), r2: 0.005 }); },
  courroie(l) { const n = 14; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const p = (a) => [Math.cos(a) * (0.16 - k * 0.03), 0.02 + k * 0.03, Math.sin(a) * (0.11 - k * 0.02)]; l.cylindre(p(i / n * 2 * PI), p((i + 1) / n * 2 * PI), 0.017, { ...U('#2c2320'), cotes: 6, bouts: false }); } l.boite([0.12, 0.01, -0.03, 0.19, 0.06, 0.03], U(C.orange)); },
  gourde(l) { l.cylindre([0, 0, 0], [0, 0.2, 0], 0.045, { ...U('#D95A24'), cotes: 14 }); l.cylindre([0, 0.2, 0], [0, 0.25, 0], 0.03, U('#FFE8BD')); l.boite([-0.047, 0.07, -0.02, 0.047, 0.12, 0.048], U(C.creme)); },
  gants(l) { for (const [z, a] of [[-0.07, 0.2], [0.07, -0.3]]) l.avec(rotation(0, z, a), () => { l.boite([-0.14, 0, -0.05, 0.02, 0.04, 0.05], U('#D95A24')); for (let i = 0; i < 4; i++) l.boite([0.02, 0.004, -0.048 + i * 0.025, 0.11, 0.032, -0.028 + i * 0.025], U('#D95A24')); l.boite([-0.03, 0.004, 0.05, 0.04, 0.034, 0.08], U('#D95A24')); l.boite([-0.16, -0.002, -0.055, -0.13, 0.045, 0.055], U('#2c2320')); }); },
};

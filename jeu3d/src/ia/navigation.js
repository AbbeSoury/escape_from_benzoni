// Chemins sur le graphe de points de passage fourni par le monde (A3).
export function creerNavigation(contexte) {
  const { bus, collisions } = contexte;
  // Un peu moins que Philippe (0,35 m) : sa position le long d'un mur reste valable.
  const RAYON = 0.34;
  let noms = [], points = [], voisins = [], n = 0, indexDe = {};
  let cout, fin, avant, clos; // tableaux de travail

  function construire() {
    const { donnees } = contexte;
    noms = Object.keys(donnees.points);
    n = noms.length;
    indexDe = {};
    points = noms.map((id, i) => { indexDe[id] = i; return { id, x: donnees.points[id][0], z: donnees.points[id][1] }; });
    voisins = points.map(() => []);
    for (const [a, b] of donnees.liens) {
      const i = indexDe[a], j = indexDe[b];
      const longueur = Math.hypot(points[i].x - points[j].x, points[i].z - points[j].z);
      voisins[i].push({ j, cout: longueur }); voisins[j].push({ j: i, cout: longueur });
    }
    cout = new Float64Array(n); fin = new Float64Array(n);
    avant = new Int16Array(n); clos = new Uint8Array(n);
  }

  const d = { x: 0, z: 0 }, a = { x: 0, z: 0 };

  // Distance de (x, z) à chaque point relié en ligne droite, ou Infinity.
  function relier(x, z, sortie) {
    for (let r = RAYON; r > 0; r -= 0.15) {
      let trouve = false;
      for (let i = 0; i < n; i++) {
        const libre = collisions.passageLibre(x, z, points[i].x, points[i].z, r);
        sortie[i] = libre ? Math.hypot(points[i].x - x, points[i].z - z) : Infinity;
        if (libre) trouve = true;
      }
      if (trouve) return true;
    }
    return false;
  }

  // Remplit et renvoie `sortie`, liste de {x, z}, arrivée comprise. null si inaccessible.
  function chemin(depart, arrivee, sortie = [], direct = true) {
    sortie.length = 0;
    d.x = depart.x; d.z = depart.z; a.x = arrivee.x; a.z = arrivee.z;
    collisions.deplacer(d, 0, 0, RAYON + 0.01);
    collisions.deplacer(a, 0, 0, RAYON + 0.01);
    if (direct && collisions.passageLibre(d.x, d.z, a.x, a.z, RAYON)) {
      sortie.push({ x: a.x, z: a.z });
      return sortie;
    }
    if (!relier(d.x, d.z, cout) || !relier(a.x, a.z, fin)) return null;
    avant.fill(-1); clos.fill(0);
    let meilleur = -1, total = Infinity;
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!clos[k] && cout[k] < Infinity && (i < 0 || cout[k] < cout[i])) i = k;
      if (i < 0 || cout[i] >= total) break;
      clos[i] = 1;
      if (cout[i] + fin[i] < total) { total = cout[i] + fin[i]; meilleur = i; }
      const liste = voisins[i];
      for (let v = 0; v < liste.length; v++) {
        const { j, cout: c } = liste[v];
        if (clos[j] || cout[i] + c >= cout[j] || !collisions.lienOuvert(noms[i], noms[j])) continue;
        cout[j] = cout[i] + c; avant[j] = i;
      }
    }
    if (meilleur < 0) return null;
    for (let i = meilleur; i >= 0; i = avant[i]) sortie.push(points[i]);
    sortie.reverse();
    sortie.push({ x: a.x, z: a.z });
    return sortie;
  }

  // Point de passage le plus proche, de préférence relié en ligne droite.
  function pointProche(x, z) {
    let proche = points[0], min = Infinity;
    for (let i = 0; i < n; i++) {
      let dist = Math.hypot(points[i].x - x, points[i].z - z);
      if (dist < min && !collisions.passageLibre(x, z, points[i].x, points[i].z, 0.2)) dist += 30;
      if (dist < min) { min = dist; proche = points[i]; }
    }
    return proche;
  }

  return {
    get points() { return points; },
    chemin, pointProche,
    point(id) { return points[indexDe[id]]; },
    // Voisins ouverts d'un point, ajoutés à `sortie`.
    voisinsDe(point, sortie) {
      for (const { j } of voisins[indexDe[point.id]]) {
        if (collisions.lienOuvert(point.id, noms[j]) && !sortie.includes(points[j])) sortie.push(points[j]);
      }
      return sortie;
    },
    init() { bus.on('niveau:charger', construire); },
    update() {},
  };
}

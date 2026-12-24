// window.__jeu, seulement avec ?debug=1 (terrain-3 A9, v1-commun C12). Sert aux tests.
import { NIVEAUX } from '../monde/niveaux/index.js';
import { REGLAGES } from './constantes.js';

const DEGAGEMENT = 0.45, OUVERTURE = 1.2, PORTEE = 1.5; // m

export function installerDebug(contexte) {
  const { bus, etat, options, collisions, navigation, joueur, philippe, jacques, dialogues, objectifs, cache } = contexte;

  function avancer(secondes) {
    const n = Math.round(secondes * 60);
    for (let i = 0; i < n && (etat.phase === 'jeu' || etat.phase === 'interlude'); i++) contexte.simuler(1 / 60);
  }

  function allerPose(id) {
    const pose = contexte.donnees.poses.find((p) => p.id === id);
    if (!pose) return false;
    etat.cache = null;
    joueur.pitch = 0;
    joueur.teleporter(pose.position[0], pose.position[1], pose.yaw);
    return true;
  }

  window.__jeu = {
    get graine() { return etat.graine; },
    get donnees() { return contexte.donnees; },
    etat, options, joueur, philippe, jacques,
    collisions, navigation, dialogues, objectifs, cache, bus, contexte, // en plus du contrat
    get journal() { return bus.journal; },
    demarrer(graine, niveau) { contexte.nouvellePartie(graine, niveau); },
    allerNiveau: contexte.allerNiveau,
    recommencer() { contexte.recommencer(); },
    terminerNiveau(solution) {
      if (etat.phase !== 'jeu') return false;
      etat.solution = solution ?? etat.solution;
      const { sorties } = contexte.donnees;
      contexte.niveaux.terminer((sorties.find((x) => x.id === solution) || sorties[0]).id);
      return true;
    },
    teleporter(x, z, yaw) { etat.cache = null; joueur.teleporter(x, z, yaw); },
    placerPhilippe(x, z, yaw, nouvelEtat) { philippe.placer(x, z, yaw, nouvelEtat); },
    figerPhilippe(booleen) { philippe.figer(booleen); },
    donner(idObjet) { objectifs.donner(idObjet); },
    definirStats(stats) { Object.assign(etat.stats, stats); },
    ouvrirDialogue(id) {
      if (id === 'face') return dialogues.ouvrirFace(true);
      if (contexte.donnees.jacques[id]) jacques.installer(id);
      return dialogues.ouvrirEvenement(id);
    },
    forcerJet(valeur) { dialogues.forcerJet(valeur); },
    forcerFouille(valeur) { cache.forcerJet(valeur); }, // et les cachettes proches sont alors toutes visitées
    entrerCachette(id, vuEntrer = false) { return cache.entrer(id, vuEntrer); },
    forcerIncident(id) { return contexte.metteur.forcer(id); },
    incidents(booleen) { contexte.metteur.activer(booleen); },
    stress(n) { if (n !== undefined) etat.stress = Math.min(100, Math.max(0, n)); return etat.stress; },
    torche(booleen) { contexte.torche.basculer(booleen); },
    lumiere(zone, valeur) { contexte.lumiere.definir(zone, valeur); },
    drapeau(id, booleen = true) { if (booleen) etat.drapeaux[id] = true; else delete etat.drapeaux[id]; objectifs.rafraichir(); },
    allerPose,
    interfaceVisible(booleen) { contexte.conteneurInterface.style.visibility = booleen ? '' : 'hidden'; },
    avancer,
    verifierPlan: (id) => (id ? [id] : Object.keys(NIVEAUX)).flatMap((n) => verifierPlan(NIVEAUX[n]).map((e) => `${n} : ${e}`)),
    mesures: () => ({ ...contexte.rendu.mesures(), ...contexte.audio.mesures() }),
  };
}

// Contrôle sur les données seules, quel que soit l'état de la partie.
function verifierPlan(donnees) {
  const erreurs = [], { points, liens, zones, mobiles } = donnees;
  const fixes = [...donnees.murs, ...donnees.obstacles].map(({ id, boite }) => [id, boite]);
  const dansZone = (x, z) => zones.some(({ rect: r }) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
  const etatDe = (cas, id) => mobiles[id].etats[cas[id] ?? mobiles[id].depart];
  const distance = (b, x, z) => Math.hypot(x - Math.max(b[0], Math.min(x, b[3])), z - Math.max(b[2], Math.min(z, b[5])));
  const boitesDe = (cas) => {
    const liste = fixes.slice();
    for (const id in mobiles) { const { boite } = etatDe(cas, id); if (boite) liste.push([id, boite]); }
    return liste;
  };
  const gene = (boites, xa, za, xb, zb, rayon) => {
    const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, zb - za) / 0.05));
    for (let i = 0; i <= n; i++) {
      const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n;
      for (const [id, b] of boites) if (distance(b, x, z) < rayon - 1e-6) return id;
    }
    return null;
  };

  for (const id in points) if (!dansZone(...points[id])) erreurs.push(`Point ${id} hors zone`);
  for (const { id, de, a } of donnees.ouvertures) {
    if (Math.hypot(a[0] - de[0], a[1] - de[1]) < OUVERTURE - 1e-6) erreurs.push(`Ouverture ${id} de moins de ${OUVERTURE} m`);
  }

  const cas = [{}];
  for (const id in mobiles) for (const e in mobiles[id].etats) if (e !== mobiles[id].depart) cas.push({ [id]: e });
  for (const c of cas) {
    const nom = JSON.stringify(c), boites = boitesDe(c), coupes = [];
    for (const id in mobiles) coupes.push(...etatDe(c, id).liens);
    const ouverts = liens.filter(([a, b]) => !coupes.some(([x, y]) => (a === x && b === y) || (a === y && b === x)));
    for (const [a, b] of ouverts) {
      if (!points[a] || !points[b]) { erreurs.push(`Lien ${a}-${b} : point inconnu`); continue; }
      const id = gene(boites, ...points[a], ...points[b], DEGAGEMENT);
      if (id) erreurs.push(`Lien ${a}-${b} à moins de ${DEGAGEMENT} m de ${id} ${nom}`);
    }
    // Une pièce fermée à clé au départ doit être reliée une fois ouverte, pas avant.
    const verrous = Object.values(mobiles).filter((m) => m.depart === 'fermee').flatMap((m) => m.etats.fermee.liens), relies = ouverts.concat(verrous.filter((v) => !ouverts.includes(v)));
    const premier = Object.keys(points)[0], vus = new Set([premier]), file = [premier];
    while (file.length) {
      const p = file.pop();
      for (const [a, b] of relies) {
        const suivant = a === p ? b : b === p ? a : null;
        if (suivant && !vus.has(suivant)) { vus.add(suivant); file.push(suivant); }
      }
    }
    for (const id in points) if (!vus.has(id)) erreurs.push(`Point ${id} isolé ${nom}`);
    if (!donnees.prologue && ouverts.length - Object.keys(points).length + 1 < 2) erreurs.push(`Moins de deux cycles ${nom}`);
  }

  const boites = boitesDe({}), lieux = [];
  for (const i of donnees.interactions) {
    if (i.position) lieux.push([i.id, i.position]);
    else for (const e in i.positions) lieux.push([`${i.id} (${e})`, i.positions[e]]);
  }
  for (const o in donnees.emplacements) for (const l of donnees.emplacements[o]) lieux.push([`${o} (${l.id})`, l.position]);
  for (const c of donnees.cachettes) lieux.push([`cachette ${c.id}`, c.position]);
  const rayon = REGLAGES.joueur.rayon;
  for (const [nom, p] of lieux) {
    let accessible = false;
    for (let a = 0; a < 48 && !accessible; a++) for (let r = 0; r < PORTEE && !accessible; r += 0.1) {
      const x = p[0] + Math.cos(a * Math.PI / 24) * r, z = p[2] + Math.sin(a * Math.PI / 24) * r;
      if (!dansZone(x, z) || gene(boites, x, z, x, z, rayon)) continue;
      accessible = Object.values(points).some((q) => Math.hypot(q[0] - x, q[1] - z) < 8 && !gene(boites, x, z, q[0], q[1], rayon));
    }
    if (!accessible) erreurs.push(`${nom} inaccessible`);
  }
  for (const c of donnees.cachettes) if (gene(boites, ...c.sortie, ...c.sortie, rayon)) erreurs.push(`cachette ${c.id} : sortie encombrée`);
  return erreurs;
}

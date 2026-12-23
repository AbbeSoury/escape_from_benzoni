// window.__jeu, seulement avec ?debug=1 (A9 du brief). Sert aux tests.
import { REGLAGES } from './constantes.js';

const DEGAGEMENT = 0.45; // m

export function installerDebug(contexte) {
  const { bus, etat, options, donnees, collisions, navigation, joueur, philippe, jacques, dialogues, objectifs } = contexte;

  function avancer(secondes) {
    const n = Math.round(secondes * 60);
    for (let i = 0; i < n && etat.phase === 'jeu'; i++) contexte.simuler(1 / 60);
  }

  const boitesDe = (etats) => {
    const liste = [];
    for (const m of donnees.murs) liste.push([m.id, m.boite]);
    for (const o of donnees.obstacles) liste.push([o.id, o.boite]);
    for (const id in donnees.mobiles) {
      const { boite } = donnees.mobiles[id].etats[etats[id] || donnees.mobiles[id].depart];
      if (boite) liste.push([id, boite]);
    }
    return liste;
  };
  function distancePoint(b, x, z) {
    return Math.hypot(x - Math.max(b[0], Math.min(x, b[3])), z - Math.max(b[2], Math.min(z, b[5])));
  }

  function verifierPlan() { // sur les données seules, quel que soit l'état de la partie
    const erreurs = [], { points, liens, zones } = donnees;
    const boites = boitesDe({});
    const dansZone = (x, z) => zones.some(({ rect: r }) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const libre = (xa, za, xb, zb, rayon) => {
      const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, zb - za) / 0.05));
      for (let i = 0; i <= n; i++) {
        const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n;
        for (const [id, b] of boites) if (distancePoint(b, x, z) < rayon - 1e-6) return id;
      }
      return null;
    };

    for (const id in points) if (!dansZone(...points[id])) erreurs.push(`Point ${id} hors zone`);
    for (const [a, b] of liens) {
      if (!points[a] || !points[b]) { erreurs.push(`Lien ${a}-${b} : point inconnu`); continue; }
      const gene = libre(...points[a], ...points[b], DEGAGEMENT);
      if (gene) erreurs.push(`Lien ${a}-${b} à moins de ${DEGAGEMENT} m de ${gene}`);
    }

    const cas = [{}, { chariot: 'bloquant' }, { 'jacques-passage': 'present' }, { 'jacques-gradins': 'present' }];
    for (const etats of cas) {
      const coupes = [];
      for (const id in donnees.mobiles) coupes.push(...donnees.mobiles[id].etats[etats[id] || donnees.mobiles[id].depart].liens);
      const vus = new Set(['A6']), file = ['A6'];
      while (file.length) {
        const p = file.pop();
        for (const [a, b] of liens) {
          if (a !== p && b !== p) continue;
          if (coupes.some(([c, d]) => (a === c && b === d) || (a === d && b === c))) continue;
          const suivant = a === p ? b : a;
          if (!vus.has(suivant)) { vus.add(suivant); file.push(suivant); }
        }
      }
      for (const id in points) if (!vus.has(id)) erreurs.push(`Point ${id} isolé (${JSON.stringify(etats)})`);
    }

    const lieux = [];
    for (const i of donnees.interactions) {
      if (i.position) lieux.push([i.id, i.position]);
      else for (const e in i.positions) lieux.push([`${i.id} (${e})`, i.positions[e]]);
    }
    for (const o in donnees.emplacements) for (const l of donnees.emplacements[o]) lieux.push([`${o} (${l.id})`, l.position]);
    for (const [nom, p] of lieux) {
      let accessible = false;
      for (let a = 0; a < 48 && !accessible; a++) for (let r = 0; r < 1.5 && !accessible; r += 0.1) {
        const x = p[0] + Math.cos(a * Math.PI / 24) * r, z = p[2] + Math.sin(a * Math.PI / 24) * r;
        if (!dansZone(x, z) || libre(x, z, x, z, REGLAGES.joueur.rayon)) continue;
        accessible = Object.values(points).some((q) => Math.hypot(q[0] - x, q[1] - z) < 8 && !libre(x, z, q[0], q[1], REGLAGES.joueur.rayon));
      }
      if (!accessible) erreurs.push(`${nom} inaccessible`);
    }
    return erreurs;
  }

  window.__jeu = {
    get graine() { return etat.graine; },
    etat, options, joueur, philippe, jacques, donnees,
    collisions, navigation, dialogues, objectifs, bus, // en plus du contrat
    get journal() { return bus.journal; },
    demarrer(graine) { contexte.nouvellePartie(graine); },
    teleporter(x, z, yaw) { joueur.teleporter(x, z, yaw); },
    placerPhilippe(x, z, yaw, nouvelEtat) { philippe.placer(x, z, yaw, nouvelEtat); },
    figerPhilippe(booleen) { philippe.figer(booleen); },
    donner(idObjet) { objectifs.donner(idObjet); },
    definirStats(stats) { Object.assign(etat.stats, stats); },
    ouvrirDialogue(id) {
      if (id === 'face') return dialogues.ouvrirFace(true);
      if (id.startsWith('jacques-')) jacques.installer(id);
      return dialogues.ouvrirEvenement(id);
    },
    forcerJet(valeur) { dialogues.forcerJet(valeur); },
    avancer, verifierPlan,
    mesures: () => ({ ...contexte.rendu.mesures(), ...contexte.audio.mesures() }),
  };
}

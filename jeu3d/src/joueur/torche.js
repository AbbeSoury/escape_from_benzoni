// Lampe torche (v1-commun, C7). Elle vacille quand Philippe approche, jamais autrement.
import { REGLAGES } from '../noyau/constantes.js';

const R = REGLAGES.lampe;

export function creerTorche(contexte) {
  const { bus, etat, options, rendu, entrees } = contexte;
  const reglage = { allumee: true, intensite: 1, tremblement: 0 }; // réutilisé à chaque image
  let prochain = 0, creux = 0, alea = null;

  const torche = {
    get active() { return etat.torche.allumee && etat.torche.panne <= 0 && !etat.cache; },
    basculer(allumee = !etat.torche.allumee, cause = 'joueur') {
      if (etat.torche.allumee === allumee) return;
      etat.torche.allumee = allumee;
      bus.emit('torche:change', { allumee, cause });
    },
    panne(secondes) {
      if (etat.torche.allumee && etat.torche.panne <= 0) bus.emit('torche:change', { allumee: false, cause: 'panne' });
      etat.torche.panne = Math.max(etat.torche.panne, secondes);
    },
    init() {
      bus.on('niveau:charger', () => {
        prochain = creux = 0;
        alea = contexte.alea.deriver(`torche:${etat.niveau}:${etat.essai}`);
        afficher(1);
      });
      entrees.sur('lampe', () => {
        if (etat.phase === 'jeu' && !etat.cache && etat.torche.panne <= 0) torche.basculer();
      });
    },
    update(dt) {
      const t = etat.torche;
      if (t.panne > 0 && (t.panne -= dt) <= 0) {
        t.panne = 0;
        if (t.allumee) bus.emit('torche:change', { allumee: true, cause: 'panne' });
      }
      afficher(vaciller(dt));
    },
  };

  function vaciller(dt) {
    const distance = contexte.philippe.distanceJoueur();
    if (creux > 0) creux -= dt;
    if (distance > R.portee) { prochain = 0; creux = 0; return 1; }
    const force = Math.min(1, (R.portee - distance) / (R.portee - R.proche));
    if (options.valeurs.reduireEffets) { creux = 0; return 1 - (1 - R.reduite) * force; }
    prochain -= dt;
    if (prochain <= 0) {
      const ecart = 1 / (R.creuxLoin + (R.creuxProche - R.creuxLoin) * force);
      prochain = ecart * (1 + alea.suivant() * 0.25); // jamais plus vite que la cadence annoncée
      if (torche.active) { creux = R.dureeCreux; bus.emit('torche:vacille', { force }); }
    }
    return creux > 0 ? R.creux : 1;
  }

  function afficher(intensite) {
    const active = torche.active;
    etat.torche.intensite = active ? intensite : 0;
    reglage.allumee = active;
    reglage.intensite = etat.torche.intensite;
    reglage.tremblement = options.valeurs.reduireEffets ? 0 : Math.max(0, (etat.stress - R.tremble) / (REGLAGES.stress.max - R.tremble));
    rendu.definirTorche(reglage);
  }

  return torche;
}

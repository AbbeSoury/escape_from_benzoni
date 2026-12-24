// Enchaînement des niveaux (v1-commun, C2) : chargement, nouvel essai, sortie, interlude.
import { DIALOGUES } from './dialogues/index.js';
import { REGLAGES } from './constantes.js';
import { tirerNiveau } from './etat.js';
import { sauverProgression } from './sauvegarde.js';

const R = REGLAGES.interlude;

export function creerNiveaux(contexte, NIVEAUX, ORDRE) {
  const { bus, etat, entrees } = contexte;
  let charge = false, interlude = null;

  function charger(id) {
    if (charge) bus.emit('niveau:quitter', infos());
    const donnees = NIVEAUX[id];
    if (id !== etat.niveau) etat.essai = 0;
    etat.niveau = id;
    contexte.donnees = donnees;
    contexte.dialoguesNiveau = DIALOGUES[id];
    etat.reinitialiserNiveau(donnees);
    tirerNiveau(etat, contexte.alea, donnees);
    charge = true;
    bus.emit('niveau:charger', infos());
    bus.emit('niveau:pret', infos());
  }

  function infos() {
    const { id, niveau, titre } = contexte.donnees;
    return { id, niveau, titre, essai: etat.essai };
  }

  const niveaux = {
    charger,
    parNumero: (n) => ORDRE.find((id) => NIVEAUX[id].niveau === n) ?? null,
    recommencer() {
      etat.restaurerEntree();
      etat.essai++;
      interlude = null;
      charger(etat.niveau);
    },
    suivant() { return ORDRE[ORDRE.indexOf(etat.niveau) + 1] ?? null; },

    // La sortie est franchie. L'interlude masque le chargement du niveau suivant.
    terminer(sortie) {
      const { id, niveau, titre } = contexte.donnees;
      const { temps, stats, objets, historique } = etat;
      const suivant = niveaux.suivant();
      const solution = suivant ? etat.solution : sortie; // au dernier niveau, la porte franchie décide de la fin
      if (contexte.donnees.prologue) etat.tempsTotal = etat.stress = 0; // l'introduction ne compte pas dans la partie
      else historique.niveaux.push({ id, niveau, titre, solution, temps });
      for (const e of etat.evenementsJoues) historique.evenements.push({ niveau: id, ...e });
      etat.phase = suivant ? 'interlude' : 'victoire';
      bus.emit('niveau:termine', { id, solution, sortie, temps, stats: { ...stats }, objets: objets.slice() });
      if (suivant) {
        interlude = { suivant, images: 0, temps: 0, pret: false };
        contexte.ecrans.montrerInterlude(NIVEAUX[suivant].niveau, contexte.donnees.prologue ? null : { titre, temps, avant: etat.entree.stats, apres: stats });
        return;
      }
      const fin = etat.drapeaux.chrono ? 'chrono' : sortie;
      const fins = sauverProgression(etat, fin);
      bus.emit('partie:victoire', {
        stats: { ...stats }, objets: objets.slice(), temps: etat.tempsTotal, graine: etat.graine, solution, fin, fins,
        niveaux: historique.niveaux.slice(), evenements: historique.evenements.slice(),
      });
    },

    init() {
      entrees.sur('passer', () => { if (interlude?.temps >= R.passable) finir(); });
      bus.on('partie:preparer', () => { interlude = null; });
    },
    update(dtReel) { // pendant l'interlude seulement
      if (!interlude) return;
      interlude.temps += dtReel;
      if (!interlude.pret) {
        if (++interlude.images < R.imagesNoires) return; // l'écran noir doit être peint avant le calcul
        charger(interlude.suivant);
        interlude.pret = true;
      } else if (interlude.temps >= R.duree) finir();
    },
  };

  function finir() {
    if (!interlude?.pret) return;
    interlude = null;
    etat.phase = 'jeu';
    contexte.ecrans.montrer(null);
    entrees.reprendreVerrou();
  }

  return niveaux;
}

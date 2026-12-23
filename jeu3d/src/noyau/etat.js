import { CARACS } from './dialogues-donnees.js';

export function creerEtat() {
  const etat = {
    phase: 'accueil',
    reinitialiser(graine) {
      etat.graine = graine;
      etat.stats = {};
      for (const id in CARACS) etat.stats[id] = CARACS[id].depart;
      etat.objets = [];
      etat.courant = false;
      etat.porteOuverte = false;
      etat.progressionPorte = 0;
      etat.temps = 0;
      etat.evenementsTires = [];
      etat.evenementsJoues = [];
      etat.emplacements = { fusible: null, manivelle: null }; // identifiants d'emplacement
      etat.indices = [];
      etat.echelleTemps = 1;
      etat.usages = {}; // choix déjà joués en face à face : Philippe apprend
      etat.retires = []; // objets qui ne sont plus à leur emplacement
      etat.porteVue = false;
    },
  };
  etat.reinitialiser(0);
  return etat;
}

// Tirage de la partie : un événement de Jacques, quatre autres, un emplacement par objet.
export function tirerPartie(etat, alea, evenements, donnees) {
  const de = alea.deriver('tirage');
  const jacques = [], autres = [];
  for (const id in evenements) (id.startsWith('jacques-') ? jacques : autres).push(id);
  etat.evenementsTires = [de.choisir(jacques), ...de.melanger(autres).slice(0, 4)];
  for (const objet in donnees.emplacements) {
    etat.emplacements[objet] = de.choisir(donnees.emplacements[objet]).id;
  }
}

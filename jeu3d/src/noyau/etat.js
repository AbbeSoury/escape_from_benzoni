// État partagé (v1-commun, C2 et C5). Une partie garde ses acquis, un niveau repart de zéro.
import { CARACS } from './dialogues-donnees.js';
import { REGLAGES } from './constantes.js';

const PERSISTANT = ['graine', 'stats', 'objets', 'usages', 'fouilles', 'tempsTotal', 'historique', 'stress'];

export function creerEtat() {
  const etat = {
    phase: 'accueil', // 'accueil' | 'jeu' | 'pause' | 'interlude' | 'gameover' | 'victoire'
    niveau: 'terrain', essai: 0, entree: null,
    get courant() { return !!etat.drapeaux.courant; },

    reinitialiser(graine) { // nouvelle partie
      etat.graine = graine;
      etat.stats = {};
      for (const id in CARACS) etat.stats[id] = CARACS[id].depart;
      etat.objets = [];
      etat.usages = {}; // choix déjà joués en face à face : Philippe apprend
      etat.fouilles = 0; // cachettes ouvertes sur lui depuis le début
      etat.tempsTotal = 0;
      etat.stress = 0; // 0 à 100
      etat.historique = { niveaux: [], evenements: [] };
      etat.essai = 0;
      etat.reinitialiserNiveau(null);
    },

    reinitialiserNiveau(donnees) {
      etat.temps = 0; // du niveau
      etat.echelleTemps = 1;
      etat.objets = etat.objets.filter((id) => REGLAGES.objetsPersistants.includes(id));
      etat.retires = []; // objets qui ne sont plus à leur emplacement
      etat.drapeaux = {};
      etat.moteurs = {}; // id: secondes restantes
      etat.progres = {}; // action: 0 à 1
      etat.vues = {}; // interactions repérées
      etat.solution = '';
      etat.lumieres = {}; etat.vapeurs = {};
      etat.indices = [];
      etat.emplacements = {};
      etat.evenementsTires = [];
      etat.evenementsJoues = [];
      etat.torche = { allumee: true, panne: 0, intensite: 1 };
      etat.stress = Math.min(etat.stress, REGLAGES.stress.entree);
      etat.cache = null; // { id, phase: 'entre' | 'dedans' | 'fouille' | 'sort', vuEntrer }
      etat.fouilleReussie = false;
      etat.incident = null; // { id, reste }
      if (!donnees) return;
      for (const zone of donnees.zones) etat.lumieres[zone.id] = zone.lumiere;
      for (const vapeur of donnees.vapeurs) etat.vapeurs[vapeur.id] = vapeur.actif;
      etat.entree = structuredClone(Object.fromEntries(PERSISTANT.map((cle) => [cle, etat[cle]])));
    },

    restaurerEntree() { Object.assign(etat, structuredClone(etat.entree)); },
  };
  etat.reinitialiser(0);
  return etat;
}

// Événements et emplacements du niveau : mêmes à chaque nouvel essai.
export function tirerNiveau(etat, alea, donnees) {
  const de = alea.deriver(`tirage:${donnees.id}`);
  const { evenements: n, jacques: regle } = donnees.tirage;
  const estJacques = (id) => id.startsWith('jacques-');
  const ids = Object.keys(donnees.evenements);
  if (regle === 'un') {
    etat.evenementsTires = [de.choisir(ids.filter(estJacques)), ...de.melanger(ids.filter((id) => !estJacques(id))).slice(0, n - 1)];
  } else {
    let jacques = false;
    etat.evenementsTires = de.melanger(ids).filter((id) => !estJacques(id) || (!jacques && (jacques = true))).slice(0, n);
  }
  for (const objet in donnees.emplacements) etat.emplacements[objet] = de.choisir(donnees.emplacements[objet]).id;
}

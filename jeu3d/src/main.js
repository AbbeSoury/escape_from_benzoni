// Assemble les modules et tient la boucle. C'est le seul fichier à tous les importer.
import { creerBus } from './noyau/bus.js';
import { creerOptions } from './noyau/options.js';
import { creerEtat } from './noyau/etat.js';
import { creerAleatoire } from './noyau/aleatoire.js';
import { creerCollisions } from './noyau/collisions.js';
import { creerDialogues } from './noyau/dialogues.js';
import { creerObjectifs } from './noyau/objectifs.js';
import { installerDebug } from './noyau/debug.js';
import { creerNiveaux } from './noyau/niveaux.js';
import { creerEffets } from './noyau/effets.js';
import { creerLumieres } from './noyau/lumieres.js';
import { creerStress } from './noyau/stress.js';
import { creerMetteurEnScene } from './noyau/metteur-en-scene.js';
import { REGLAGES } from './noyau/constantes.js';
import { creerEntrees } from './joueur/entrees.js';
import { creerJoueur } from './joueur/joueur.js';
import { creerTorche } from './joueur/torche.js';
import { creerCache } from './joueur/cache.js';
import { creerNavigation } from './ia/navigation.js';
import { creerPhilippe } from './ia/philippe.js';
import { creerJacques } from './ia/jacques.js';
import { creerHud } from './interface/hud.js';
import { creerVueDialogue } from './interface/dialogue.js';
import { creerSaisie } from './interface/saisie.js';
import { creerEcrans } from './interface/ecrans.js';
import { creerRendu } from './rendu/index.js';
import { creerMonde } from './monde/index.js';
import { NIVEAUX, ORDRE } from './monde/niveaux/index.js';
import { DIALOGUES } from './noyau/dialogues/index.js';
import { creerAudio } from './audio/index.js';

const parametres = new URLSearchParams(location.search);
const debug = parametres.get('debug') === '1';
const graineFixe = /^\d{1,9}$/.test(parametres.get('graine') || '') ? Number(parametres.get('graine')) : null;
const niveauDemande = debug && parametres.has('niveau') ? (parametres.get('niveau') === 'intro' ? 'intro' : Number(parametres.get('niveau'))) : NaN;
const nouvelleGraine = () => graineFixe ?? Math.floor(Math.random() * 1e6);

const bus = creerBus();
const options = creerOptions(bus);
const rendu = creerRendu({ conteneur: document.getElementById('jeu'), bus, options });
const etat = creerEtat();
bus.horloge = () => etat.temps;

const contexte = {
  bus, options, etat, rendu, debug,
  donnees: NIVEAUX[ORDRE[0]], dialoguesNiveau: DIALOGUES[ORDRE[0]], // changent avec le niveau : à relire à niveau:charger
  alea: creerAleatoire(0), // remplacé à chaque partie
  scene: rendu.scene, camera: rendu.camera, conteneurInterface: document.getElementById('interface'),
};
contexte.entrees = creerEntrees(contexte);
contexte.collisions = creerCollisions(contexte);
contexte.lumiere = creerLumieres(contexte);
contexte.monde = creerMonde(contexte);
contexte.navigation = creerNavigation(contexte);
contexte.joueur = creerJoueur(contexte);
contexte.cache = creerCache(contexte);
contexte.torche = creerTorche(contexte);
contexte.philippe = creerPhilippe(contexte);
contexte.jacques = creerJacques(contexte);
contexte.effets = creerEffets(contexte);
contexte.dialogues = creerDialogues(contexte);
contexte.objectifs = creerObjectifs(contexte);
contexte.stress = creerStress(contexte);
contexte.metteur = creerMetteurEnScene(contexte);
contexte.niveaux = creerNiveaux(contexte, NIVEAUX, ORDRE);
contexte.hud = creerHud(contexte);
contexte.vueDialogue = creerVueDialogue(contexte);
contexte.saisie = creerSaisie(contexte);
contexte.ecrans = creerEcrans(contexte);
contexte.audio = creerAudio(contexte);
Object.assign(contexte, { simuler, nouvellePartie, commencer, recommencer, reprendre, allerAccueil, allerNiveau });

const {
  entrees, collisions, lumiere, monde, navigation, joueur, cache, torche, philippe, jacques, dialogues, objectifs,
  stress, metteur, niveaux, hud, vueDialogue, saisie, ecrans, audio,
} = contexte;
// Cet ordre est aussi celui de la reconstruction à `niveau:charger`.
for (const systeme of [entrees, collisions, lumiere, monde, navigation, joueur, cache, torche, philippe, jacques,
  dialogues, objectifs, stress, metteur, niveaux, hud, vueDialogue, saisie, ecrans, audio]) systeme.init();

entrees.sur('pause', () => pauser('echap'));
entrees.sur('verrouPerdu', () => pauser('souris'));
entrees.sur('ongletCache', () => pauser('onglet'));
bus.on('partie:gameover', () => entrees.liberer());
bus.on('partie:victoire', () => entrees.liberer());

// ------------------------------------------------ phases
function preparer(graine, niveau) {
  if (etat.phase === 'pause') bus.emit('partie:pause', { active: false, raison: 'echap' });
  etat.phase = 'accueil';
  etat.reinitialiser(graine);
  contexte.alea = creerAleatoire(graine);
  bus.emit('partie:preparer', { graine });
  niveaux.charger(niveaux.parNumero(niveau ?? niveauDemande) ?? ORDRE[0]);
}

function nouvellePartie(graine, niveau) {
  // Depuis l'accueil, la partie est déjà prête derrière la fiche.
  if (etat.phase !== 'accueil' || graine !== undefined || niveau !== undefined) preparer(graine ?? nouvelleGraine(), niveau);
  etat.phase = 'jeu';
  bus.emit('partie:debut', { graine: etat.graine });
}

function lancerSon() { // depuis un clic : le navigateur autorise alors son et verrouillage
  try { Promise.resolve(audio.demarrer()).catch(() => {}); } catch (erreur) { console.warn('Partie sans son', erreur); }
}

function commencer({ intro = false } = {}) { // sans l'introduction : droit au premier vrai niveau
  lancerSon();
  const accueil = etat.phase === 'accueil'; // le niveau affiché derrière la fiche est prêt
  if (accueil && (intro || !contexte.donnees.prologue)) nouvellePartie();
  else nouvellePartie(accueil ? etat.graine : undefined, NIVEAUX[ORDRE[1]].niveau);
  entrees.verrouiller();
}

function recommencer() { // le niveau en cours, comme à l'entrée
  lancerSon();
  const pause = etat.phase === 'pause';
  etat.phase = 'jeu';
  if (pause) bus.emit('partie:pause', { active: false, raison: 'echap' });
  niveaux.recommencer();
  ecrans.montrer(null);
  entrees.verrouiller();
}

function allerNiveau(numero) { // débogage : garde caractéristiques et objets persistants
  const id = niveaux.parNumero(numero);
  if (!id) return false;
  etat.phase = 'jeu';
  niveaux.charger(id);
  ecrans.montrer(null);
  return true;
}

function pauser(raison) {
  if (etat.phase !== 'jeu') return;
  etat.phase = 'pause';
  entrees.relacher();
  entrees.liberer();
  bus.emit('partie:pause', { active: true, raison });
}

function reprendre() {
  if (etat.phase !== 'pause') return;
  etat.phase = 'jeu';
  bus.emit('partie:pause', { active: false, raison: 'echap' });
  entrees.verrouiller();
}

function allerAccueil() {
  preparer(nouvelleGraine());
  ecrans.montrer('accueil');
}

// ------------------------------------------------ boucle
function simuler(dtReel) {
  const dt = dtReel * etat.echelleTemps;
  if (etat.phase === 'interlude') { niveaux.update(dtReel); return; }
  etat.temps += dt;
  etat.tempsTotal += dt;
  entrees.update(dt, dtReel);
  collisions.update(dt, dtReel);
  lumiere.update(dt, dtReel);
  dialogues.update(dt, dtReel);
  cache.update(dt, dtReel);
  joueur.update(dt, dtReel);
  philippe.update(dt, dtReel);
  if (etat.phase === 'jeu') {
    jacques.update(dt, dtReel);
    torche.update(dt, dtReel);
    stress.update(dt, dtReel);
    metteur.update(dt, dtReel);
    objectifs.update(dt, dtReel); // en dernier : il peut finir le niveau
    if (etat.phase !== 'jeu') return;
  }
  monde.update(dt, dtReel);
  audio.update(dt, dtReel);
  hud.update(dt, dtReel);
  vueDialogue.update(dt, dtReel);
}

let precedent = performance.now();
function image(maintenant) {
  requestAnimationFrame(image);
  const dtReel = Math.min(REGLAGES.dtMax, Math.max(0, (maintenant - precedent) / 1000));
  precedent = maintenant;
  if (etat.phase === 'jeu' || etat.phase === 'interlude') simuler(dtReel);
  rendu.rendre(etat.phase === 'pause' ? 0 : dtReel); // en pause, les personnages ne s'animent pas
}

allerAccueil();
if (debug) installerDebug(contexte);
document.documentElement.dataset.pret = '1';
requestAnimationFrame(image);

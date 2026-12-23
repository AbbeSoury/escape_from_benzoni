// Assemble les modules et tient la boucle. C'est le seul fichier à tous les importer.
import { creerBus } from './noyau/bus.js';
import { creerOptions } from './noyau/options.js';
import { creerEtat, tirerPartie } from './noyau/etat.js';
import { creerAleatoire } from './noyau/aleatoire.js';
import { creerCollisions } from './noyau/collisions.js';
import { creerDialogues } from './noyau/dialogues.js';
import { creerObjectifs } from './noyau/objectifs.js';
import { installerDebug } from './noyau/debug.js';
import { EVENEMENTS } from './noyau/dialogues-donnees.js';
import { REGLAGES } from './noyau/constantes.js';
import { creerEntrees } from './joueur/entrees.js';
import { creerJoueur } from './joueur/joueur.js';
import { creerNavigation } from './ia/navigation.js';
import { creerPhilippe } from './ia/philippe.js';
import { creerJacques } from './ia/jacques.js';
import { creerHud } from './interface/hud.js';
import { creerVueDialogue } from './interface/dialogue.js';
import { creerEcrans } from './interface/ecrans.js';
import { creerRendu } from './rendu/index.js';
import { creerTerrain } from './monde/terrain.js';
import { TERRAIN } from './monde/terrain-donnees.js';
import { creerAudio } from './audio/index.js';

const parametres = new URLSearchParams(location.search);
const debug = parametres.get('debug') === '1';
const graineFixe = /^\d{1,9}$/.test(parametres.get('graine') || '') ? Number(parametres.get('graine')) : null;
const nouvelleGraine = () => graineFixe ?? Math.floor(Math.random() * 1e6);

const bus = creerBus();
const options = creerOptions(bus);
const rendu = creerRendu({ conteneur: document.getElementById('jeu'), bus, options });
const etat = creerEtat();
bus.horloge = () => etat.temps;

const contexte = {
  bus, options, etat, rendu, debug, donnees: TERRAIN,
  alea: creerAleatoire(0), // remplacé à chaque partie
  scene: rendu.scene, camera: rendu.camera, conteneurInterface: document.getElementById('interface'),
};
contexte.collisions = creerCollisions(contexte);
contexte.monde = creerTerrain(contexte);
contexte.navigation = creerNavigation(contexte);
contexte.entrees = creerEntrees(contexte);
contexte.joueur = creerJoueur(contexte);
contexte.philippe = creerPhilippe(contexte);
contexte.jacques = creerJacques(contexte);
contexte.dialogues = creerDialogues(contexte);
contexte.objectifs = creerObjectifs(contexte);
contexte.hud = creerHud(contexte);
contexte.vueDialogue = creerVueDialogue(contexte);
contexte.ecrans = creerEcrans(contexte);
contexte.audio = creerAudio(contexte);
Object.assign(contexte, { simuler, nouvellePartie, commencer, reprendre, allerAccueil });

const {
  collisions, monde, entrees, joueur, philippe, jacques, dialogues, objectifs, hud, vueDialogue, ecrans, audio,
} = contexte;
for (const systeme of [collisions, monde, contexte.navigation, entrees, joueur, philippe, jacques, dialogues, objectifs, hud, vueDialogue, ecrans, audio]) systeme.init();

entrees.sur('pause', () => pauser('echap'));
entrees.sur('verrouPerdu', () => pauser('souris'));
entrees.sur('ongletCache', () => pauser('onglet'));
bus.on('partie:gameover', () => entrees.liberer());
bus.on('partie:victoire', () => entrees.liberer());

// ------------------------------------------------ phases
function preparer(graine) {
  if (etat.phase === 'pause') bus.emit('partie:pause', { active: false, raison: 'echap' });
  etat.reinitialiser(graine);
  contexte.alea = creerAleatoire(graine);
  tirerPartie(etat, contexte.alea, EVENEMENTS, TERRAIN);
  bus.emit('partie:preparer', { graine });
}

function nouvellePartie(graine = nouvelleGraine()) {
  preparer(graine);
  etat.phase = 'jeu';
  bus.emit('partie:debut', { graine });
}

function commencer() { // depuis un clic : le navigateur autorise alors son et verrouillage
  try { Promise.resolve(audio.demarrer()).catch(() => {}); } catch (erreur) { console.warn('Partie sans son', erreur); }
  nouvellePartie();
  entrees.verrouiller();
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
  etat.phase = 'accueil';
  ecrans.montrer('accueil');
}

// ------------------------------------------------ boucle
function simuler(dtReel) {
  const dt = dtReel * etat.echelleTemps;
  etat.temps += dt;
  entrees.update(dt, dtReel);
  collisions.update(dt, dtReel);
  dialogues.update(dt, dtReel);
  joueur.update(dt, dtReel);
  philippe.update(dt, dtReel);
  if (etat.phase === 'jeu') {
    jacques.update(dt, dtReel);
    objectifs.update(dt, dtReel);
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
  if (etat.phase === 'jeu') simuler(dtReel);
  rendu.rendre(etat.phase === 'pause' ? 0 : dtReel); // en pause, les personnages ne s'animent pas
}

allerAccueil();
if (debug) installerDebug(contexte);
document.documentElement.dataset.pret = '1';
requestAnimationFrame(image);

// Jacques Faure : il bloque, il rit, il lance. Il ne poursuit pas et ne fait pas perdre.
import { REGLAGES } from '../noyau/constantes.js';
import { REPLIQUES } from '../noyau/dialogues-donnees.js';

const R = REGLAGES.jacques;
const FUITES = { 'jacques-passage': ['T4', 'C0'], 'jacques-gradins': ['B2', 'B1'] };
const BOUCLE = { boucle: true }, UNE_FOIS = { boucle: false };
const ANIMATIONS = { attend: 'immobile', rit: 'rire', vise: 'lancer', part: 'marche' };

export function creerJacques(contexte) {
  const { bus, etat, donnees, rendu, collisions, navigation } = contexte;
  const position = { x: 0, y: 0, z: 0 };
  const chemin = [], tete = { x: 0, y: 1.4, z: 0 };
  const balle = { active: false, x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, parcouru: 0 };
  let perso = null, ballon = null;
  let lieu = null, yawFixe = null, minuteur = 0, prochainRire = 0, etape = 0, tire = false;

  const jacques = {
    position, yaw: 0, etat: 'absent',
    init() {
      perso = rendu.creerPersonnage('jacques');
      ballon = rendu.creerBallon();
      bus.on('partie:preparer', reinitialiser);
      // Après tous les `preparer` : le monde et les collisions sont déjà remis à zéro.
      bus.on('partie:debut', () => {
        const tire = etat.evenementsTires.find((id) => id in FUITES);
        if (tire) jacques.installer(tire);
      });
      bus.on('dialogue:ferme', ({ id }) => { if (id === lieu) partir(); });
      reinitialiser();
    },
    installer(id) {
      if (lieu === id && jacques.etat !== 'absent') return;
      if (lieu) collisions.definirObstacle(lieu, 'absent');
      const { position: p, yaw } = donnees.apparitions[id];
      lieu = id; yawFixe = yaw;
      position.x = p[0]; position.z = p[1];
      jacques.yaw = yaw ?? capJoueur();
      collisions.definirObstacle(id, 'present');
      prochainRire = etat.temps + R.rire;
      perso.definirVisible(true);
      changer('attend');
      afficher();
    },
    lancer() { // il vise d'abord : le joueur a le temps de s'écarter
      if (jacques.etat === 'absent') return;
      minuteur = R.annonce; tire = false;
      changer('vise');
    },
    update,
  };

  function reinitialiser() {
    jacques.etat = 'absent';
    lieu = null; balle.active = false;
    chemin.length = 0; etape = 0; minuteur = 0; tire = false;
    perso?.definirVisible(false);
    ballon?.definirVisible(false);
  }

  const copie = (y = 0) => ({ x: position.x, y, z: position.z });
  const capJoueur = () => Math.atan2(position.x - contexte.joueur.position.x, position.z - contexte.joueur.position.z);

  function changer(nouvel) {
    jacques.etat = nouvel;
    if (nouvel in ANIMATIONS) perso.jouer(ANIMATIONS[nouvel], nouvel === 'vise' ? UNE_FOIS : BOUCLE);
    bus.emit('jacques:etat', { etat: nouvel, position: copie() });
  }

  function partir() {
    if (jacques.etat !== 'attend' && jacques.etat !== 'rit' && jacques.etat !== 'vise') return;
    collisions.definirObstacle(lieu, 'absent');
    if (jacques.etat !== 'vise') sEloigner();
  }

  function sEloigner() {
    chemin.length = 0;
    for (const id of FUITES[lieu]) {
      const depart = chemin.length ? chemin[chemin.length - 1] : position;
      const troncon = navigation.chemin(depart, navigation.point(id));
      if (troncon) chemin.push(...troncon);
    }
    etape = 0; minuteur = 0;
    changer('part');
  }

  function update(dt) {
    if (balle.active) volerBalle(dt);
    if (jacques.etat === 'absent') return;
    if (jacques.etat === 'part') marcher(dt);
    else {
      jacques.yaw = yawFixe === null || jacques.etat === 'vise' ? capJoueur() : yawFixe;
      if (jacques.etat === 'vise') {
        minuteur -= dt;
        if (minuteur <= 0) {
          if (tire) sEloigner();
          else { tirer(); tire = true; minuteur = R.suivi; } // il regarde son tir partir
        }
      } else if (jacques.etat === 'rit') {
        minuteur -= dt;
        if (minuteur <= 0) changer('attend');
      } else if (etat.temps >= prochainRire && !contexte.dialogues.courant && distanceJoueur() < R.distanceRire) rire();
    }
    afficher();
  }

  function afficher() {
    perso.definirPosition(position.x, position.z);
    perso.definirOrientation(jacques.yaw);
  }

  function distanceJoueur() {
    const j = contexte.joueur.position;
    return Math.hypot(j.x - position.x, j.z - position.z);
  }

  function rire() {
    prochainRire = etat.temps + R.rire;
    minuteur = R.dureeRire;
    changer('rit');
    const texte = REPLIQUES['jacques-rire'][0], p = copie(1.5);
    bus.emit('replique', { qui: 'jacques', id: 'jacques-rire', texte, position: p });
    bus.emit('sous-titre', { texte, qui: 'jacques', position: p, duree: 2 });
  }

  function marcher(dt) {
    minuteur += dt;
    if (minuteur >= R.disparition || (minuteur > 1 && !vuDuJoueur())) {
      perso.definirVisible(false);
      changer('absent');
      return;
    }
    const p = chemin[etape];
    if (!p) return;
    const dx = p.x - position.x, dz = p.z - position.z, d = Math.hypot(dx, dz);
    const pas = R.marche * dt;
    if (d <= pas) { etape++; return; }
    position.x += dx / d * pas; position.z += dz / d * pas;
    jacques.yaw = Math.atan2(-dx, -dz);
  }

  function vuDuJoueur() {
    const { position: j, yaw } = contexte.joueur;
    tete.x = position.x; tete.z = position.z;
    if (-Math.sin(yaw) * (position.x - j.x) - Math.cos(yaw) * (position.z - j.z) < 0) return false;
    return collisions.ligneLibre(j, tete);
  }

  // ------------------------------------------------ ballon dégonflé
  function tirer() { // tout droit, vers l'endroit où était le joueur au départ
    const { position: j, hauteurVisee } = contexte.joueur;
    balle.x = position.x; balle.y = R.hauteurBallon; balle.z = position.z;
    const dx = j.x - balle.x, dy = Math.min(hauteurVisee, R.hauteurBallon) - balle.y, dz = j.z - balle.z;
    const d = Math.hypot(dx, dy, dz) || 1;
    balle.dx = dx / d; balle.dy = dy / d; balle.dz = dz / d;
    // Il part devant les mains, sans se superposer à lui.
    const avance = Math.min(R.departBallon, d / 2);
    balle.x += balle.dx * avance; balle.z += balle.dz * avance;
    balle.parcouru = avance; balle.active = true;
    ballon.definirPosition(balle.x, balle.y, balle.z);
    ballon.definirVisible(true);
    bus.emit('jacques:lance', {
      depart: { x: balle.x, y: balle.y, z: balle.z }, direction: { x: balle.dx, y: balle.dy, z: balle.dz },
    });
  }

  function volerBalle(dt) {
    let reste = R.vitesseBallon * dt;
    while (reste > 0) { // pas courts : il ne traverse ni un mur ni le joueur
      const pas = Math.min(0.15, reste);
      reste -= pas;
      balle.x += balle.dx * pas; balle.z += balle.dz * pas;
      balle.y = Math.max(0.12, balle.y + balle.dy * pas);
      balle.parcouru += pas;
      const j = contexte.joueur.position;
      if (Math.hypot(j.x - balle.x, j.z - balle.z) < R.rayonBallon) return finirBalle(true);
      if (balle.parcouru >= R.porteeBallon || !collisions.cercleLibre(balle.x, balle.z, 0.1)) return finirBalle(false);
    }
    ballon.definirPosition(balle.x, balle.y, balle.z);
  }

  function finirBalle(touche) {
    balle.active = false;
    ballon.definirVisible(false);
    const p = { x: balle.x, y: balle.y, z: balle.z };
    bus.emit('jacques:impact', { position: p, touche });
    if (!touche) return;
    contexte.joueur.ralentir(R.lenteur);
    bus.emit('joueur:touche', { par: 'ballon' });
    bus.emit('bruit', { position: { x: p.x, y: 0, z: p.z }, rayon: R.bruitBallon, source: 'ballon' });
  }

  return jacques;
}

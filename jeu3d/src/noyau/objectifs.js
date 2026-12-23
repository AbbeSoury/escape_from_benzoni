// Interactions, objets, courant, porte coupe-feu et victoire.
import { REGLAGES } from './constantes.js';
import { TEXTES } from './dialogues-donnees.js';
import { sauverProgression } from './sauvegarde.js';

const R = REGLAGES.objets;
const RAD = Math.PI / 180;
const PORTE = 'porte-coupe-feu';

export function creerObjectifs(contexte) {
  const { bus, etat, donnees, collisions, entrees } = contexte;
  const T = TEXTES;
  const interactions = []; // { id, type, position, rayon, cos }
  let porte = null, chariot = null;
  let solution = '', texteObjectif = '';
  let ouverture = 0, dureeBruit = 0, sifflet = null, delaiVue = 0;
  const regard = { x: 0, y: 0, z: 0 };

  const objectifs = {
    cible: null, // interaction visée
    invite: '', // texte à afficher pour elle
    manivelleActive: false,
    init() {
      bus.on('partie:preparer', reinitialiser);
      bus.on('partie:debut', () => { texteObjectif = ''; rafraichir(); });
      entrees.sur('agir', agir);
      entrees.sur('sifflet', lancerSifflet);
      entrees.sur('gourde', boire);
      reinitialiser();
    },
    update,
    donner(id) { if (!etat.objets.includes(id)) prendre(id, null); },
    // Objet ou indice venu d'un dialogue. false s'il ne sert plus : +1 chance à la place.
    recevoirObjet(id) {
      if (inutile(id)) return false;
      prendre(id, null);
      return true;
    },
    recevoirIndice(id) {
      if (inutile(id)) return false;
      ajouterIndice(id);
      rafraichir();
      return true;
    },
    consommer(id) {
      const i = etat.objets.indexOf(id);
      if (i < 0) return false;
      etat.objets.splice(i, 1);
      bus.emit('objet:utilise', { id, position: ici() });
      rafraichir();
      return true;
    },
  };

  const inutile = (id) => etat.objets.includes(id) || (id === 'fusible' && etat.courant);
  const ici = () => ({ x: contexte.joueur.position.x, y: 0, z: contexte.joueur.position.z });
  const point = (p) => ({ x: p[0], y: p[1], z: p[2] });

  function reinitialiser() {
    interactions.length = 0;
    for (const def of donnees.interactions) {
      interactions.push({
        id: def.id, type: def.type, rayon: def.rayon, cos: Math.cos(def.angle * RAD),
        position: point(def.position || def.positions[donnees.mobiles[def.id].depart]), positions: def.positions,
      });
    }
    for (const objet in donnees.emplacements) {
      const lieu = donnees.emplacements[objet].find((l) => l.id === etat.emplacements[objet]);
      if (lieu) interactions.push({ id: objet, type: 'objet', rayon: R.rayon, cos: Math.cos(R.angle * RAD), position: point(lieu.position) });
    }
    porte = interactions.find((i) => i.id === 'porte');
    chariot = interactions.find((i) => i.id === 'chariot');
    solution = ''; ouverture = dureeBruit = delaiVue = 0; sifflet = null;
    objectifs.cible = null; objectifs.invite = ''; objectifs.manivelleActive = false;
  }

  // ------------------------------------------------ objets
  function prendre(id, position) {
    etat.objets.push(id);
    etat.retires.push(id);
    if (id === 'plan') { ajouterIndice('fusible'); ajouterIndice('manivelle'); }
    bus.emit('objet:pris', { id, position });
    rafraichir();
  }
  function ajouterIndice(id) { if (!etat.indices.includes(id)) etat.indices.push(id); }

  function jouable() { return etat.phase === 'jeu' && !contexte.dialogues.courant; }

  function lancerSifflet() {
    if (!jouable() || !etat.objets.includes('sifflet')) return;
    const { position: p, yaw } = contexte.joueur;
    const dx = -Math.sin(yaw), dz = -Math.cos(yaw);
    // Il s'arrête un peu avant le mur, pour que l'on puisse aller voir.
    const d = Math.max(0, collisions.distanceLibre(p.x, R.siffletHauteur, p.z, dx, dz, R.siffletPortee) - 0.2);
    const arrivee = { x: p.x + dx * d, y: 0.1, z: p.z + dz * d };
    objectifs.consommer('sifflet');
    sifflet = { reste: d / R.siffletVitesse, arrivee };
    bus.emit('sifflet:lance', { depart: { x: p.x, y: p.y, z: p.z }, arrivee });
  }

  function boire() {
    if (jouable() && objectifs.consommer('gourde')) contexte.joueur.changerSouffle(1);
  }

  // ------------------------------------------------ interactions
  function disponible(i) {
    if (i.type === 'objet') return !etat.retires.includes(i.id) && !inutile(i.id);
    if (i.id === 'disjoncteur') return !etat.courant;
    if (i.id === 'porte') return !etat.porteOuverte && ouverture <= 0;
    return !collisions.enMouvement(i.id);
  }

  function viser() {
    const { position: j, yaw, pitch } = contexte.joueur;
    regard.x = -Math.sin(yaw) * Math.cos(pitch); regard.y = Math.sin(pitch); regard.z = -Math.cos(yaw) * Math.cos(pitch);
    let choix = null, max = -2;
    for (let k = 0; k < interactions.length; k++) {
      const i = interactions[k], p = i.position;
      const dx = p.x - j.x, dy = p.y - j.y, dz = p.z - j.z;
      if (dx * dx + dz * dz > i.rayon * i.rayon) continue; // portée au sol : un objet bas se prend debout
      const sol = Math.hypot(dx, dz);
      // Tout contre la cible, la hauteur fausse l'angle : seul le cap compte.
      const cos = sol < R.distanceCollee
        ? (sol < 0.05 ? 1 : (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / sol)
        : (dx * regard.x + dy * regard.y + dz * regard.z) / Math.hypot(dx, dy, dz);
      if (cos < i.cos || cos <= max || !disponible(i)) continue;
      if (!collisions.ligneLibre(j, p, R.margeBoite)) continue;
      choix = i; max = cos;
    }
    return choix;
  }

  function inviteDe(i) {
    if (!i) return '';
    if (i.type === 'objet') return T.invites['prendre-' + i.id] ?? (T.invites['prendre-' + i.id] = T.invites.prendre.replace('{objet}', T.objets[i.id]));
    if (i.id === 'porte') return !etat.courant && etat.objets.includes('manivelle') ? T.invites.manivelle : T.invites.bouton;
    return T.invites[i.id];
  }

  function agir() {
    if (!jouable()) return;
    const i = viser();
    if (!i) return;
    if (i.type === 'objet') return prendre(i.id, { ...i.position });
    if (i.id === 'disjoncteur') return poserFusible(i.position);
    if (i.id === 'chariot') {
      const vers = collisions.etatObstacle('chariot') === 'repos' ? 'bloquant' : 'repos';
      if (collisions.definirObstacle('chariot', vers)) {
        const p = i.positions[vers];
        i.position.x = p[0]; i.position.y = p[1]; i.position.z = p[2];
      }
      return;
    }
    if (etat.courant) ouvrirPorte('courant');
    else if (!etat.objets.includes('manivelle')) {
      etat.porteVue = true;
      bus.emit('porte:refus', { position: { ...i.position } });
      dire(T.porteBloquee);
      rafraichir();
    } // avec la manivelle : voir tourner()
  }

  function dire(texte) {
    bus.emit('sous-titre', { texte, qui: null, position: null, duree: 1.5 + texte.length * 0.05 });
  }

  function poserFusible(position) {
    if (!objectifs.consommer('fusible')) return dire(T.sansFusible);
    etat.courant = true;
    bus.emit('courant:retabli', { position: { ...position } });
    bus.emit('bruit', { position: { x: position.x, y: 0, z: position.z }, rayon: R.disjoncteurBruit, source: 'disjoncteur' });
    contexte.philippe.annoncer('courant');
    rafraichir();
  }

  // ------------------------------------------------ porte
  function tourner(dt) {
    const actif = entrees.agir && objectifs.cible === porte && !etat.courant && etat.objets.includes('manivelle')
      && ouverture <= 0 && !etat.porteOuverte && !contexte.dialogues.courant;
    if (actif) {
      etat.progressionPorte = Math.min(1, etat.progressionPorte + dt / (R.manivelleDuree - R.manivelleParForce * (etat.stats.force - 5)));
      dureeBruit += dt;
      if (dureeBruit >= 1) {
        dureeBruit -= 1;
        bus.emit('bruit', { position: { x: porte.position.x, y: 0, z: porte.position.z }, rayon: R.manivelleBruit, source: 'manivelle' });
        bus.emit('porte:manivelle', { active: true, progression: etat.progressionPorte });
      }
    }
    if (actif !== objectifs.manivelleActive) {
      objectifs.manivelleActive = actif;
      bus.emit('porte:manivelle', { active: actif, progression: etat.progressionPorte });
    }
    if (actif && etat.progressionPorte >= 1) {
      objectifs.manivelleActive = false;
      bus.emit('porte:manivelle', { active: false, progression: 1 });
      ouvrirPorte('manivelle');
    }
  }

  function ouvrirPorte(par) {
    // Le moteur est lent : il faut survivre au vacarme avant de passer. La manivelle a déjà fait ce travail.
    const duree = par === 'courant' ? R.porteMoteur : donnees.mobiles[PORTE].duree;
    if (!collisions.definirObstacle(PORTE, 'ouverte', duree)) return;
    solution = par;
    ouverture = duree;
    const { x, z } = porte.position;
    bus.emit('bruit', { position: { x, y: 0, z }, rayon: R.porteBruit, source: 'porte' });
    contexte.philippe.annoncer('porte');
    if (contexte.philippe.etat === 'absent') contexte.philippe.alerter(); // personne ne sort sans l'avoir croisé
    rafraichir();
  }

  function verifierVuePorte(dt) {
    if (etat.porteVue || (delaiVue -= dt) > 0) return;
    delaiVue = 0.25;
    const { position: j, yaw } = contexte.joueur, p = porte.position;
    const dx = p.x - j.x, dz = p.z - j.z, d = Math.hypot(dx, dz);
    if (d > R.vuePorte || (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d || 1) < Math.cos(R.angleVuePorte * RAD)) return;
    if (!collisions.ligneLibre(j, p, R.margeBoite)) return;
    etat.porteVue = true;
    rafraichir();
  }

  // ------------------------------------------------ objectif affiché
  function rafraichir() {
    const a = (id) => etat.objets.includes(id);
    const lignes = [];
    if (etat.porteOuverte) lignes.push(T.objectifs.ouverte);
    else if (ouverture > 0) lignes.push(T.objectifs.ouverture);
    else if (etat.courant) lignes.push(T.objectifs.bouton);
    else {
      if (a('fusible')) lignes.push(T.objectifs.fusible);
      if (a('manivelle')) lignes.push(T.objectifs.manivelle);
      if (!lignes.length) lignes.push(etat.porteVue ? T.objectifs.porte : T.objectifs.sortie);
      for (const id of etat.indices) {
        const lieu = donnees.emplacements[id].find((l) => l.id === etat.emplacements[id]);
        if (!a(id) && lieu) lignes.push(T.indices[id].replace('{nom}', lieu.nom));
      }
    }
    const texte = lignes.join('\n');
    if (texte === texteObjectif) return;
    texteObjectif = texte;
    bus.emit('objectif:change', { texte });
  }

  function update(dt) {
    objectifs.cible = contexte.dialogues.courant ? null : viser();
    objectifs.invite = inviteDe(objectifs.cible);
    tourner(dt);
    // Ouverte au moment où la collision disparaît, jamais avant.
    if (ouverture > 0 && !collisions.enMouvement(PORTE)) { ouverture = 0; etat.porteOuverte = true; rafraichir(); }
    if (sifflet && (sifflet.reste -= dt) <= 0) {
      const { arrivee } = sifflet;
      sifflet = null;
      bus.emit('bruit', { position: { x: arrivee.x, y: 0, z: arrivee.z }, rayon: R.siffletBruit, source: 'sifflet' });
    }
    verifierVuePorte(dt);

    const { x, z } = contexte.joueur.position, r = donnees.sortie.rect;
    if (etat.phase === 'jeu' && etat.porteOuverte && x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) {
      etat.phase = 'victoire';
      sauverProgression(etat);
      bus.emit('partie:victoire', {
        stats: { ...etat.stats }, objets: etat.objets.slice(), temps: etat.temps,
        evenements: etat.evenementsJoues.slice(), graine: etat.graine, solution,
      });
    }
  }

  return objectifs;
}

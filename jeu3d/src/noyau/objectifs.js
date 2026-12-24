// Moteur d'objectifs (v1-commun, C4) : interactions, objets, moteurs, sorties. Rien de propre à un niveau.
import { REGLAGES } from './constantes.js';
import { analyser, verifier } from './conditions.js';
import { CARACS, TEXTES as T } from './textes.js';

const R = REGLAGES.objets;
const RAD = Math.PI / 180;
const COS_VUE = Math.cos(R.angleVue * RAD);
const AUCUN = [];

export function creerObjectifs(contexte) {
  const { bus, etat, collisions, entrees } = contexte;
  const interactions = []; // { id, type, def, rayon, cos, position, fin (de recharge), texteInvite }
  const aReperer = []; // interactions citées par une condition « vu: »
  const utilites = {}; // objet : liste des conditions des actions qui le demandent
  const positions = {}; // des moteurs lancés
  const regard = { x: 0, y: 0, z: 0 };
  let sifflet = null, delaiVue = 0, texteObjectif = '';
  let appui = null; // { i, cle, duree } : ce que l'appui sur E en cours fait avancer
  let tenue = null; // { i, cle, action, bruit, seconde } : l'action qui avance en ce moment

  const objectifs = {
    cible: null, // interaction visée
    invite: '',
    progression: 0, // de l'action visée, 0 à 1
    saisie: null, // { type: 'code', id, saisi, longueur } ou { type: 'lecture', id, texte }
    get enAction() { return !!tenue; },

    init() {
      bus.on('niveau:charger', reinitialiser);
      bus.on('niveau:pret', () => { texteObjectif = ''; rafraichir(); });
      bus.on('dialogue:ouvert', () => { fermerSaisie(); appui = null; });
      bus.on('partie:gameover', fermerSaisie);
      bus.on('cache:resultat', () => { appui = null; });
      entrees.sur('agir', agir);
      entrees.sur('sifflet', lancerSifflet);
      entrees.sur('gourde', boire);
    },
    update,
    rafraichir,
    fermerSaisie,
    toucheCode, // chiffre, 'effacer' ou 'valider'

    donner(id) { if (!etat.objets.includes(id)) prendre(id, null); },
    // Objet ou indice venu d'un effet. false s'il ne sert plus : +1 chance à la place.
    recevoirObjet(id) {
      if (inutile(id)) return false;
      prendre(id, null);
      return true;
    },
    recevoirIndice(id) {
      if (inutile(id)) return false;
      if (!etat.indices.includes(id)) etat.indices.push(id);
      return true;
    },
    consommer(id) {
      const i = etat.objets.indexOf(id);
      if (i < 0) return false;
      etat.objets.splice(i, 1);
      const { x, z } = contexte.joueur.position;
      bus.emit('objet:utilise', { id, position: { x, y: 0, z } });
      rafraichir();
      return true;
    },
    demarrerMoteur(id) {
      if (etat.moteurs[id] !== undefined) return;
      const m = contexte.donnees.moteurs[id];
      etat.moteurs[id] = m.duree;
      const position = positions[id] = positionMoteur(id);
      if (m.mobile) collisions.definirObstacle(m.mobile[0], m.mobile[1], m.duree);
      bruitMoteur(position, m.bruitDepart);
      if (m.texte) contexte.effets.dire(m.texte);
      bus.emit('moteur:etat', { id, etat: 'demarre', position: { ...position } });
    },
  };

  // Possédé, ou objet unique déjà pris, ou plus aucune action ouverte ne le demande.
  function inutile(id) {
    if (etat.objets.includes(id)) return true;
    if (!contexte.donnees.emplacements[id]) return false;
    if (etat.retires.includes(id) || etat.solution) return true;
    const demandes = utilites[id];
    if (!demandes) return false;
    for (const si of demandes) if (si.every((c) => !analyser(c).nie || verifier([c], contexte))) return false;
    return true;
  }

  // ------------------------------------------------ chargement
  function ajouter(id, type, def, position, rayon = R.rayon, angle = R.angle) {
    interactions.push({
      id, type, def, rayon, cos: Math.cos(angle * RAD), position: { x: position[0], y: position[1], z: position[2] },
      fin: -Infinity, texteInvite: '',
    });
  }

  function reinitialiser() {
    fermerSaisie(); // rend la souris si un code était ouvert
    const { donnees } = contexte;
    interactions.length = aReperer.length = 0;
    for (const id in utilites) delete utilites[id];
    for (const def of donnees.interactions) {
      ajouter(def.id, def.type, def, def.position || def.positions[donnees.mobiles[def.mobile].depart], def.rayon, def.angle);
      for (const { si } of def.cas || AUCUN) for (const c of si) {
        const a = analyser(c);
        if (a.type === 'objet' && !a.nie) (utilites[a.nom] ??= []).push(si);
      }
    }
    for (const objet in donnees.emplacements) {
      const lieu = donnees.emplacements[objet].find((l) => l.id === etat.emplacements[objet]);
      ajouter(objet, 'objet', { id: objet, type: 'objet' }, lieu.position);
    }
    for (const c of donnees.cachettes) ajouter(c.id, 'cachette', c, c.position);
    for (const { si } of donnees.objectifs) for (const c of si) {
      const a = analyser(c);
      const i = a.type === 'vu' && interactions.find((x) => x.id === a.nom);
      if (i && !aReperer.includes(i)) aReperer.push(i);
    }
    sifflet = appui = tenue = null; delaiVue = 0;
    objectifs.cible = objectifs.saisie = null; objectifs.invite = ''; objectifs.progression = 0;
  }

  // ------------------------------------------------ objets
  function prendre(id, position) {
    etat.objets.push(id);
    etat.retires.push(id);
    bus.emit('objet:pris', { id, position });
    const def = contexte.donnees.interactions.find((i) => i.id === id && i.type === 'objet');
    if (def?.effets) contexte.effets.appliquer(def.effets);
    rafraichir();
  }

  function jouable() {
    return etat.phase === 'jeu' && !contexte.dialogues.courant && !etat.cache && !objectifs.saisie;
  }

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

  // ------------------------------------------------ viser
  function casDe(i) { // première entrée valable, ou -1
    if (etat.temps < i.fin) return -1; // se recharge
    const { cas } = i.def;
    for (let k = 0; k < cas.length; k++) if (verifier(cas[k].si, contexte)) return k;
    return -1;
  }
  function refusDe(i) {
    const { refus } = i.def;
    if (refus) for (let k = 0; k < refus.length; k++) if (verifier(refus[k][0], contexte)) return refus[k][1];
    return null;
  }

  function disponible(i) {
    if (i.type === 'objet') return !etat.retires.includes(i.id) && !etat.objets.includes(i.id);
    if (i.type === 'cachette' || i.type === 'lire') return true;
    if (i.type === 'code') return !etat.drapeaux[`code:${i.id}`] && (verifier(i.def.si, contexte) || !!i.def.horsService);
    if (i.def.mobile && collisions.enMouvement(i.def.mobile)) return false;
    return casDe(i) >= 0 || refusDe(i) !== null;
  }

  function viser() {
    const { position: j, yaw, pitch } = contexte.joueur;
    regard.x = -Math.sin(yaw) * Math.cos(pitch); regard.y = Math.sin(pitch); regard.z = -Math.cos(yaw) * Math.cos(pitch);
    let choix = null, max = -2;
    for (let k = 0; k < interactions.length; k++) {
      const i = interactions[k], p = i.position;
      if (i.def.positions) placer(i);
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
  function placer(i) { // un mobile emporte son point d'action
    const p = i.def.positions[collisions.etatObstacle(i.def.mobile)];
    i.position.x = p[0]; i.position.y = p[1]; i.position.z = p[2];
  }

  function inviteDe(i, cas) {
    if (i.type === 'action') return cas < 0 ? T.invites.examiner : i.def.cas[cas].invite;
    if (i.texteInvite) return i.texteInvite;
    if (i.type === 'objet') i.texteInvite = T.invites.prendre.replace('{objet}', T.objets[i.id]);
    else if (i.type === 'cachette') i.texteInvite = T.cachette.entrer.replace('{nom}', i.def.nom);
    else i.texteInvite = i.def.invite;
    return i.texteInvite;
  }

  // ------------------------------------------------ E
  function agir() {
    if (etat.phase !== 'jeu' || contexte.dialogues.courant) return;
    if (objectifs.saisie) { fermerSaisie(); return; }
    if (etat.cache) { contexte.cache.sortir(); return; }
    const i = viser();
    appui = null;
    if (!i) return;
    if (i.type === 'objet') prendre(i.id, { ...i.position });
    else if (i.type === 'cachette') contexte.cache.entrer(i.id);
    else if (i.type === 'lire') lire(i);
    else if (i.type === 'code') {
      if (!verifier(i.def.si, contexte)) refuser(i, i.def.horsService);
      else if (i.def.forcer) appui = { i, cle: `${i.id}:forcer`, duree: 0 }; // bref : composer ; long : forcer
      else ouvrirCode(i);
    } else {
      const cas = casDe(i);
      if (cas < 0) refuser(i, refusDe(i));
      else if (i.def.cas[cas].tenir) appui = { i, cle: `${i.id}:${cas}`, duree: 0 };
      else accomplir(i, cas, i.def.cas[cas]);
    }
  }

  function refuser(i, texte) {
    etat.vues[i.id] = true;
    bus.emit('action:refus', { id: i.id, position: { ...i.position } });
    contexte.effets.dire(texte);
    rafraichir();
  }

  function accomplir(i, cas, action) {
    if (action.recharge) i.fin = etat.temps + action.recharge;
    contexte.effets.appliquer(action.effets, { ici: { ...i.position }, source: 'action' });
    bus.emit('action:faite', { id: i.id, cas, position: { ...i.position } });
  }

  function dureeAction(action) { // la caractéristique raccourcit ou allonge, entre 40 et 140 %
    const [carac, parPoint] = action.tenirPar || AUCUN;
    const duree = action.tenir + (carac ? parPoint * (etat.stats[carac] - CARACS[carac].depart) : 0);
    return Math.min(action.tenir * R.tenirMax, Math.max(action.tenir * R.tenirMin, duree));
  }

  // Appuis longs : la progression reste acquise quand on relâche.
  function tenir(dt) {
    let action = null, cle = '';
    if (appui && !entrees.agir) {
      if (appui.i.type === 'code' && appui.duree < R.delaiForcer && objectifs.cible === appui.i) ouvrirCode(appui.i);
      appui = null;
    }
    if (appui && objectifs.cible === appui.i && jouable()) {
      appui.duree += dt;
      if (appui.i.type === 'code') { if (appui.duree >= R.delaiForcer) action = appui.i.def.forcer; }
      else {
        const cas = casDe(appui.i);
        if (appui.cle === `${appui.i.id}:${cas}`) action = appui.i.def.cas[cas];
      }
      if (action) cle = appui.cle;
    }
    if (tenue && tenue.cle !== cle) signaler(false);
    if (!action) return;
    if (!tenue) {
      tenue = { i: appui.i, cle, action, bruit: 0, seconde: 0 };
      signaler(true);
    }
    const p = etat.progres[cle] = Math.min(1, (etat.progres[cle] || 0) + dt / dureeAction(action));
    objectifs.progression = p;
    if (action.bruit && (tenue.bruit += dt) >= action.bruit[1]) {
      tenue.bruit -= action.bruit[1];
      const { x, z } = tenue.i.position;
      bus.emit('bruit', { position: { x, y: 0, z }, rayon: action.bruit[0], source: 'action' });
    }
    if ((tenue.seconde += dt) >= 1) { tenue.seconde -= 1; signaler(true); }
    if (p < 1) return;
    const { i } = tenue;
    signaler(false);
    appui = null; // l'étape suivante demande un nouvel appui
    delete etat.progres[cle];
    accomplir(i, i.type === 'code' ? 'forcer' : Number(cle.split(':')[1]), action);
  }
  function signaler(active) {
    const { i, cle, action } = tenue;
    bus.emit('action:tenue', {
      id: i.id, active, progression: etat.progres[cle] || 0, position: { ...i.position }, animation: action.animation ?? null,
    });
    if (!active) tenue = null;
  }

  // ------------------------------------------------ code et lecture : le jeu continue, le joueur s'arrête
  function ouvrirCode(i) {
    objectifs.saisie = { type: 'code', id: i.id, saisi: '', longueur: i.def.code.length };
    entrees.suspendreVerrou(true); // le clavier à l'écran se clique
    bus.emit('code:ouvert', { id: i.id, longueur: i.def.code.length });
  }

  function toucheCode(touche) {
    const s = objectifs.saisie;
    if (s?.type !== 'code' || etat.phase !== 'jeu') return;
    if (touche === 'effacer') s.saisi = s.saisi.slice(0, -1);
    else if (/^\d$/.test(touche) && s.saisi.length < s.longueur) s.saisi += touche;
    else return;
    bus.emit('code:touche', { id: s.id, saisi: s.saisi });
    if (s.saisi.length < s.longueur) return;
    const i = interactions.find((x) => x.id === s.id && x.type === 'code');
    const succes = s.saisi === i.def.code;
    bus.emit('code:resultat', { id: s.id, succes });
    if (succes) {
      fermerSaisie();
      etat.drapeaux[`code:${i.id}`] = true;
      accomplir(i, 'code', i.def);
      return;
    }
    s.saisi = '';
    contexte.effets.dire(i.def.refus);
    if (i.def.bruitRefus) bus.emit('bruit', { position: { x: i.position.x, y: 0, z: i.position.z }, rayon: i.def.bruitRefus, source: 'action' });
  }

  function lire(i) {
    objectifs.saisie = { type: 'lecture', id: i.id, texte: i.def.texte };
    if (i.def.drapeau) etat.drapeaux[i.def.drapeau] = true;
    bus.emit('lecture:ouverte', { id: i.id, texte: i.def.texte });
    rafraichir();
  }

  function fermerSaisie() {
    const s = objectifs.saisie;
    if (!s) return;
    objectifs.saisie = null;
    if (s.type === 'code') entrees.suspendreVerrou(false);
    bus.emit(s.type === 'code' ? 'code:ferme' : 'lecture:fermee', { id: s.id });
  }

  // ------------------------------------------------ moteurs
  function positionMoteur(id) { // celle de l'interaction qui le lance
    const contient = (effets) => (effets || AUCUN).some((e) => e[0] === 'moteur' && e[1] === id);
    const i = interactions.find(({ def }) => contient(def.effets) || (def.cas || AUCUN).some((c) => contient(c.effets)));
    if (!i) { // lancé par la fin d'un autre moteur : même place que lui
      const { moteurs } = contexte.donnees;
      return positionMoteur(Object.keys(moteurs).find((m) => contient(moteurs[m].fin)));
    }
    return { ...i.position };
  }
  function bruitMoteur({ x, z }, rayon) {
    bus.emit('bruit', { position: { x, y: 0, z }, rayon, source: 'moteur' });
  }
  function tournerMoteurs(dt) {
    for (const id in etat.moteurs) {
      const avant = etat.moteurs[id];
      if (avant <= 0) continue;
      const m = contexte.donnees.moteurs[id], reste = etat.moteurs[id] = Math.max(0, avant - dt);
      const periode = m.bruit[1], position = positions[id];
      if (reste <= 0) {
        contexte.effets.appliquer(m.fin, { ici: position, source: 'moteur' });
        bus.emit('moteur:etat', { id, etat: 'fini', position: { ...position } });
      } else if (Math.floor((m.duree - reste) / periode) > Math.floor((m.duree - avant) / periode)) {
        bruitMoteur(position, m.bruit[0]);
        bus.emit('moteur:etat', { id, etat: 'bat', position: { ...position } });
      }
    }
  }

  // ------------------------------------------------ repérage et objectif affiché
  function reperer(dt) {
    if ((delaiVue -= dt) > 0) return;
    delaiVue = R.delaiVue;
    const { position: j, yaw } = contexte.joueur;
    for (let k = 0; k < aReperer.length; k++) {
      const i = aReperer[k], p = i.position;
      if (etat.vues[i.id]) continue;
      const dx = p.x - j.x, dz = p.z - j.z, d = Math.hypot(dx, dz);
      if (d > (i.def.vue ?? R.vue) || (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d || 1) < COS_VUE) continue;
      if (collisions.ligneLibre(j, p, R.margeBoite)) etat.vues[i.id] = true;
    }
    rafraichir(); // quatre fois par seconde : la garde de Philippe et les portes en dépendent aussi
  }

  function rafraichir() {
    const { donnees } = contexte;
    let texte = '', lignes = 0, groupe = '';
    for (const o of donnees.objectifs) {
      if (lignes >= R.lignes || o.groupe === groupe || !verifier(o.si, contexte)) continue;
      groupe = o.groupe;
      texte += (lignes++ ? '\n' : '') + o.texte;
    }
    for (const id of etat.indices) {
      if (lignes >= R.lignes) break;
      if (inutile(id)) continue;
      const lieu = donnees.emplacements[id].find((l) => l.id === etat.emplacements[id]);
      texte += (lignes++ ? '\n' : '') + T.indice.replace('{objet}', T.objets[id]).replace('{nom}', lieu.nom);
    }
    if (texte === texteObjectif) return;
    texteObjectif = texte;
    bus.emit('objectif:change', { texte });
  }

  function update(dt) {
    const i = objectifs.cible = jouable() ? viser() : null;
    const cas = i?.type === 'action' ? casDe(i) : -1;
    objectifs.invite = i ? inviteDe(i, cas) : '';
    objectifs.progression = i ? etat.progres[i.type === 'code' ? `${i.id}:forcer` : `${i.id}:${cas}`] || 0 : 0;
    tenir(dt);
    tournerMoteurs(dt);
    if (sifflet && (sifflet.reste -= dt) <= 0) {
      const { arrivee } = sifflet;
      sifflet = null;
      bus.emit('bruit', { position: { x: arrivee.x, y: 0, z: arrivee.z }, rayon: R.siffletBruit, source: 'sifflet' });
    }
    reperer(dt);
    if (etat.phase !== 'jeu' || contexte.dialogues.courant) return;
    const { x, z } = contexte.joueur.position;
    for (const { id, rect: r, si } of contexte.donnees.sorties) {
      if (x < r[0] || x > r[2] || z < r[1] || z > r[3] || !verifier(si, contexte)) continue;
      contexte.niveaux.terminer(id);
      return;
    }
  }

  return objectifs;
}

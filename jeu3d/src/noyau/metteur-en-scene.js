// Incidents aléatoires (v1-commun, C8). Il choisit le moment, le lieu et l'incident,
// applique les effets de jeu ; le décor et le son montrent et font entendre.
import { INCIDENTS } from './dialogues/index.js';
import { REGLAGES } from './constantes.js';
import { dureeLecture } from './textes.js';

const R = REGLAGES.incidents;
const RAD = Math.PI / 180;
const COS_CONE = Math.cos(R.demiCone * RAD), COS_FIXE = Math.cos(R.demiAngleFixe * RAD);

export function creerMetteurEnScene(contexte) {
  const { bus, etat, collisions } = contexte;
  let alea = null, actif = true;
  let delai = 0, prochain = 0; // s écoulées et à attendre avant le prochain
  let depuisPoursuite = Infinity;
  let precedent = '', comptes = {};
  let encours = null; // { def, lieu, duree, fixe }
  const cible = { x: 0, y: 0, z: 0 };

  // ------------------------------------------------ lieux : { position, arrivee, mobile, obstacle, params }
  function lieuxDe(def) {
    const { donnees } = contexte, bruts = donnees.incidents[def.lieu] || [];
    return bruts.map((b) => {
      if (def.lieu === 'ballon') return { position: point(b.de), arrivee: point(b.a), params: { de: point(b.de), a: point(b.a) } };
      if (def.lieu === 'porte') return { position: point(b.position), mobile: b.mobile };
      if (def.lieu === 'miroir') {
        const { boite: o } = donnees.obstacles.find((x) => x.id === b);
        return { position: { x: (o[0] + o[3]) / 2, y: 1.4, z: (o[2] + o[5]) / 2 }, params: { obstacle: b } };
      }
      const position = point(b);
      return { position, params: def.lieu === 'silhouette' ? { position } : {} };
    });
  }
  const point = (p) => (p.length === 3 ? { x: p[0], y: p[1], z: p[2] } : { x: p[0], y: 0, z: p[1] });

  const versJoueur = ({ x, z }) => Math.hypot(x - contexte.joueur.position.x, z - contexte.joueur.position.z);
  function cosRegard({ x, z }) { // 1 : au centre de l'écran
    const { position: j, yaw } = contexte.joueur;
    return (-Math.sin(yaw) * (x - j.x) - Math.cos(yaw) * (z - j.z)) / (Math.hypot(x - j.x, z - j.z) || 1);
  }
  function enVue({ x, y, z }, marge = 0.2) {
    cible.x = x; cible.y = Math.max(y, 0.3); cible.z = z;
    return collisions.ligneLibre(contexte.joueur.position, cible, marge);
  }

  function lieuValable(si, lieu) {
    const { distanceLieu: d } = si, distance = versJoueur(lieu.position);
    if (d && (distance < d[0] || distance > d[1])) return false;
    if (si.devant && cosRegard(lieu.position) < COS_CONE) return false;
    if (si.derriere && cosRegard(lieu.position) > -COS_CONE) return false;
    if (si.ligneDeVue && !enVue(lieu.position)) return false;
    return !lieu.mobile || (collisions.etatObstacle(lieu.mobile) !== 'fermee' && collisions.peutDefinir(lieu.mobile, 'fermee'));
  }

  function tableauVisible(portee) {
    for (const { position: p } of contexte.donnees.tableaux) {
      const q = point(p);
      if (versJoueur(q) <= portee && cosRegard(q) >= COS_CONE && enVue(q)) return true;
    }
    return false;
  }

  function possible({ si, max, niveaux, id }) {
    const { joueur, philippe, torche } = contexte, { niveau } = contexte.donnees;
    if (niveaux && !niveaux.includes(niveau)) return false;
    if ((comptes[id] || 0) >= max) return false;
    if (si.philippe && !si.philippe.includes(philippe.etat)) return false;
    if (si.distanceMin && philippe.distanceJoueur() < si.distanceMin) return false;
    if (si.tempsMin && etat.temps < si.tempsMin) return false;
    if (si.courant !== undefined && etat.courant !== si.courant) return false;
    if (si.torche && !torche.active) return false;
    if (si.joueurMarche && joueur.allure !== 'marche' && joueur.allure !== 'sprint') return false;
    const zone = collisions.zoneEn(joueur.position.x, joueur.position.z)?.id;
    if (si.zone && !si.zone.includes(zone)) return false;
    if (si.sansZone && si.sansZone.includes(zone)) return false;
    if (si.zoneEclairee && !(etat.lumieres[zone] >= 1)) return false;
    return !si.tableauVisible || tableauVisible(si.tableauVisible);
  }

  function choisir() {
    const tension = R.parStress * etat.stress + (contexte.philippe.alerteRecente(R.alerte) ? R.parAlerte : 0);
    const voulues = tension < R.tensionBasse ? [2, 3] : tension <= R.tensionHaute ? [1, 2] : [1];
    const plancher = Math.min(...voulues);
    const candidats = [];
    for (const def of INCIDENTS) {
      if (def.id === precedent || def.intensite > Math.max(...voulues) || !possible(def)) continue;
      const lieux = def.lieu ? lieuxDe(def).filter((l) => lieuValable(def.si, l)) : [null];
      if (lieux.length) candidats.push({ def, lieux });
    }
    let retenus = candidats.filter(({ def }) => voulues.includes(def.intensite));
    if (!retenus.length) retenus = candidats.filter(({ def }) => def.intensite < plancher);
    if (!retenus.length) return null;
    let tir = alea.suivant() * retenus.reduce((s, { def }) => s + poids(def), 0);
    const choix = retenus.find(({ def }) => (tir -= poids(def)) < 0) || retenus[retenus.length - 1];
    return { def: choix.def, lieu: choix.lieux[0] && alea.choisir(choix.lieux) };
  }

  const poids = (def) => def.poids * R.dejaVu ** (comptes[def.id] || 0); // le nouveau d'abord

  // ------------------------------------------------ déroulement
  function lancer(def, lieu) {
    const zone = collisions.zoneEn(contexte.joueur.position.x, contexte.joueur.position.z);
    const params = { ...lieu?.params };
    if (def.id === 'localisation') params.zone = zone?.id ?? null;
    if (def.id === 'tuyau') params.coups = coupsDeTuyau(def.duree);
    encours = { def, lieu, fixe: 0 };
    etat.incident = { id: def.id, reste: def.duree };
    comptes[def.id] = (comptes[def.id] || 0) + 1;
    precedent = def.id;
    bus.emit('incident:debut', { id: def.id, position: lieu ? { ...lieu.position } : null, duree: def.duree, params });
    if (def.stress) contexte.effets.changerStress(def.stress);
    if (def.lieu === 'vapeur') contexte.lumiere.jetVapeur(lieu.position, def.duree);
    contexte.effets.appliquer(def.effets, { lieu, source: 'incident', cause: 'incident' });
    dire(def, lieu, zone);
  }

  function dire({ id, type, textes }, lieu, zone) {
    if (!textes.length) return;
    const texte = alea.choisir(textes).replace('{zone}', zone?.nom ?? 'quelque part');
    if (type === 'annonce') bus.emit('annonce', { id, texte });
    bus.emit('sous-titre', {
      texte, qui: type === 'annonce' ? 'philippe' : null, position: lieu ? { ...lieu.position } : null, duree: dureeLecture(texte),
    });
  }

  function coupsDeTuyau(duree) { // chacun plus près, le dernier au-dessus du joueur
    const { x, z } = contexte.joueur.position, cap = alea.suivant() * 2 * Math.PI, coups = [];
    for (let k = 0; k < R.coups; k++) {
      const d = R.premierCoup * (1 - k / (R.coups - 1));
      coups.push({ t: (k + 0.5) * duree / R.coups, position: { x: x + Math.cos(cap) * d, y: 2.6, z: z + Math.sin(cap) * d } });
    }
    return coups;
  }

  function finir() {
    if (!encours) return;
    const { def, lieu } = encours;
    encours = null; etat.incident = null;
    const fin = lieu?.arrivee ? { ...lieu, position: lieu.arrivee } : lieu; // le ballon fait du bruit où il s'arrête
    contexte.effets.appliquer(def.effetsFin, { lieu: fin, source: 'incident', cause: 'incident' });
    bus.emit('incident:fin', { id: def.id });
  }

  function suspendu() { // le joueur a déjà de quoi faire
    return !!contexte.donnees.prologue || !!contexte.dialogues.courant || !!contexte.objectifs.saisie || etat.cache?.phase === 'fouille' || !!etat.cache?.vuEntrer
      || contexte.philippe.etat === 'poursuite' || contexte.philippe.etat === 'face'
      || depuisPoursuite < R.apresPoursuite || etat.temps < R.calmeDebut;
  }

  return {
    init() {
      bus.on('niveau:charger', () => {
        alea = contexte.alea.deriver(`incidents:${etat.niveau}:${etat.essai}`);
        encours = null; precedent = ''; comptes = {}; actif = true;
        depuisPoursuite = Infinity;
        delai = R.calmeDebut; // ces secondes ne comptent pas, mais le premier se mesure depuis le début
        prochain = R.premierMin + (R.premierMax - R.premierMin) * alea.suivant();
      });
    },
    update(dt) {
      depuisPoursuite = contexte.philippe.etat === 'poursuite' ? 0 : depuisPoursuite + dt;
      if (encours) {
        etat.incident.reste -= dt;
        if (encours.def.lieu === 'silhouette' && dissipee(dt)) etat.incident.reste = 0;
        if (etat.incident.reste <= 0) finir();
      }
      if (!actif || suspendu()) return;
      delai += dt;
      if (delai < prochain || encours) return;
      const choix = choisir();
      if (!choix) { prochain = delai + R.nouvelEssai; return; }
      delai = 0;
      prochain = R.delaiMin + R.delaiAlea * alea.suivant();
      lancer(choix.def, choix.lieu);
    },
    activer(booleen) { actif = !!booleen; },
    forcer(id) { // sans condition, au lieu le plus proche
      const def = INCIDENTS.find((x) => x.id === id);
      if (!def || etat.phase !== 'jeu' || (def.niveaux && !def.niveaux.includes(contexte.donnees.niveau))) return false;
      let lieu = null;
      if (def.lieu) {
        const tous = lieuxDe(def), min = def.si.distanceLieu?.[0] ?? 0;
        const assezLoin = tous.filter((l) => versJoueur(l.position) >= min); // trop près, il s'effacerait aussitôt
        const lieux = assezLoin.length ? assezLoin : tous;
        lieu = lieux.reduce((a, b) => (!a || versJoueur(b.position) < versJoueur(a.position) ? b : a), null);
        if (!lieu) return false;
      }
      finir();
      delai = 0;
      lancer(def, lieu);
      return true;
    },
  };

  function dissipee(dt) { // fixée, ou approchée : il n'y avait personne
    const p = encours.lieu.position;
    if (versJoueur(p) <= R.tropPres) return true;
    encours.fixe = cosRegard(p) >= COS_FIXE && enVue({ x: p.x, y: 1.4, z: p.z }) ? encours.fixe + dt : 0;
    return encours.fixe >= R.fixe;
  }
}

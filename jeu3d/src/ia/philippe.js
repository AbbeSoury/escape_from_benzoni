// Philippe : on ne peut que le fuir, le distraire ou l'étourdir un instant.
// Il ne connaît que ce qu'il voit et le lieu des bruits qu'il entend (terrain-3 A5, v1-commun C7).
import { REGLAGES } from '../noyau/constantes.js';
import { dureeLecture, repliques } from '../noyau/textes.js';

const R = REGLAGES.philippe, C = REGLAGES.cache;
const RAD = Math.PI / 180;
const COS_CONE = Math.cos(R.cone / 2 * RAD);
const COS_JOUEUR = Math.cos(R.demiChampJoueur * RAD);
const VITESSES = { ronde: R.ronde, soupcon: R.soupcon, recherche: R.recherche }; // m/s ; la poursuite dépend du niveau
const CHERCHE = { ronde: true, soupcon: true, recherche: true };
const ALERTES = { soupcon: true, poursuite: true, face: true, recherche: true, etourdi: true };
// Un bruit du joueur le trahit ; tout autre bruit n'est qu'un leurre.
const CAUSES = { pas: 'bruit', action: 'bruit', dialogue: 'bruit', ballon: 'bruit', souffle: 'souffle' };
const BOUCLE = { boucle: true };

export function creerPhilippe(contexte) {
  const { bus, etat, rendu, collisions, navigation } = contexte;
  const position = { x: 0, y: 0, z: 0 };
  let perso = null, deRonde = null, deReplique = null, animation = '';

  // Vecteurs réutilisés
  const yeux = { x: 0, y: R.yeux, z: 0 }, vise = { x: 0, y: 0, z: 0 };
  const but = { x: 0, z: 0 }; // où il veut aller
  const butCalcule = { x: 0, z: 0 };
  const dernierVu = { x: 0, z: 0 };
  const ancre = { x: 0, z: 0 }; // pour détecter un blocage
  const essai = { x: 0, z: 0 };
  const chemin = [], visites = [], candidats = [], essaiChemin = [];
  let etape = 0, sansChemin = true, delaiReplan = 0, dureeBloque = 0, blocages = 0;

  let fige, heureArrivee, cause, tempsEtat, vu, tempsVu, sansVoir, distance;
  let dureeEtourdi, resteInspection, leurreActif, distrait;
  let elan, charge, dernierFace, heureAbandon, derniereAlerte;
  let derniereReplique, prochaineRonde, numeroVisite, pauseVisite, distancePas, balayage;
  let reglages; // du niveau : arrivée, poursuite
  let derniereVue, heureAlerte, causeFouille; // il a ouvert la cachette : c'est elle, la cause
  let sifflote, minuteurSifflet, ecoute, prochaineEcoute, tete; // tete : sens de rotation pendant l'écoute
  let prochaineCoupure, zoneAnnoncee, delaiZone;
  let poste = null, capPoste = 0; // point qu'il garde, regard au repos
  let fouille = null; // { c: cachette, reste, vu, plein }
  const annonces = {}, dernieres = {};

  const philippe = {
    position, yaw: 0, etat: 'absent',
    get distrait() { return distrait > 0; },
    get cause() { return cause; },
    get voitJoueur() { return vu && derniereVue === etat.temps; },
    aVuDepuis: (secondes) => etat.temps - derniereVue < secondes,
    alerteRecente: (secondes) => etat.temps - heureAlerte < secondes,
    distanceJoueur: () => (philippe.etat === 'absent' ? Infinity : mesurer()),
    get poste() { return poste; },
    get enGarde() { return poste !== null && philippe.etat !== 'absent' && distancePoste() < R.garde; },
    get ecoute() { return ecoute > 0; },
    get enCharge() { return elan > 0 || charge > 0; },

    init() {
      perso = rendu.creerPersonnage('philippe');
      bus.on('niveau:charger', reinitialiser);
      bus.on('bruit', entendre);
      bus.on('obstacle:etat', () => { sansChemin = true; });
    },
    update,

    // ------------------------------------------------ effets des dialogues
    etourdir(secondes) {
      if (philippe.etat === 'absent') return;
      dureeEtourdi = secondes;
      derniereVue = -Infinity; // il a perdu le fil : se cacher redevient possible
      changer('etourdi', 'dialogue');
    },
    leurrer(idPoint, secondes) {
      if (philippe.etat === 'absent') { heureArrivee += R.retardLeurre; return; }
      const depuisFace = philippe.etat === 'face';
      if (philippe.etat === 'poursuite' || philippe.etat === 'etourdi') return; // il ne lâche pas pour si peu
      const point = navigation.point(idPoint);
      leurreActif = true;
      if (depuisFace) { distrait = R.distraction; derniereVue = -Infinity; }
      inspecter(point.x, point.z, secondes, depuisFace ? 'dialogue' : 'leurre');
    },
    alerter() {
      if (philippe.etat === 'absent') { heureArrivee = etat.temps + R.delaiAlerte; return; }
      if (philippe.etat !== 'ronde' && philippe.etat !== 'recherche' && philippe.etat !== 'soupcon') return;
      leurreActif = false;
      inspecter(contexte.joueur.position.x, contexte.joueur.position.z, R.inspection, 'leurre');
    },
    garder(idPoint) { // il quitte tout pour ce point, puis y revient après chaque alerte
      poste = idPoint;
      const { x, z } = navigation.point(idPoint);
      choisirCapPoste(x, z);
      bus.emit('philippe:poste', { point: idPoint, position: { x, y: 0, z } });
      if (philippe.etat === 'absent') heureArrivee = Math.min(heureArrivee, etat.temps + R.delaiAlerte);
      else if (philippe.etat === 'ronde') choisirRonde();
    },
    viserZone(delai) { // annoncé au haut-parleur : il ira vers la zone, pas vers le joueur
      const j = contexte.joueur.position;
      zoneAnnoncee = collisions.zoneEn(j.x, j.z);
      delaiZone = delai;
    },
    charger() {
      contexte.joueur.garantirSouffle(R.souffleApresEchec);
      if (philippe.etat === 'absent') return;
      elan = R.elan; charge = 0;
      voir();
      changer('poursuite', 'echec');
      bus.emit('philippe:charge', { position: copie(), phase: 'elan' });
    },

    // ------------------------------------------------ face à face
    // Le met en place, de 3 à 6 m du joueur. false si l'espace manque.
    preparerFace(force = false) {
      const j = contexte.joueur.position;
      fouille = null;
      if (force && (philippe.etat === 'absent' || mesurer() > R.face || !collisions.passageLibre(position.x, position.z, j.x, j.z, 0.1))) {
        if (!placerAutour(R.faceRecul) && !placerAutour(R.faceMin + 0.1)) return false;
        if (philippe.etat === 'absent') entrer(null);
      }
      let d = mesurer();
      if (force && d < R.contact) { // nez à nez : aucune direction où reculer
        if (!placerAutour(R.faceRecul) && !placerAutour(R.faceMin + 0.1)) return false;
      } else if (d < R.faceRecul) {
        const ux = (position.x - j.x) / (d || 1), uz = (position.z - j.z) / (d || 1);
        essai.x = position.x; essai.z = position.z;
        while (d < R.faceRecul) {
          const pas = Math.min(0.1, R.faceRecul - d);
          if (!collisions.cercleLibre(essai.x + ux * pas, essai.z + uz * pas, R.rayon)) break;
          essai.x += ux * pas; essai.z += uz * pas; d += pas;
        }
        if (d >= R.faceMin) { position.x = essai.x; position.z = essai.z; }
        else if (!force || (!placerAutour(R.faceRecul) && !placerAutour(R.faceMin + 0.1))) return false;
      }
      philippe.yaw = capVers(j.x, j.z);
      changer('face', 'rencontre');
      afficher();
      return true;
    },
    faceFermee() { dernierFace = etat.temps; },
    get facePossible() { return etat.temps - dernierFace >= R.delaiFace; },
    aVue(distanceMax) { // il est à portée du joueur, sans obstacle entre eux
      return philippe.etat !== 'absent' && mesurer() <= distanceMax && ligneVersJoueur();
    },

    // ------------------------------------------------ débogage
    placer(x, z, yaw, nouvelEtat = 'ronde') {
      position.x = x; position.z = z;
      if (philippe.etat === 'absent') entrer(null);
      if (yaw !== undefined) philippe.yaw = yaw;
      derniereVue = -Infinity; fouille = null; taireSifflet(); finirEcoute();
      tempsVu = 0; vu = false; elan = charge = distrait = 0; leurreActif = false;
      sansChemin = true; dureeBloque = 0;
      dernierVu.x = contexte.joueur.position.x; dernierVu.z = contexte.joueur.position.z;
      if (nouvelEtat === 'etourdi') dureeEtourdi = 5;
      if (nouvelEtat === 'soupcon') inspecter(x, z, R.inspection, 'debug');
      else if (nouvelEtat !== philippe.etat) changer(nouvelEtat, 'debug');
      else if (nouvelEtat === 'ronde') choisirRonde();
      afficher();
    },
    figer(booleen) { fige = !!booleen; },
  };

  function reinitialiser() {
    reglages = REGLAGES.niveaux[contexte.donnees.niveau];
    philippe.etat = 'absent';
    const essai = `${etat.niveau}:${etat.essai}`;
    deRonde = contexte.alea.deriver(`ronde:${essai}`);
    deReplique = contexte.alea.deriver(`repliques:${essai}`);
    fige = false;
    heureArrivee = reglages.arrivee;
    cause = ''; tempsEtat = tempsVu = sansVoir = 0; vu = false; distance = Infinity;
    dureeEtourdi = resteInspection = distrait = elan = charge = 0; leurreActif = false;
    dernierFace = heureAbandon = derniereReplique = derniereVue = heureAlerte = -Infinity;
    derniereAlerte = 0; prochaineRonde = 0;
    numeroVisite = pauseVisite = distancePas = balayage = 0;
    causeFouille = false; fouille = null; poste = null;
    sifflote = false; minuteurSifflet = 0; ecoute = 0; tete = 1;
    prochaineEcoute = entre(...R.ecouteEntre);
    prochaineCoupure = 0; zoneAnnoncee = null; delaiZone = 0;
    annonces.debut = annonces.programme = false;
    chemin.length = visites.length = 0; sansChemin = true;
    position.x = position.z = 0;
    animation = '';
    if (perso) perso.definirVisible(false);
  }
  const entre = (min, max) => min + (max - min) * deRonde.suivant();

  const copie = () => ({ x: position.x, y: 0, z: position.z });
  function mesurer() {
    const j = contexte.joueur.position;
    return (distance = Math.hypot(j.x - position.x, j.z - position.z));
  }
  const capVers = (x, z) => Math.atan2(position.x - x, position.z - z);

  // ------------------------------------------------ états
  function changer(vers, nouvelleCause) {
    const de = philippe.etat;
    philippe.etat = vers;
    tempsEtat = 0; sansChemin = true; dureeBloque = 0; blocages = 0; balayage = 0;
    fouille = null;
    taireSifflet(); finirEcoute();
    if (vers === 'soupcon' || vers === 'poursuite' || vers === 'face') cause = causeFouille ? 'fouille' : nouvelleCause;
    if (vers !== 'soupcon') { leurreActif = false; distrait = 0; }
    if (vers !== 'poursuite') elan = charge = 0;
    if (vers === 'poursuite') sansVoir = 0;
    if (vers === 'recherche') preparerRecherche();
    if (vers === 'ronde') { causeFouille = false; prochaineRonde = etat.temps + R.repliqueRonde; choisirRonde(); }
    bus.emit('philippe:etat', { de, vers, cause: nouvelleCause, position: copie() });
    if (nouvelleCause === 'abandon') parler('abandon');
    else if (vers !== 'ronde' && vers !== 'face') parler(vers);
  }

  function parler(cle, sansDelai = false) {
    if (!sansDelai && etat.temps - derniereReplique < R.repliques) return;
    derniereReplique = etat.temps;
    const texte = tirer(cle);
    const p = { x: position.x, y: R.yeux, z: position.z };
    bus.emit('replique', { qui: 'philippe', id: cle, texte, position: p });
    bus.emit('sous-titre', { texte, qui: 'philippe', position: p, duree: dureeLecture(texte) });
  }
  function tirer(cle) {
    const textes = repliques(contexte, cle);
    let i = deReplique.entier(textes.length);
    if (textes.length > 1 && i === dernieres[cle]) i = (i + 1) % textes.length;
    dernieres[cle] = i;
    return textes[i];
  }
  function annoncer(id) {
    const texte = repliques(contexte, id)[0];
    bus.emit('annonce', { id, texte });
    bus.emit('sous-titre', { texte, qui: 'philippe', position: null, duree: dureeLecture(texte) });
  }
  philippe.annoncer = annoncer; // le haut-parleur sert aussi aux objectifs

  function inspecter(x, z, duree, nouvelleCause) {
    but.x = x; but.z = z;
    resteInspection = duree;
    sansChemin = true;
    if (philippe.etat !== 'soupcon') changer('soupcon', nouvelleCause);
  }

  function entendre({ position: lieu, rayon: portee, source }) {
    if (etat.phase !== 'jeu' || leurreActif || fouille || !CHERCHE[philippe.etat]) return;
    const rayon = ecoute > 0 ? portee * R.ecouteGain : portee;
    const dx = lieu.x - position.x, dz = lieu.z - position.z;
    if (dx * dx + dz * dz > rayon * rayon) return;
    if (philippe.etat === 'soupcon' && Math.hypot(lieu.x - but.x, lieu.z - but.z) < 0.4) {
      resteInspection = Math.max(resteInspection, R.inspection);
      return;
    }
    inspecter(lieu.x, lieu.z, R.inspection, CAUSES[source] || 'leurre');
  }

  // ------------------------------------------------ arrivée
  function entrer(apparition) {
    animation = '';
    if (apparition) {
      const point = navigation.point(apparition.point);
      position.x = point.x; position.z = point.z;
      philippe.yaw = apparition.yaw;
      bus.emit('philippe:arrivee', { position: copie(), porte: apparition.porte });
    }
    perso.definirVisible(true);
    derniereAlerte = etat.temps;
    changer('ronde', 'arrivee');
    parler('arrivee', true);
  }

  function chercherApparition() {
    const j = contexte.joueur.position;
    let choix = null, max = -1;
    for (let k = 0; k < contexte.donnees.apparitions.philippe.length; k++) {
      const apparition = contexte.donnees.apparitions.philippe[k];
      const p = navigation.point(apparition.point);
      const d = Math.hypot(p.x - j.x, p.z - j.z);
      if (d > max && d >= R.arriveeMin && !visibleDuJoueur(p.x, p.z, d)) { max = d; choix = apparition; }
    }
    return choix;
  }
  function visibleDuJoueur(x, z, d) {
    const { position: j, yaw } = contexte.joueur;
    if ((-Math.sin(yaw) * (x - j.x) - Math.cos(yaw) * (z - j.z)) / (d || 1) < COS_JOUEUR) return false;
    vise.x = x; vise.y = R.yeux; vise.z = z;
    return collisions.ligneLibre(j, vise);
  }

  function placerAutour(d) { // devant le joueur d'abord, puis en s'écartant
    const { position: j, yaw } = contexte.joueur;
    for (let k = 0; k <= 12; k++) for (let signe = 1; signe >= -1; signe -= 2) {
      const cap = yaw + signe * k * 15 * RAD;
      const x = j.x - Math.sin(cap) * d, z = j.z - Math.cos(cap) * d;
      if (collisions.zoneEn(x, z) && collisions.cercleLibre(x, z, R.rayon) && collisions.passageLibre(j.x, j.z, x, z, 0.1)) {
        position.x = x; position.z = z;
        return true;
      }
    }
    return false;
  }

  // ------------------------------------------------ perception
  function ligneVersJoueur() {
    const { position: j, hauteurVisee } = contexte.joueur;
    yeux.x = position.x; yeux.z = position.z;
    vise.x = j.x; vise.y = hauteurVisee; vise.z = j.z;
    return collisions.ligneLibre(yeux, vise);
  }

  function porteeVue() { // la lampe et la lumière le montrent, la vapeur le cache
    const { joueur, torche, lumiere } = contexte, { x, z } = joueur.position;
    const k = joueur.accroupi ? 1 : 0;
    const portee = torche.active ? R.vue.lampe[k]
      : lumiere.en(x, z) >= REGLAGES.lumiere.seuil ? R.vue.eclaire[k] : R.vue.noir[k];
    const vapeur = lumiere.porteeVapeur(position, joueur.position);
    return vapeur === Infinity ? portee : Math.min(portee, k ? R.vue.vapeurAccroupi : vapeur);
  }

  function voir() {
    const { joueur } = contexte;
    mesurer();
    vu = false;
    if (contexte.cache.invisible) return false;
    if (distance <= R.proximite) vu = ligneVersJoueur();
    else if (distance <= R.vue.lampe[0]) {
      const cos = (-Math.sin(philippe.yaw) * (joueur.position.x - position.x)
        - Math.cos(philippe.yaw) * (joueur.position.z - position.z)) / distance;
      vu = cos >= COS_CONE && distance <= porteeVue() && ligneVersJoueur();
    }
    if (vu) { derniereVue = etat.temps; dernierVu.x = joueur.position.x; dernierVu.z = joueur.position.z; }
    return vu;
  }

  // Dans tous les états d'attente : renvoie true s'il vient de changer d'état.
  function guetter(dt) {
    const avant = tempsVu;
    if (voir()) {
      tempsVu += dt;
      if (distance <= R.proximite) { changer('poursuite', 'proximite'); return true; }
      if (tempsVu >= (distance < R.distanceProche ? R.tempsProche : R.tempsLoin)) { changer('poursuite', philippe.enGarde && philippe.etat === 'ronde' ? 'garde' : distance > R.vueLampe ? 'lampe' : 'vu'); return true; }
      return false;
    }
    tempsVu = 0;
    if (avant < R.tempsApercu || leurreActif) return false;
    if (philippe.etat === 'soupcon') { inspecter(dernierVu.x, dernierVu.z, R.inspection, 'apercu'); return false; }
    inspecter(dernierVu.x, dernierVu.z, R.inspection, 'apercu');
    return true;
  }

  // ------------------------------------------------ déplacement
  function tourner(cap, dt) {
    let ecart = cap - philippe.yaw;
    ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
    const pas = R.rotation * dt;
    philippe.yaw += Math.max(-pas, Math.min(pas, ecart));
  }

  // Avance vers `but`. Renvoie true une fois arrivé.
  function avancer(vitesse, dt) {
    if (fige) return false;
    delaiReplan -= dt;
    const ecart = Math.hypot(but.x - butCalcule.x, but.z - butCalcule.z);
    if (sansChemin || (ecart > 0.3 && delaiReplan <= 0)) {
      if (!navigation.chemin(position, but, chemin, blocages < 2)) {
        chemin.length = 0;
        chemin.push({ x: but.x, z: but.z });
      }
      etape = 0; sansChemin = false; delaiReplan = R.replan;
      butCalcule.x = but.x; butCalcule.z = but.z;
      ancre.x = position.x; ancre.z = position.z; dureeBloque = Math.min(dureeBloque, R.bloqueDuree / 2);
    } else if (ecart > 0 && chemin.length === 1) { // en vue : il corrige sans tout recalculer
      chemin[0].x = but.x; chemin[0].z = but.z; etape = 0;
    }
    let reste = vitesse * dt;
    while (etape < chemin.length) {
      const p = chemin[etape], dx = p.x - position.x, dz = p.z - position.z, d = Math.hypot(dx, dz);
      const seuil = etape === chemin.length - 1 ? 0.15 : 0.12;
      if (d <= seuil) { etape++; continue; }
      const pas = Math.min(reste, d);
      const fait = collisions.deplacer(position, dx / d * pas, dz / d * pas, R.rayon);
      tourner(capVers(p.x, p.z), dt);
      marquerPas(fait);
      surveillerBlocage(dt);
      return false;
    }
    return true;
  }

  function surveillerBlocage(dt) {
    dureeBloque += dt;
    if (dureeBloque < R.bloqueDuree) return;
    if (Math.hypot(position.x - ancre.x, position.z - ancre.z) < R.bloqueDistance) {
      sansChemin = true;
      if (++blocages >= 2) { // le lieu n'est pas atteignable : il se contente d'ici
        blocages = 0;
        if (philippe.etat === 'ronde') choisirRonde();
        else if (philippe.etat !== 'poursuite') { but.x = position.x; but.z = position.z; }
      }
    } else blocages = 0;
    ancre.x = position.x; ancre.z = position.z; dureeBloque = 0;
  }

  function marquerPas(fait) {
    distancePas += fait;
    if (distancePas < (philippe.etat === 'poursuite' ? R.pasCourse : R.pasMarche)) return;
    distancePas = 0;
    bus.emit('philippe:pas', {
      position: copie(), etat: philippe.etat, zone: collisions.zoneEn(position.x, position.z)?.id ?? null,
    });
  }

  function scruter(dt) { // sur place, il balaie du regard
    if (fige) return;
    balayage += dt;
    philippe.yaw += Math.cos(balayage * 2.2) * 2 * dt;
  }

  // ------------------------------------------------ sifflotement et écoute : ses deux signaux honnêtes
  function taireSifflet() {
    if (!sifflote) return;
    sifflote = false;
    minuteurSifflet = entre(R.silenceMin, R.silenceMax);
    bus.emit('philippe:sifflote', { actif: false, position: copie() });
  }
  function siffloter(dt) {
    if (prochaineEcoute <= R.avantEcoute) return; // le sifflement qui cesse est l'avertissement
    if ((minuteurSifflet -= dt) > 0) return;
    if (sifflote) { taireSifflet(); return; }
    sifflote = true;
    minuteurSifflet = entre(R.siffloteMin, R.siffloteMax);
    bus.emit('philippe:sifflote', { actif: true, position: copie() });
  }

  // true tant qu'il écoute : il ne bouge ni ne parle, et entend plus loin.
  function ecouter(dt) {
    if (ecoute > 0) {
      ecoute -= dt;
      if (!fige) philippe.yaw += tete * Math.cos(balayage) * 0.6 * dt;
      balayage += dt;
      if (ecoute <= 0) finirEcoute();
      return true;
    }
    prochaineEcoute -= dt;
    if (prochaineEcoute <= R.avantEcoute) taireSifflet();
    if (prochaineEcoute > 0) return false;
    ecoute = entre(...R.ecouteDuree);
    tete = -tete; balayage = 0;
    bus.emit('philippe:ecoute', { active: true, position: copie() });
    return true;
  }
  function finirEcoute() {
    if (prochaineEcoute > 0) return;
    ecoute = 0;
    prochaineEcoute = entre(...R.ecouteEntre);
    bus.emit('philippe:ecoute', { active: false, position: copie() });
  }

  function couperLumiere() { // en passant à un interrupteur, si le joueur n'est pas loin
    if (etat.temps < prochaineCoupure || distance > R.interrupteurJoueur) return;
    for (const { point: id, zone } of contexte.donnees.interrupteurs) {
      const p = navigation.point(id);
      if (Math.hypot(p.x - position.x, p.z - position.z) > R.interrupteurRayon || !(etat.lumieres[zone] >= 1)) continue;
      prochaineCoupure = etat.temps + R.interrupteurDelai;
      contexte.lumiere.definir(zone, 0, R.interrupteurDuree, 'philippe');
      parler('lumiere');
      return;
    }
  }

  // ------------------------------------------------ garde d'une sortie
  function distancePoste() {
    const p = navigation.point(poste);
    return Math.hypot(p.x - position.x, p.z - position.z);
  }
  function choisirCapPoste(x, z) { // vers le plus long dégagement : c'est de là que l'on vient
    let max = -1;
    for (let k = 0; k < 16; k++) {
      const cap = k * Math.PI / 8;
      const d = collisions.distanceLibre(x, R.yeux, z, -Math.sin(cap), -Math.cos(cap), 40);
      if (d > max) { max = d; capPoste = cap; }
    }
  }
  function monterGarde(dt) {
    if (fige) return;
    if (balayage === 0) parler('garde');
    balayage += dt;
    tourner(capPoste + Math.sin(balayage * 0.7) * R.balayageGarde, dt);
  }

  // ------------------------------------------------ choix des lieux
  function choisirRonde() {
    const j = contexte.joueur.position;
    if (poste !== null) {
      const p = navigation.point(poste);
      but.x = p.x; but.z = p.z; sansChemin = true;
      return;
    }
    const repit = etat.temps - heureAbandon < R.repit;
    const ennui = !repit && etat.temps - derniereAlerte >= R.ennui;
    const zone = ennui ? collisions.zoneEn(j.x, j.z) : null;
    candidats.length = 0;
    let loin = null, max = -1;
    for (const p of navigation.points) {
      const d = Math.hypot(p.x - j.x, p.z - j.z);
      if (d > max) { max = d; loin = p; }
      if (repit && d < R.distanceRepit) continue;
      if (ennui && collisions.zoneEn(p.x, p.z) !== zone) continue;
      if (Math.hypot(p.x - position.x, p.z - position.z) < (ennui ? 1 : 5)) continue;
      candidats.push(p);
    }
    let p = candidats.length ? deRonde.choisir(candidats) : ennui ? navigation.pointProche(j.x, j.z) : loin;
    // Une pièce encore fermée à clé ne fait pas partie de sa ronde.
    for (let k = 0; k < 6 && candidats.length && !navigation.chemin(position, p, essaiChemin); k++) p = deRonde.choisir(candidats);
    but.x = p.x; but.z = p.z;
    sansChemin = true;
  }

  function preparerRecherche() { // le dernier lieu connu, puis trois points voisins
    visites.length = 0; candidats.length = 0;
    const centre = navigation.pointProche(dernierVu.x, dernierVu.z);
    navigation.voisinsDe(centre, candidats);
    for (let i = 0, n = candidats.length; candidats.length < R.visites + 1 && i < n; i++) navigation.voisinsDe(candidats[i], candidats);
    for (const p of deRonde.melanger(candidats)) if (p !== centre && visites.length < R.visites) visites.push(p);
    // Les cachettes voisines d'abord, qu'elles soient vides ou non : il n'en sait rien.
    const cachettes = [];
    for (const c of contexte.donnees.cachettes) {
      const d = Math.hypot(c.sortie[0] - dernierVu.x, c.sortie[1] - dernierVu.z);
      if (d < C.rayonFouille && (contexte.cache.fouilleCertaine || deRonde.suivant() < C.probabilite)) cachettes.push({ c, d, x: c.sortie[0], z: c.sortie[1] });
    }
    visites.unshift(...cachettes.sort((a, b) => a.d - b.d).slice(0, C.visites));
    numeroVisite = -1; pauseVisite = 0;
    but.x = dernierVu.x; but.z = dernierVu.z;
  }

  // ------------------------------------------------ à chaque image
  function update(dt) {
    if (reglages.arrivee < Infinity && !annonces.debut && etat.temps >= R.annonceDebut) { annonces.debut = true; annoncer('debut'); }
    if (reglages.arrivee < Infinity && !annonces.programme && etat.temps >= R.annonceProgramme) { annonces.programme = true; annoncer('programme'); }
    if (philippe.etat === 'absent') {
      vu = false;
      if (etat.temps < heureArrivee || fige) return;
      const apparition = chercherApparition();
      if (!apparition) return; // il attend que le joueur regarde ailleurs
      entrer(apparition);
    }
    tempsEtat += dt;
    if (ALERTES[philippe.etat]) derniereAlerte = heureAlerte = etat.temps;
    let enMarche = false;
    // Il l'a vu entrer dans une cachette : inutile de chercher.
    if (etat.cache?.vuEntrer && !fouille?.vu) {
      if (CHERCHE[philippe.etat]) changer('poursuite', 'cache');
      if (philippe.etat === 'poursuite') cause = 'cache';
    }
    if (delaiZone > 0 && (delaiZone -= dt) <= 0) allerVersZone();

    switch (philippe.etat) {
      case 'ronde':
        if (guetter(dt)) break;
        couperLumiere();
        if (ecouter(dt)) break;
        siffloter(dt);
        enMarche = true;
        if (avancer(VITESSES.ronde, dt)) {
          if (poste === null) choisirRonde();
          else { enMarche = false; monterGarde(dt); }
        } else if (poste !== null) balayage = 0;
        if (etat.temps >= prochaineRonde) {
          parler('ronde');
          prochaineRonde = etat.temps + R.repliqueRonde + deReplique.suivant() * 4 - 2;
        }
        break;

      case 'soupcon':
        if (distrait > 0) distrait -= dt;
        else if (guetter(dt)) break;
        enMarche = !avancer(VITESSES.soupcon, dt);
        if (!enMarche) {
          resteInspection -= dt;
          scruter(dt);
          if (resteInspection <= 0) abandonner();
        }
        break;

      case 'recherche':
        if (guetter(dt)) break;
        if (fouille) { tempsEtat -= dt; fouiller(dt); break; }
        if (tempsEtat >= R.dureeRecherche && !visites[numeroVisite]?.c) { abandonner(); break; }
        if (ecouter(dt)) break;
        if (pauseVisite > 0) { pauseVisite -= dt; scruter(dt); break; }
        enMarche = numeroVisite < visites.length && !avancer(VITESSES.recherche, dt);
        if (!enMarche) {
          const { c } = visites[numeroVisite] || {};
          if (c) { ouvrirCachette(c); visites[numeroVisite] = { x: c.sortie[0], z: c.sortie[1] }; break; }
          scruter(dt);
          if (numeroVisite < visites.length - 1) {
            const p = visites[++numeroVisite];
            but.x = p.x; but.z = p.z; pauseVisite = R.pauseVisite;
          } else numeroVisite = visites.length;
        }
        break;

      case 'poursuite':
        enMarche = poursuivre(dt);
        break;

      case 'etourdi':
        mesurer();
        dureeEtourdi -= dt;
        if (dureeEtourdi <= 0) changer('recherche', 'reveil');
        break;

      case 'face':
        mesurer();
        tourner(capVers(contexte.joueur.position.x, contexte.joueur.position.z), dt);
        break;
    }
    if (toucher()) return;
    animer(enMarche);
    afficher();
  }

  function allerVersZone() {
    const zone = zoneAnnoncee;
    zoneAnnoncee = null;
    if (!zone || philippe.etat !== 'ronde' || poste !== null) return;
    candidats.length = 0;
    for (const p of navigation.points) if (collisions.zoneEn(p.x, p.z) === zone) candidats.push(p);
    if (!candidats.length) return;
    const p = deRonde.choisir(candidats);
    but.x = p.x; but.z = p.z; sansChemin = true;
  }

  // ------------------------------------------------ cachettes
  function ouvrirCachette(c) {
    const { cache } = etat, plein = cache?.id === c.id && cache.phase === 'dedans';
    fouille = { c, reste: C.fouille, vu: false, plein };
    parler('fouille');
    if (plein) contexte.cache.commencerFouille();
    else bus.emit('cache:fouille', { id: c.id, chance: null, duree: C.fouille }); // vide : le bruit suffit
  }
  function fouiller(dt) {
    const { c } = fouille;
    if (!fige) tourner(capVers(c.position[0], c.position[2]), dt);
    if ((fouille.reste -= dt) > 0) return;
    const { plein } = fouille;
    fouille = null;
    if (!plein) return;
    if (contexte.cache.finirFouille()) { abandonner(); return; }
    causeFouille = true;
    if (!contexte.dialogues.ouvrirFace(true)) philippe.charger();
  }
  function ouvrirSurLui(dt) { // il l'a vu entrer : pas de jet
    const { c } = fouille;
    if (!fige) tourner(capVers(c.position[0], c.position[2]), dt);
    if ((fouille.reste -= dt) <= 0) perdre('cache');
  }

  function abandonner() {
    heureAbandon = etat.temps;
    tempsVu = 0;
    changer('ronde', 'abandon');
  }

  function poursuivre(dt) {
    if (etat.cache?.vuEntrer) {
      mesurer();
      if (fouille) { ouvrirSurLui(dt); return false; }
      const c = contexte.cache.def;
      but.x = c.sortie[0]; but.z = c.sortie[1]; elan = 0;
      dernierVu.x = but.x; dernierVu.z = but.z; sansVoir = 0;
      if (!avancer(reglages.poursuite, dt)) return true;
      if (etat.cache.phase !== 'dedans') return false;
      fouille = { c, reste: C.ouverture, vu: true, plein: true };
      contexte.cache.ouvrirVu();
      return false;
    }
    fouille = null;
    if (voir()) { sansVoir = 0; tempsVu += dt; } else { sansVoir += dt; tempsVu = 0; }
    if (sansVoir >= R.perte) { changer('recherche', 'perdu'); return false; }
    but.x = dernierVu.x; but.z = dernierVu.z;
    if (elan > 0) {
      elan -= dt;
      if (!fige) tourner(capVers(but.x, but.z), dt);
      if (elan <= 0) {
        charge = R.dureeCharge;
        bus.emit('philippe:charge', { position: copie(), phase: 'depart' });
      }
      return false;
    }
    if (vu && distance <= R.face && philippe.facePossible && !contexte.dialogues.courant
      && (tempsEtat >= R.delaiAvantFace || distance < R.faceImmediat)
      && contexte.dialogues.ouvrirFace()) return false;
    let vitesse = reglages.poursuite;
    if (charge > 0) { charge -= dt; vitesse = R.charge; }
    const arrive = avancer(vitesse, dt);
    if (arrive && !vu) scruter(dt);
    return !arrive;
  }

  function toucher() {
    if (etat.phase !== 'jeu') return true;
    if (distance >= R.contact || contexte.cache.invisible) return false;
    if (philippe.etat === 'etourdi' || philippe.etat === 'face' || distrait > 0) return false;
    yeux.x = position.x; yeux.z = position.z;
    vise.x = contexte.joueur.position.x; vise.z = contexte.joueur.position.z;
    vise.y = yeux.y = 1; // un simple banc entre eux n'arrête pas une main sur l'épaule
    const libre = collisions.ligneLibre(yeux, vise);
    yeux.y = R.yeux;
    if (!libre) return false;
    perdre(cause || 'contact');
    return true;
  }
  function perdre(raison) {
    etat.phase = 'gameover';
    bus.emit('partie:gameover', { cause: raison, position: copie(), temps: etat.temps, niveau: etat.niveau });
  }

  function animer(enMarche) {
    let nom = 'immobile';
    if (philippe.etat === 'face' || elan > 0) nom = 'geste';
    else if (enMarche && !fige) nom = philippe.etat === 'poursuite' ? 'course' : 'marche';
    if (nom === animation) return;
    animation = nom;
    perso.jouer(nom, BOUCLE);
  }

  function afficher() {
    perso.definirPosition(position.x, position.z);
    // Étourdi : il tangue sur place.
    perso.definirOrientation(philippe.yaw + (philippe.etat === 'etourdi' ? Math.sin(tempsEtat * 2) * 0.35 : 0));
  }

  return philippe;
}

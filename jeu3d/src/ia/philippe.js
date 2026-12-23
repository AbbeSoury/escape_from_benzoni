// Philippe : on ne peut que le fuir, le distraire ou l'étourdir un instant.
// Il ne connaît que ce qu'il voit et le lieu des bruits qu'il entend (A5 du brief).
import { REGLAGES } from '../noyau/constantes.js';
import { REPLIQUES } from '../noyau/dialogues-donnees.js';

const R = REGLAGES.philippe;
const RAD = Math.PI / 180;
const COS_CONE = Math.cos(R.cone / 2 * RAD);
const COS_JOUEUR = Math.cos(R.demiChampJoueur * RAD);
const VITESSES = { ronde: R.ronde, soupcon: R.soupcon, recherche: R.recherche, poursuite: R.poursuite };
const ALERTES = { soupcon: true, poursuite: true, face: true, recherche: true, etourdi: true };
const BOUCLE = { boucle: true };

export function creerPhilippe(contexte) {
  const { bus, etat, donnees, rendu, collisions, navigation } = contexte;
  const position = { x: 0, y: 0, z: 0 };
  let perso = null, deRonde = null, deReplique = null, animation = '';

  // Vecteurs réutilisés
  const yeux = { x: 0, y: R.yeux, z: 0 }, vise = { x: 0, y: 0, z: 0 };
  const but = { x: 0, z: 0 }; // où il veut aller
  const butCalcule = { x: 0, z: 0 };
  const dernierVu = { x: 0, z: 0 };
  const ancre = { x: 0, z: 0 }; // pour détecter un blocage
  const essai = { x: 0, z: 0 };
  const chemin = [], visites = [], candidats = [];
  let etape = 0, sansChemin = true, delaiReplan = 0, dureeBloque = 0, blocages = 0;

  let fige, heureArrivee, cause, tempsEtat, vu, tempsVu, sansVoir, distance;
  let dureeEtourdi, resteInspection, leurreActif, distrait;
  let elan, charge, dernierFace, heureAbandon, derniereAlerte;
  let derniereReplique, prochaineRonde, numeroVisite, pauseVisite, distancePas, balayage;
  const annonces = {}, dernieres = {};

  const philippe = {
    position, yaw: 0, etat: 'absent',
    get distrait() { return distrait > 0; },
    get cause() { return cause; },
    get enCharge() { return elan > 0 || charge > 0; },

    init() {
      perso = rendu.creerPersonnage('philippe');
      bus.on('partie:preparer', reinitialiser);
      bus.on('bruit', entendre);
      bus.on('obstacle:etat', () => { sansChemin = true; });
      reinitialiser();
    },
    update,

    // ------------------------------------------------ effets des dialogues
    etourdir(secondes) {
      if (philippe.etat === 'absent') return;
      dureeEtourdi = secondes;
      changer('etourdi', 'dialogue');
    },
    leurrer(idPoint, secondes) {
      if (philippe.etat === 'absent') { heureArrivee += R.retardLeurre; return; }
      const depuisFace = philippe.etat === 'face';
      if (philippe.etat === 'poursuite' || philippe.etat === 'etourdi') return; // il ne lâche pas pour si peu
      const point = navigation.point(idPoint);
      leurreActif = true;
      if (depuisFace) distrait = R.distraction;
      inspecter(point.x, point.z, secondes, depuisFace ? 'dialogue' : 'leurre');
    },
    alerter() {
      if (philippe.etat === 'absent') { heureArrivee = etat.temps + R.delaiAlerte; return; }
      if (philippe.etat !== 'ronde' && philippe.etat !== 'recherche' && philippe.etat !== 'soupcon') return;
      leurreActif = false;
      inspecter(contexte.joueur.position.x, contexte.joueur.position.z, R.inspection, 'leurre');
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
      if (force && (philippe.etat === 'absent' || mesurer() > R.face || !collisions.passageLibre(position.x, position.z, j.x, j.z, 0.1))) {
        if (!placerAutour(R.faceRecul) && !placerAutour(R.faceMin + 0.1)) return false;
        if (philippe.etat === 'absent') entrer(null);
      }
      let d = mesurer();
      if (d < R.faceRecul) {
        const ux = (position.x - j.x) / (d || 1), uz = (position.z - j.z) / (d || 1);
        essai.x = position.x; essai.z = position.z;
        while (d < R.faceRecul) {
          const pas = Math.min(0.1, R.faceRecul - d);
          if (!collisions.cercleLibre(essai.x + ux * pas, essai.z + uz * pas, R.rayon)) break;
          essai.x += ux * pas; essai.z += uz * pas; d += pas;
        }
        if (d < R.faceMin) return false;
        position.x = essai.x; position.z = essai.z;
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
    philippe.etat = 'absent';
    deRonde = contexte.alea.deriver('ronde');
    deReplique = contexte.alea.deriver('repliques');
    fige = false;
    heureArrivee = R.arrivee;
    cause = ''; tempsEtat = tempsVu = sansVoir = 0; vu = false; distance = Infinity;
    dureeEtourdi = resteInspection = distrait = elan = charge = 0; leurreActif = false;
    dernierFace = heureAbandon = derniereReplique = -Infinity;
    derniereAlerte = 0; prochaineRonde = 0;
    numeroVisite = pauseVisite = distancePas = balayage = 0;
    annonces.debut = annonces.programme = false;
    chemin.length = visites.length = 0; sansChemin = true;
    position.x = position.z = 0;
    animation = '';
    if (perso) perso.definirVisible(false);
  }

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
    if (vers === 'soupcon' || vers === 'poursuite' || vers === 'face') cause = nouvelleCause;
    if (vers !== 'soupcon') { leurreActif = false; distrait = 0; }
    if (vers !== 'poursuite') elan = charge = 0;
    if (vers === 'poursuite') sansVoir = 0;
    if (vers === 'recherche') preparerRecherche();
    if (vers === 'ronde') { prochaineRonde = etat.temps + R.repliqueRonde; choisirRonde(); }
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
    bus.emit('sous-titre', { texte, qui: 'philippe', position: p, duree: 1.5 + texte.length * 0.05 });
  }
  function tirer(cle) {
    const textes = REPLIQUES[cle];
    let i = deReplique.entier(textes.length);
    if (textes.length > 1 && i === dernieres[cle]) i = (i + 1) % textes.length;
    dernieres[cle] = i;
    return textes[i];
  }
  function annoncer(id) {
    const texte = REPLIQUES[id][0];
    bus.emit('annonce', { id, texte });
    bus.emit('sous-titre', { texte, qui: 'philippe', position: null, duree: 1.5 + texte.length * 0.05 });
  }
  philippe.annoncer = annoncer; // le haut-parleur sert aussi aux objectifs

  function inspecter(x, z, duree, nouvelleCause) {
    but.x = x; but.z = z;
    resteInspection = duree;
    sansChemin = true;
    if (philippe.etat !== 'soupcon') changer('soupcon', nouvelleCause);
  }

  function entendre({ position: lieu, rayon, source }) {
    if (etat.phase !== 'jeu' || leurreActif) return;
    if (philippe.etat !== 'ronde' && philippe.etat !== 'soupcon' && philippe.etat !== 'recherche') return;
    const dx = lieu.x - position.x, dz = lieu.z - position.z;
    if (dx * dx + dz * dz > rayon * rayon) return;
    if (philippe.etat === 'soupcon' && Math.hypot(lieu.x - but.x, lieu.z - but.z) < 0.4) {
      resteInspection = Math.max(resteInspection, R.inspection);
      return;
    }
    inspecter(lieu.x, lieu.z, R.inspection, source === 'sifflet' ? 'leurre' : 'bruit');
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
    for (let k = 0; k < donnees.apparitions.philippe.length; k++) {
      const apparition = donnees.apparitions.philippe[k];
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

  function voir() {
    const { joueur } = contexte;
    mesurer();
    vu = false;
    if (distance <= R.proximite) vu = ligneVersJoueur();
    else {
      let portee = etat.courant ? R.vueCourant : R.vue;
      if (joueur.accroupi) {
        const zone = collisions.zoneEn(joueur.position.x, joueur.position.z);
        portee = zone && zone.sombre && !etat.courant ? R.vueAccroupiSombre : R.vueAccroupi;
      }
      if (distance <= portee) {
        const cos = (-Math.sin(philippe.yaw) * (joueur.position.x - position.x)
          - Math.cos(philippe.yaw) * (joueur.position.z - position.z)) / distance;
        vu = cos >= COS_CONE && ligneVersJoueur();
      }
    }
    if (vu) { dernierVu.x = joueur.position.x; dernierVu.z = joueur.position.z; }
    return vu;
  }

  // Dans tous les états d'attente : renvoie true s'il vient de changer d'état.
  function guetter(dt) {
    const avant = tempsVu;
    if (voir()) {
      tempsVu += dt;
      if (distance <= R.proximite) { changer('poursuite', 'proximite'); return true; }
      if (tempsVu >= (distance < R.distanceProche ? R.tempsProche : R.tempsLoin)) { changer('poursuite', 'vu'); return true; }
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

  // ------------------------------------------------ choix des lieux
  function choisirRonde() {
    const j = contexte.joueur.position;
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
    const p = candidats.length ? deRonde.choisir(candidats) : ennui ? navigation.pointProche(j.x, j.z) : loin;
    but.x = p.x; but.z = p.z;
    sansChemin = true;
  }

  function preparerRecherche() { // le dernier lieu connu, puis trois points voisins
    visites.length = 0; candidats.length = 0;
    const centre = navigation.pointProche(dernierVu.x, dernierVu.z);
    navigation.voisinsDe(centre, candidats);
    for (let i = 0, n = candidats.length; candidats.length < R.visites + 1 && i < n; i++) navigation.voisinsDe(candidats[i], candidats);
    for (const p of deRonde.melanger(candidats)) if (p !== centre && visites.length < R.visites) visites.push(p);
    numeroVisite = -1; pauseVisite = 0;
    but.x = dernierVu.x; but.z = dernierVu.z;
  }

  // ------------------------------------------------ à chaque image
  function update(dt) {
    if (!annonces.debut && etat.temps >= R.annonceDebut) { annonces.debut = true; annoncer('debut'); }
    if (!annonces.programme && etat.temps >= R.annonceProgramme) { annonces.programme = true; annoncer('programme'); }
    if (philippe.etat === 'absent') {
      if (etat.temps < heureArrivee || fige) return;
      const apparition = chercherApparition();
      if (!apparition) return; // il attend que le joueur regarde ailleurs
      entrer(apparition);
    }
    tempsEtat += dt;
    if (ALERTES[philippe.etat]) derniereAlerte = etat.temps;
    let enMarche = false;

    switch (philippe.etat) {
      case 'ronde':
        if (guetter(dt)) break;
        enMarche = true;
        if (avancer(VITESSES.ronde, dt)) choisirRonde();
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
        if (tempsEtat >= R.dureeRecherche) { abandonner(); break; }
        if (pauseVisite > 0) { pauseVisite -= dt; scruter(dt); break; }
        enMarche = numeroVisite < visites.length && !avancer(VITESSES.recherche, dt);
        if (!enMarche) {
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

  function abandonner() {
    heureAbandon = etat.temps;
    tempsVu = 0;
    changer('ronde', 'abandon');
  }

  function poursuivre(dt) {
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
    let vitesse = VITESSES.poursuite;
    if (charge > 0) { charge -= dt; vitesse = R.charge; }
    const arrive = avancer(vitesse, dt);
    if (arrive && !vu) scruter(dt);
    return !arrive;
  }

  function toucher() {
    if (distance >= R.contact) return false;
    if (philippe.etat === 'etourdi' || philippe.etat === 'face' || distrait > 0) return false;
    yeux.x = position.x; yeux.z = position.z;
    vise.x = contexte.joueur.position.x; vise.z = contexte.joueur.position.z;
    vise.y = yeux.y = 1; // un simple banc entre eux n'arrête pas une main sur l'épaule
    const libre = collisions.ligneLibre(yeux, vise);
    yeux.y = R.yeux;
    if (!libre) return false;
    etat.phase = 'gameover';
    bus.emit('partie:gameover', { cause: cause || 'contact', position: copie(), temps: etat.temps });
    return true;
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

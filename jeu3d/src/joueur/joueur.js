// Valentin : déplacement, souffle, pas et caméra.
import { REGLAGES } from '../noyau/constantes.js';

const R = REGLAGES.joueur, C = REGLAGES.cache;

export function creerJoueur(contexte) {
  const { bus, etat, options, camera, collisions, entrees } = contexte;
  const position = { x: 0, y: R.yeuxDebout, z: 0 };
  let vx = 0, vz = 0; // m/s
  let sansSprint = 0, lenteur = 0, distancePas = 0, phasePas = 0;
  let essouffle = false, signale = '';

  const joueur = {
    position, yaw: 0, pitch: 0, accroupi: false, allure: 'arret', souffle: 1,
    get souffleMax() { return R.souffleBase + R.soufflePar * etat.stats.endurance; }, // s de sprint
    get hauteurVisee() { return joueur.accroupi ? R.cibleAccroupi : R.cibleDebout; },
    get ralenti() { return lenteur > 0; },
    teleporter(x, z, yaw) {
      position.x = x; position.z = z;
      if (yaw !== undefined) joueur.yaw = yaw;
      vx = vz = 0;
      cadrer(0);
    },
    ralentir(secondes) { lenteur = Math.max(lenteur, secondes); },
    changerSouffle(fraction) { definirSouffle(joueur.souffle + fraction); },
    garantirSouffle(minimum) { if (joueur.souffle < minimum) definirSouffle(minimum); },
    init() {
      bus.on('niveau:charger', reinitialiser);
      entrees.sur('accroupi', () => {
        if (etat.phase === 'jeu' && !immobile()) joueur.accroupi = !joueur.accroupi;
      });
    },
    update,
  };

  function reinitialiser() {
    const depart = contexte.donnees.apparitions.valentin;
    joueur.pitch = 0; joueur.accroupi = false; joueur.allure = 'arret'; joueur.souffle = 1;
    position.y = R.yeuxDebout;
    sansSprint = lenteur = distancePas = phasePas = 0;
    essouffle = false; signale = '';
    entrees.relacher();
    joueur.teleporter(depart.position[0], depart.position[1], depart.yaw);
  }

  // Dialogue, code, lecture, cachette : il tourne la tête mais ne marche pas.
  const immobile = () => !!contexte.dialogues.courant || !!contexte.objectifs.saisie || !!etat.cache;

  function definirSouffle(valeur) {
    joueur.souffle = Math.min(1, Math.max(0, valeur));
    let seuil = signale;
    if (joueur.souffle <= 0) { seuil = 'vide'; essouffle = true; }
    else if (joueur.souffle <= R.seuilCourt) { if (signale !== 'vide') seuil = 'court'; }
    else if (joueur.souffle >= R.seuilRetrouve && signale) seuil = 'retrouve';
    if (essouffle && joueur.souffle >= R.seuilReprise) essouffle = false;
    if (seuil === signale) return;
    signale = seuil === 'retrouve' ? '' : seuil;
    bus.emit('joueur:souffle', { etat: seuil });
  }

  function update(dt) {
    regarder();
    const libre = !immobile();
    const av = libre ? (entrees.avant ? 1 : 0) - (entrees.arriere ? 1 : 0) : 0;
    const cote = libre ? (entrees.droite ? 1 : 0) - (entrees.gauche ? 1 : 0) : 0;
    const bouge = av !== 0 || cote !== 0;
    const sprinte = bouge && entrees.sprint && !joueur.accroupi && !essouffle && joueur.souffle > 0;
    joueur.allure = !bouge ? 'arret' : joueur.accroupi ? 'accroupi' : sprinte ? 'sprint' : 'marche';
    const baskets = etat.objets.includes('baskets');

    let vitesse = 0;
    if (sprinte) vitesse = baskets ? R.sprintBaskets : R.sprint;
    else if (bouge) vitesse = joueur.accroupi ? R.accroupi : R.marche;
    if (lenteur > 0) { lenteur -= dt; vitesse *= R.lenteur; }

    if (sprinte) {
      sansSprint = 0;
      definirSouffle(joueur.souffle - dt / joueur.souffleMax);
    } else {
      sansSprint += dt;
      if (sansSprint >= R.delaiRecuperation && joueur.souffle < 1) {
        const rythme = joueur.allure === 'marche' ? R.recuperationMarche : R.recuperationArret;
        definirSouffle(joueur.souffle + rythme * dt / joueur.souffleMax);
      }
    }

    const norme = bouge ? vitesse / Math.hypot(av, cote) : 0;
    const sin = Math.sin(joueur.yaw), cos = Math.cos(joueur.yaw);
    const k = 1 - Math.exp(-R.reactivite * dt);
    vx += ((-sin * av + cos * cote) * norme - vx) * k;
    vz += ((-cos * av - sin * cote) * norme - vz) * k;
    if (!libre) vx = vz = 0;
    const parcouru = Math.abs(vx) + Math.abs(vz) > 0.01 ? collisions.deplacer(position, vx * dt, vz * dt, R.rayon) : 0;

    if (bouge) marquerPas(parcouru, baskets);
    cadrer(dt);
  }

  function marquerPas(parcouru, baskets) {
    distancePas += parcouru;
    const longueur = joueur.allure === 'sprint' ? R.pasSprint : joueur.allure === 'marche' ? R.pasMarche : R.pasAccroupi;
    phasePas += parcouru / longueur;
    if (distancePas < longueur) return;
    distancePas = 0;
    bus.emit('joueur:pas', {
      position: { x: position.x, y: 0, z: position.z }, allure: joueur.allure,
      zone: collisions.zoneEn(position.x, position.z)?.id ?? null,
    });
    if (joueur.allure === 'accroupi') return;
    const rayon = joueur.allure === 'sprint'
      ? (baskets ? R.bruitSprintBaskets : R.bruitSprint)
      : (baskets ? R.bruitMarcheBaskets : R.bruitMarche);
    bus.emit('bruit', { position: { x: position.x, y: 0, z: position.z }, rayon, source: 'pas' });
  }

  function regarder() {
    const facteur = R.sensibilite * options.valeurs.sensibilite;
    joueur.yaw -= entrees.prendreX() * facteur;
    if (joueur.yaw > Math.PI) joueur.yaw -= 2 * Math.PI;
    else if (joueur.yaw < -Math.PI) joueur.yaw += 2 * Math.PI;
    if (contexte.dialogues.courant) return; // le mouvement vertical choisit une ligne
    let pitchMax = R.pitchMax;
    if (etat.cache) { // par la fente, le regard est étroit
      const { yaw } = contexte.cache.def, max = C.demiAngle * Math.PI / 180;
      const ecart = Math.atan2(Math.sin(joueur.yaw - yaw), Math.cos(joueur.yaw - yaw));
      if (etat.cache.phase !== 'entre' && Math.abs(ecart) > max) joueur.yaw = yaw + Math.sign(ecart) * max;
      pitchMax = C.pitch;
    }
    joueur.pitch = Math.min(pitchMax, Math.max(-pitchMax, joueur.pitch - entrees.prendreY() * facteur));
  }

  function cadrer(dt) {
    const yeux = joueur.accroupi ? R.yeuxAccroupi : R.yeuxDebout;
    const pas = (R.yeuxDebout - R.yeuxAccroupi) / R.dureeAccroupi * dt;
    position.y += Math.max(-pas, Math.min(pas, yeux - position.y));
    const amplitude = options.valeurs.reduireEffets || joueur.allure === 'arret' ? 0
      : R.balancement * (joueur.allure === 'sprint' ? 1.6 : 1);
    const oeil = etat.cache ? contexte.cache.oeil : position;
    camera.position.set(oeil.x, position.y + Math.abs(Math.sin(phasePas * Math.PI)) * amplitude, oeil.z);
    camera.rotation.set(joueur.pitch, joueur.yaw, 0, 'YXZ');
  }

  return joueur;
}

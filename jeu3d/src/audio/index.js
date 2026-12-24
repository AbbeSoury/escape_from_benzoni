// Son du jeu : réagit au bus, ne modifie jamais les règles. Contrat : briefs/v1-commun.md, C10 et C11.
import * as THREE from 'three';
import { creerSynthese, SONS } from './synthese.js';
import { SONS_NIVEAUX } from './sons-niveaux.js';
import { lancerBoucle } from './boucles.js';
import { creerIncidents } from './incidents.js';
import { AMBIANCES, AMBIANCE_DEFAUT, PAS, ABSORPTION, TENUES, TENUE_DEFAUT, MOTEURS } from './ambiances.js';

const RECETTES = { ...SONS, ...SONS_NIVEAUX };
const MUSIQUE = new URL('../../../assets/audio/music/Room_Without_Keys.mp3', import.meta.url).href;

// [volume, coupure du filtre en Hz, fondu en s]. Le thème rôde pendant toute la partie, se retire quand
// Philippe se méfie, éclate en poursuite et reste sourd au bilan.
const MUSIQUES = {
  absent: [0.18, 1000, 2.5], ronde: [0.18, 1000, 2.5], soupcon: [0.02, 300, 0.5], face: [0.18, 900, 0.3],
  poursuite: [0.3, 14000, 0.35], recherche: [0.07, 500, 1.2], etourdi: [0.18, 1100, 0.5],
  victoire: [0.16, 260, 4], silence: [0, 300, 0.6],
};
const MUSIQUE_VIF = [12, 164]; // s : le début et la fin du morceau sont presque muets, la boucle les saute

// Ambiance selon ce que fait Philippe. Plus il compte, moins le lieu parle.
const CREUX = { absent: 1, ronde: 1, soupcon: 0.2, recherche: 0.45, poursuite: 0.3, face: 0.35, charge: 0.3, etourdi: 0.6 };
const ANGOISSE = { absent: 0.4, ronde: 0.6, recherche: 1 }; // part du grave de fond, 0 ailleurs

const PORTEE_PAS = 20;        // m, portée utile des pas de Philippe
const PORTEE_SIFFLOTE = 30;   // m, son sifflotement porte plus loin
const PORTEE_CHRONO = 8;      // m
const CADENCE_ECOUTE = 0.15;  // s entre deux calculs d'étouffement
const GAIN_COMPRESSEUR = 0.62; // compense le gain ajouté par le DynamicsCompressor
const TEMPS_RALENTI = 0.6;    // hauteur des sons pendant un dialogue
const SEUIL_COEUR = 40;       // stress
const SEUIL_SOUFFLE = 70;
const PERIODE_SOUFFLE = 2.5;  // s
const RETARD_ECHO = 0.35;     // s entre le pas du joueur et sa copie
const LOINTAINS = new Set(Object.values(AMBIANCES).flatMap((a) => a.lointains.map((l) => l.son)));

export function creerAudio(contexte) {
  const { bus } = contexte;
  let g = null;               // graphe audio, null tant que le son n'est pas démarré
  let promesse = null;
  let initialise = false;
  let averti = false;
  let demandeReprise = 0;
  let minuteurPause = 0;

  let generateur = null;
  const hasard = () => (generateur ? generateur.suivant() : Math.random());
  const entre = ([min, max]) => min + (max - min) * hasard();

  // État du niveau, remis à zéro à chaque chargement
  let partie = null;
  let foyers = [];            // sources continues du niveau et moteurs en marche
  function remettreAZero() {
    const pause = partie?.pause ?? false;
    const ambiance = AMBIANCES[contexte.donnees?.id] ?? AMBIANCE_DEFAUT;
    partie = {
      active: false, prete: false, pause, fin: null, tension: 'absent', echelle: 1, zone: null, ambiance,
      titres: {}, rireEnAttente: null, attente: [], dialogue: false, temps: 0,
      ecoute: 0, tour: 0, battements: {}, facteur: -1, vitesse: 1, vitesseVisee: 1, dureeFondu: 0.3, baisse: 0, veille: false,
      philippeEcoute: false, sifflote: false, coeur: false, cache: false, fouille: false,
      incident: null, dernierPas: null, tenue: null, recents: {},
      lointains: ambiance.lointains.map((l) => ({ ...l, reste: entre(l.chaque) * 0.7 })),
    };
  }
  remettreAZero();

  const doux = () => !!contexte.options?.valeurs?.reduireEffets;
  const avertir = (erreur) => {
    if (!averti) console.warn('Son indisponible ou incomplet :', erreur?.message ?? erreur);
    averti = true;
  };

  // ---------------------------------------------------------------- graphe

  // Fondu sans clic, depuis la valeur en cours.
  function vers(param, valeur, duree = 0.1) {
    const t = g.ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(valeur, t, Math.max(duree / 3, 0.005));
  }

  function construire() {
    const auditeur = new THREE.AudioListener();
    const ctx = auditeur.context;
    const synthese = creerSynthese(ctx, hasard);
    const gain = (valeur, sortie) => {
      const n = ctx.createGain(); n.gain.value = valeur; if (sortie) n.connect(sortie); return n;
    };
    const filtre = (type, f, sortie) => {
      const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.connect(sortie); return n;
    };

    // Sortie : compresseur, écrêteur doux (plafond strict 0,85), pause, volume du joueur.
    const analyseur = ctx.createAnalyser();
    analyseur.fftSize = 2048;
    auditeur.gain.gain.value = contexte.options?.valeurs?.volume ?? 0.8;
    auditeur.gain.connect(analyseur);
    const pause = gain(0, auditeur.getInput());
    const ecreteur = ctx.createWaveShaper();
    ecreteur.curve = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = i / 1024 - 1; const a = Math.abs(x);
      return a < 0.6 ? x : Math.sign(x) * (0.6 + 0.25 * Math.tanh((a - 0.6) / 0.25));
    });
    ecreteur.connect(pause);
    const compresseur = ctx.createDynamicsCompressor();
    compresseur.threshold.value = -8; compresseur.knee.value = 6; compresseur.ratio.value = 12;
    compresseur.attack.value = 0.002; compresseur.release.value = 0.18;
    compresseur.connect(gain(GAIN_COMPRESSEUR, ecreteur));

    // Bus : le monde passe par le filtre du ralenti, l'interface non.
    const ralenti = filtre('lowpass', 20000, compresseur);
    const monde = gain(1, ralenti);
    const buses = {
      musique: gain(1, monde), ambiance: gain(1, monde), effets: gain(1, monde), voix: gain(1, monde),
      interface: gain(1, compresseur),
    };
    // Trois résonances, de la cabine au grand gymnase, dosées selon le volume de la pièce.
    const resonances = synthese.impulsions.map(({ duree, tampon }) => {
      const sortie = gain(0, monde);
      const convolution = ctx.createConvolver();
      convolution.buffer = tampon;
      convolution.connect(sortie);
      buses.effets.connect(convolution); buses.voix.connect(convolution);
      return { duree, gain: sortie.gain };
    });

    // Le corps de Valentin : hors du ralenti et de la résonance, étouffé dans une cachette.
    const filtreCorps = filtre('lowpass', 20000, compresseur);
    const corps = gain(1, filtreCorps);

    // Philippe : des sources persistantes, qui suivent sa vraie position.
    const chainePhilippe = (portee, chute) => {
      const pan = panoramique(ctx, chute); // porte plus loin que les autres sons
      const horsPortee = gain(1, pan);
      const etouffe = filtre('lowpass', 9000, horsPortee);
      pan.connect(buses.effets);
      return { portee, pan, horsPortee, etouffe, entree: gain(1, etouffe) };
    };
    const philippe = chainePhilippe(PORTEE_PAS, 0.5);
    const sifflement = chainePhilippe(PORTEE_SIFFLOTE, 0.9);

    // Haut-parleurs : bande étroite, sans position.
    const aigus = filtre('lowpass', 2900, buses.voix);
    const hautParleur = filtre('highpass', 450, aigus);

    const boucle = (tampon, sortie) => {
      const s = ctx.createBufferSource(); s.buffer = tampon; s.loop = true; s.connect(sortie); s.start(); return s;
    };
    const oscillateur = (type, f, sortie) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(sortie); o.start(); return o;
    };
    const lit = gain(0, buses.ambiance); // toute l'ambiance continue passe ici : creux et silences
    const ventilation = gain(0, lit);
    const filtreVentilation = filtre('lowpass', 260, ventilation);
    const neons = gain(0, lit);
    const angoisse = gain(0, buses.ambiance);
    lancerBoucle(ctx, synthese, 'angoisse', angoisse).gain.value = 1;
    const boucles = [
      boucle(synthese.brun, filtreVentilation),
      oscillateur('sine', 49, gain(0.12, ventilation)),
      oscillateur('sawtooth', 100, filtre('bandpass', 900, neons)),
      oscillateur('sine', 100, neons),
    ];

    const filtreMusique = filtre('lowpass', 500, gain(0, buses.musique));
    contexte.camera.add(auditeur);
    return {
      ctx, auditeur, synthese, analyseur, mesure: new Float32Array(analyseur.fftSize), pause, ralenti, monde, buses,
      resonances, corps, filtreCorps, philippe, sifflement, effetsPhilippe: philippe.entree, hautParleur,
      lit, ventilation, filtreVentilation, neons, angoisse, boucles, filtreMusique, gainMusique: null, element: null,
    };
  }

  function brancherMusique() {
    const element = new Audio();
    element.loop = true;
    element.preload = 'auto';
    element.preservesPitch = false; // le ralenti fait descendre le morceau dans le grave
    element.addEventListener('error', () => avertir('musique illisible'));
    // En mémoire : on peut s'y déplacer même si le serveur ne gère pas les requêtes partielles.
    fetch(MUSIQUE).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`musique : ${r.status}`))))
      .then((fichier) => { element.src = URL.createObjectURL(fichier); jouerMusique(); })
      .catch(avertir);
    g.gainMusique = g.ctx.createGain();
    g.gainMusique.gain.value = 0;
    g.filtreMusique.disconnect();
    g.filtreMusique.connect(g.gainMusique).connect(g.buses.musique);
    g.ctx.createMediaElementSource(element).connect(g.filtreMusique);
    g.element = element;
  }

  // ---------------------------------------------------------------- pause et reprise

  function reprendreContexte() {
    demandeReprise = performance.now();
    return g.ctx.resume().catch(avertir);
  }

  function appliquerPause() {
    if (!g) return;
    clearTimeout(minuteurPause);
    if (partie.pause || document.hidden) {
      vers(g.pause.gain, 0, 0.05);
      minuteurPause = setTimeout(() => {
        g.element?.pause();
        g.ctx.suspend().catch(avertir);
      }, 80);
    } else {
      reprendreContexte();
      vers(g.pause.gain, 1, 0.08);
      jouerMusique();
    }
  }

  const themeVoulu = () => partie.fin === 'victoire' || partie.active;

  function jouerMusique() {
    if (!g?.element || g.element.error || partie.pause || document.hidden) return;
    if (!themeVoulu()) return;
    if (!g.element.src || !g.element.paused) return;
    bouclerMusique();
    g.element.play().catch((e) => { if (e.name !== 'AbortError') avertir(e); });
  }

  function bouclerMusique() {
    const { currentTime } = g.element;
    if (currentTime < MUSIQUE_VIF[0] || currentTime > MUSIQUE_VIF[1]) g.element.currentTime = MUSIQUE_VIF[0];
  }

  const suspendu = () => !g || partie.pause || document.hidden
    || (g.ctx.state !== 'running' && performance.now() - demandeReprise > 1000);

  // ---------------------------------------------------------------- espace

  // `equalpower` plutôt que HRTF : un pas grave n'y perd pas sa direction.
  function panoramique(ctx, chute = 1) {
    const p = ctx.createPanner();
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse';
    p.refDistance = 2.5; p.rolloffFactor = chute; p.maxDistance = 60;
    return p;
  }

  function placer(panner, p) {
    if (panner.positionX) {
      panner.positionX.value = p.x; panner.positionY.value = p.y || 1; panner.positionZ.value = p.z;
    } else panner.setPosition(p.x, p.y || 1, p.z);
  }

  // Les données du niveau se relisent à chaque appel : elles changent en cours de partie.
  const zones = () => contexte.donnees?.zones ?? [];
  const zone = (id) => zones().find((z) => z.id === id);
  const zoneDe = (p) => zones().find(({ rect: [x0, z0, x1, z1] }) => p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1)?.id;
  const lumiereDe = (id) => contexte.etat?.lumieres?.[id] ?? zone(id)?.lumiere ?? 1;
  const vapeurActive = (id) => contexte.etat?.vapeurs?.[id] ?? !!contexte.donnees?.vapeurs?.find((v) => v.id === id)?.actif;
  const milieu = ([x0, y0, z0, x1, y1, z1]) => ({ x: (x0 + x1) / 2, y: Math.max(0.3, (y0 + y1) / 2), z: (z0 + z1) / 2 });

  // Accepte {x, y, z}, [x, z] et [x, y, z].
  function point(p, y = 1) {
    if (Array.isArray(p)) return p.length === 2 ? { x: p[0], y, z: p[1] } : { x: p[0], y: p[1], z: p[2] };
    return p && Number.isFinite(p.x) && Number.isFinite(p.z) ? { x: p.x, y: p.y ?? y, z: p.z } : null;
  }

  function repere(nom) {
    const [genre, id] = nom.includes(':') ? nom.split(':') : ['obstacle', nom];
    if (genre === 'ilot') return point(contexte.donnees?.ilots?.find((i) => i.zone === id)?.position);
    if (genre === 'vapeur') {
      const v = contexte.donnees?.vapeurs?.find((x) => x.id === id);
      return v ? { x: (v.rect[0] + v.rect[2]) / 2, y: 1.8, z: (v.rect[1] + v.rect[3]) / 2 } : null;
    }
    const boite = contexte.donnees?.obstacles?.find((x) => x.id === id)?.boite;
    return boite ? milieu(boite) : null;
  }

  // Un point au hasard dans une de ces pièces, pas sous le nez du joueur.
  function pointDans(ids, y = 1) {
    const candidates = ids.map(zone).filter(Boolean);
    if (!candidates.length) return null;
    let p = null;
    for (let i = 0; i < 6; i++) {
      const [x0, z0, x1, z1] = candidates[Math.floor(hasard() * candidates.length)].rect;
      p = { x: x0 + hasard() * (x1 - x0), y, z: z0 + hasard() * (z1 - z0) };
      if (distance(p) > 5) break;
    }
    return p;
  }

  function autour(rayon, y = 1.2, angle = hasard() * 2 * Math.PI) {
    const o = oreille();
    return { x: o.x + Math.cos(angle) * rayon, y, z: o.z + Math.sin(angle) * rayon };
  }
  function derriere(rayon) {
    const o = oreille(); const yaw = contexte.joueur?.yaw ?? 0;
    return { x: o.x + Math.sin(yaw) * rayon, y: 1.2, z: o.z + Math.cos(yaw) * rayon };
  }
  const piece = (id) => (id === 'sous-gradins' ? 'grande-salle' : id);
  const oreille = () => contexte.joueur?.position ?? contexte.camera.position;
  const distance = (p) => Math.hypot(p.x - oreille().x, p.z - oreille().z);
  const ligneLibre = (p) => {
    const test = contexte.collisions?.ligneLibre;
    return test ? !!test.call(contexte.collisions, oreille(), { x: p.x, y: 1.4, z: p.z }) : true;
  };

  // Cosinus de l'angle entre le regard et un point : 1 devant, -1 derrière.
  function devant(p) {
    const o = oreille();
    const yaw = contexte.joueur?.yaw ?? 0;
    const cos = (-Math.sin(yaw) * (p.x - o.x) - Math.cos(yaw) * (p.z - o.z)) / (distance(p) || 1);
    return Math.min(1, Math.max(-1, cos));
  }

  // Coupure du filtre et atténuation : l'air mange les aigus, un meuble un peu plus, un mur beaucoup.
  // Derrière soi, le son est plus sourd : c'est ce qui distingue l'avant de l'arrière.
  function etouffement(p) {
    const air = Math.max(1800, 11000 / (1 + distance(p) / 5)) * (0.75 + 0.25 * devant(p));
    if (ligneLibre(p)) return [air, 1];
    return piece(zoneDe(p)) === piece(zoneDe(oreille())) ? [Math.min(air, 1800), 0.85] : [520, 0.7];
  }

  function deplacer(pan, depart, { arrivee, duree }) {
    if (!pan.positionX) return;
    const t = g.ctx.currentTime;
    for (const [param, a, b] of [[pan.positionX, depart.x, arrivee.x], [pan.positionZ, depart.z, arrivee.z]]) {
      param.setValueAtTime(a, t);
      param.linearRampToValueAtTime(b, t + duree);
    }
  }

  // Deux événements proches annoncent parfois le même bruit : on ne l'entend qu'une fois.
  function jouerUneFois(nom, options, delai = 0.4) {
    if (partie.temps - (partie.recents[nom] ?? -Infinity) < delai) return null;
    partie.recents[nom] = partie.temps;
    return jouer(nom, options);
  }

  function jouer(nom, options = {}) {
    if (suspendu()) return null;
    const { position, sortie = position ? g.buses.effets : g.buses.interface, reference, trajet, lointain } = options;
    const noeuds = [];
    let entree = sortie;
    if (position) {
      const [coupure, attenuation] = lointain ? [900, 0.8] : etouffement(position); // lointain : toujours derrière des murs
      const pan = panoramique(g.ctx);
      if (reference) pan.refDistance = reference; // sons faits pour s'entendre de loin
      placer(pan, position);
      if (trajet) deplacer(pan, position, trajet);
      const filtre = g.ctx.createBiquadFilter();
      filtre.type = 'lowpass'; filtre.frequency.value = coupure;
      filtre.connect(pan).connect(sortie);
      noeuds.push(filtre, pan);
      entree = filtre;
      options.gain = (options.gain ?? 1) * attenuation;
    }
    return g.synthese.jouer(nom, entree, RECETTES[nom], { ...options, noeuds });
  }

  function suivrePhilippe(p, lisse) {
    const [coupure, attenuation] = etouffement(p);
    const d = distance(p);
    for (const { pan, etouffe, horsPortee, portee } of [g.philippe, g.sifflement]) {
      placer(pan, p);
      vers(etouffe.frequency, coupure, lisse);
      vers(horsPortee.gain, attenuation * (d <= portee ? 1 : Math.max(0, 1 - (d - portee) / 6)), lisse);
    }
  }
  const distancePhilippe = () => (partie.tension === 'absent' || !contexte.philippe?.position ? Infinity : distance(contexte.philippe.position));

  function dansLeChamp(p) {
    const { camera } = contexte;
    const demi = Math.atan(Math.tan((camera.fov ?? 75) * Math.PI / 360) * (camera.aspect ?? 1.6));
    return Math.acos(devant(p)) < demi;
  }

  // ---------------------------------------------------------------- mélange

  // Part du thème qui reste audible : il monte avec le stress et se tait quand il faut tendre l'oreille.
  function facteurMusique() {
    if (!partie.active || partie.tension === 'poursuite') return 1;
    if (partie.incident?.id === 'silence' || partie.philippeEcoute || partie.fouille) return 0;
    return (0.8 + 0.6 * (contexte.etat?.stress ?? 0) / 100) * (partie.baisse > 0 ? 0.4 : 1);
  }

  function reglerMusique(duree) {
    if (!g?.gainMusique) return;
    const voulu = themeVoulu();
    const [volume, coupure, transition] = MUSIQUES[voulu ? partie.fin ?? partie.tension : 'silence'] ?? MUSIQUES.ronde;
    const fondu = duree ?? transition;
    partie.musique = facteurMusique();
    if (voulu) jouerMusique(); else taireMusique();
    vers(g.gainMusique.gain, volume * partie.musique, fondu);
    vers(g.filtreMusique.frequency, coupure, fondu);
  }

  // Temps de résonance d'une pièce (formule de Sabine), en s.
  function resonanceDe({ rect: [x0, z0, x1, z1], hauteur = 3, sol }) {
    const l = x1 - x0; const p = z1 - z0;
    const surface = 2 * l * p + 2 * (l + p) * hauteur;
    return Math.min(3, Math.max(0.3, 0.161 * l * p * hauteur / (surface * (ABSORPTION[sol] ?? 0.16))));
  }

  // Part de l'ambiance qui reste audible, de 0 à 1.
  function facteurAmbiance() {
    if (!partie.active || partie.incident?.id === 'silence') return 0;
    let f = CREUX[partie.tension] ?? 1;
    if (partie.philippeEcoute) f = Math.min(f, 0.2);
    if (partie.baisse > 0) f = Math.min(f, 0.3);
    if (partie.fouille) f = Math.min(f, 0.08);
    if (partie.cache) f *= 0.6;
    if (partie.tension === 'ronde') f *= 0.45 + 0.55 * Math.min(1, distancePhilippe() / 14); // le lieu se tait à son approche
    if (zones().length && zones().every((z) => !lumiereDe(z.id))) f *= 0.4; // plus de courant, plus de machines
    return f;
  }

  function reglerAmbiance(fondu = 0.8) {
    if (!g) return;
    const f = partie.facteur = facteurAmbiance();
    const silence = partie.incident?.id === 'silence';
    const piece = zone(partie.zone);
    const volumePiece = piece ? (piece.rect[2] - piece.rect[0]) * (piece.rect[3] - piece.rect[1]) * (piece.hauteur ?? 3) : 300;
    // Grande salle : souffle grave et présent. Petite pièce : plus mince, plus haut.
    const grandeur = Math.min(1, Math.max(0, Math.log10(Math.max(volumePiece, 10) / 10) / 3));
    vers(g.lit.gain, f, fondu);
    vers(g.filtreVentilation.frequency, (420 - 230 * grandeur) * partie.ambiance.coupure, fondu);
    vers(g.ventilation.gain, (0.05 + 0.035 * grandeur) * partie.ambiance.volume, fondu);
    vers(g.neons.gain, lumiereDe(partie.zone) === 2 ? 0.014 : 0, Math.min(fondu, 0.4));

    const rt = piece ? resonanceDe(piece) : 1;
    partie.resonance = rt;
    g.resonances.forEach(({ duree, gain }, i) => {
      const voisin = g.resonances[rt < duree ? i - 1 : i + 1]?.duree;
      const part = rt === duree || !voisin ? 1 : Math.max(0, 1 - Math.log(rt / duree) / Math.log(voisin / duree));
      const dehors = (i === 0 && rt < duree) || (i === 2 && rt > duree);
      vers(gain, silence ? 0 : (dehors ? 1 : part) * (0.16 + 0.07 * rt), fondu);
    });
    const stress = contexte.etat?.stress ?? 0;
    const grave = silence || !partie.active || partie.dialogue || partie.philippeEcoute ? 0 : ANGOISSE[partie.tension] ?? 0;
    vers(g.angoisse.gain, grave * (0.03 + 0.09 * stress / 100), Math.max(fondu, silence ? 0.1 : 0.6));
    if (silence) g.synthese.couper(LOINTAINS, 0.05);
  }

  // ---------------------------------------------------------------- sources continues

  function ajouterFoyer(id, reglage, position, sortie) {
    if (!g || !position) return;
    retirerFoyer(id);
    const pan = panoramique(g.ctx);
    pan.refDistance = reglage.portee ?? 3;
    placer(pan, position);
    const filtre = g.ctx.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.connect(pan).connect(sortie);
    const boucle = lancerBoucle(g.ctx, g.synthese, reglage.boucle, filtre);
    const foyer = { id, reglage, position, pan, filtre, boucle, zone: zoneDe(position) };
    foyers.push(foyer);
    reglerHauteur(boucle.sources, 0.01);
    reglerFoyer(foyer, 0.4);
  }
  function retirerFoyer(id, fondu = 0.1) {
    foyers = foyers.filter((f) => {
      if (id !== undefined && f.id !== id) return true;
      f.boucle.arreter(fondu, () => { f.filtre.disconnect(); f.pan.disconnect(); });
      return false;
    });
  }
  function reglerFoyer({ reglage, position, filtre, boucle, zone: ou }, fondu) {
    const [coupure, attenuation] = etouffement(position);
    const actif = !(reglage.electrique && ou && !lumiereDe(ou)) && !(reglage.vapeur && !vapeurActive(reglage.vapeur));
    vers(filtre.frequency, coupure, fondu);
    vers(boucle.gain, actif ? reglage.gain * attenuation : 0, fondu);
  }

  // Le morceau s'arrête vraiment une fois le fondu passé, et reprend où il en était.
  let minuteurMusique = 0;
  function taireMusique() {
    clearTimeout(minuteurMusique);
    minuteurMusique = setTimeout(() => { if (!themeVoulu()) g.element?.pause(); }, 1200);
  }

  function reglerHauteur(sources, duree) {
    const h = partie.echelle < 1 ? TEMPS_RALENTI : 1;
    for (const b of sources) vers(b.playbackRate ?? b.detune, b.playbackRate ? h : 1200 * Math.log2(h), duree);
  }

  function reglerRalenti(duree = 0.3) {
    if (!g) return;
    const lent = partie.echelle < 1;
    const h = lent ? TEMPS_RALENTI : 1;
    g.synthese.definirHauteur(h);
    vers(g.ralenti.frequency, lent ? 750 : partie.cache ? 4200 : 20000, duree);
    reglerHauteur(g.boucles, duree);
    for (const { boucle } of foyers) reglerHauteur(boucle.sources, duree);
    partie.vitesseVisee = h;
    partie.dureeFondu = duree;
  }

  function lancerPartie() {
    if (!g || !partie.active) return;
    g.synthese.couper('escalier', 0.4);
    partie.zone = zoneDe(oreille()) ?? null;
    if (!foyers.length) {
      partie.ambiance.foyers.forEach((f, i) => ajouterFoyer(`lieu:${i}`, f, repere(f.repere), g.lit));
    }
    vers(g.monde.gain, 1, 0.3);
    appliquerPause();
    reglerMusique();
    reglerAmbiance(2);
    reglerCorps(0.05);
    reglerRalenti(0.01);
  }
  function activer() { partie.active = true; partie.prete = false; lancerPartie(); }

  // Tout ce qui appartient au niveau disparaît ici : aucune source ne passe au suivant.
  function vider(fin) {
    remettreAZero();
    partie.fin = fin;
    if (!g) return;
    g.synthese.toutCouper();
    retirerFoyer();
    reglerRalenti(0.2);
    reglerAmbiance(0.3);
    reglerMusique();
  }

  function reglerCorps(fondu = 0.3) {
    if (!g) return;
    vers(g.corps.gain, partie.cache ? 0.6 : 1, fondu);
    vers(g.filtreCorps.frequency, partie.cache ? 420 : 20000, fondu);
  }

  // ---------------------------------------------------------------- événements

  const sousTitre = (texte, position, duree = 2.5) => bus.emit('sous-titre', { texte, qui: null, position: position ? { x: position.x, y: position.y ?? 1, z: position.z } : null, duree });

  // Un son utile à la survie, venu d'une source que le joueur ne voit pas : au plus un sous-titre par `delai`.
  function titrer(texte, position, portee, delai) {
    if (partie.temps - (partie.titres[texte] ?? -Infinity) < delai || distance(position) > portee) return;
    if (dansLeChamp(position) && ligneLibre(position)) return;
    partie.titres[texte] = partie.temps;
    sousTitre(texte, position, 2);
  }
  const plusTard = (reste, faire) => partie.attente.push({ reste, faire });

  const incidents = creerIncidents({
    jouer, plusTard, point, repere, autour, derriere, doux,
    couper: (nom, duree) => g?.synthese.couper(nom, duree),
    effets: () => g?.buses.effets,
    hautParleur: () => g?.hautParleur,
    baisser(duree) { partie.baisse = Math.max(partie.baisse, duree); reglerAmbiance(0.4); },
    tableauProche() {
      const liste = (contexte.donnees?.tableaux ?? []).map((t) => point(t.position));
      return liste.sort((a, b) => distance(a) - distance(b))[0];
    },
  });

  function soufflerFort() {
    partie.battements.souffle = (g?.ctx.currentTime ?? 0) + PERIODE_SOUFFLE; // la prochaine respiration part d'ici
    if (g?.synthese.noms().includes('souffleCourt')) return;
    jouer('respire', { sortie: g?.corps, gain: 0.16 + 0.12 * Math.max(0, (contexte.etat?.stress ?? 80) - 70) / 30, priorite: 2 });
  }

  // `enJeu` : ignorés hors d'une partie, pour qu'aucun son tardif ne casse le silence final.
  const enJeu = {
    'joueur:pas'({ allure, zone: idZone, position }) {
      if (allure === 'accroupi' || allure === 'arret') return;
      const chausse = contexte.etat?.objets?.includes('baskets') ? 0.5 : 1;
      const id = idZone?.id ?? idZone ?? zoneDe(position);
      const son = PAS[zone(id)?.sol] ?? 'pasBeton';
      const gain = (allure === 'sprint' ? 0.5 : 0.28) * chausse;
      jouer(son, { sortie: g?.buses.effets, priorite: 0, gain: gain * (0.85 + hasard() * 0.3) });
      partie.dernierPas = { son, gain: gain * 1.5, depuis: 0, position: point(position) ?? derriere(1), deTrop: false };
      if (partie.incident?.id === 'echo') { partie.dernierPas.deTrop = true; plusTard(RETARD_ECHO, repeterPas); }
    },
    'joueur:souffle'({ etat }) {
      if (!g) return;
      g.synthese.couper('souffleCourt', 0.3);
      if (etat === 'retrouve') return void jouer('souffleCourt', { gain: 0.12, params: { n: 1, g: 1 }, sortie: g.corps });
      jouer('souffleCourt', { gain: etat === 'vide' ? 0.35 : 0.2, params: { n: etat === 'vide' ? 6 : 3, g: 1 }, sortie: g.corps });
    },
    'joueur:touche'() { jouer('choc', { sortie: g?.buses.effets, gain: 0.45, priorite: 2 }); },

    'philippe:arrivee'({ position }) {
      sousTitre('[Porte qui claque]', position);
      partie.veille = true;
      partie.baisse = 1.5;
      reglerAmbiance(0.1);
      jouer('porteClaque', { position, reference: 14, gain: 1.4, priorite: 3, attaqueMin: doux() ? 0.08 : 0 });
    },
    'philippe:pas'({ position, etat }) {
      titrer('[Pas lourds]', position, 15, 6);
      if (suspendu()) return;
      suivrePhilippe(position, 0.02);
      const course = etat === 'poursuite';
      jouer('pasPhilippe', { sortie: g.effetsPhilippe, params: { course, sol: zone(zoneDe(position))?.sol }, gain: (course ? 1.5 : 1.35) * (0.9 + hasard() * 0.2), priorite: 2 });
    },
    'philippe:etat'({ vers: etat }) {
      partie.tension = etat;
      if (etat !== 'ronde' && etat !== 'recherche') { partie.philippeEcoute = false; taireSifflotement(); }
      delete partie.battements.percussion;
      partie.compte = 0;
      reglerMusique();
      reglerAmbiance(etat === 'soupcon' ? 0.15 : 0.5);
      if (etat === 'etourdi') jouer('oiseaux', { sortie: g?.effetsPhilippe, gain: 0.8 });
    },
    'philippe:sifflote'({ actif, position }) {
      if (!actif) return void taireSifflotement();
      partie.sifflote = true;
      delete partie.battements.sifflote;
      const p = point(position) ?? contexte.philippe?.position;
      if (!p) return;
      if (!suspendu()) suivrePhilippe(p, 0.02);
      titrer('[Sifflotement]', p, 28, 12);
    },
    'philippe:ecoute'({ active, position }) {
      partie.philippeEcoute = active;
      if (active) {
        taireSifflotement();
        const p = point(position) ?? contexte.philippe?.position;
        if (p) titrer('[Plus un pas. Il écoute.]', p, 20, 8);
      }
      reglerAmbiance(active ? 0.25 : 1.2);
    },
    'philippe:charge'({ position, phase }) {
      if (suspendu()) return;
      suivrePhilippe(position, 0.02);
      jouer(phase === 'elan' ? 'elan' : 'departCharge', { sortie: g.effetsPhilippe, gain: 1.1, priorite: 3 });
    },
    'lumiere:change'({ zone: id, etat, cause }) {
      reglerAmbiance(0.2);
      if (cause === 'philippe') {
        if (etat) return; // la lumière revient sans qu'il soit là
        const p = contexte.philippe?.position;
        if (!p) return;
        titrer('[Un interrupteur claque]', p, 25, 3);
        jouer('interrupteur', { position: point(p, 1.2), reference: 6, gain: 1.2, priorite: 2 });
      } else if (cause === 'jeu') {
        if (etat === 2) jouerUneFois('claquement', { position: partie.dernierLieu, sortie: g?.buses.effets, reference: 5, gain: 1.1, priorite: 3 });
        else if (etat === 0 && id === '*') jouerUneFois('coupure', { sortie: g?.buses.effets, gain: 0.5, priorite: 3 });
      }
    },
    'vapeur:change'({ id, active }) {
      if (!active) jouer('vapeurFin', { position: repere(`vapeur:${id}`) ?? undefined, sortie: g?.buses.effets, reference: 5, gain: 0.7 });
    },

    'torche:change'({ allumee, cause }) {
      if (cause === 'panne' && !allumee) {
        if (partie.incident?.id !== 'lampe') jouerUneFois('filament', { sortie: g?.buses.effets, gain: 0.8, priorite: 2 });
      } else jouer('lampeClic', { sortie: g?.corps, gain: cause === 'cachette' ? 0.25 : 0.6, params: { allume: allumee }, priorite: 2 });
    },
    'torche:vacille'({ force = 0.5 }) { jouer('gresille', { sortie: g?.corps, gain: 0.09 + 0.08 * force, priorite: 1 }); },
    'stress:seuil'({ seuil, sens }) {
      if (seuil !== SEUIL_SOUFFLE || sens < 0) return;
      sousTitre('[Ton souffle s’entend]', null);
      soufflerFort();
    },
    bruit({ source }) { if (source === 'souffle') soufflerFort(); }, // ce que Philippe entend, le joueur l'entend

    'cache:entre'({ position }) {
      partie.cache = true;
      jouer('cacheEntre', { position: point(position) ?? undefined, sortie: g?.buses.effets, gain: 1.2, priorite: 2 });
      reglerAmbiance(0.5); reglerCorps(); reglerRalenti(0.4);
    },
    'cache:sort'({ position }) {
      partie.cache = partie.fouille = false;
      jouer('cacheSort', { position: point(position) ?? undefined, sortie: g?.buses.effets, gain: 1.2, priorite: 2 });
      reglerAmbiance(1); reglerCorps(); reglerRalenti(0.3);
    },
    'cache:fouille'({ duree = 2.5 }) {
      partie.fouille = true;
      reglerAmbiance(0.2);
      jouer('mainPoignee', { sortie: g?.buses.effets, gain: 0.55, priorite: 3, params: { duree } });
    },
    'cache:resultat'({ succes }) {
      partie.fouille = false;
      g?.synthese.couper('mainPoignee', 0.05);
      if (succes) jouer('mainLache', { sortie: g?.buses.effets, gain: 0.5, priorite: 3 });
      else jouer('cacheOuverte', { sortie: g?.buses.effets, gain: 0.58, priorite: 3, attaqueMin: doux() ? 0.08 : 0 });
      reglerAmbiance(1.5);
    },

    'incident:debut'(e) {
      partie.incident = { id: e.id };
      reglerAmbiance(e.id === 'silence' ? 0.1 : 0.3);
      incidents.debut({ ...e, position: point(e.position) });
      partie.incident.position = point(e.position);
    },
    'incident:fin'({ id }) {
      if (partie.incident?.id !== id) return;
      const position = partie.incident.position;
      partie.incident = null;
      incidents.fin({ id, position });
      reglerAmbiance(id === 'silence' ? 2 : 0.8);
    },
    annonce({ id, texte }) {
      if (id === 'decompte') return; // l'incident compte lui-même, en mesure
      jouer('annonce', { sortie: g?.hautParleur, gain: 0.6, priorite: 3, params: { texte } });
    },
    replique({ qui, texte, position, id }) {
      if (qui === 'jacques') partie.rireEnAttente = null; // déjà sous-titré par le gameplay
      if (id === 'jacques-rire' || suspendu()) return;
      if (qui === 'jacques') return void jouer('voixJacques', { position, sortie: g.buses.voix, params: { texte }, priorite: 2 });
      if (position) suivrePhilippe(position, 0.02);
      g.synthese.couper('voixPhilippe');
      jouer('voixPhilippe', { sortie: g.effetsPhilippe, params: { texte }, gain: 1.1, priorite: 3 });
    },

    'jacques:etat'({ etat, position }) {
      if (etat === 'rit') {
        partie.rireEnAttente = { ...position };
        jouer('rire', { position, priorite: 2 });
      } else if (etat === 'vise') jouer('vise', { position, gain: 0.8, priorite: 2 });
    },
    'jacques:lance'({ depart }) { jouer('ballonVol', { position: depart, gain: 0.9, priorite: 2 }); },
    'jacques:impact'({ position }) { jouer('flop', { position, priorite: 2 }); },

    'dialogue:ouvert'({ type, replique, duree }) {
      partie.dialogue = true;
      if (suspendu()) return;
      if (type === 'face') jouer('voixPhilippe', { sortie: g.effetsPhilippe, params: { texte: replique }, gain: 0.9, priorite: 3 });
      jouer('tictac', { gain: 0.6, priorite: 3, params: { duree }, ralentie: false });
    },
    'dialogue:resultat'({ succes }) {
      g?.synthese.couper('tictac', 0.03);
      jouer('motif', { gain: 0.6, params: { succes }, priorite: 2, ralentie: false });
    },
    'dialogue:ferme'() { partie.dialogue = false; g?.synthese.couper('tictac', 0.03); },
    'temps:echelle'({ echelle, dureeFondu }) { partie.echelle = echelle; reglerRalenti(dureeFondu); },
    'stat:change'({ avant, apres }) {
      if (avant !== apres) jouer('marque', { gain: 0.35, priorite: 0, params: apres > avant ? { f: 700, f1: 930 } : { f: 400, f1: 300 }, ralentie: false });
    },

    'objet:pris'() { jouer('objetPris', { gain: 0.6 }); },
    'objet:utilise'({ id }) {
      if (id === 'gourde') jouer('gourde', { gain: 0.5 });
      else if (id === 'sifflet' && partie.dialogue) jouer('sifflet', { gain: 0.6, params: { duree: 0.5 }, ralentie: false });
      else if (id === 'fusible') jouer('declic', { gain: 0.6 });
    },
    'sifflet:lance'({ depart, arrivee }) {
      jouer('lancer', { gain: 0.5 });
      const vol = Math.hypot(arrivee.x - depart.x, arrivee.z - depart.z) / 12;
      const position = { ...arrivee };
      plusTard(vol, () => {
        sousTitre('[Sifflet au loin]', position);
        jouer('siffletRoule', { position, reference: 6, gain: 1.6, priorite: 2 });
      });
    },
    'obstacle:etat'({ id, etat, duree }) {
      if (!duree || duree > 5) return; // Jacques n'a pas de mécanisme ; au-delà de 5 s, c'est `moteur:etat` qui sonne
      const mobile = contexte.donnees?.mobiles?.[id];
      const boite = mobile?.etats[etat]?.boite ?? Object.values(mobile?.etats ?? {}).find((e) => e.boite)?.boite;
      if (!boite) return;
      const position = { ...milieu(boite), y: 0.8 };
      if (contexte.donnees.incidents?.porte?.some((p) => p.mobile === id)) { // porte d'incident : elle bat, elle ne coulisse pas
        const ferme = etat === 'fermee';
        jouer(ferme ? 'porteBattante' : 'gonds', { position, reference: 5, gain: ferme ? 2 : 1.2, priorite: 2, attaqueMin: ferme && doux() ? 0.08 : 0 });
        return;
      }
      jouer(id === 'chariot' ? 'roulettes' : 'verin', { position, params: { duree }, gain: 1.6, priorite: 2, reference: 5 });
    },

    'action:tenue'({ id, active, position, animation }) {
      const [son, fin] = TENUES[animation] ?? TENUES[id] ?? TENUE_DEFAUT;
      partie.dernierLieu = point(position) ?? undefined;
      if (!active) return void g?.synthese.couper(son, 0.05);
      partie.tenue = { id, fin };
      g?.synthese.couper(son, 0.08);
      jouer(son, { position: partie.dernierLieu, sortie: g?.buses.effets, reference: 3, gain: 1.2, priorite: 2 });
    },
    'action:faite'({ id, position }) {
      const fin = (partie.tenue?.id === id && partie.tenue.fin) || 'declic';
      partie.tenue = null;
      partie.dernierLieu = point(position) ?? undefined;
      jouer(fin, { position: partie.dernierLieu, sortie: g?.buses.effets, reference: 3, gain: 1.1, priorite: 2 });
    },
    'action:refus'({ id, position }) {
      jouer(contexte.donnees?.mobiles?.[id] || id === 'porte' ? 'poignee' : 'declic', { position: point(position) ?? undefined, sortie: g?.buses.effets, gain: 1 });
    },
    'moteur:etat'({ id, etat, position }) {
      const p = point(position) ?? derriere(2);
      if (etat === 'demarre') {
        jouer('cranMoteur', { position: p, reference: 5, gain: 1, priorite: 2 });
        if (g) ajouterFoyer(`moteur:${id}`, { boucle: MOTEURS[id] ?? 'treuil', gain: 0.35, portee: 5 }, p, g.buses.effets);
      } else if (etat === 'bat') jouer(MOTEURS[id] === 'bouillon' ? 'remous' : 'cranMoteur', { position: p, reference: 5, gain: 0.9, priorite: 1 });
      else {
        retirerFoyer(`moteur:${id}`, 0.5);
        jouer('arretMoteur', { position: p, reference: 6, gain: 1, priorite: 2 });
        const dit = contexte.donnees?.moteurs?.[id]?.fin?.some(([effet]) => effet === 'dire' || effet === 'annonce' || effet === 'moteur');
        if (!dit) sousTitre('[Le mécanisme s’arrête]', p);
      }
    },
    'code:ouvert'() { jouer('declic', { gain: 0.3 }); },
    'code:touche'({ id }) { jouer(id.startsWith('casier') ? 'cran' : 'bipCourt', { gain: 0.5 }); },
    'code:resultat'({ id, succes }) {
      const casier = id.startsWith('casier');
      jouer(succes ? (casier ? 'verrou' : 'codeAccepte') : casier ? 'ressort' : 'codeRefuse', { sortie: g?.buses.effets, gain: 0.6, priorite: 2 });
    },
    'lecture:ouverte'() { jouer('papier', { gain: 0.8 }); },
    'lecture:fermee'() { jouer('papier', { gain: 0.3 }); },
  };

  function repeterPas() {
    const { son, gain, position } = partie.dernierPas;
    jouer(son, { position, sortie: g?.buses.effets, gain: gain * 0.8, priorite: 1 });
  }
  function taireSifflotement() {
    partie.sifflote = false;
    g?.synthese.couper('sifflote', 0.02);
  }

  let escalierAVenir = false;
  const toujours = {
    'partie:preparer'() {
      partie.pause = false;
      vider(null);
      if (g) vers(g.monde.gain, 0, 0.05);
    },
    'niveau:quitter'() { vider(null); if (g) vers(g.monde.gain, 0, 0.3); },
    'niveau:charger'({ id, essai = 0 } = {}) {
      generateur = contexte.alea?.deriver?.(`son:${id}:${essai}`) ?? null;
      vider(null);
      if (g) vers(g.monde.gain, 0, 0.05);
    },
    'niveau:pret'() {
      partie.prete = true; // le son du niveau part à la première image simulée
      if (escalierAVenir) jouer('escalier', { gain: 0.6, priorite: 3, ralentie: false });
      escalierAVenir = false;
    },
    'niveau:termine'() { escalierAVenir = contexte.donnees?.niveau < 0; },
    'partie:debut'() { activer(); },
    'partie:pause'({ active }) { partie.pause = active; appliquerPause(); },
    'partie:gameover'() {
      escalierAVenir = false;
      vider('silence');
      jouer('sifflet', { gain: 0.8, params: { duree: 1.1, g: 0.4 }, priorite: 3 });
    },
    'partie:victoire'() {
      vider('victoire');
      jouer('porteClaque', { sortie: g?.buses.effets, gain: 0.5, priorite: 3 });
    },
    'options:change'({ volume }) { if (g) vers(g.auditeur.gain.gain, Math.min(1, Math.max(0, volume)), 0.1); },
  };

  function ecouter(nom, fn, seulementEnJeu) {
    bus.on(nom, (contenu) => {
      if (seulementEnJeu && !partie.active) return;
      try { fn(contenu ?? {}); } catch (erreur) { avertir(erreur); }
    });
  }

  // ---------------------------------------------------------------- à chaque image

  // Joue `faire` à intervalle régulier. Un temps manqué (image lente) n'est pas rattrapé en rafale.
  function battre(cle, intervalle, faire, depart = 0) {
    const t = g.ctx.currentTime;
    const b = partie.battements;
    b[cle] ??= t + depart;
    if (t < b[cle]) return;
    b[cle] = Math.max(b[cle] + intervalle, t + intervalle * 0.5);
    faire();
  }

  function programmerRythmes() {
    const stress = contexte.etat?.stress ?? 0;
    const poursuite = partie.tension === 'poursuite';
    if (partie.dialogue || g.ctx.state !== 'running') return;

    if (poursuite) {
      battre('percussion', 0.23, () => {
        const temps = partie.compte++ % 8;
        if (![2, 5].includes(temps)) jouer('percussion', { sortie: g.buses.musique, priorite: 1, gain: 0.32, params: { accent: temps % 4 === 0 } });
      });
    }

    // Le cœur accélère de 60 à 120 battements par minute. En poursuite, la percussion le remplace.
    partie.coeur = !poursuite && stress >= SEUIL_COEUR - (partie.coeur ? 3 : 0);
    const n = Math.min(1, Math.max(0, (stress - SEUIL_COEUR) / 60));
    if (partie.coeur) battre('coeur', 1 - 0.5 * n, () => jouer('coeur', { priorite: 1, gain: 0.2 + 0.18 * n, sortie: g.corps }));
    else delete partie.battements.coeur;

    if (stress >= SEUIL_SOUFFLE) battre('souffle', PERIODE_SOUFFLE, soufflerFort, 0.3); else delete partie.battements.souffle;

    const p = contexte.philippe?.position;
    if (p && distancePhilippe() < PORTEE_CHRONO && partie.tension !== 'etourdi') {
      battre('chrono', poursuite ? 0.25 : 0.5, () => {
        titrer('[Tic-tac d’un chronomètre]', p, PORTEE_CHRONO, 15);
        jouer('chronometre', { sortie: g.effetsPhilippe, gain: 0.9, priorite: 2, params: { fort: partie.tic = !partie.tic } });
      });
    } else delete partie.battements.chrono;
    if (partie.sifflote) battre('sifflote', 3.4, () => jouer('sifflote', { sortie: g.sifflement.entree, gain: 0.92 + hasard() * 0.16, priorite: 3 }));
  }

  // Bruits isolés du lieu. Les plus graves sont précédés d'un creux.
  function programmerLointains(dt) {
    const libre = (partie.tension === 'absent' || partie.tension === 'ronde') && !partie.philippeEcoute && !partie.incident && !partie.dialogue && !partie.fouille;
    if (!libre) return;
    for (const l of partie.lointains) {
      if ((l.reste -= dt) > 0) continue;
      l.reste = entre(l.chaque);
      const position = l.repere ? repere(l.repere) : l.loin ? autour(l.loin) : pointDans(l.zones, l.y);
      if (!position || (l.electrique && !lumiereDe(zoneDe(position))) || contexte.etat.drapeaux[l.sauf]) continue;
      const lancer = () => { if (partie.incident?.id !== 'silence') jouer(l.son, { position, lointain: !!l.loin, reference: l.loin ? 12 : 4, gain: l.gain, priorite: 0 }); };
      if (l.creux) { partie.baisse = Math.max(partie.baisse, 1.4); reglerAmbiance(0.6); plusTard(1.2, lancer); } else lancer();
    }
  }

  function actualiser(dt, dtReel) {
    if (partie.prete && !partie.active && contexte.etat?.phase === 'jeu') activer();
    if (!partie.active || partie.pause) return;
    partie.temps += dt;

    if (partie.rireEnAttente) {
      sousTitre('[Rire de Jacques]', partie.rireEnAttente, 2);
      partie.rireEnAttente = null;
    }
    const dus = partie.attente.filter((a) => (a.reste -= dt) <= 0);
    if (dus.length) {
      partie.attente = partie.attente.filter((a) => a.reste > 0);
      for (const { faire } of dus) faire();
    }
    // « Tes pas. Puis un de plus. » : une seconde après que le joueur s'est arrêté.
    if (partie.dernierPas && (partie.dernierPas.depuis += dt) > 1 && partie.dernierPas.deTrop) {
      partie.dernierPas.deTrop = false;
      repeterPas();
    }
    if (suspendu()) return;

    if (partie.vitesse !== partie.vitesseVisee && g.element) {
      const pas = (1 - TEMPS_RALENTI) * dtReel / Math.max(partie.dureeFondu, 0.01);
      const ecart = partie.vitesseVisee - partie.vitesse;
      partie.vitesse = Math.abs(ecart) <= pas ? partie.vitesseVisee : partie.vitesse + Math.sign(ecart) * pas;
      g.element.playbackRate = partie.vitesse;
    }
    if (g.element && !g.element.paused) bouclerMusique();
    programmerRythmes();
    programmerLointains(dt);

    // L'ambiance s'efface juste avant l'arrivée de Philippe, 5 s au plus.
    if (partie.baisse > 0 && (partie.baisse -= dt) <= 0) reglerAmbiance(3);
    if (!partie.veille && partie.tension === 'absent' && partie.temps > partie.ambiance.arrivee - 3.5) {
      partie.veille = true; partie.baisse = 5; reglerAmbiance(2);
    }

    partie.ecoute -= dtReel;
    if (partie.ecoute > 0) return;
    partie.ecoute = CADENCE_ECOUTE;
    const theme = facteurMusique();
    if (Math.abs(theme - (partie.musique ?? theme)) > 0.05) reglerMusique(theme < partie.musique ? 0.3 : 2);
    const ici = zoneDe(oreille());
    if (ici && ici !== partie.zone) { partie.zone = ici; reglerAmbiance(0.8); }
    else if (Math.abs(facteurAmbiance() - partie.facteur) > 0.06) reglerAmbiance(0.8);
    const p = contexte.philippe?.position;
    if (p && partie.tension !== 'absent') suivrePhilippe(p, CADENCE_ECOUTE);
    if (foyers.length) reglerFoyer(foyers[partie.tour++ % foyers.length], 0.3); // un par passage
  }

  // ---------------------------------------------------------------- interface du module

  return {
    init() {
      if (initialise) return;
      initialise = true;
      for (const [nom, fn] of Object.entries(toujours)) ecouter(nom, fn, false);
      for (const [nom, fn] of Object.entries(enJeu)) ecouter(nom, fn, true);
      document.addEventListener('visibilitychange', appliquerPause);
    },

    // À appeler dans un geste du joueur. Résolue dans tous les cas : true si le son tourne.
    demarrer() {
      if (g) { appliquerPause(); return promesse; }
      try {
        g = construire();
      } catch (erreur) {
        g = null;
        avertir(erreur);
        return Promise.resolve(false);
      }
      try { brancherMusique(); } catch (erreur) { avertir(erreur); }
      // Si le navigateur refuse encore, le prochain geste réessaie.
      const reessayer = () => {
        if (g.ctx.state === 'running') { removeEventListener('pointerdown', reessayer); removeEventListener('keydown', reessayer); }
        else appliquerPause();
      };
      addEventListener('pointerdown', reessayer);
      addEventListener('keydown', reessayer);
      if (partie.active) lancerPartie(); else appliquerPause();
      promesse = Promise.race([reprendreContexte(), new Promise((r) => setTimeout(r, 1500))])
        .then(() => g.ctx.state === 'running');
      return promesse;
    },

    update(dt, dtReel) {
      try { actualiser(dt, dtReel); } catch (erreur) { avertir(erreur); }
    },

    mesures() {
      if (!g) return { contexteAudio: 'absent', sources: 0, voix: [], crete: 0, niveau: 0, musique: false };
      let crete = 0; let somme = 0;
      if (g.ctx.state === 'running') { // suspendu, l'analyseur garderait ses dernières valeurs
        g.analyseur.getFloatTimeDomainData(g.mesure);
        for (const v of g.mesure) { crete = Math.max(crete, Math.abs(v)); somme += v * v; }
      }
      return {
        contexteAudio: g.ctx.state,
        sources: g.boucles.length + g.synthese.sourcesActives() + foyers.reduce((n, f) => n + f.boucle.nombre, 0),
        foyers: foyers.map((f) => f.id), zone: partie.zone, resonance: partie.resonance, ambiance: partie.facteur, attente: partie.attente.length,
        voix: g.synthese.noms(),
        crete, niveau: Math.sqrt(somme / g.mesure.length),
        musique: !!g.element && !g.element.paused,
        volumeMusique: g.gainMusique?.gain.value ?? 0,
        coupurePhilippe: g.philippe.etouffe.frequency.value,
      };
    },
  };
}

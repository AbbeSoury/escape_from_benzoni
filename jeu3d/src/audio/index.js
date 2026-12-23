// Son du jeu : réagit au bus, ne modifie jamais les règles. Contrat : briefs/terrain-3.md, A6 et A10.
import * as THREE from 'three';
import { creerSynthese, SONS } from './synthese.js';

const MUSIQUE = new URL('../../../assets/audio/music/Room_Without_Keys.mp3', import.meta.url).href;

// [volume, coupure du filtre en Hz, fondu en s]. Le fichier est très fort : 0,28 dans le jeu 2D.
const MUSIQUES = {
  absent: [0.08, 500, 2.5], ronde: [0.09, 500, 2.5], soupcon: [0.02, 300, 0.5], face: [0.12, 600, 0.3],
  poursuite: [0.3, 14000, 0.35], recherche: [0.03, 300, 1.2], etourdi: [0.14, 1100, 0.5],
  victoire: [0.22, 5000, 3], silence: [0, 300, 0.25],
};
// Résonance, coupure de la ventilation, volume de la ventilation, volume des néons
const ZONES = {
  'grande-salle': [0.32, 260, 0.07, 0.008], 'sous-gradins': [0.16, 170, 0.05, 0.005],
  reserve: [0.12, 200, 0.045, 0.012], passage: [0.2, 420, 0.08, 0.014],
  couloir: [0.24, 340, 0.065, 0.016], sas: [0.2, 260, 0.05, 0.012],
};
const SOLS = {
  'grande-salle': 'pasParquet', 'sous-gradins': 'pasParquet', reserve: 'pasBeton',
  passage: 'pasMetal', couloir: 'pasBeton', sas: 'pasBeton',
};
const PORTEE_PAS = 20;        // m, portée utile des pas de Philippe
const CADENCE_ECOUTE = 0.15;  // s entre deux calculs d'étouffement
const GAIN_COMPRESSEUR = 0.62; // compense le gain ajouté par le DynamicsCompressor
const TEMPS_RALENTI = 0.6;    // hauteur des sons pendant un dialogue
const DUREE_PAS_LOURDS = 6;   // s entre deux sous-titres [Pas lourds]

export function creerAudio(contexte) {
  const { bus } = contexte;
  let g = null;               // graphe audio, null tant que le son n'est pas démarré
  let promesse = null;
  let initialise = false;
  let averti = false;
  let demandeReprise = 0;
  let minuteurPause = 0;

  // État de la partie, remis à zéro par `partie:preparer`
  let partie = null;
  function remettreAZero() {
    partie = {
      active: false, pause: false, fin: null, tension: 'absent', echelle: 1, zone: 'grande-salle', courant: false,
      sousTitrePas: Infinity, rireEnAttente: null, sifflets: [], dialogue: false, rythme: 0, temps: 0,
      ecoute: 0, grincement: 12, vitesse: 1, vitesseVisee: 1, dureeFondu: 0.3, baisse: 0, veille: false,
    };
  }
  remettreAZero();

  let generateur = null;
  const hasard = () => (generateur ? generateur.suivant() : Math.random());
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
    const resonance = gain(0.3, monde);
    const convolution = ctx.createConvolver();
    convolution.buffer = synthese.impulsion;
    convolution.connect(resonance);
    buses.effets.connect(convolution); buses.voix.connect(convolution);

    // Philippe : une seule source persistante, qui suit sa vraie position.
    const panPhilippe = panoramique(ctx, 0.5); // porte plus loin que les autres sons
    const horsPortee = gain(1, panPhilippe);
    const etouffePhilippe = filtre('lowpass', 9000, horsPortee);
    const effetsPhilippe = gain(1, etouffePhilippe);
    panPhilippe.connect(buses.effets);

    // Haut-parleurs : bande étroite, sans position.
    const aigus = filtre('lowpass', 2900, buses.voix);
    const hautParleur = filtre('highpass', 450, aigus);

    const boucle = (tampon, sortie) => {
      const s = ctx.createBufferSource(); s.buffer = tampon; s.loop = true; s.connect(sortie); s.start(); return s;
    };
    const oscillateur = (type, f, sortie) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(sortie); o.start(); return o;
    };
    const ventilation = gain(0, buses.ambiance);
    const filtreVentilation = filtre('lowpass', 260, ventilation);
    const neons = gain(0, buses.ambiance);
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
      resonance, panPhilippe, horsPortee, etouffePhilippe, effetsPhilippe, hautParleur, ventilation, filtreVentilation,
      neons, boucles, filtreMusique, gainMusique: null, element: null,
    };
  }

  function brancherMusique() {
    const element = new Audio();
    element.loop = true;
    element.preload = 'auto';
    element.preservesPitch = false; // le ralenti fait descendre le morceau dans le grave
    element.addEventListener('error', () => avertir('musique illisible'));
    element.src = MUSIQUE;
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

  function jouerMusique() {
    if (!g?.element || g.element.error || partie.pause || document.hidden) return;
    if (!partie.active && partie.fin !== 'victoire') return;
    if (g.element.paused) g.element.play().catch((e) => { if (e.name !== 'AbortError') avertir(e); });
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

  function zoneDe(p) {
    const zones = contexte.donnees?.zones ?? [];
    return zones.find(({ rect: [x0, z0, x1, z1] }) => p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1)?.id;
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

  function jouer(nom, options = {}) {
    if (suspendu()) return null;
    const { position, sortie = position ? g.buses.effets : g.buses.interface, reference } = options;
    const noeuds = [];
    let entree = sortie;
    if (position) {
      const [coupure, attenuation] = etouffement(position);
      const pan = panoramique(g.ctx);
      if (reference) pan.refDistance = reference; // sons faits pour s'entendre de loin
      placer(pan, position);
      const filtre = g.ctx.createBiquadFilter();
      filtre.type = 'lowpass'; filtre.frequency.value = coupure;
      filtre.connect(pan).connect(sortie);
      noeuds.push(filtre, pan);
      entree = filtre;
      options.gain = (options.gain ?? 1) * attenuation;
    }
    return g.synthese.jouer(nom, entree, SONS[nom], { ...options, noeuds });
  }

  function suivrePhilippe(p, lisse) {
    placer(g.panPhilippe, p);
    const [coupure, attenuation] = etouffement(p);
    const d = distance(p);
    const portee = d <= PORTEE_PAS ? 1 : Math.max(0, 1 - (d - PORTEE_PAS) / 6);
    vers(g.etouffePhilippe.frequency, coupure, lisse);
    vers(g.horsPortee.gain, attenuation * portee, lisse);
  }

  function dansLeChamp(p) {
    const { camera } = contexte;
    const demi = Math.atan(Math.tan((camera.fov ?? 75) * Math.PI / 360) * (camera.aspect ?? 1.6));
    return Math.acos(devant(p)) < demi;
  }

  // ---------------------------------------------------------------- mélange

  function reglerMusique(nom = partie.fin ?? (partie.active ? partie.tension : 'silence')) {
    if (!g?.gainMusique) return;
    const [volume, coupure, fondu] = MUSIQUES[nom] ?? MUSIQUES.ronde;
    vers(g.gainMusique.gain, volume, fondu);
    vers(g.filtreMusique.frequency, coupure, fondu);
  }

  function reglerAmbiance(fondu = 0.8) {
    if (!g) return;
    const [resonance, coupure, volume, neons] = ZONES[partie.zone] ?? ZONES['grande-salle'];
    const creux = partie.baisse > 0 ? 0.3 : partie.tension === 'soupcon' || partie.tension === 'recherche' ? 0.6 : 1;
    const actif = partie.active ? 1 : 0;
    vers(g.resonance.gain, resonance, fondu);
    vers(g.filtreVentilation.frequency, coupure, fondu);
    vers(g.ventilation.gain, volume * creux * actif, fondu);
    vers(g.neons.gain, partie.courant ? neons * creux * actif : 0, fondu);
  }

  // Hors partie, le morceau s'arrête vraiment une fois le fondu passé.
  function taireMusique() {
    reglerMusique('silence');
    setTimeout(() => { if (!partie.active && partie.fin !== 'victoire') g.element?.pause(); }, 500);
  }

  function reglerRalenti(duree = 0.3) {
    if (!g) return;
    const lent = partie.echelle < 1;
    const h = lent ? TEMPS_RALENTI : 1;
    g.synthese.definirHauteur(h);
    vers(g.ralenti.frequency, lent ? 750 : 20000, duree);
    for (const b of g.boucles) vers(b.playbackRate ?? b.detune, b.playbackRate ? h : 1200 * Math.log2(h), duree);
    partie.vitesseVisee = h;
    partie.dureeFondu = duree;
  }

  function lancerPartie() {
    if (!g || !partie.active) return;
    vers(g.monde.gain, 1, 0.3);
    appliquerPause();
    reglerMusique();
    reglerAmbiance(2);
    reglerRalenti(0.01);
  }

  function finir(fin) {
    partie.active = false;
    partie.fin = fin;
    partie.dialogue = false;
    partie.rireEnAttente = null;
    partie.sifflets.length = 0;
    if (!g) return;
    g.synthese.toutCouper();
    partie.echelle = 1;
    reglerRalenti(0.2);
    reglerAmbiance(0.3);
    if (fin === 'victoire') reglerMusique(); else taireMusique();
  }

  // ---------------------------------------------------------------- événements

  const sousTitre = (texte, position, duree = 2.5) =>
    bus.emit('sous-titre', { texte, qui: null, position: { x: position.x, y: position.y, z: position.z }, duree });

  // `enJeu` : ignorés hors d'une partie, pour qu'aucun son tardif ne casse le silence final.
  const enJeu = {
    'joueur:pas'({ allure, zone, position }) {
      if (allure === 'accroupi' || allure === 'arret') return;
      const chausse = contexte.etat?.objets?.includes('baskets') ? 0.5 : 1;
      const id = zone?.id ?? zone ?? zoneDe(position);
      jouer(SOLS[id] ?? 'pasBeton', {
        sortie: g?.buses.effets, priorite: 0, gain: (allure === 'sprint' ? 0.5 : 0.28) * chausse * (0.85 + hasard() * 0.3),
      });
    },
    'joueur:souffle'({ etat }) {
      if (!g) return;
      g.synthese.couper('souffleCourt', 0.3);
      if (etat === 'retrouve') return void jouer('souffleCourt', { gain: 0.12, params: { n: 1, g: 1 }, sortie: g.buses.voix });
      jouer('souffleCourt', { gain: etat === 'vide' ? 0.35 : 0.2, params: { n: etat === 'vide' ? 6 : 3, g: 1 }, sortie: g.buses.voix });
    },
    'joueur:touche'() { jouer('choc', { sortie: g?.buses.effets, gain: 0.45, priorite: 2 }); },

    'philippe:arrivee'({ position }) {
      sousTitre('[Porte qui claque]', position);
      partie.veille = true;
      partie.baisse = 1.5;
      reglerAmbiance(0.1);
      jouer('porteClaque', { position, reference: 14, gain: 1.4, priorite: 3 });
    },
    'philippe:pas'({ position, etat }) {
      if (partie.sousTitrePas >= DUREE_PAS_LOURDS && distance(position) <= 15 && !(dansLeChamp(position) && ligneLibre(position))) {
        partie.sousTitrePas = 0;
        sousTitre('[Pas lourds]', position, 2);
      }
      if (suspendu()) return;
      suivrePhilippe(position, 0.02);
      const course = etat === 'poursuite';
      jouer('pasPhilippe', { sortie: g.effetsPhilippe, params: { course }, gain: (course ? 1.05 : 0.95) * (0.9 + hasard() * 0.2), priorite: 2 });
    },
    'philippe:etat'({ vers: etat }) {
      partie.tension = etat;
      partie.rythme = 0;
      reglerMusique();
      reglerAmbiance(0.5);
      if (etat === 'etourdi') jouer('oiseaux', { sortie: g?.effetsPhilippe, gain: 0.8 });
    },
    'philippe:charge'({ position, phase }) {
      if (suspendu()) return;
      suivrePhilippe(position, 0.02);
      jouer(phase === 'elan' ? 'elan' : 'departCharge', { sortie: g.effetsPhilippe, gain: 1.1, priorite: 3 });
    },
    annonce({ texte }) { jouer('annonce', { sortie: g?.hautParleur, gain: 0.6, priorite: 3, params: { texte } }); },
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
      partie.sifflets.push({ reste: vol, position: { ...arrivee } });
    },
    'courant:retabli'({ position }) {
      partie.courant = true;
      reglerAmbiance(1.5);
      jouer('claquement', { position, reference: 6, priorite: 3 });
    },
    'obstacle:etat'({ id, etat, duree }) {
      if (!duree) return; // les deux Jacques changent d'état sans mécanisme
      const mobile = contexte.donnees?.mobiles?.[id];
      const boite = mobile?.etats[etat]?.boite ?? mobile?.etats[mobile.depart]?.boite;
      if (!boite) return;
      const position = { x: (boite[0] + boite[3]) / 2, y: 0.8, z: (boite[2] + boite[5]) / 2 };
      jouer(id === 'chariot' ? 'roulettes' : 'verin', { position, params: { duree }, priorite: 2, reference: 5 });
    },
    'porte:manivelle'({ active }) {
      g?.synthese.couper('rouages', 0.05);
      if (active) jouer('rouages', { sortie: g?.buses.effets, gain: 0.55, priorite: 2 });
    },
    'porte:refus'({ position }) { jouer('poignee', { position, gain: 0.8 }); },
  };

  const toujours = {
    'partie:preparer'() {
      remettreAZero();
      generateur = contexte.alea?.deriver?.('son') ?? null;
      if (!g) return;
      g.synthese.toutCouper();
      vers(g.monde.gain, 0, 0.05);
      taireMusique();
      reglerAmbiance(0.05);
    },
    'partie:debut'() { partie.active = true; lancerPartie(); },
    'partie:pause'({ active }) { partie.pause = active; appliquerPause(); },
    'partie:gameover'() {
      finir('silence');
      jouer('sifflet', { gain: 0.8, params: { duree: 1.1, g: 0.4 }, priorite: 3 });
    },
    'partie:victoire'() {
      finir('victoire');
      jouer('porteClaque', { sortie: g?.buses.effets, gain: 0.5, priorite: 3 });
      jouerMusique();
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

  function programmerRythme() {
    const poursuite = partie.tension === 'poursuite';
    if ((!poursuite && partie.tension !== 'recherche') || partie.dialogue || g.ctx.state !== 'running') return;
    const t = g.ctx.currentTime;
    if (partie.rythme === 0) partie.compte = 0;
    if (t < partie.rythme) return;
    // Un temps manqué (image lente) n'est pas rattrapé en rafale.
    const intervalle = poursuite ? 0.23 : 0.9;
    partie.rythme = Math.max(partie.rythme + intervalle, t + intervalle * 0.5);
    if (poursuite) {
      const temps = partie.compte++ % 8;
      if (![2, 5].includes(temps)) jouer('percussion', { sortie: g.buses.musique, priorite: 1, gain: 0.32, params: { accent: temps % 4 === 0 } });
    } else jouer('coeur', { priorite: 1, gain: 0.25, sortie: g.buses.musique });
  }

  function actualiser(dt, dtReel) {
    if (!partie.active || partie.pause) return;
    partie.sousTitrePas += dtReel;
    partie.temps += dt;

    if (partie.rireEnAttente) {
      sousTitre('[Rire de Jacques]', partie.rireEnAttente, 2);
      partie.rireEnAttente = null;
    }
    for (let i = partie.sifflets.length - 1; i >= 0; i--) {
      const s = partie.sifflets[i];
      if ((s.reste -= dt) > 0) continue;
      partie.sifflets.splice(i, 1);
      sousTitre('[Sifflet au loin]', s.position);
      jouer('siffletRoule', { position: s.position, reference: 6, gain: 1.6, priorite: 2 });
    }
    if (suspendu()) return;

    if (partie.vitesse !== partie.vitesseVisee && g.element) {
      const pas = (1 - TEMPS_RALENTI) * dtReel / Math.max(partie.dureeFondu, 0.01);
      const ecart = partie.vitesseVisee - partie.vitesse;
      partie.vitesse = Math.abs(ecart) <= pas ? partie.vitesseVisee : partie.vitesse + Math.sign(ecart) * pas;
      g.element.playbackRate = partie.vitesse;
    }
    programmerRythme();

    // L'ambiance s'efface juste avant l'arrivée de Philippe (40 s), 5 s au plus.
    if (partie.baisse > 0 && (partie.baisse -= dt) <= 0) reglerAmbiance(3);
    if (!partie.veille && partie.tension === 'absent' && partie.temps > 36.5) {
      partie.veille = true; partie.baisse = 5; reglerAmbiance(2);
    }

    partie.grincement -= dt;
    if (partie.grincement <= 0) {
      partie.grincement = 22 + hasard() * 25;
      if (partie.tension === 'absent' || partie.tension === 'ronde') {
        jouer('grincement', { position: { x: hasard() * 34, y: 6.5, z: hasard() * 22 }, gain: 0.7, priorite: 0 });
      }
    }

    partie.ecoute -= dtReel;
    if (partie.ecoute > 0) return;
    partie.ecoute = CADENCE_ECOUTE;
    const zone = zoneDe(oreille());
    if (zone && zone !== partie.zone) { partie.zone = zone; reglerAmbiance(0.8); }
    const p = contexte.philippe?.position;
    if (p && partie.tension !== 'absent') suivrePhilippe(p, CADENCE_ECOUTE);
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
        sources: g.boucles.length + g.synthese.sourcesActives(),
        voix: g.synthese.noms(),
        crete, niveau: Math.sqrt(somme / g.mesure.length),
        musique: !!g.element && !g.element.paused,
        volumeMusique: g.gainMusique?.gain.value ?? 0,
        coupurePhilippe: g.etouffePhilippe.frequency.value,
      };
    },
  };
}

// Équilibrage (terrain-3 A4 et A5, v1-commun C2, C4, C7 et C8). Mètres, secondes, degrés sauf mention.
export const REGLAGES = {
  dtMax: 0.1, // s, borne d'une image pour ne rien traverser après un gel

  objetsPersistants: ['sifflet', 'gourde', 'baskets', 'badge'], // gardés d'un niveau à l'autre
  // Par niveau : arrivée de Philippe (s) et vitesse de poursuite (m/s).
  niveaux: { intro: { arrivee: Infinity, poursuite: 3.4 }, '-3': { arrivee: 40, poursuite: 3.4 }, '-2': { arrivee: 30, poursuite: 3.5 }, '-1': { arrivee: 25, poursuite: 3.6 }, '0': { arrivee: 22, poursuite: 3.7 } },
  interlude: { duree: 6, passable: 1.5, imagesNoires: 3 }, // s, s, images affichées avant le chargement

  joueur: {
    marche: 2.4, sprint: 4.6, sprintBaskets: 5.0, accroupi: 1.2, // m/s
    lenteur: 0.5, // facteur de vitesse
    reactivite: 14, // 1/s, vitesse d'installation de l'allure
    rayon: 0.30,
    yeuxDebout: 1.60, yeuxAccroupi: 0.95, dureeAccroupi: 0.15,
    cibleDebout: 1.40, cibleAccroupi: 0.70, // hauteur visée par Philippe
    souffleBase: 4, soufflePar: 0.5, // s de sprint, puis s par point d'endurance
    recuperationMarche: 0.6, recuperationArret: 1.2, // s de sprint rendues par s
    delaiRecuperation: 1,
    seuilReprise: 0.2, seuilCourt: 0.25, seuilRetrouve: 0.6, // fraction de jauge
    bruitMarche: 5, bruitSprint: 12, bruitMarcheBaskets: 2.5, bruitSprintBaskets: 8, // rayon, m
    pasMarche: 0.8, pasSprint: 1.25, pasAccroupi: 0.65, // m entre deux pas
    sensibilite: 0.0022, // rad par pixel de souris
    pitchMax: 1.45, // rad
    balancement: 0.022, // m, absent avec « Réduire les effets »
  },

  chance: { min: 5, max: 95, parPoint: 5, parChance: 2, parUsage: 15, statMin: 1, statMax: 10, stressHaut: 70, parStress: 5 },

  dialogue: {
    dureeFace: 10, dureeEvenement: 15, dureeResultat: 2, // s réelles
    echelle: 0.1, fondu: 0.3,
    delaiEvenement: 10, // s de jeu depuis le dernier dialogue
    distancePhilippe: 6, // pas d'événement si Philippe est à vue en deçà
    gardeClic: 0.35, // s réelles : un clic déjà parti ne valide pas un dialogue qui s'ouvre
    pixelsParChoix: 45, // mouvement vertical de souris pour changer de ligne
  },

  objets: {
    siffletPortee: 12, siffletBruit: 20, siffletVitesse: 12, siffletHauteur: 1.5, // m, m, m/s, m
    rayon: 1.8, angle: 35, margeBoite: 0.1,
    distanceCollee: 0.8, // m, en deçà seul le cap compte pour viser
    vue: 9, angleVue: 35, delaiVue: 0.25, // « vu:id » des objectifs
    tenirMin: 0.4, tenirMax: 1.4, // bornes de la durée d'une action, en part de la durée de base
    delaiForcer: 0.3, // s d'appui avant de forcer un code au lieu de le composer
    dureeMouvement: 1, // s, si le mobile n'en donne pas
    lignes: 3, // lignes d'objectif au plus
  },

  lampe: {
    portee: 14, proche: 5, // m, distances de Philippe entre lesquelles elle vacille
    creuxLoin: 1, creuxProche: 3, // creux par s
    creux: 0.35, dureeCreux: 0.08, // intensité, s
    reduite: 0.55, // intensité à 5 m avec « Réduire les effets »
    tremble: 90, // stress
  },

  lumiere: { bord: 1, seuil: 0.5, demiJet: 1.5, porteeJet: 4 }, // m, part, m, m

  stress: {
    max: 100, entree: 25, // valeur maximale gardée au changement de niveau
    parSangFroid: 0.06, // hausses réduites par point au-dessus de 5
    noirSansLampe: 1.2, noirLampe: 0.2, philippe: 2.5, poursuite: 5, eclaire: -3, cache: -4, // par s
    distancePhilippe: 10, distanceCache: 0, // m
    seuils: [30, 40, 70, 90], recul: 3, // le seuil se quitte un peu plus bas qu'il ne s'atteint
    souffle: 70, souffleDelai: 2.5, souffleMin: 3, souffleMax: 7, // s, rayon en m
  },

  cache: {
    entree: 0.6, sortie: 0.5, // s
    demiAngle: 35, pitch: 0.35, avance: 0.1, // degrés, rad, m devant la porte pour l'œil
    refus: 4, memoire: 1.5, ouverture: 1.2, fouille: 2.5, // m, s, s, s
    rayonFouille: 7, probabilite: 0.5, visites: 3, // m autour du dernier lieu connu
    base: 55, parSangFroid: 5, parChance: 2, parFouille: 10, parStress: 10, // points de %
  },

  incidents: {
    premierMin: 30, premierMax: 45, delaiMin: 20, delaiAlea: 30, nouvelEssai: 5, // s
    calmeDebut: 8, apresPoursuite: 12, alerte: 30, // s
    parStress: 0.6, parAlerte: 40, tensionBasse: 35, tensionHaute: 65,
    demiCone: 35, // degrés
    fixe: 0.6, demiAngleFixe: 9, tropPres: 7, // silhouette : s, degrés, m
    coups: 6, premierCoup: 12, // tuyau : nombre, m
    dejaVu: 0.3, // poids restant d'un incident à chaque fois qu'il a été joué
  },

  philippe: {
    retardLeurre: 20, delaiAlerte: 5, // s ; arrivée et poursuite : voir `niveaux`
    ronde: 1.6, soupcon: 2.0, recherche: 2.4, charge: 3.9, // m/s
    elan: 1, dureeCharge: 3,
    rotation: 7, // rad/s
    rayon: 0.35, yeux: 1.60,
    cone: 110,
    vue: { lampe: [18, 12], eclaire: [12, 7], noir: [6, 2.5], vapeurAccroupi: 2.5 }, // m, [debout, accroupi]
    vueLampe: 12, // m : au-delà, c'est la lampe qui l'a trahi
    distanceProche: 5, tempsProche: 0.3, tempsLoin: 1.2, // s à vue avant poursuite
    tempsApercu: 0.1, // en deçà, une silhouette ne compte pas
    proximite: 1.2, contact: 0.9,
    perte: 5, dureeRecherche: 12, inspection: 3,
    visites: 3, pauseVisite: 0.8,
    repit: 20, distanceRepit: 12, // après un abandon
    ennui: 60, // s sans alerte avant de viser la zone du joueur
    face: 6, faceMin: 3, faceRecul: 4, delaiFace: 60,
    delaiAvantFace: 0.25, faceImmediat: 2.5, // s à vue avant le face à face, sauf en deçà de cette distance
    distraction: 6,
    souffleApresEchec: 0.6,
    repliques: 12, repliqueRonde: 25,
    siffloteMin: 6, siffloteMax: 10, silenceMin: 1.5, silenceMax: 4, avantEcoute: 0.3, // s : 60 % du temps
    ecouteEntre: [12, 25], ecouteDuree: [2.5, 4], ecouteGain: 1.5, // s, s, portée des bruits
    interrupteurRayon: 0.6, interrupteurJoueur: 20, interrupteurDuree: 25, interrupteurDelai: 75, // m, m, s, s
    garde: 4, balayageGarde: 1.05, // m autour du poste, rad de part et d'autre
    annonceDebut: 2, annonceProgramme: 20,
    bloqueDuree: 1.5, bloqueDistance: 0.3,
    replan: 0.4, // s entre deux calculs de chemin
    pasMarche: 0.85, pasCourse: 1.3, // m
    demiChampJoueur: 70, // degrés : hors de cet angle, le joueur ne le voit pas arriver
    arriveeMin: 8, // m, si l'apparition la plus éloignée est visible
  },

  jacques: {
    rire: 12, distanceRire: 15, dureeRire: 1.6,
    suivi: 0.7, departBallon: 0.6, // s face au joueur après le tir ; m devant lui
    annonce: 0.8, vitesseBallon: 8, porteeBallon: 12, rayonBallon: 0.45, hauteurBallon: 1.2,
    lenteur: 3, bruitBallon: 8,
    marche: 2.2, disparition: 10,
  },
};

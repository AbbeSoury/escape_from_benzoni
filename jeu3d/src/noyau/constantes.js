// Équilibrage (A4 et A5 du brief terrain-3). Mètres, secondes, degrés sauf mention.
export const REGLAGES = {
  dtMax: 0.1, // s, borne d'une image pour ne rien traverser après un gel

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

  chance: { min: 5, max: 95, parPoint: 5, parChance: 2, parUsage: 15, statMin: 1, statMax: 10 },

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
    disjoncteurBruit: 18, porteBruit: 16,
    porteMoteur: 18, // s, ouverture par le courant
    manivelleDuree: 14, manivelleParForce: 0.7, manivelleBruit: 6, // s, s par point au-dessus de 5, m
    rayon: 1.8, angle: 35, margeBoite: 0.1,
    distanceCollee: 0.8, // m, en deçà seul le cap compte pour viser
    vuePorte: 9, angleVuePorte: 35, // pour l'objectif 2
  },

  philippe: {
    arrivee: 40, retardLeurre: 20, delaiAlerte: 5, // s
    ronde: 1.6, soupcon: 2.0, recherche: 2.4, poursuite: 3.4, charge: 3.9, // m/s
    elan: 1, dureeCharge: 3,
    rotation: 7, // rad/s
    rayon: 0.35, yeux: 1.60,
    cone: 110, vue: 12, vueCourant: 15,
    vueAccroupi: 7, vueAccroupiSombre: 3,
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
    repliques: 8, repliqueRonde: 25,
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

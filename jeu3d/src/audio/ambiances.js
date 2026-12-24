// Ce qui s'entend à chaque niveau. Données pures : aucun nœud audio ici.
// repere : id d'un obstacle, 'vapeur:<id>' ou 'ilot:<zone>' (première veilleuse de la zone).
export const AMBIANCES = {
  prologue: { // un club après la fermeture, puis ce qu'il y a derrière
    arrivee: 40, coupure: 0.9, volume: 0.8,
    foyers: [
      { boucle: 'ballast', repere: 'ilot:couloir', gain: 0.35, portee: 2.5, electrique: true },
      { boucle: 'froid',   repere: 'table-carnet', gain: 0.3,  portee: 2,   electrique: true },
    ],
    lointains: [
      { son: 'ticTac',     repere: 'bureau-coach', chaque: [6, 6.1],  gain: 0.7 },
      { son: 'tinte',      repere: 'places',       chaque: [11, 24],  gain: 0.5 },
      { son: 'grondement', loin: 24,               chaque: [30, 60],  gain: 1, creux: true },
    ],
  },
  terrain: { // salle vide, ballasts, bois qui travaille
    arrivee: 40, coupure: 0.8, volume: 1.05,
    foyers: [
      { boucle: 'froid',   repere: 'distributeur',      gain: 0.5, portee: 2, electrique: true },
      { boucle: 'ballast', repere: 'ilot:grande-salle', gain: 0.3, portee: 2, electrique: true },
      { boucle: 'ballast', repere: 'ilot:passage',      gain: 0.35, portee: 1.5, electrique: true },
    ],
    lointains: [
      { son: 'bois',       zones: ['grande-salle', 'sous-gradins'], chaque: [7, 19], gain: 0.5 },
      { son: 'charpente',  zones: ['grande-salle'], y: 6.5,         chaque: [24, 50], gain: 0.7, creux: true },
      { son: 'starter',    repere: 'ilot:passage',                  chaque: [12, 30], gain: 0.4, electrique: true },
      { son: 'grondement', loin: 32,                                chaque: [35, 70], gain: 1.1, creux: true },
    ],
  },
  vestiaires: { // gouttes, tuyaux, chaudière au loin
    arrivee: 30, coupure: 1.1, volume: 0.6,
    foyers: [
      { boucle: 'chaudiere', repere: 'chaudiere',       gain: 0.22, portee: 5 },
      { boucle: 'vapeur',    repere: 'vapeur:douches',  gain: 0.16, portee: 2.5, vapeur: 'douches' },
      { boucle: 'ballast',   repere: 'ilot:infirmerie', gain: 0.35, portee: 1.5, electrique: true },
    ],
    lointains: [
      { son: 'goutte',     zones: ['douches', 'sanitaires'],               chaque: [1.4, 4.5], gain: 0.55 },
      { son: 'goutte',     zones: ['vestiaire', 'couloir-nord'],           chaque: [5, 13],    gain: 0.4 },
      { son: 'dilatation', zones: ['couloir-nord', 'sanitaires', 'vestiaire'], y: 2.8, chaque: [14, 32], gain: 0.5 },
      { son: 'glouglou',   zones: ['douches', 'sanitaires'],               chaque: [22, 48],   gain: 0.6 },
      { son: 'grondement', repere: 'chaudiere',                            chaque: [38, 75],   gain: 0.9, creux: true },
    ],
  },
  salles: { // transformateur, ventilation, verre qui vibre
    arrivee: 25, coupure: 1.6, volume: 0.65,
    foyers: [
      { boucle: 'transformateur', repere: 'armoire-elec',        gain: 0.4, portee: 3.5, electrique: true },
      { boucle: 'froid',          repere: 'photocopieuse',       gain: 0.4, portee: 1.5, electrique: true },
      { boucle: 'verre',          repere: 'vitrine',             gain: 0.4, portee: 2,   electrique: true },
      { boucle: 'ballast',        repere: 'ilot:couloir-central', gain: 0.3, portee: 1.5, electrique: true },
    ],
    lointains: [
      { son: 'tinte',      zones: ['foyer', 'danse'],       chaque: [13, 32], gain: 0.5 },
      { son: 'fonte',      zones: ['musculation'],          chaque: [18, 42], gain: 0.5 },
      { son: 'starter',    repere: 'ilot:couloir-central',  chaque: [10, 26], gain: 0.4, electrique: true },
      { son: 'volet',      zones: ['couloir-nord', 'danse'], y: 2.6, chaque: [22, 46], gain: 0.6 },
      { son: 'grondement', loin: 28,                        chaque: [40, 80], gain: 1, creux: true },
    ],
  },
  hall: { // une horloge partout, un oiseau derrière le fer
    arrivee: 22, coupure: 1.3, volume: 0.8,
    foyers: [
      { boucle: 'ballast', repere: 'ilot:hall',      gain: 0.35, portee: 2,   electrique: true },
      { boucle: 'froid',   repere: 'chambre-froide', gain: 0.45, portee: 2.5, electrique: true },
      { boucle: 'verre',   repere: 'flipper',        gain: 0.3,  portee: 1.5, electrique: true },
      { boucle: 'ballast', repere: 'bureau-loge',    gain: 0.3,  portee: 1.5, electrique: true },
    ],
    lointains: [
      { son: 'ticTac',     repere: 'bureau-coach',         chaque: [6, 6.1], gain: 0.8, sauf: 'chrono' },
      { son: 'oiseau',     repere: 'plante-e',             chaque: [16, 38], gain: 0.4 },
      { son: 'volet',      zones: ['hall', 'parking'],     chaque: [24, 50], gain: 0.6 },
      { son: 'charpente',  zones: ['hall'], y: 4,          chaque: [28, 55], gain: 0.6, creux: true },
      { son: 'grondement', loin: 30,                       chaque: [40, 80], gain: 1, creux: true },
    ],
  },
};
export const AMBIANCE_DEFAUT = { arrivee: 40, coupure: 1, volume: 1, foyers: [], lointains: [] };

export const PAS = { parquet: 'pasParquet', beton: 'pasBeton', metal: 'pasMetal', carrelage: 'pasCarrelage', vinyle: 'pasVinyle' };

// Part du son absorbée à chaque rebond, selon la matière du sol et des murs qui vont avec.
export const ABSORPTION = { parquet: 0.14, beton: 0.16, metal: 0.2, carrelage: 0.1, vinyle: 0.26 };

// Action tenue : son répété chaque seconde, puis son de fin (`declic` par défaut).
export const TENUES = {
  manivelle: ['rouages'], // champ `animation` de l'événement
  etau: ['lime'], porte: ['scie', 'chaineTombe'], vanne: ['vanne', 'vanneFin'], cuve: ['remous'],
  'porte-escalier': ['serrure', 'verrou'], treuil: ['rouages'], 'casier-14': ['tole', 'casierClaque'],
  'porte-sortie': ['pousse', 'verrou'], interphone: ['bipCourt'],
  'tableau-rideau': ['rouages', 'disjoncteur'], lecteur: ['bipCourt', 'codeAccepte'], 'porte-quai': ['pousse', 'chaineTombe'], portail: ['bipCourt', 'verrou'],
  armoire: ['pousse', 'arretMoteur'],
  chronometre: ['chronometre', 'arretMoteur'], standard: ['bipCourt', 'decroche'],
};
export const TENUE_DEFAUT = ['bricole'];

export const MOTEURS = { porte: 'treuil', trempage: 'bouillon', ascenseur: 'cable', verrou: 'magnetique', rideau: 'treuil', portail: 'cable',
  'bande-1': 'verre', 'bande-2': 'verre', 'bande-3': 'verre', noir: 'verre', issue: 'verre' };

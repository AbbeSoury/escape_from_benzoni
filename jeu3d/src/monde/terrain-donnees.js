// Données pures du terrain (-3), sans Three.js. Plan décrit dans docs/studio/briefs/terrain-3.md (A3).
export const TERRAIN = {
  id: 'terrain', niveau: -3,
  zones: [ // la première qui contient le point l'emporte
    { id: 'sous-gradins',  rect: [6, 20.2, 28, 22],        hauteur: 2.2, sombre: true },
    { id: 'grande-salle',  rect: [0, 0, 34, 22],           hauteur: 7,   sombre: false },
    { id: 'reserve',       rect: [0, -8, 12, -0.3],        hauteur: 3.2, sombre: true },
    { id: 'passage',       rect: [12.3, -2.3, 34, -0.3],   hauteur: 2.6, sombre: true },
    { id: 'couloir',       rect: [34.3, -8, 37.3, 22],     hauteur: 3,   sombre: false },
    { id: 'sas',           rect: [34.3, 22.3, 37.3, 25.3], hauteur: 3,   sombre: false },
  ], // rect = [x0, z0, x1, z1]
  terrainDeBasket: [3, 1.5, 31, 16.5],

  murs: [
    { id: 'nord-a',        boite: [-0.3, 0, -0.3, 5, 7, 0] },
    { id: 'nord-b',        boite: [6.6, 0, -0.3, 34, 7, 0] },
    { id: 'ouest',         boite: [-0.3, 0, -8.3, 0, 7, 22.3] },
    { id: 'sud',           boite: [-0.3, 0, 22, 34.3, 7, 22.3] },
    { id: 'est-a',         boite: [34, 0, -8.3, 34.3, 7, -2.1] },
    { id: 'est-b',         boite: [34, 0, -0.5, 34.3, 7, 2] },
    { id: 'est-c',         boite: [34, 0, 3.8, 34.3, 7, 16.4] },
    { id: 'est-d',         boite: [34, 0, 18.2, 34.3, 7, 22.3] },
    { id: 'reserve-est-a', boite: [12, 0, -8.3, 12.3, 3.2, -2.1] },
    { id: 'reserve-est-b', boite: [12, 0, -0.7, 12.3, 3.2, -0.3] },
    { id: 'reserve-nord',  boite: [-0.3, 0, -8.3, 12.3, 3.2, -8] },
    { id: 'passage-nord',  boite: [12.3, 0, -2.6, 34, 2.6, -2.3] },
    { id: 'couloir-est',   boite: [37.3, 0, -8.3, 37.6, 3, 25.6] },
    { id: 'couloir-nord',  boite: [34, 0, -8.3, 37.6, 3, -8] },
    { id: 'porte-cf-a',    boite: [34.3, 0, 22, 35, 3, 22.3] },
    { id: 'porte-cf-b',    boite: [36.6, 0, 22, 37.3, 3, 22.3] },
    { id: 'sas-ouest',     boite: [34, 0, 22.3, 34.3, 3, 25.6] },
    { id: 'sas-sud',       boite: [34, 0, 25.3, 37.6, 3, 25.6] },
  ],

  // Ouvertures de 2,2 m de haut ; au-dessus, un linteau visuel sans collision.
  ouvertures: [
    { id: 'porte-reserve',  axe: 'z', de: [5, 0],        a: [6.6, 0] },       // 1,6 m
    { id: 'reserve-passage',axe: 'x', de: [12, -2.1],    a: [12, -0.7] },     // 1,4 m
    { id: 'passage-couloir',axe: 'x', de: [34, -2.1],    a: [34, -0.5] },     // 1,6 m
    { id: 'porte-nord',     axe: 'x', de: [34, 2],       a: [34, 3.8] },      // 1,8 m
    { id: 'porte-sud',      axe: 'x', de: [34, 16.4],    a: [34, 18.2] },     // 1,8 m
    { id: 'porte-cf',       axe: 'z', de: [35, 22],      a: [36.6, 22] },     // 1,6 m
  ],
  // Portes peintes, toujours fermées, par où Philippe entre.
  portesFixes: [
    { id: 'porte-service',     position: [35.8, 0, -8],  versSalle: [0, 1] },
    { id: 'porte-entraineurs', position: [0, 0, 20.9],   versSalle: [1, 0] },
  ],

  obstacles: [
    { id: 'gradins-ouest',  boite: [6, 0, 18, 16, 2.4, 20.2] },
    { id: 'gradins-est',    boite: [18, 0, 18, 28, 2.4, 20.2] },
    { id: 'banc',           boite: [0, 0, 11, 0.5, 0.5, 14] },
    { id: 'table-marque',   boite: [15.5, 0, 0, 18.5, 0.8, 0.7] },
    { id: 'panier-ouest',   boite: [1.8, 0, 8.8, 2.2, 3, 9.2] },
    { id: 'panier-est',     boite: [31.8, 0, 8.8, 32.2, 3, 9.2] },
    { id: 'plinth-ouest',   boite: [8, 0, 6, 9.6, 1.3, 6.9] },
    { id: 'plinth-est',     boite: [23, 0, 5.5, 24.6, 1.3, 6.4] },
    { id: 'tatamis',        boite: [14, 0, 10, 17, 1.25, 11.6] },
    { id: 'tapis-ouest',    boite: [11, 0, 2.5, 11.5, 2, 5.5] },
    { id: 'tapis-est',      boite: [21, 0, 11, 21.5, 2, 14] },
    { id: 'etagere-a',      boite: [3, 0, -6.5, 3.6, 2.2, -2.5] },
    { id: 'etagere-b',      boite: [8, 0, -6.5, 8.6, 2.2, -2.5] },
    { id: 'bac-ballons',    boite: [5.2, 0, -5, 6.4, 0.9, -4] },
    { id: 'mannequin',      boite: [7.2, 0, -2.9, 7.7, 1.8, -2.4] },
    { id: 'armoire',        boite: [20, 0, -2.3, 21.2, 2, -1.7] },
    { id: 'etabli',         boite: [26.4, 0, -2.3, 27.6, 0.9, -1.8] },
    { id: 'casiers-couloir',boite: [34.3, 0, 9.6, 35.7, 2, 10.6] },
    { id: 'distributeur',   boite: [36.5, 0, 14, 37.3, 1.9, 15] },
  ],

  // boite null = pas de collision. liens = liens coupés dans cet état.
  mobiles: {
    'chariot': { depart: 'repos', duree: 0.6, etats: {
      repos:    { boite: [35.7, 0, 7.6, 37.3, 1.3, 8.4],  liens: [] },
      bloquant: { boite: [35.7, 0, 9.7, 37.3, 1.3, 10.5], liens: [['C5', 'C6']] } } },
    'porte-coupe-feu': { depart: 'fermee', duree: 3, etats: {
      fermee:  { boite: [35, 0, 22.05, 36.6, 2.2, 22.25], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'jacques-passage': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [23.6, 0, -2.3, 24.4, 1.7, -0.3], liens: [['T2', 'T3']] } } },
    'jacques-gradins': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [16, 0, 18.1, 18, 1.7, 18.9], liens: [['A13', 'B2']] } } },
  },

  points: { // [x, z]
    A1: [3.5, 3],    A2: [5.8, 1.2],   A3: [13.5, 2],   A4: [20, 2],     A5: [32.5, 2.9],
    A6: [3.5, 8],    A7: [12.5, 8],    A8: [20, 8],     A9: [27, 8],     A10: [30.5, 8],
    A11: [4, 16.5],  A12: [12.5, 16.8],A13: [17, 16.8], A14: [23, 16.8], A15: [32.5, 17.3],
    A16: [3.5, 21.1],A17: [31.5, 20.5],W0: [1, 20.9],
    B1: [7, 21.1],   B2: [17, 21.1],   B3: [27, 21.1],
    R1: [5.8, -1.4], R2: [1.6, -1.4],  R3: [1.6, -7.2], R4: [5.8, -7.2], R5: [10.3, -7.2], R6: [10.3, -1.4],
    T1: [13.2, -1.4],T2: [20.6, -1],   T3: [27, -1],    T4: [33.2, -1.3],
    C0: [35.8, -7],  C1: [35.8, -1.3], C2: [35.8, 2.9], C3: [35, 7],     C4: [35, 9],
    C5: [36.5, 9],   C6: [36.5, 11.2], C7: [35.4, 14.5],C8: [35.8, 17.3],C9: [35.8, 20.8],
  },
  liens: [ // dans les deux sens
    ['A1','A2'],['A2','A3'],['A3','A4'],['A4','A5'],['A1','A6'],['A3','A7'],['A4','A8'],['A5','A10'],
    ['A6','A7'],['A7','A8'],['A8','A9'],['A9','A10'],['A6','A11'],['A7','A12'],['A8','A13'],['A9','A14'],
    ['A10','A15'],['A11','A12'],['A12','A13'],['A13','A14'],['A14','A15'],['A11','A16'],['A15','A17'],
    ['W0','A16'],['A16','B1'],['B1','B2'],['B2','B3'],['B3','A17'],['A13','B2'],
    ['A2','R1'],['R1','R2'],['R2','R3'],['R3','R4'],['R4','R5'],['R5','R6'],['R6','R1'],
    ['R6','T1'],['T1','T2'],['T2','T3'],['T3','T4'],['T4','C1'],
    ['C0','C1'],['C1','C2'],['C2','A5'],['C2','C3'],['C3','C4'],['C4','C5'],['C5','C6'],['C6','C7'],
    ['C7','C8'],['C8','A15'],['C8','C9'],
  ],

  apparitions: {
    valentin: { position: [5, 12], yaw: -Math.PI / 2 },
    philippe: [
      { point: 'C0', porte: 'porte-service',     yaw: Math.PI },
      { point: 'W0', porte: 'porte-entraineurs', yaw: -Math.PI / 2 },
    ],
    'jacques-passage': { position: [24, -1.3],  yaw: null }, // null = face au joueur
    'jacques-gradins': { position: [17, 18.5],  yaw: 0 }, // vers le terrain
  },

  // angle en degrés, de part et d'autre du centre de l'écran
  interactions: [
    { id: 'sifflet',     type: 'objet', position: [0.25, 0.55, 12.5], rayon: 1.8, angle: 35 },
    { id: 'baskets',     type: 'objet', position: [9, 0.15, 21.6],    rayon: 1.8, angle: 35 },
    { id: 'plan',        type: 'objet', position: [37.2, 1.5, 2.9],   rayon: 1.8, angle: 35 },
    { id: 'disjoncteur', type: 'action', position: [1.2, 1.4, -7.9],  rayon: 1.8, angle: 35 },
    { id: 'porte',       type: 'action', position: [35.8, 1.2, 21.95],rayon: 1.8, angle: 45 },
    { id: 'chariot',     type: 'action', rayon: 3, angle: 180,
      positions: { repos: [36.5, 0.9, 8], bloquant: [36.5, 0.9, 10.1] } },
  ],
  emplacements: { // un seul par objet, tiré avec la graine
    fusible: [
      { id: 'table-marque',     position: [17, 0.85, 0.5],    nom: 'sur la table de marque' },
      { id: 'sous-gradins-est', position: [25, 0.15, 21.6],   nom: 'sous les gradins, côté est' },
    ],
    manivelle: [
      { id: 'etabli',           position: [27, 1, -2],        nom: 'sur l’établi du passage technique' },
      { id: 'crochet-reserve',  position: [11.9, 1.3, -5.5],  nom: 'au crochet rouge de la réserve' },
    ],
  }, // rayon 1.8, angle 35

  evenements: { // rect [x0, z0, x1, z1] qui déclenche ; objet = repère visuel
    'distributeur':    { rect: [34.3, 12.8, 36.5, 16],     objet: [36.9, 1, 14.5] },
    'micro':           { rect: [14.5, 0.7, 19.5, 2.8],     objet: [16, 0.95, 0.4] },
    'mannequin':       { rect: [3.8, -3.5, 7.8, -0.6],     objet: [7.45, 1, -2.65] },
    'objets-trouves':  { rect: [11, 20.2, 15.5, 22],       objet: [13, 0.3, 21.6] },
    'parcours':        { rect: [24.8, 5.5, 29.5, 10.5],    objet: [24.6, 1.3, 6] },
    'telephone':       { rect: [34.3, -0.5, 37.3, 1.6],    objet: [37.2, 1.5, 0.6] },
    'jacques-passage': { rect: [21.3, -2.3, 26.3, -0.3],   objet: null },
    'jacques-gradins': { rect: [14.5, 14.2, 19.5, 17.6],   objet: null },
  },
  sortie: { rect: [34.3, 23.2, 37.3, 25.3] },
};

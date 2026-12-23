// Données pures du terrain de handball (-3). Format : docs/studio/briefs/v1-commun.md, C3.
// X vers l'est, Z vers le sud, mètres. Boîte : [x0, y0, z0, x1, y1, z1]. rect : [x0, z0, x1, z1].
export const TERRAIN = {
  id: 'terrain', niveau: -3, titre: 'LE TERRAIN',
  zones: [ // la première qui contient le point l'emporte ; lumiere : 0 noir, 1 veilleuses, 2 néons
    { id: 'sous-gradins', nom: 'sous les gradins',            rect: [6, 25.2, 40, 27],        hauteur: 2.2, lumiere: 1, sol: 'parquet' },
    { id: 'grande-salle', nom: 'sur le terrain',              rect: [0, 0, 46, 27],           hauteur: 7,   lumiere: 1, sol: 'parquet' },
    { id: 'reserve',      nom: 'dans la réserve',             rect: [0, -8, 12, -0.3],        hauteur: 3.2, lumiere: 1, sol: 'beton' },
    { id: 'passage',      nom: 'dans le passage technique',   rect: [12.3, -2.3, 46, -0.3],   hauteur: 2.6, lumiere: 1, sol: 'metal' },
    { id: 'couloir',      nom: 'dans le couloir',             rect: [46.3, -8, 49.3, 27],     hauteur: 3,   lumiere: 1, sol: 'beton' },
    { id: 'sas',          nom: 'devant l’escalier',           rect: [46.3, 27.3, 49.3, 30.3], hauteur: 3,   lumiere: 1, sol: 'beton' },
  ],

  // Terrain réglementaire de 40 × 20 m. Tracés seulement, sans collision.
  handball: {
    rect: [3, 1.5, 43, 21.5], ligneMediane: 23,
    butOuest: [3, 11.5], butEst: [43, 11.5], but: [3, 2], // milieu de la ligne de but ; largeur, hauteur
    zone: 6, pointilles: 9, jet: 7, gardien: 4, // m depuis la ligne de but
  },

  murs: [
    { id: 'nord-a',        boite: [-0.3, 0, -0.3, 5, 7, 0] },
    { id: 'nord-b',        boite: [6.6, 0, -0.3, 46, 7, 0] },
    { id: 'ouest',         boite: [-0.3, 0, -8.3, 0, 7, 27.3] },
    { id: 'sud',           boite: [-0.3, 0, 27, 46.3, 7, 27.3] },
    { id: 'est-a',         boite: [46, 0, -8.3, 46.3, 7, -2.1] },
    { id: 'est-b',         boite: [46, 0, -0.5, 46.3, 7, 2] },
    { id: 'est-c',         boite: [46, 0, 3.8, 46.3, 7, 21.4] },
    { id: 'est-d',         boite: [46, 0, 23.2, 46.3, 7, 27.3] },
    { id: 'reserve-est-a', boite: [12, 0, -8.3, 12.3, 3.2, -2.1] },
    { id: 'reserve-est-b', boite: [12, 0, -0.7, 12.3, 3.2, -0.3] },
    { id: 'reserve-nord',  boite: [-0.3, 0, -8.3, 12.3, 3.2, -8] },
    { id: 'passage-nord',  boite: [12.3, 0, -2.6, 46, 2.6, -2.3] },
    { id: 'couloir-est',   boite: [49.3, 0, -8.3, 49.6, 3, 30.6] },
    { id: 'couloir-nord',  boite: [46, 0, -8.3, 49.6, 3, -8] },
    { id: 'porte-cf-a',    boite: [46.3, 0, 27, 47, 3, 27.3] },
    { id: 'porte-cf-b',    boite: [48.6, 0, 27, 49.3, 3, 27.3] },
    { id: 'sas-ouest',     boite: [46, 0, 27.3, 46.3, 3, 30.6] },
    { id: 'sas-sud',       boite: [46, 0, 30.3, 49.6, 3, 30.6] },
  ],

  // 2,2 m de haut. axe : direction dans laquelle on traverse. mur : bornes de son épaisseur.
  ouvertures: [
    { id: 'porte-reserve',   axe: 'z', de: [5, 0],     a: [6.6, 0],   mur: [-0.3, 0] },
    { id: 'reserve-passage', axe: 'x', de: [12, -2.1], a: [12, -0.7], mur: [12, 12.3] },
    { id: 'passage-couloir', axe: 'x', de: [46, -2.1], a: [46, -0.5], mur: [46, 46.3] },
    { id: 'porte-nord',      axe: 'x', de: [46, 2],    a: [46, 3.8],  mur: [46, 46.3] },
    { id: 'porte-sud',       axe: 'x', de: [46, 21.4], a: [46, 23.2], mur: [46, 46.3] },
    { id: 'porte-cf',        axe: 'z', de: [47, 27],   a: [48.6, 27], mur: [27, 27.3] },
  ],
  portesFixes: [
    { id: 'porte-service',     position: [47.8, 0, -8], versSalle: [0, 1] },
    { id: 'porte-entraineurs', position: [0, 0, 25.9],  versSalle: [1, 0] },
  ],

  // vue: false : arrête les corps, pas les regards (filets).
  obstacles: [
    { id: 'gradins-ouest',   boite: [6, 0, 23, 22, 2.4, 25.2] },
    { id: 'gradins-est',     boite: [24, 0, 23, 40, 2.4, 25.2] },
    { id: 'but-ouest',       boite: [2, 0, 9.95, 3.05, 2.1, 13.05], vue: false },
    { id: 'but-est',         boite: [42.95, 0, 9.95, 44, 2.1, 13.05], vue: false },
    { id: 'banc',            boite: [0, 0, 14, 0.5, 0.5, 17] },
    { id: 'table-marque',    boite: [21.5, 0, 0, 24.5, 0.8, 0.7] },
    { id: 'plinth-ouest',    boite: [8, 0, 6, 9.6, 1.3, 6.9] },
    { id: 'plinth-centre',   boite: [26, 0, 7, 27.6, 1.3, 7.9] },
    { id: 'plinth-est',      boite: [33, 0, 5.5, 34.6, 1.3, 6.4] },
    { id: 'tatamis',         boite: [18, 0, 13, 21, 1.25, 14.6] },
    { id: 'tapis-ouest',     boite: [13, 0, 3, 13.5, 2, 6] },
    { id: 'tapis-est',       boite: [29, 0, 14, 29.5, 2, 17] },
    { id: 'cage-ballons',    boite: [36, 0, 15.5, 37.6, 1.8, 17.1] },
    { id: 'etagere-a',       boite: [3, 0, -6.5, 3.6, 2.2, -2.5] },
    { id: 'etagere-b',       boite: [8, 0, -6.5, 8.6, 2.2, -2.5] },
    { id: 'bac-ballons',     boite: [5.2, 0, -5, 6.4, 0.9, -4] },
    { id: 'mannequin',       boite: [7.2, 0, -2.9, 7.7, 1.8, -2.4] },
    { id: 'etabli-reserve',  boite: [0, 0, -5, 0.6, 0.9, -3.6] },
    { id: 'armoire',         boite: [20, 0, -2.3, 21.2, 2, -1.7] },
    { id: 'etabli',          boite: [38.4, 0, -2.3, 39.6, 0.9, -1.8] },
    { id: 'casiers-couloir', boite: [46.3, 0, 9.6, 47.7, 2, 10.6] },
    { id: 'distributeur',    boite: [48.5, 0, 17, 49.3, 1.9, 18] },
  ],

  mobiles: {
    'chariot': { depart: 'repos', duree: 0.6, etats: {
      repos:    { boite: [47.7, 0, 7.6, 49.3, 1.3, 8.4],  liens: [] },
      bloquant: { boite: [47.7, 0, 9.7, 49.3, 1.3, 10.5], liens: [['C5', 'C6']] } } },
    'porte-coupe-feu': { depart: 'fermee', duree: 3, etats: {
      fermee:  { boite: [47, 0, 27.05, 48.6, 2.2, 27.25], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'porte-nord': { depart: 'ouverte', duree: 0.4, etats: { // incident « porte-ferme »
      ouverte: { boite: null, liens: [] },
      fermee:  { boite: [46.05, 0, 2, 46.25, 2.2, 3.8], liens: [['C2', 'A5']] } } },
    'jacques-passage': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [30.6, 0, -2.3, 31.4, 1.7, -0.3], liens: [['T2', 'T3']] } } },
    'jacques-gradins': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [22, 0, 23.1, 24, 1.7, 23.9], liens: [['A13', 'B2']] } } },
  },

  points: {
    A1: [3.5, 4],     A2: [5.8, 1.2],    A3: [16, 2],      A4: [27, 2],      A5: [44.5, 2.9],
    A6: [4.2, 8],     A7: [16, 9.5],     A8: [23.5, 10.5], A9: [31, 10.5],   A10: [41.5, 8],
    A11: [4, 21.8],   A12: [16, 22.2],   A13: [23, 22.2],  A14: [31, 22.2],  A15: [44.3, 22.3],
    A16: [3.5, 26.1], A17: [43, 25.5],   A18: [45, 9],     A19: [45, 14.5],  A20: [1, 8.5],
    A21: [1, 13.4],   A22: [41.5, 14.5], W0: [1, 25.9],
    B1: [7, 26.1],    B2: [23, 26.1],    B3: [39, 26.1],
    R1: [5.8, -1.4],  R2: [1.6, -1.4],   R3: [1.6, -7.2],  R4: [5.8, -7.2],  R5: [10.3, -7.2], R6: [10.3, -1.4],
    T1: [13.2, -1.4], T2: [20.6, -1],    T3: [39, -1],     T4: [45.2, -1.3],
    C0: [47.8, -7],   C1: [47.8, -1.3],  C2: [47.8, 2.9],  C3: [47, 7],      C4: [47, 9],
    C5: [48.5, 9],    C6: [48.5, 11.2],  C7: [47.4, 17.5], C8: [47.8, 22.3], C9: [47.8, 25.8],
  },
  liens: [
    ['A1','A2'],['A2','A3'],['A3','A4'],['A4','A5'],['A1','A6'],['A3','A7'],['A4','A8'],['A5','A10'],
    ['A6','A7'],['A7','A8'],['A8','A9'],['A9','A10'],['A6','A11'],['A7','A12'],['A8','A13'],['A9','A14'],
    ['A10','A22'],['A22','A15'],['A5','A18'],['A18','A19'],['A19','A15'],['A1','A20'],['A20','A21'],['A21','A11'],
    ['A11','A12'],['A12','A13'],['A13','A14'],['A14','A15'],['A11','A16'],['A15','A17'],
    ['W0','A16'],['A16','B1'],['B1','B2'],['B2','B3'],['B3','A17'],['A13','B2'],
    ['A2','R1'],['R1','R2'],['R2','R3'],['R3','R4'],['R4','R5'],['R5','R6'],['R6','R1'],
    ['R6','T1'],['T1','T2'],['T2','T3'],['T3','T4'],['T4','C1'],
    ['C0','C1'],['C1','C2'],['C2','A5'],['C2','C3'],['C3','C4'],['C4','C5'],['C5','C6'],['C6','C7'],
    ['C7','C8'],['C8','A15'],['C8','C9'],
  ],

  apparitions: {
    valentin: { position: [5, 17], yaw: -Math.PI / 2 },
    philippe: [
      { point: 'C0', porte: 'porte-service',     yaw: Math.PI },
      { point: 'W0', porte: 'porte-entraineurs', yaw: -Math.PI / 2 },
    ],
  },
  // yaw null = face au joueur. fuite : points rejoints une fois l'événement fini.
  jacques: {
    'jacques-passage': { position: [31, -1.3], yaw: null, fuite: ['T4', 'C0'] },
    'jacques-gradins': { position: [23, 23.5], yaw: 0, fuite: ['B2', 'B1'] },
  },
  tirage: { evenements: 5, jacques: 'un' },

  interactions: [
    { id: 'sifflet', type: 'objet', position: [0.25, 0.55, 15.5] },
    { id: 'baskets', type: 'objet', position: [9, 0.15, 26.6] },
    { id: 'plan',    type: 'objet', position: [49.2, 1.5, 2.9],
      effets: [['indice', 'fusible'], ['indice', 'fusible-2'], ['indice', 'manivelle'], ['indice', 'embout'], ['indice', 'pince']] },

    { id: 'disjoncteur', type: 'action', position: [1.2, 1.4, -7.9], cas: [
      { si: ['objet:fusible', 'objet:fusible-2', '!drapeau:courant'], invite: 'Tenir E : poser les deux fusibles', tenir: 4,
        effets: [['perdre', 'fusible'], ['perdre', 'fusible-2'], ['drapeau', 'courant'], ['lumiere', 'reserve', 2], ['lumiere', 'passage', 2], ['bruit', 18], ['annonce', 'courant']] },
    ], refus: [[['!drapeau:courant'], 'Deux logements, deux fusibles manquants. Un mot : « Je les ai rangés. Séparément. Jacques. »']] },

    { id: 'coffret-gradins', type: 'action', position: [20, 1.3, 26.95], cas: [
      { si: ['drapeau:courant', '!drapeau:coffret-gradins'], invite: 'Tenir E : réarmer le coffret', tenir: 5,
        effets: [['drapeau', 'coffret-gradins'], ['lumiere', 'sous-gradins', 2], ['bruit', 12]] },
    ], refus: [[['!drapeau:courant'], 'Le coffret est mort. Il attend le courant de la réserve.']] },
    { id: 'coffret-couloir', type: 'action', position: [49.25, 1.4, -5], cas: [
      { si: ['drapeau:courant', '!drapeau:coffret-couloir'], invite: 'Tenir E : réarmer le coffret', tenir: 5,
        effets: [['drapeau', 'coffret-couloir'], ['lumiere', 'couloir', 2], ['bruit', 12]] },
    ], refus: [[['!drapeau:courant'], 'Le coffret est mort. Il attend le courant de la réserve.']] },

    { id: 'etau', type: 'action', position: [0.4, 0.95, -4.3], cas: [
      { si: ['objet:manivelle', 'objet:embout'], invite: 'Tenir E : monter l’embout sur la manivelle', tenir: 12, bruit: [5, 2],
        effets: [['perdre', 'manivelle'], ['perdre', 'embout'], ['objet', 'manivelle-montee']] },
    ], refus: [[['!objet:manivelle-montee'], 'Un étau. Il manque une manivelle et son embout carré.']] },

    { id: 'porte', type: 'action', position: [47.8, 1.2, 26.95], angle: 45, vue: 9, cas: [
      { si: ['!drapeau:chaine', 'objet:pince'], invite: 'Tenir E : couper la chaîne', tenir: 10, tenirPar: ['force', -0.6], bruit: [6, 1],
        effets: [['perdre', 'pince'], ['drapeau', 'chaine']] },
      { si: ['drapeau:chaine', 'drapeau:coffret-gradins', 'drapeau:coffret-couloir', '!drapeau:porte'], invite: 'Appuyer sur le bouton',
        effets: [['drapeau', 'porte'], ['solution', 'courant'], ['moteur', 'porte'], ['annonce', 'porte'], ['philippe-alerte']] },
      { si: ['drapeau:chaine', 'objet:manivelle-montee', '!drapeau:porte'], invite: 'Tenir E : tourner la manivelle', tenir: 60, tenirPar: ['force', -4], bruit: [6, 1], animation: 'manivelle',
        effets: [['drapeau', 'porte'], ['solution', 'manivelle'], ['obstacle', 'porte-coupe-feu', 'ouverte', 3], ['bruit', 16], ['annonce', 'porte'], ['philippe-alerte']] },
    ], refus: [
      [['!drapeau:chaine'], 'Une chaîne barre la porte. Le cadenas porte une étiquette : « Pour ton bien. »'],
      [['!drapeau:porte'], 'La chaîne est tombée. Reste une porte de deux cents kilos : le moteur, ou les bras.'],
    ] },

    { id: 'chariot', type: 'action', rayon: 3, angle: 180, mobile: 'chariot',
      positions: { repos: [48.5, 0.9, 8], bloquant: [48.5, 0.9, 10.1] }, cas: [
        { si: ['mobile:chariot=repos'],    invite: 'Pousser le chariot en travers', effets: [['obstacle', 'chariot', 'bloquant']] },
        { si: ['mobile:chariot=bloquant'], invite: 'Tirer le chariot', effets: [['obstacle', 'chariot', 'repos']] },
      ] },
  ],

  emplacements: { // un lieu par objet, tiré avec la graine
    'fusible': [
      { id: 'table-marque',     position: [23, 0.85, 0.5],      nom: 'sur la table de marque' },
      { id: 'sous-gradins-est', position: [33, 0.15, 26.6],     nom: 'sous les gradins, côté est' },
    ],
    'fusible-2': [
      { id: 'armoire',          position: [20.35, 1.2, -1.65],  nom: 'dans l’armoire du passage technique' },
      { id: 'casiers-couloir',  position: [46.65, 1.2, 10.65],  nom: 'dans un casier du couloir' },
    ],
    'manivelle': [
      { id: 'etabli',           position: [39, 1, -2],          nom: 'sur l’établi du passage technique' },
      { id: 'crochet-couloir',  position: [46.4, 1.3, -6],      nom: 'au crochet rouge, au fond du couloir nord' },
    ],
    'embout': [
      { id: 'but-est',          position: [43.5, 0.15, 11.5],   nom: 'au fond du but est' },
      { id: 'sous-gradins-ouest', position: [18, 0.15, 26.6],   nom: 'sous les gradins, côté ouest' },
    ],
    'pince': [
      { id: 'cage',             position: [36.8, 1, 17.2],      nom: 'accrochée à la cage à ballons' },
      { id: 'tatamis',          position: [19.5, 1.3, 14.7],    nom: 'sur la pile de tatamis' },
    ],
  },

  moteurs: {
    porte: { duree: 45, mobile: ['porte-coupe-feu', 'ouverte'], bruitDepart: 18, bruit: [12, 6],
      texte: 'La porte se lève, centimètre par centimètre. Il a entendu. Disparais, puis reviens.', fin: [] },
  },

  objectifs: [ // première ligne valable de chaque groupe, dans l'ordre, trois lignes au plus
    { groupe: 'a', si: ['mobile:porte-coupe-feu=ouverte'], texte: 'La porte est ouverte. Cours.' },
    { groupe: 'a', si: ['moteur:porte'], texte: 'La porte se lève. Survis jusque-là.' },
    { groupe: 'a', si: ['drapeau:chaine', 'drapeau:coffret-gradins', 'drapeau:coffret-couloir'], texte: 'Appuie sur le bouton de la porte coupe-feu.' },
    { groupe: 'a', si: ['!vu:porte'], texte: 'Trouve une sortie. Le couloir est de l’autre côté du terrain.' },
    { groupe: 'b', si: ['!drapeau:chaine', 'objet:pince', '!drapeau:porte'], texte: 'Coupe la chaîne de la porte coupe-feu.' },
    { groupe: 'b', si: ['!drapeau:chaine', 'vu:porte', '!drapeau:porte'], texte: 'Trouve de quoi couper la chaîne.' },
    { groupe: 'c', si: ['drapeau:courant', '!drapeau:coffret-gradins', '!drapeau:coffret-couloir', '!drapeau:porte'], texte: 'Réarme les deux coffrets : sous les gradins et au bout du couloir nord.' },
    { groupe: 'c', si: ['drapeau:courant', '!drapeau:coffret-gradins', '!drapeau:porte'], texte: 'Réarme le coffret sous les gradins ouest.' },
    { groupe: 'c', si: ['drapeau:courant', '!drapeau:coffret-couloir', '!drapeau:porte'], texte: 'Réarme le coffret au bout du couloir nord.' },
    { groupe: 'c', si: ['objet:manivelle-montee', '!drapeau:porte'], texte: 'Ouvre la porte à la manivelle.' },
    { groupe: 'c', si: ['objet:fusible', 'objet:fusible-2'], texte: 'Pose les fusibles au disjoncteur, dans la réserve.' },
    { groupe: 'c', si: ['objet:manivelle', 'objet:embout'], texte: 'Monte la manivelle à l’étau, dans la réserve.' },
    { groupe: 'c', si: ['vu:porte', '!drapeau:porte'], texte: 'Lève la porte : deux fusibles pour le moteur, ou une manivelle et son embout.' },
  ],
  sorties: [{ id: 'escalier', rect: [46.3, 28.2, 49.3, 30.3], si: ['mobile:porte-coupe-feu=ouverte'] }],

  evenements: { // rect qui déclenche ; objet = repère visuel
    'distributeur':    { rect: [46.3, 15.8, 48.5, 19],     objet: [48.9, 1, 17.5] },
    'micro':           { rect: [20.5, 0.7, 25.5, 2.8],     objet: [22, 0.95, 0.4] },
    'mannequin':       { rect: [3.8, -3.5, 7.8, -0.6],     objet: [7.45, 1, -2.65] },
    'objets-trouves':  { rect: [11, 25.2, 15.5, 27],       objet: [13, 0.3, 26.6] },
    'parcours':        { rect: [34.8, 5.5, 39.5, 10.5],    objet: [34.6, 1.3, 6] },
    'telephone':       { rect: [46.3, -0.5, 49.3, 1.6],    objet: [49.2, 1.5, 0.6] },
    'jacques-passage': { rect: [28.3, -2.3, 33.3, -0.3],   objet: null },
    'jacques-gradins': { rect: [20.5, 19.2, 25.5, 22.6],   objet: null },
  },

  // position : ce que l'on vise ; dedans : place du joueur ; sortie : où il ressort ; yaw : regard de l'intérieur
  cachettes: [
    { id: 'armoire-passage', nom: 'l’armoire',  position: [20.9, 1.2, -1.65],  dedans: [20.9, -2],    sortie: [20.9, -1.1],  yaw: Math.PI },
    { id: 'casier-couloir',  nom: 'le casier',  position: [47.35, 1.2, 10.65], dedans: [47.35, 10.1], sortie: [47.35, 11.3], yaw: Math.PI },
  ],
  vapeurs: [],

  // Îlots de lumière (état 1). rayon : ce qui compte comme « éclairé » pour le stress et pour Philippe.
  ilots: [
    { zone: 'grande-salle', position: [5.8, 2.6, 0.2],    rayon: 3,   couleur: '#F49A3C' },
    { zone: 'grande-salle', position: [23, 3.6, 0.3],     rayon: 3.5, couleur: '#F49A3C' }, // table de marque
    { zone: 'grande-salle', position: [45.8, 2.6, 2.9],   rayon: 3,   couleur: '#F49A3C' },
    { zone: 'grande-salle', position: [45.8, 2.6, 22.3],  rayon: 3,   couleur: '#D95A24' },
    { zone: 'grande-salle', position: [0.2, 2.6, 15.5],   rayon: 3.5, couleur: '#F49A3C' }, // départ
    { zone: 'sous-gradins', position: [23, 2, 26.8],      rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'reserve',      position: [1.2, 2.3, -7.8],   rayon: 2.5, couleur: '#D95A24' },
    { zone: 'reserve',      position: [5.8, 2.6, -0.5],   rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'passage',      position: [26, 2.2, -0.5],    rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir',      position: [47.8, 2.7, -7.8],  rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir',      position: [48.4, 1.4, 17.5],  rayon: 2.5, couleur: '#FFE8BD' }, // distributeur
    { zone: 'couloir',      position: [47.8, 2.5, 26.8],  rayon: 3,   couleur: '#A83225' }, // voyant de la porte
    { zone: 'sas',          position: [47.8, 2.7, 28.8],  rayon: 3,   couleur: '#FFE8BD' },
  ],
  // Philippe peut couper la zone en passant à ce point.
  interrupteurs: [{ point: 'A2', zone: 'grande-salle' }, { point: 'R1', zone: 'reserve' }, { point: 'C2', zone: 'couloir' }, { point: 'T4', zone: 'passage' }],

  incidents: {
    ballon: [{ de: [31, 10.5], a: [23.5, 10.5] }, { de: [16, 22.2], a: [4, 21.8] }, { de: [16, 2], a: [5.8, 1.2] }],
    silhouette: [[45, 9], [43, 25.5], [47.8, -5], [1, 8.5], [10.3, -7.2], [41.5, 14.5]],
    casier: [[47, 1.2, 10.65], [20.6, 1.2, -1.65]],
    porte: [{ mobile: 'porte-nord', position: [46.15, 1.1, 2.9] }],
    telephone: [[49.2, 1.5, 0.6]],
  },
  tableaux: [ // tous affichent VALENTIN pendant l'incident « tableaux »
    { position: [23, 4.8, 26.95], face: '-z', taille: [3.4, 1.7] },
    { position: [45.95, 4.8, 11.5], face: '-x', taille: [3.4, 1.7] },
  ],
  panneaux: [
    { texte: 'TERRAIN 3', position: [23, 6.2, 26.95], face: '-z' },
    { texte: 'RÉSERVE', position: [5.8, 2.5, 0.02], face: '+z' },
    { texte: 'COULOIR', position: [45.98, 2.5, 2.9], face: '-x' },
    { texte: 'VESTIAIRES', position: [47.8, 2.6, 26.98], face: '-z' },
  ],
  // Captures de luminosité (critères A). noir : hors de tout îlot.
  poses: [
    { id: 'terrain-noir', position: [31, 10.5], yaw: Math.PI / 2, noir: true },
    { id: 'terrain-ilot', position: [23, 5], yaw: 0, noir: false },
    { id: 'reserve-noir', position: [10.3, -7.2], yaw: Math.PI, noir: true },
  ],
};

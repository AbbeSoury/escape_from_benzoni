// Données pures du rez-de-chaussée (0). Format : docs/studio/briefs/v1-commun.md, C3. Intentions : v2-hall.md.
export const HALL = {
  id: 'hall', niveau: 0, titre: 'LE REZ-DE-CHAUSSÉE',
  zones: [
    { id: 'palier',     nom: 'sur le palier',             rect: [15.5, 0, 18.5, 6.4],     hauteur: 3,   lumiere: 1, sol: 'beton' },
    { id: 'bureau',     nom: 'dans mon bureau',           rect: [0, 0, 8, 6.4],           hauteur: 3,   lumiere: 1, sol: 'vinyle' },
    { id: 'archives',   nom: 'aux archives',              rect: [8.3, 0, 15.2, 6.4],      hauteur: 3,   lumiere: 0, sol: 'beton' },
    { id: 'buvette',    nom: 'à la buvette',              rect: [18.8, 0, 27, 6.4],       hauteur: 3,   lumiere: 1, sol: 'carrelage' },
    { id: 'cuisine',    nom: 'dans la cuisine',           rect: [27.3, 0, 34, 6.4],       hauteur: 3,   lumiere: 0, sol: 'carrelage' },
    { id: 'couloir',    nom: 'dans le couloir',           rect: [0, 6.7, 34, 9],          hauteur: 2.8, lumiere: 1, sol: 'vinyle' },
    { id: 'loge',       nom: 'dans la loge du gardien',   rect: [0, 9.3, 6.5, 14],        hauteur: 3,   lumiere: 1, sol: 'vinyle' },
    { id: 'club',       nom: 'au club-house',             rect: [0, 14.3, 6.5, 20],       hauteur: 3,   lumiere: 0, sol: 'parquet' },
    { id: 'hall',       nom: 'dans le hall',              rect: [6.8, 9.3, 25.2, 20],     hauteur: 4.2, lumiere: 1, sol: 'carrelage' },
    { id: 'quai',       nom: 'au quai de livraison',      rect: [25.5, 9.3, 34, 13.5],    hauteur: 3.2, lumiere: 1, sol: 'beton' },
    { id: 'parking',    nom: 'au parking',                rect: [25.5, 13.8, 34, 20],     hauteur: 3.2, lumiere: 1, sol: 'beton' },
    { id: 'parvis',     nom: 'dehors',                    rect: [12.5, 20.3, 20.5, 24],   hauteur: 4.2, lumiere: 1, sol: 'beton' },
    { id: 'rue',        nom: 'dehors',                    rect: [34.3, 14, 38, 19.4],     hauteur: 3.6, lumiere: 1, sol: 'beton' },
  ],

  murs: [
    { id: 'nord',      boite: [-0.3, 0, -0.3, 34.3, 4.2, 0] },
    { id: 'ouest',     boite: [-0.3, 0, 0, 0, 4.2, 20.3] },
    { id: 'est-a',     boite: [34, 0, 0, 34.3, 4.2, 15.2] },
    { id: 'est-b',     boite: [34, 0, 18.2, 34.3, 4.2, 20.3] },
    { id: 'sud-a',     boite: [0, 0, 20, 14.5, 4.2, 20.3] },
    { id: 'sud-b',     boite: [18.5, 0, 20, 34, 4.2, 20.3] },
    // Pièces du nord
    { id: 'x8-a',      boite: [8, 0, 0, 8.3, 4.2, 1.5] },
    { id: 'x8-b',      boite: [8, 0, 3.1, 8.3, 4.2, 6.4] },
    { id: 'x15',       boite: [15.2, 0, 0, 15.5, 4.2, 6.4] },
    { id: 'x18',       boite: [18.5, 0, 0, 18.8, 4.2, 6.4] },
    { id: 'x27-a',     boite: [27, 0, 0, 27.3, 4.2, 2.5] },
    { id: 'x27-b',     boite: [27, 0, 4.1, 27.3, 4.2, 6.4] },
    // Pièces du nord | couloir (z = 6,4)
    { id: 'z6-a',      boite: [0, 0, 6.4, 5, 4.2, 6.7] },
    { id: 'z6-b',      boite: [6.6, 0, 6.4, 10, 4.2, 6.7] },
    { id: 'z6-c',      boite: [11.6, 0, 6.4, 16.2, 4.2, 6.7] },
    { id: 'z6-d',      boite: [17.8, 0, 6.4, 20, 4.2, 6.7] },
    { id: 'z6-e',      boite: [21.6, 0, 6.4, 30, 4.2, 6.7] },
    { id: 'z6-f',      boite: [31.6, 0, 6.4, 34, 4.2, 6.7] },
    // Couloir | loge, hall, quai (z = 9)
    { id: 'z9-a',      boite: [0, 0, 9, 2, 4.2, 9.3] },
    { id: 'z9-b',      boite: [3.6, 0, 9, 9, 4.2, 9.3] },
    { id: 'z9-c',      boite: [10.6, 0, 9, 15.8, 4.2, 9.3] },
    { id: 'z9-d',      boite: [18.2, 0, 9, 22.5, 4.2, 9.3] },
    { id: 'z9-e',      boite: [24.1, 0, 9, 29, 4.2, 9.3] },
    { id: 'z9-f',      boite: [30.6, 0, 9, 34, 4.2, 9.3] },
    // Loge et club | hall (x = 6,5)
    { id: 'x6-a',      boite: [6.5, 0, 9.3, 6.8, 4.2, 11] },
    { id: 'x6-b',      boite: [6.5, 0, 12.6, 6.8, 4.2, 16.5] },
    { id: 'x6-c',      boite: [6.5, 0, 18.1, 6.8, 4.2, 20] },
    { id: 'z14-a',     boite: [0, 0, 14, 3.6, 4.2, 14.3] },
    { id: 'z14-b',     boite: [5.2, 0, 14, 6.5, 4.2, 14.3] },
    // Hall | quai et parking (x = 25,2)
    { id: 'x25-a',     boite: [25.2, 0, 9.3, 25.5, 4.2, 10.5] },
    { id: 'x25-b',     boite: [25.2, 0, 12.1, 25.5, 4.2, 16] },
    { id: 'x25-c',     boite: [25.2, 0, 17.6, 25.5, 4.2, 20] },
    { id: 'z13-a',     boite: [25.5, 0, 13.5, 29, 4.2, 13.8] },
    { id: 'z13-b',     boite: [30.6, 0, 13.5, 34, 4.2, 13.8] },
    // Dehors
    { id: 'parvis-o',  boite: [12.2, 0, 20.3, 12.5, 4.2, 24.3] },
    { id: 'parvis-e',  boite: [20.5, 0, 20.3, 20.8, 4.2, 24.3] },
    { id: 'parvis-s',  boite: [12.5, 0, 24, 20.5, 4.2, 24.3] },
    { id: 'rue-n',     boite: [34.3, 0, 13.7, 38.3, 4.2, 14] },
    { id: 'rue-s',     boite: [34.3, 0, 19.4, 38.3, 4.2, 19.7] },
    { id: 'rue-e',     boite: [38, 0, 14, 38.3, 4.2, 19.4] },
  ],

  ouvertures: [
    { id: 'palier-couloir',   axe: 'z', de: [16.2, 6.4],  a: [17.8, 6.4],  mur: [6.4, 6.7] },
    { id: 'bureau-couloir',   axe: 'z', de: [5, 6.4],     a: [6.6, 6.4],   mur: [6.4, 6.7] },
    { id: 'archives-couloir', axe: 'z', de: [10, 6.4],    a: [11.6, 6.4],  mur: [6.4, 6.7] },
    { id: 'buvette-couloir',  axe: 'z', de: [20, 6.4],    a: [21.6, 6.4],  mur: [6.4, 6.7] },
    { id: 'cuisine-couloir',  axe: 'z', de: [30, 6.4],    a: [31.6, 6.4],  mur: [6.4, 6.7] },
    { id: 'bureau-archives',  axe: 'x', de: [8, 1.5],     a: [8, 3.1],     mur: [8, 8.3] },
    { id: 'buvette-cuisine',  axe: 'x', de: [27, 2.5],    a: [27, 4.1],    mur: [27, 27.3] },
    { id: 'loge-couloir',     axe: 'z', de: [2, 9],       a: [3.6, 9],     mur: [9, 9.3] },
    { id: 'hall-ouest',       axe: 'z', de: [9, 9],       a: [10.6, 9],    mur: [9, 9.3] },
    { id: 'hall-centre',      axe: 'z', de: [15.8, 9],    a: [18.2, 9],    mur: [9, 9.3] },
    { id: 'hall-est',         axe: 'z', de: [22.5, 9],    a: [24.1, 9],    mur: [9, 9.3] },
    { id: 'quai-couloir',     axe: 'z', de: [29, 9],      a: [30.6, 9],    mur: [9, 9.3] },
    { id: 'loge-hall',        axe: 'x', de: [6.5, 11],    a: [6.5, 12.6],  mur: [6.5, 6.8] },
    { id: 'club-hall',        axe: 'x', de: [6.5, 16.5],  a: [6.5, 18.1],  mur: [6.5, 6.8] },
    { id: 'loge-club',        axe: 'z', de: [3.6, 14],    a: [5.2, 14],    mur: [14, 14.3] },
    { id: 'hall-quai',        axe: 'x', de: [25.2, 10.5], a: [25.2, 12.1], mur: [25.2, 25.5] },
    { id: 'hall-parking',     axe: 'x', de: [25.2, 16],   a: [25.2, 17.6], mur: [25.2, 25.5] },
    { id: 'quai-parking',     axe: 'z', de: [29, 13.5],   a: [30.6, 13.5], mur: [13.5, 13.8] },
    { id: 'grande-porte',     axe: 'z', de: [14.5, 20],   a: [18.5, 20],   mur: [20, 20.3] },
    { id: 'portail',          axe: 'x', de: [34, 15.2],   a: [34, 18.2],   mur: [34, 34.3] },
  ],
  portesFixes: [
    { id: 'arrivee-salles', position: [17, 0, 0],    versSalle: [0, 1] },
    { id: 'porte-service',  position: [0, 0, 7.85],  versSalle: [1, 0] },
    { id: 'porte-gradins',  position: [34, 0, 7.85], versSalle: [-1, 0] },
  ],

  obstacles: [
    // Hall
    { id: 'comptoir',       boite: [9.4, 0, 12, 10.2, 1.1, 16.4] },
    { id: 'comptoir-aile',  boite: [10.2, 0, 15.6, 12.2, 1.1, 16.4] },
    { id: 'pilier-o',       boite: [13, 0, 12.4, 13.6, 4.2, 13] },
    { id: 'pilier-e',       boite: [20, 0, 12.4, 20.6, 4.2, 13] },
    { id: 'banquette',      boite: [21.8, 0, 13.2, 22.7, 0.9, 17] },
    { id: 'plante-o',       boite: [12.9, 0, 19.1, 13.7, 1.7, 19.9] },
    { id: 'plante-e',       boite: [20.4, 0, 19.1, 21.2, 1.7, 19.9] },
    { id: 'photomaton',     boite: [19, 0, 9.3, 20.8, 2.1, 10.3] },
    { id: 'tourniquet-o',   boite: [13.6, 0, 14.6, 15.4, 1, 14.9], vue: false },
    { id: 'tourniquet-e',   boite: [18.4, 0, 14.6, 20.2, 1, 14.9], vue: false },
    // Bureau de Philippe
    { id: 'bureau-coach',   boite: [2.4, 0, 2, 4.8, 0.8, 3.1] },
    { id: 'armoire-coach',  boite: [7.3, 0, 4, 8, 2, 5.6] },
    { id: 'classeurs-coach', boite: [0, 0, 4.6, 0.7, 1.5, 6.4] },
    // Archives
    { id: 'rayon-a',        boite: [10, 0, 1.2, 10.6, 2.2, 4.8] },
    { id: 'rayon-b',        boite: [12.2, 0, 1.2, 12.8, 2.2, 4.8] },
    { id: 'rayon-c',        boite: [14.6, 0, 0, 15.2, 2.2, 5] },
    // Buvette et cuisine
    { id: 'bar',            boite: [22.4, 0, 0, 23.1, 1.1, 4.2] },
    { id: 'flipper',        boite: [18.8, 0, 2.2, 20.2, 1.3, 3] },
    { id: 'tables-buvette', boite: [24.4, 0, 5.2, 26.4, 0.8, 6.1] },
    { id: 'plan-travail',   boite: [29.4, 0, 2.2, 32, 0.9, 3.2] },
    { id: 'chambre-froide', boite: [33.2, 0, 3.6, 34, 2.1, 5.6] },
    { id: 'etagere-cuisine', boite: [28, 0, 0, 31, 2, 0.6] },
    // Couloir
    { id: 'placard-couloir', boite: [12.6, 0, 6.7, 14.2, 2, 7.3] },
    // Loge et club
    { id: 'bureau-loge',    boite: [0, 0, 10.4, 0.9, 0.8, 13] },
    { id: 'table-club',     boite: [2.2, 0, 16.2, 4, 0.8, 18] },
    { id: 'penderie',       boite: [0, 0, 18.4, 0.8, 2, 20] },
    { id: 'canape-club',    boite: [0, 0, 14.4, 2.4, 0.8, 15.2] },
    // Quai et parking
    { id: 'palettes',       boite: [32, 0, 9.3, 34, 1.5, 11] },
    { id: 'caisses-quai',   boite: [25.5, 0, 12.7, 27.2, 1.2, 13.5] },
    { id: 'voiture',        boite: [27.8, 0, 15.4, 29.5, 1.4, 19.5] },
    { id: 'benne',          boite: [31.4, 0, 18.9, 33.6, 1.4, 20] },
  ],

  mobiles: {
    'porte-hall': { depart: 'fermee', duree: 2, etats: {
      fermee:  { boite: [14.5, 0, 20.05, 18.5, 2.2, 20.25], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'portail': { depart: 'fermee', duree: 2, etats: {
      fermee:  { boite: [34.05, 0, 15.2, 34.25, 2.2, 18.2], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'porte-quai': { depart: 'fermee', duree: 0.8, etats: {
      fermee:  { boite: [29, 0, 13.55, 30.6, 2.2, 13.75], liens: [['D3', 'P1']] },
      ouverte: { boite: null, liens: [] } } },
    'porte-parking': { depart: 'fermee', duree: 0.8, etats: {
      fermee:  { boite: [25.25, 0, 16, 25.45, 2.2, 17.6], liens: [['H9', 'P3']] },
      ouverte: { boite: null, liens: [] } } },
    'porte-loge': { depart: 'ouverte', duree: 0.4, etats: {
      ouverte: { boite: null, liens: [] },
      fermee:  { boite: [6.55, 0, 11, 6.75, 2.2, 12.6], liens: [['L3', 'H1']] } } },
    'chariot': { depart: 'repos', duree: 0.8, etats: {
      repos:    { boite: [25, 0, 6.7, 27.2, 1.3, 7.3],  liens: [] },
      bloquant: { boite: [25.8, 0, 6.7, 26.4, 1.3, 9], liens: [['K7', 'K8']] } } },
    'jacques-serpilliere': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [12.2, 0, 7.3, 13, 1.7, 9], liens: [['K4', 'K5']] } } },
  },

  points: {
    A1: [17, 1.4],   A2: [17, 5],
    // Bureau de Philippe, archives
    B1: [5.8, 5.4],  B2: [5.9, 2.3],  B3: [5.5, 1],    B4: [1.7, 3.8],  B5: [3.6, 4],    B6: [1.7, 1],    B7: [3.6, 1],
    C1: [9.1, 2.3],  C2: [9.1, 5.5],  C3: [10.8, 5.5], C4: [13.7, 5.5], C5: [13.7, 0.6], C6: [11.4, 0.6], C7: [9.1, 0.6], C8: [11.4, 3],
    // Buvette, cuisine
    V1: [20.8, 5.3], V2: [21.3, 1.2], V3: [23.8, 4.7], V4: [25, 3.3],   V5: [25, 1],
    F1: [28.2, 3.3], F2: [28.6, 1.4], F3: [32.6, 1.4], F4: [32.6, 4.4], F5: [30.8, 5.2],
    // Couloir
    K1: [1.2, 7.85], K2: [2.8, 7.85], K3: [5.8, 7.85], K4: [9.8, 8.1],  K5: [15.2, 8.1], K6: [17, 7.85], K7: [23.3, 8.1], K8: [29.8, 8.1], K9: [32.8, 7.85], KA: [20.8, 7.85], KB: [10.8, 7.85], KC: [30.8, 7.85],
    // Loge, club
    L1: [2.8, 10.3], L2: [2.8, 12.4], L3: [5.4, 11.8], L4: [4.4, 13.2],
    U1: [4.6, 15.7], U2: [5.3, 17.3], U3: [5.1, 19],   U4: [1.5, 18.9],  U5: [1.5, 15.7],
    // Hall
    H1: [8, 11.8],   H2: [9.8, 10.6], H3: [11.6, 11.6], H4: [11.6, 14.4], H5: [8, 14.4], H6: [8, 17.3],  H7: [11.6, 17.7],
    H8: [16.9, 17.6], H9: [24, 16.8], HA: [16.9, 14.75], HB: [16.9, 11.4], HC: [21.4, 11.4], HD: [23.9, 11.3], HE: [21, 17.8], HF: [16.9, 19],   HG: [23.6, 17.9],
    // Quai, parking
    D1: [26.6, 11.3], D2: [29.8, 10.3], D3: [29.8, 12.6], D4: [32.8, 12.4],
    P1: [30, 14.6],  P2: [31.4, 16.7], P3: [26.6, 16.8], P4: [26.6, 14.6], P5: [33, 16.7],
  },
  liens: [
    ['A1','A2'],['A2','K6'],
    ['B1','B2'],['B2','B3'],['B3','B7'],['B7','B6'],['B6','B4'],['B4','B5'],['B5','B1'],['B1','K3'],['B2','C1'],
    ['C1','C2'],['C2','C3'],['C3','C4'],['C4','C5'],['C5','C6'],['C6','C7'],['C7','C1'],['C6','C8'],['C3','KB'],
    ['V1','V2'],['V1','V3'],['V3','V4'],['V4','V5'],['V4','F1'],['V1','KA'],
    ['F1','F2'],['F2','F3'],['F3','F4'],['F4','F5'],['F5','F1'],['F5','KC'],
    ['K1','K2'],['K2','K3'],['K3','K4'],['K4','KB'],['K4','K5'],['K5','K6'],['K6','KA'],['KA','K7'],['K7','K8'],['K8','KC'],['KC','K9'],
    ['K2','L1'],['L1','L2'],['L1','L3'],['L2','L3'],['L2','L4'],['L3','L4'],['L4','U1'],['L3','H1'],
    ['U1','U2'],['U2','U3'],['U3','U4'],['U4','U5'],['U5','U1'],['U2','H6'],
    ['K4','H2'],['H2','H1'],['H2','H3'],['H3','H4'],['H1','H5'],['H5','H6'],['H6','H7'],['H7','H8'],['H3','HB'],
    ['K6','HB'],['HB','HA'],['HA','H8'],['H8','HF'],['HB','HC'],['HC','HD'],['HD','K7'],['HD','D1'],['HD','H9'],['H9','HG'],['HG','HE'],['HE','H8'],['H9','P3'],
    ['D1','D2'],['D2','D3'],['D3','D1'],['D3','D4'],['D2','K8'],['D3','P1'],
    ['P1','P2'],['P1','P4'],['P4','P3'],['P2','P5'],
  ],

  apparitions: {
    valentin: { position: [17, 1.2], yaw: Math.PI }, // face à la grande porte, 19 m plus loin
    philippe: [
      { point: 'K1', porte: 'porte-service', yaw: -Math.PI / 2 },
      { point: 'K9', porte: 'porte-gradins', yaw: Math.PI / 2 },
    ],
  },
  jacques: { 'jacques-serpilliere': { position: [12.6, 8.15], yaw: null, fuite: ['K4', 'K3', 'K2'] } },
  tirage: { evenements: 4, jacques: 'au-plus-un' },

  interactions: [
    { id: 'sifflet', type: 'objet', position: [22.2, 0.55, 13.7] },
    { id: 'gourde',  type: 'objet', position: [25.4, 0.85, 5.5] },
    { id: 'plan', type: 'objet', position: [15.55, 1.5, 4.2],
      effets: [['drapeau', 'note'], ['indice', 'cle-rideau'], ['indice', 'badge-double'], ['indice', 'pied-de-biche'], ['indice', 'telecommande'],
        ['dire', 'Le plan du rez-de-chaussée. Deux sorties entourées au feutre : la grande porte, et le parking. Quelqu’un a déjà essayé.']] },
    { id: 'registre', type: 'lire', position: [9.8, 1.15, 14.6], invite: 'Lire le registre',
      texte: 'REGISTRE DES ENTRÉES. « VALENTIN, 27 ans. Entrée : 19 h 02. Sortie : » La case est vide. Toutes les cases de cette colonne sont vides.' },

    // Sortie 1 : la grande porte. Bruyante, et le jour entre avec elle.
    { id: 'tableau-rideau', type: 'action', position: [0.05, 1.4, 9.8], cas: [
      { si: ['objet:cle-rideau', '!drapeau:rideau-arme'], invite: 'Tenir E : armer le rideau de la grande porte', tenir: 12, bruit: [5, 2],
        effets: [['perdre', 'cle-rideau'], ['drapeau', 'rideau-arme'], ['lumiere', 'loge', 2], ['bruit', 12], ['annonce', 'arme']] },
    ], refus: [[['!drapeau:rideau-arme'], 'Commande du rideau métallique. Il faut une petite clé, et quelqu’un pour regretter.']] },
    { id: 'lecteur', type: 'action', position: [19.2, 1.3, 19.95], vue: 12, cas: [
      { si: ['objet:badge', 'drapeau:rideau-arme', '!drapeau:sortie'], invite: 'Passer le badge du gardien',
        effets: [['drapeau', 'sortie'], ['drapeau', 'rideau'], ['solution', 'grande-porte'], ['moteur', 'rideau'], ['philippe-garde', 'H8'], ['annonce', 'rideau']] },
      { si: ['!objet:badge', 'objet:badge-double', 'drapeau:rideau-arme', '!drapeau:sortie'], invite: 'Tenir E : faire accepter le double du badge', tenir: 10, tenirPar: ['chance', -0.8], bruit: [6, 2],
        effets: [['perdre', 'badge-double'], ['drapeau', 'sortie'], ['drapeau', 'rideau'], ['solution', 'grande-porte'], ['moteur', 'rideau'], ['philippe-garde', 'H8'], ['annonce', 'rideau']] },
    ], refus: [
      [['moteur:rideau'], 'Le rideau monte, lame après lame. Derrière, il fait presque jour.'],
      [['drapeau:sortie'], 'Le lecteur s’est éteint. L’autre sortie est déjà en marche.'],
      [['!drapeau:rideau-arme'], 'Un rideau de fer. Derrière, tu entends un oiseau. Le lecteur est éteint : la commande est dans la loge.'],
      [[], 'Le lecteur clignote. Il attend un badge.'],
    ] },

    // Sortie 2 : le parking. Longue, sombre, plus discrète.
    { id: 'porte-quai', type: 'action', position: [29.8, 1.2, 13.5], cas: [
      { si: ['objet:pied-de-biche', '!drapeau:quai'], invite: 'Tenir E : forcer la porte du parking', tenir: 16, tenirPar: ['force', -1], bruit: [6, 2],
        effets: [['perdre', 'pied-de-biche'], ['drapeau', 'quai'], ['obstacle', 'porte-quai', 'ouverte'], ['obstacle', 'porte-parking', 'ouverte'], ['bruit', 11],
          ['dire', 'La serrure cède. Un peu plus loin, l’autre porte du parking se débloque toute seule.']] },
    ], refus: [[['!drapeau:quai'], 'PARKING. Fermée à clé, et gonflée par l’humidité. Il faudrait un levier.']] },
    { id: 'portail', type: 'action', position: [33.95, 1.3, 14.8], vue: 9, cas: [
      { si: ['objet:telecommande', '!drapeau:sortie'], invite: 'Tenir E : ouvrir le portail', tenir: 3,
        effets: [['perdre', 'telecommande'], ['drapeau', 'sortie'], ['drapeau', 'portail'], ['solution', 'parking'], ['moteur', 'portail'], ['philippe-garde', 'P2'], ['annonce', 'portail']] },
    ], refus: [
      [['moteur:portail'], 'Le portail racle le béton. Une ligne de lumière grandit au ras du sol.'],
      [['drapeau:sortie'], 'Le récepteur ne répond plus. Le rideau du hall prend tout le courant.'],
      [[], 'Le portail du parking. Un récepteur, une lampe rouge. Il faut la télécommande de la voiture.'],
    ] },

    // Le leurre du niveau : le standard de la loge.
    { id: 'standard', type: 'action', position: [0.5, 0.95, 11.7], cas: [
      { si: ['poste:philippe'], invite: 'Tenir E : l’appeler au téléphone de la buvette', tenir: 3, recharge: 30,
        effets: [['annonce', 'appel'], ['philippe-leurre', 'V5', 20]] },
    ], refus: [[[], 'Le standard. Une ligne par pièce. Garde-le pour le moment où il ne te lâchera plus.']] },
    // Facultatif, dangereux : change la fin de l'histoire.
    { id: 'chronometre', type: 'action', position: [3.6, 1.5, 0.05], vue: 9, cas: [
      { si: ['!drapeau:chrono'], invite: 'Tenir E : arrêter le grand chronomètre', tenir: 20, tenirPar: ['sangFroid', -1], bruit: [6, 4],
        effets: [['drapeau', 'chrono'], ['stress', -40], ['stat', 'sangFroid', 1], ['annonce', 'chrono'], ['philippe-alerte']] },
    ] },
    { id: 'chariot', type: 'action', rayon: 3, angle: 180, mobile: 'chariot',
      positions: { repos: [26.1, 0.9, 7.3], bloquant: [26.1, 0.9, 7.85] }, cas: [
        { si: ['mobile:chariot=repos'],    invite: 'Renverser le chariot en travers', effets: [['obstacle', 'chariot', 'bloquant'], ['bruit', 10]] },
        { si: ['mobile:chariot=bloquant'], invite: 'Dégager le chariot', effets: [['obstacle', 'chariot', 'repos']] },
      ] },
  ],

  emplacements: {
    'cle-rideau': [
      { id: 'archives', position: [11.4, 0.05, 0.35],  nom: 'par terre, au fond des archives' },
      { id: 'club',     position: [3.1, 0.85, 17],     nom: 'sur la table du club-house' },
    ],
    'badge-double': [
      { id: 'coach',   position: [4.4, 0.85, 2.6],   nom: 'sur le bureau de Philippe' },
      { id: 'cuisine', position: [30.7, 0.95, 2.6],  nom: 'sur le plan de travail de la cuisine' },
    ],
    'pied-de-biche': [
      { id: 'palettes', position: [31.9, 1, 10.2],  nom: 'contre les palettes du quai' },
      { id: 'cuisine',  position: [29.4, 1.05, 0.6], nom: 'sur l’étagère de la cuisine' },
    ],
    'telecommande': [
      { id: 'coach', position: [2.8, 0.85, 2.6],   nom: 'sur le bureau de Philippe' },
      { id: 'club',  position: [1.2, 0.85, 14.55], nom: 'sur le dossier du canapé, au club-house' },
    ],
  },

  moteurs: {
    rideau:  { duree: 80, mobile: ['porte-hall', 'ouverte'], bruitDepart: 20, bruit: [12, 6], texte: 'Le rideau s’arrache du sol. Une lame de lumière. Philippe arrive.', fin: [['lumiere', 'hall', 2], ['bruit', 12]] },
    portail: { duree: 70, mobile: ['portail', 'ouverte'], bruitDepart: 16, bruit: [10, 6], texte: 'Le portail se soulève en grinçant. Philippe vient voir.', fin: [['lumiere', 'parking', 2], ['bruit', 10]] },
  },

  objectifs: [
    { groupe: 'a', si: ['mobile:porte-hall=ouverte', 'garde:philippe'], texte: 'La porte est ouverte. Il est devant. Appelle-le depuis le standard de la loge, ou siffle.' },
    { groupe: 'a', si: ['mobile:porte-hall=ouverte'], texte: 'Il fait jour. Cours.' },
    { groupe: 'a', si: ['mobile:portail=ouverte', 'garde:philippe'], texte: 'Le portail est ouvert. Il est devant. Appelle-le depuis le standard de la loge, ou siffle.' },
    { groupe: 'a', si: ['mobile:portail=ouverte'], texte: 'La rue est derrière le portail. Cours.' },
    { groupe: 'a', si: ['moteur:rideau'], texte: 'Le rideau monte. Philippe garde la porte. Prépare de quoi l’éloigner : le standard de la loge.' },
    { groupe: 'a', si: ['moteur:portail'], texte: 'Le portail monte. Philippe garde la sortie. Prépare de quoi l’éloigner : le standard de la loge.' },
    { groupe: 'a', si: ['!vu:lecteur', '!drapeau:rideau-arme'], texte: 'La grande porte est au bout du hall.' },
    { groupe: 'b', si: ['drapeau:rideau-arme', 'objet:badge', '!drapeau:sortie'], texte: 'Passe le badge du gardien au lecteur de la grande porte.' },
    { groupe: 'b', si: ['drapeau:rideau-arme', 'objet:badge-double', '!drapeau:sortie'], texte: 'Essaie le double du badge au lecteur de la grande porte.' },
    { groupe: 'b', si: ['drapeau:rideau-arme', '!drapeau:sortie'], texte: 'Il te faut un badge pour la grande porte.' },
    { groupe: 'b', si: ['objet:cle-rideau', '!drapeau:sortie'], texte: 'Arme le rideau, au tableau de la loge du gardien.' },
    { groupe: 'b', si: ['vu:lecteur', '!drapeau:sortie'], texte: 'Trouve la clé du rideau métallique.' },
    { groupe: 'c', si: ['drapeau:quai', 'objet:telecommande', '!drapeau:sortie'], texte: 'Ou ouvre le portail du parking avec la télécommande.' },
    { groupe: 'c', si: ['drapeau:quai', '!drapeau:sortie'], texte: 'Ou trouve la télécommande du portail du parking.' },
    { groupe: 'c', si: ['objet:pied-de-biche', '!drapeau:sortie'], texte: 'Ou force la porte du parking, au quai de livraison.' },
    { groupe: 'c', si: ['vu:lecteur', '!drapeau:sortie'], texte: 'Ou passe par le parking : il faut un levier.' },
  ],
  sorties: [
    { id: 'grande-porte', rect: [12.5, 20.9, 20.5, 24], si: ['mobile:porte-hall=ouverte'] },
    { id: 'parking',      rect: [34.9, 14, 38, 19.4],   si: ['mobile:portail=ouverte'] },
  ],

  evenements: {
    'attente':             { rect: [22.8, 13, 25, 17.4],     objet: [22.6, 1, 15.2] },
    'photomaton':          { rect: [18.6, 10.4, 21.6, 12.2], objet: [19.9, 1.3, 10.35] },
    'flipper':             { rect: [18.9, 3.1, 22.2, 5.4],   objet: [19.5, 1.35, 2.9] },
    'dossiers':            { rect: [10.7, 1, 12.1, 5],       objet: [12.15, 1.3, 3] },
    'repondeur':           { rect: [4.1, 14.5, 6.4, 18.6],   objet: [3.9, 0.95, 16.6] },
    'monte-charge':        { rect: [28.2, 9.5, 31.8, 13.3],  objet: [33.9, 1.3, 12.4] },
    'jacques-serpilliere': { rect: [13.4, 7.4, 16.2, 8.9],   objet: null },
  },

  cachettes: [
    { id: 'armoire-coach',   nom: 'l’armoire à survêtements', position: [7.25, 1.2, 4.8],  dedans: [7.65, 4.8],  sortie: [6.8, 4.8],   yaw: Math.PI / 2 },
    { id: 'placard-couloir', nom: 'le placard',               position: [13.4, 1.2, 7.35], dedans: [13.4, 7],    sortie: [13.4, 7.85], yaw: Math.PI - 0.9 },
    { id: 'chambre-froide',  nom: 'la chambre froide',        position: [33.15, 1.2, 4.6], dedans: [33.6, 4.6],  sortie: [32.7, 4.6],  yaw: Math.PI / 2 },
    { id: 'penderie',        nom: 'la penderie',              position: [0.85, 1.2, 19.2], dedans: [0.4, 19.2],  sortie: [1.3, 19.2],  yaw: -Math.PI / 2 },
    { id: 'photomaton',      nom: 'le photomaton',            position: [20.35, 1.2, 10.35], dedans: [20.35, 9.9], sortie: [20.35, 10.8], yaw: Math.PI },
    { id: 'benne',           nom: 'la benne',                 position: [32.5, 1.1, 18.85], dedans: [32.5, 19.4], sortie: [32.5, 18.4], yaw: 0 },
  ],
  vapeurs: [],

  ilots: [
    { zone: 'palier',   position: [17, 2.6, 0.3],     rayon: 2.5, couleur: '#F49A3C' }, // départ
    { zone: 'hall',     position: [16.5, 2.75, 19.75], rayon: 3.4, couleur: '#75805B' }, // caisson SORTIE, visible du départ
    { zone: 'hall',     position: [9.8, 1.5, 12.6],   rayon: 2.6, couleur: '#F49A3C' }, // lampe du comptoir
    { zone: 'hall',     position: [24.9, 2.6, 14.4],  rayon: 2.5, couleur: '#D95A24' },
    { zone: 'hall',     position: [19.9, 1.95, 10.5], rayon: 2.2, couleur: '#FFE8BD' }, // enseigne du photomaton
    { zone: 'couloir',  position: [5.8, 2.5, 8.8],    rayon: 2.4, couleur: '#D95A24' },
    { zone: 'couloir',  position: [23.3, 2.5, 6.9],   rayon: 2.4, couleur: '#F49A3C' },
    { zone: 'bureau',   position: [3.6, 1.4, 2.5],    rayon: 2.6, couleur: '#F49A3C' }, // lampe de Philippe
    { zone: 'buvette',  position: [19.5, 1.9, 2.4],   rayon: 2.6, couleur: '#D95A24' }, // fronton du flipper
    { zone: 'loge',     position: [0.5, 1.3, 11.6],   rayon: 2.8, couleur: '#75805B' }, // écrans de surveillance
    { zone: 'quai',     position: [29.8, 2.5, 13.3],  rayon: 2.5, couleur: '#A83225' },
    { zone: 'parking',  position: [30.4, 2.9, 16.8],  rayon: 3,   couleur: '#F49A3C' },
    { zone: 'parvis',   position: [16.5, 3.4, 23],    rayon: 5,   couleur: '#FFE8BD' }, // l'aube
    { zone: 'rue',      position: [37, 3, 16.7],      rayon: 5,   couleur: '#FFE8BD' },
  ],
  interrupteurs: [{ point: 'HB', zone: 'hall' }, { point: 'K4', zone: 'couloir' }, { point: 'V1', zone: 'buvette' }, { point: 'D2', zone: 'quai' }],

  incidents: {
    ballon: [{ de: [23.3, 8], a: [10, 8] }, { de: [16.9, 11.2], a: [16.9, 18.8] }, { de: [8, 17.3], a: [16.5, 17.7] }],
    silhouette: [[17, 7.85], [1.2, 7.85], [32.8, 7.85], [16.9, 18.6], [8, 17.3], [24, 16.8]],
    casier: [[13.4, 1.2, 7.35], [7.25, 1.2, 4.8], [33.15, 1.2, 4.6]],
    porte: [{ mobile: 'porte-loge', position: [6.65, 1.1, 11.8] }],
    telephone: [[0.5, 0.95, 11.7], [22.75, 1.15, 1]],
  },
  tableaux: [
    { position: [16.5, 3.65, 19.95], face: '-z', taille: [3, 0.7] },
    { position: [28, 2.35, 6.75], face: '+z', taille: [1.8, 0.5] },
  ],
  panneaux: [
    { texte: 'M. PHILIPPE', position: [5.8, 2.5, 6.72], face: '+z' },
    { texte: 'ARCHIVES', position: [10.8, 2.5, 6.72], face: '+z' },
    { texte: 'BUVETTE', position: [20.8, 2.5, 6.72], face: '+z' },
    { texte: 'CUISINE', position: [30.8, 2.5, 6.72], face: '+z' },
    { texte: 'LOGE', position: [2.8, 2.5, 8.98], face: '-z' },
    { texte: 'GARDIEN', position: [6.82, 2.5, 11.8], face: '+x' },
    { texte: 'CLUB-HOUSE', position: [6.82, 2.5, 17.3], face: '+x' },
    { texte: 'QUAI DE LIVRAISON', position: [29.8, 2.5, 8.98], face: '-z' },
    { texte: 'PARKING', position: [25.18, 2.5, 16.8], face: '-x' },
    { texte: 'PARKING', position: [29.8, 2.8, 13.48], face: '-z' },
    { texte: 'SORTIE', position: [16.5, 2.45, 19.98], face: '-z' },
  ],
  poses: [
    { id: 'archives-noir', position: [11.4, 3.8], yaw: 0, noir: true },
    { id: 'hall-ilot', position: [16.9, 16.4], yaw: Math.PI, noir: false },
    { id: 'club-noir', position: [5.3, 17.3], yaw: Math.PI / 2, noir: true },
  ],
};

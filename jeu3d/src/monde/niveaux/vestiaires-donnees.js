// Données pures des vestiaires (-2). Format : docs/studio/briefs/v1-commun.md, C3.
// Les vestiaires et les douches sont vides : ni personnage, ni vêtement porté, ni silhouette dans les cabines.
export const VESTIAIRES = {
  id: 'vestiaires', niveau: -2, titre: 'LES VESTIAIRES',
  zones: [
    { id: 'chaufferie',   nom: 'dans la chaufferie',        rect: [0, 0, 10, 7],            hauteur: 4,   lumiere: 1, sol: 'metal' },
    { id: 'douches',      nom: 'dans les douches',          rect: [10.3, 0, 22, 7],         hauteur: 3,   lumiere: 0, sol: 'carrelage' },
    { id: 'sanitaires',   nom: 'près des lavabos',          rect: [22.3, 0, 35.7, 7],       hauteur: 3,   lumiere: 1, sol: 'carrelage' },
    { id: 'couloir-nord', nom: 'dans le couloir nord',      rect: [0, 7.3, 35.7, 9.6],      hauteur: 3,   lumiere: 1, sol: 'carrelage' },
    { id: 'vestiaire',    nom: 'entre les casiers',         rect: [0, 9.9, 27, 22],         hauteur: 3.4, lumiere: 1, sol: 'carrelage' },
    { id: 'infirmerie',   nom: 'à l’infirmerie',            rect: [27.3, 9.9, 35.7, 15.6],  hauteur: 3,   lumiere: 1, sol: 'carrelage' },
    { id: 'loge',         nom: 'dans la loge du gardien',   rect: [27.3, 15.9, 35.7, 22],   hauteur: 3,   lumiere: 1, sol: 'parquet' },
    { id: 'couloir-sud',  nom: 'dans le couloir sud',       rect: [0, 22.3, 35.7, 24.6],    hauteur: 3,   lumiere: 1, sol: 'carrelage' },
    { id: 'couloir-est',  nom: 'dans le couloir est',       rect: [36, 0, 38.4, 24.6],      hauteur: 3,   lumiere: 1, sol: 'beton' },
    { id: 'escalier',     nom: 'dans l’escalier',           rect: [36, 24.9, 38.4, 28],     hauteur: 3,   lumiere: 1, sol: 'beton' },
    { id: 'cabine',       nom: 'dans l’ascenseur',          rect: [-2.4, 22.4, -0.3, 24.5], hauteur: 2.4, lumiere: 0, sol: 'metal' },
  ],

  murs: [
    // Enveloppe
    { id: 'nord',          boite: [-0.3, 0, -0.3, 38.7, 4, 0] },
    { id: 'ouest-a',       boite: [-0.3, 0, 0, 0, 4, 22.8] },
    { id: 'ouest-b',       boite: [-0.3, 0, 24.2, 0, 4, 24.9] },
    { id: 'est',           boite: [38.4, 0, 0, 38.7, 4, 28.3] },
    { id: 'sud',           boite: [0, 0, 24.6, 36, 4, 24.9] },
    { id: 'porte-esc-a',   boite: [36, 0, 24.6, 36.5, 4, 24.9] },
    { id: 'porte-esc-b',   boite: [37.9, 0, 24.6, 38.4, 4, 24.9] },
    { id: 'esc-ouest',     boite: [35.7, 0, 24.9, 36, 4, 28.3] },
    { id: 'esc-sud',       boite: [36, 0, 28, 38.4, 4, 28.3] },
    { id: 'cabine-nord',   boite: [-2.7, 0, 22.1, -0.3, 3, 22.4] },
    { id: 'cabine-sud',    boite: [-2.7, 0, 24.5, -0.3, 3, 24.8] },
    { id: 'cabine-ouest',  boite: [-2.7, 0, 22.4, -2.4, 3, 24.5] },
    // Pièces du nord | couloir nord
    { id: 'n-a',           boite: [0, 0, 7, 3, 4, 7.3] },
    { id: 'n-b',           boite: [4.6, 0, 7, 14, 4, 7.3] },
    { id: 'n-c',           boite: [15.6, 0, 7, 25, 4, 7.3] },
    { id: 'n-d',           boite: [26.6, 0, 7, 35.7, 4, 7.3] },
    // Chaufferie | douches | sanitaires
    { id: 'cd-a',          boite: [10, 0, 0, 10.3, 4, 2] },
    { id: 'cd-b',          boite: [10, 0, 3.6, 10.3, 4, 7] },
    { id: 'ds-a',          boite: [22, 0, 0, 22.3, 4, 4.2] },
    { id: 'ds-b',          boite: [22, 0, 5.8, 22.3, 4, 7] },
    // Couloir nord | vestiaire et infirmerie
    { id: 'm-a',           boite: [0, 0, 9.6, 2, 4, 9.9] },
    { id: 'm-b',           boite: [3.6, 0, 9.6, 20, 4, 9.9] },
    { id: 'm-c',           boite: [21.6, 0, 9.6, 29, 4, 9.9] },
    { id: 'm-d',           boite: [30.6, 0, 9.6, 35.7, 4, 9.9] },
    // Vestiaire | infirmerie et loge
    { id: 'v-a',           boite: [27, 0, 9.9, 27.3, 4, 18] },
    { id: 'v-b',           boite: [27, 0, 19.6, 27.3, 4, 22] },
    { id: 'il',            boite: [27.3, 0, 15.6, 35.7, 4, 15.9] },
    // Vestiaire et loge | couloir sud
    { id: 's-a',           boite: [0, 0, 22, 8, 4, 22.3] },
    { id: 's-b',           boite: [9.6, 0, 22, 22, 4, 22.3] },
    { id: 's-c',           boite: [23.6, 0, 22, 35.7, 4, 22.3] },
    // Tout | couloir est
    { id: 'e-a',           boite: [35.7, 0, 0, 36, 4, 2] },
    { id: 'e-b',           boite: [35.7, 0, 3.6, 36, 4, 7.7] },
    { id: 'e-c',           boite: [35.7, 0, 9.3, 36, 4, 12] },
    { id: 'e-d',           boite: [35.7, 0, 13.6, 36, 4, 17.5] },
    { id: 'e-e',           boite: [35.7, 0, 19.1, 36, 4, 22.7] },
    { id: 'e-f',           boite: [35.7, 0, 24.2, 36, 4, 24.6] },
  ],

  ouvertures: [
    { id: 'porte-chaufferie',    axe: 'z', de: [3, 7],       a: [4.6, 7],     mur: [7, 7.3] },
    { id: 'porte-douches',       axe: 'z', de: [14, 7],      a: [15.6, 7],    mur: [7, 7.3] },
    { id: 'porte-sanitaires',    axe: 'z', de: [25, 7],      a: [26.6, 7],    mur: [7, 7.3] },
    { id: 'chaufferie-douches',  axe: 'x', de: [10, 2],      a: [10, 3.6],    mur: [10, 10.3] },
    { id: 'douches-sanitaires',  axe: 'x', de: [22, 4.2],    a: [22, 5.8],    mur: [22, 22.3] },
    { id: 'vestiaire-no',        axe: 'z', de: [2, 9.6],     a: [3.6, 9.6],   mur: [9.6, 9.9] },
    { id: 'vestiaire-ne',        axe: 'z', de: [20, 9.6],    a: [21.6, 9.6],  mur: [9.6, 9.9] },
    { id: 'infirmerie-nord',     axe: 'z', de: [29, 9.6],    a: [30.6, 9.6],  mur: [9.6, 9.9] },
    { id: 'vestiaire-loge',      axe: 'x', de: [27, 18],     a: [27, 19.6],   mur: [27, 27.3] },
    { id: 'vestiaire-so',        axe: 'z', de: [8, 22],      a: [9.6, 22],    mur: [22, 22.3] },
    { id: 'vestiaire-se',        axe: 'z', de: [22, 22],     a: [23.6, 22],   mur: [22, 22.3] },
    { id: 'sanitaires-est',      axe: 'x', de: [35.7, 2],    a: [35.7, 3.6],  mur: [35.7, 36] },
    { id: 'nord-est',            axe: 'x', de: [35.7, 7.7],  a: [35.7, 9.3],  mur: [35.7, 36] },
    { id: 'infirmerie-est',      axe: 'x', de: [35.7, 12],   a: [35.7, 13.6], mur: [35.7, 36] },
    { id: 'loge-est',            axe: 'x', de: [35.7, 17.5], a: [35.7, 19.1], mur: [35.7, 36] },
    { id: 'sud-est',             axe: 'x', de: [35.7, 22.7], a: [35.7, 24.2], mur: [35.7, 36] },
    { id: 'porte-escalier',      axe: 'z', de: [36.5, 24.6], a: [37.9, 24.6], mur: [24.6, 24.9] },
    { id: 'porte-ascenseur',     axe: 'x', de: [0, 22.8],    a: [0, 24.2],    mur: [-0.3, 0] },
  ],
  portesFixes: [
    { id: 'escalier-du-terrain', position: [4, 0, 24.6],  versSalle: [0, -1] }, // d'où vient Valentin, refermée derrière lui
    { id: 'porte-technique',     position: [37.2, 0, 0],  versSalle: [0, 1] },
    { id: 'porte-linge',         position: [0, 0, 8.45],  versSalle: [1, 0] },
  ],

  obstacles: [
    // Rangées de casiers dos à dos : le labyrinthe
    { id: 'rang-1a', boite: [2.2, 0, 12.1, 8.5, 2, 13],     genre: 'casiers' },
    { id: 'rang-1b', boite: [10.5, 0, 12.1, 17, 2, 13],     genre: 'casiers' },
    { id: 'rang-1c', boite: [19, 0, 12.1, 24.8, 2, 13],     genre: 'casiers' },
    { id: 'rang-2a', boite: [0, 0, 15.5, 6, 2, 16.4],       genre: 'casiers' },
    { id: 'rang-2b', boite: [8, 0, 15.5, 14.5, 2, 16.4],    genre: 'casiers' },
    { id: 'rang-2c', boite: [16.5, 0, 15.5, 22.5, 2, 16.4], genre: 'casiers' },
    { id: 'rang-3a', boite: [2.2, 0, 18.9, 7, 2, 19.8],     genre: 'casiers' },
    { id: 'rang-3b', boite: [9, 0, 18.9, 15.5, 2, 19.8],    genre: 'casiers' },
    { id: 'rang-3c', boite: [17.5, 0, 18.9, 24.8, 2, 19.8], genre: 'casiers' },
    { id: 'casiers-nord', boite: [5, 0, 9.9, 13, 2, 10.4],  genre: 'casiers' },
    { id: 'casiers-sud',  boite: [11, 0, 21.5, 20.5, 2, 22], genre: 'casiers' },
    { id: 'banc-a', boite: [9, 0, 15.05, 13, 0.45, 15.5],      genre: 'banc' },
    { id: 'banc-b', boite: [17.2, 0, 15.05, 21.5, 0.45, 15.5], genre: 'banc' },
    { id: 'banc-c', boite: [9.6, 0, 18.45, 14.5, 0.45, 18.9],  genre: 'banc' },
    { id: 'banc-d', boite: [18.2, 0, 18.45, 23.5, 0.45, 18.9], genre: 'banc' },
    // Chaufferie
    { id: 'chaudiere', boite: [4.6, 0, 1.6, 7.6, 2.6, 4.2] },
    { id: 'cuve',      boite: [0, 0, 0, 1.6, 1.8, 2.2] },
    { id: 'treuil',    boite: [8.8, 0, 5.8, 10, 1.4, 7] },
    // Douches : murets carrelés, rien ni personne derrière
    { id: 'muret-central', boite: [13.5, 0, 3, 19.5, 2, 3.4] },
    { id: 'cloison-1', boite: [13, 0, 0, 13.1, 2, 1.3] },
    { id: 'cloison-2', boite: [14.5, 0, 0, 14.6, 2, 1.3] },
    { id: 'cloison-3', boite: [16, 0, 0, 16.1, 2, 1.3] },
    { id: 'cloison-4', boite: [17.5, 0, 0, 17.6, 2, 1.3] },
    { id: 'cloison-5', boite: [19, 0, 0, 19.1, 2, 1.3] },
    // Sanitaires
    { id: 'placards-balais', boite: [24.5, 0, 0, 31.7, 2.1, 1.6] },
    { id: 'cloison-lavabos', boite: [28.5, 0, 3.7, 32.5, 1.9, 3.9] },
    { id: 'lavabos',         boite: [28, 0, 6.4, 33.5, 0.9, 7] },
    // Infirmerie
    { id: 'lit-a',             boite: [27.6, 0, 13.6, 29.6, 0.6, 14.5] },
    { id: 'lit-b',             boite: [31, 0, 13.9, 33, 0.6, 14.8] },
    { id: 'bureau-infirmerie', boite: [32.2, 0, 9.9, 33.8, 0.8, 10.6] },
    { id: 'pharmacie',         boite: [33.5, 0, 15.1, 35.2, 1.9, 15.6] },
    // Loge du gardien
    { id: 'bureau-gardien', boite: [30, 0, 15.9, 32.2, 0.8, 16.9] },
    { id: 'armoire-loge',   boite: [33.6, 0, 21.3, 35.2, 2, 22] },
    { id: 'lit-camp',       boite: [28.6, 0, 20.8, 30.8, 0.5, 21.8] },
    { id: 'table-loge',     boite: [31.4, 0, 19.9, 32.8, 0.8, 20.7] },
    // Couloirs
    { id: 'brancard',     boite: [36, 0, 14.4, 36.7, 0.9, 16.2] },
    { id: 'banc-couloir', boite: [12, 0, 24.2, 15, 0.45, 24.6] },
    { id: 'bac-linge',    boite: [27, 0, 22.3, 28.4, 1, 22.9] },
  ],

  mobiles: {
    'chariot': { depart: 'repos', duree: 0.8, etats: {
      repos:    { boite: [8.5, 0, 7.3, 10.7, 1.2, 7.9], liens: [] },
      bloquant: { boite: [9.3, 0, 7.3, 9.9, 1.2, 9.5],  liens: [['N2', 'N3']] } } },
    'porte-escalier': { depart: 'fermee', duree: 2, etats: {
      fermee:  { boite: [36.5, 0, 24.65, 37.9, 2.2, 24.85], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'porte-ascenseur': { depart: 'fermee', duree: 3, etats: {
      fermee:  { boite: [-0.25, 0, 22.8, -0.05, 2.2, 24.2], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'porte-vestiaire': { depart: 'ouverte', duree: 0.4, etats: {
      ouverte: { boite: null, liens: [] },
      fermee:  { boite: [20, 0, 9.65, 21.6, 2.2, 9.85], liens: [['N4', 'V4']] } } },
    'jacques-chaussettes': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [17.6, 0, 22.3, 18.4, 1.7, 24.6], liens: [['S2', 'S3']] } } },
  },

  points: {
    // Chaufferie, douches, sanitaires
    H1: [3.8, 5.6],   H2: [2.6, 3],     H3: [3.4, 0.8],   H4: [8.8, 0.8],   H5: [8.8, 2.8],  H6: [8, 5.2],
    D1: [11.6, 2.5],  D2: [20.8, 2.1],  D3: [14.8, 5.4],  D4: [20.8, 5],
    P1: [23.6, 5],    P2: [25.8, 5.2],  P3: [26.5, 2.7],  P4: [34.2, 2.8],  P5: [34.2, 5.1],
    // Couloir nord
    N0: [1.2, 8.45],  N1: [2.8, 8.45],  N2: [3.8, 8.45],  N3: [14.8, 8.45], N4: [20.8, 8.45],
    N5: [25.8, 8.45], N6: [29.8, 8.45], N7: [34.5, 8.45],
    // Vestiaire, quatre allées du nord au sud
    V0: [1.1, 11.2],  V1: [2.8, 11.2],  V2: [9.5, 11.2],  V3: [18, 11.2],   V4: [20.8, 11.2], V5: [25.9, 11.2],
    V6: [1.1, 14.25], V7: [7, 14.25],   V8: [9.5, 14.25], V9: [15.5, 14.25],V10: [18, 14.25], V11: [25.9, 14.25],
    W1: [1.1, 17.65], W2: [7, 17.65],   W3: [8, 17.65],   W4: [15.5, 17.65],W5: [16.5, 17.65],W6: [25.9, 17.65], W7: [25.9, 18.8],
    X1: [1.1, 20.65], X2: [8, 20.65],   X3: [8.8, 20.65], X4: [16.5, 20.65],X5: [22.8, 20.65],X6: [25.9, 20.65],
    // Infirmerie, loge
    I1: [29.8, 11.3], I2: [34.3, 12.8], I3: [30.3, 14.6], L1: [28.4, 18.8], L2: [34.4, 18.3],
    // Couloirs sud et est
    S1: [1.2, 23.45], S2: [8.8, 23.45], S3: [22.8, 23.45],S4: [34.5, 23.45],
    E0: [37.2, 1],    E1: [37.2, 2.8],  E2: [37.2, 8.5],  E3: [37.2, 12.8], E4: [37.2, 18.3], E5: [37.2, 23.45],
  },
  liens: [
    ['H1','H2'],['H2','H3'],['H3','H4'],['H4','H5'],['H5','H6'],['H6','H1'],['H1','N2'],['H5','D1'],
    ['D1','D2'],['D1','D3'],['D3','D4'],['D2','D4'],['D3','N3'],['D4','P1'],
    ['P1','P2'],['P2','P3'],['P3','P4'],['P4','P5'],['P2','P5'],['P2','N5'],['P4','E1'],
    ['N0','N1'],['N1','N2'],['N2','N3'],['N3','N4'],['N4','N5'],['N5','N6'],['N6','N7'],['N7','E2'],
    ['N1','V1'],['N4','V4'],['N6','I1'],
    ['V0','V1'],['V1','V2'],['V2','V3'],['V3','V4'],['V4','V5'],
    ['V0','V6'],['V2','V8'],['V3','V10'],['V5','V11'],
    ['V6','V7'],['V7','V8'],['V8','V9'],['V9','V10'],['V10','V11'],
    ['V7','W2'],['V9','W4'],['V11','W6'],
    ['W1','W2'],['W2','W3'],['W3','W4'],['W4','W5'],['W5','W6'],['W6','W7'],['W7','X6'],['W7','L1'],
    ['W1','X1'],['W3','X2'],['W5','X4'],
    ['X1','X2'],['X2','X3'],['X3','X4'],['X4','X5'],['X5','X6'],['X3','S2'],['X5','S3'],
    ['I1','I2'],['I1','I3'],['I2','E3'],['L1','L2'],['L2','E4'],
    ['S1','S2'],['S2','S3'],['S3','S4'],['S4','E5'],
    ['E0','E1'],['E1','E2'],['E2','E3'],['E3','E4'],['E4','E5'],
  ],

  apparitions: {
    valentin: { position: [4, 23.45], yaw: -Math.PI / 2 },
    philippe: [
      { point: 'E0', porte: 'porte-technique', yaw: Math.PI },
      { point: 'N0', porte: 'porte-linge',     yaw: -Math.PI / 2 },
    ],
  },
  jacques: { 'jacques-chaussettes': { position: [18, 23.45], yaw: null, fuite: ['S3', 'S4', 'E4'] } },
  tirage: { evenements: 4, jacques: 'au-plus-un' },

  interactions: [
    { id: 'sifflet', type: 'objet', position: [13.5, 0.5, 24.3] },
    { id: 'plan', type: 'objet', position: [38.35, 1.5, 10.8], effets: [['indice', 'burette'], ['indice', 'courroie']] },
    { id: 'note-gardien', type: 'lire', position: [30.6, 0.85, 16.85], invite: 'Lire la note du gardien', drapeau: 'note',
      texte: 'CARNET DU GARDIEN. « Casier cabossé. Trois chiffres : le numéro du terrain, puis celui de mon vestiaire. Dedans, ma clé et mon badge. Philippe les cherche. Philippe ne sait pas compter jusqu’à la sortie. »' },
    { id: 'note-chaufferie', type: 'lire', position: [4.55, 1.5, 2.9], invite: 'Lire la consigne',
      texte: 'CONSIGNE. 1. Fermer la vapeur aux lavabos AVANT d’ouvrir la cuve. 2. Laisser tremper. 3. Ne pas rester à côté pendant que ça bouillonne : il entend.' },

    { id: 'casier-14', type: 'code', position: [3, 1.3, 15.45], code: '314', invite: 'E : cadran du casier 14. Tenir E : forcer',
      si: ['!drapeau:casier-14'],
      effets: [['drapeau', 'casier-14'], ['objet', 'cle-rouillee'], ['objet', 'badge'], ['dire', 'Une clé rouillée. Un badge à son nom, pas au tien.']],
      refus: 'Le cadran revient à zéro. Quelque chose rit, dans la tôle. C’est un ressort.',
      forcer: { tenir: 14, tenirPar: ['force', -1.2], bruit: [14, 2],
        effets: [['drapeau', 'casier-14'], ['objet', 'cle-rouillee'], ['dire', 'La porte cède. La clé tombe. Le badge reste pris dans la tôle tordue.']] } },
    { id: 'casier-12', type: 'action', position: [14, 1.3, 13.05], cas: [],
      refus: [[[], 'Casier 12, cabossé. À l’intérieur, un seul mot gravé : « ENCORE ».']] },
    { id: 'casier-17', type: 'action', position: [20, 1.3, 16.45], cas: [],
      refus: [[[], 'Casier 17, cabossé. Cabossé de l’intérieur.']] },

    // Solution 1 : l'escalier
    { id: 'vanne', type: 'action', position: [22.35, 1.1, 1.6], cas: [
      { si: ['!drapeau:vanne'], invite: 'Tenir E : fermer la vapeur', tenir: 8, tenirPar: ['force', -0.6], bruit: [8, 2],
        effets: [['drapeau', 'vanne'], ['vapeur', 'douches', false], ['dire', 'La vapeur retombe. On y voit mieux. Lui aussi.']] },
    ], refus: [] },
    { id: 'cuve', type: 'action', position: [1.65, 1.1, 1.1], cas: [
      { si: ['drapeau:trempee', '!drapeau:cle-reprise'], invite: 'Reprendre la clé', effets: [['drapeau', 'cle-reprise'], ['objet', 'cle-huilee']] },
      { si: ['drapeau:vanne', 'objet:burette', 'objet:cle-rouillee', '!moteur:trempage'], invite: 'Tenir E : plonger la clé dans l’huile chaude', tenir: 6,
        effets: [['perdre', 'burette'], ['perdre', 'cle-rouillee'], ['moteur', 'trempage']] },
    ], refus: [
      [['moteur:trempage'], 'La clé trempe. Pas encore.'],
      [['!drapeau:vanne'], 'Le couvercle brûle. Il faut d’abord couper la vapeur, aux sanitaires.'],
      [['!drapeau:cle-reprise'], 'Un bac vide et brûlant. Il faut de l’huile, et quelque chose à dérouiller.'],
    ] },
    { id: 'porte-escalier', type: 'action', position: [37.2, 1.2, 24.55], angle: 45, vue: 9, cas: [
      { si: ['objet:cle-huilee', '!drapeau:porte'], invite: 'Tenir E : forcer la serrure à la clé', tenir: 36, tenirPar: ['force', -2], bruit: [6, 1],
        effets: [['drapeau', 'porte'], ['solution', 'escalier'], ['obstacle', 'porte-escalier', 'ouverte', 2], ['bruit', 14], ['philippe-alerte']] },
    ], refus: [
      [['objet:cle-rouillee'], 'La clé entre. Elle ne tourne pas. Encore un tour et elle casse : il faut l’huiler.'],
      [['!drapeau:porte'], 'Serrure ancienne, rouillée à cœur. De l’autre côté, un courant d’air. La sortie existe.'],
    ] },

    // Solution 2 : l'ascenseur de service
    { id: 'treuil', type: 'action', position: [9.4, 1.1, 5.75], cas: [
      { si: ['objet:courroie'], invite: 'Tenir E : remonter la courroie du treuil', tenir: 10, bruit: [8, 2],
        effets: [['perdre', 'courroie'], ['drapeau', 'treuil'], ['lumiere', 'chaufferie', 2]] },
    ], refus: [[['!drapeau:treuil'], 'Le treuil de l’ascenseur. Sa courroie a disparu. Étiquette : « Empruntée. J. F. »']] },
    { id: 'relais', type: 'action', position: [35.65, 1.4, 5.6], cas: [
      { si: ['drapeau:treuil', '!drapeau:relais'], invite: 'Tenir E : réarmer le relais', tenir: 8, bruit: [6, 2],
        effets: [['drapeau', 'relais'], ['lumiere', 'sanitaires', 2], ['bruit', 14]] },
    ], refus: [[['!drapeau:treuil'], 'Relais de l’ascenseur. Il retombe aussitôt : le treuil ne répond pas.']] },
    { id: 'ascenseur', type: 'action', position: [0.05, 1.2, 24.35], angle: 45, vue: 9, cas: [
      { si: ['drapeau:relais', 'objet:badge', '!drapeau:porte'], invite: 'Passer le badge',
        effets: [['drapeau', 'porte'], ['solution', 'ascenseur'], ['moteur', 'ascenseur'], ['annonce', 'ascenseur'], ['philippe-alerte']] },
    ], refus: [
      [['drapeau:relais', '!drapeau:porte'], 'Le lecteur attend un badge.'],
      [['!drapeau:porte'], 'L’ascenseur de service. Le voyant clignote, puis renonce. Pas de treuil, pas de cabine.'],
    ] },

    { id: 'chariot', type: 'action', rayon: 3, angle: 180, mobile: 'chariot',
      positions: { repos: [9.6, 0.9, 7.9], bloquant: [9.6, 0.9, 8.4] }, cas: [
        { si: ['mobile:chariot=repos'],    invite: 'Tourner le chariot en travers', effets: [['obstacle', 'chariot', 'bloquant']] },
        { si: ['mobile:chariot=bloquant'], invite: 'Ranger le chariot', effets: [['obstacle', 'chariot', 'repos']] },
      ] },
  ],

  emplacements: {
    'burette': [
      { id: 'pharmacie', position: [34.3, 1.2, 15.05], nom: 'dans l’armoire de l’infirmerie' },
      { id: 'bureau',    position: [31.7, 0.85, 16.85], nom: 'sur le bureau du gardien' },
    ],
    'courroie': [
      { id: 'lavabos',   position: [30.8, 0.95, 6.35],  nom: 'au bord des lavabos' },
      { id: 'lit-camp',  position: [29.7, 0.55, 20.75], nom: 'sur le lit de camp du gardien' },
    ],
  },

  moteurs: {
    trempage: { duree: 25, bruitDepart: 8, bruit: [9, 5], texte: 'La clé trempe. Ça bouillonne, et ça s’entend. Éloigne-toi.', fin: [['drapeau', 'trempee'], ['dire', 'Le bouillonnement s’arrête. La clé est prête.']] },
    ascenseur: { duree: 62, bruitDepart: 18, bruit: [12, 8], texte: 'La cabine remonte de quelque part. Lentement.', fin: [['obstacle', 'porte-ascenseur', 'ouverte', 2], ['lumiere', 'cabine', 1], ['bruit', 14]] },
  },

  objectifs: [
    { groupe: 'a', si: ['mobile:porte-escalier=ouverte'], texte: 'L’escalier est ouvert. Monte.' },
    { groupe: 'a', si: ['mobile:porte-ascenseur=ouverte'], texte: 'L’ascenseur est là, à l’ouest du couloir sud. Cours.' },
    { groupe: 'a', si: ['moteur:ascenseur'], texte: 'L’ascenseur arrive. Survis jusque-là.' },
    { groupe: 'a', si: ['objet:cle-huilee'], texte: 'Ouvre la porte de l’escalier, au bout du couloir est.' },
    { groupe: 'a', si: ['drapeau:trempee'], texte: 'Reprends la clé dans la cuve, à la chaufferie.' },
    { groupe: 'a', si: ['moteur:trempage'], texte: 'La clé trempe. Cache-toi, puis reviens.' },
    { groupe: 'a', si: ['!drapeau:casier-14', 'drapeau:note'], texte: 'Ouvre le casier 14 : le numéro du terrain, puis celui du vestiaire.' },
    { groupe: 'a', si: ['!drapeau:casier-14'], texte: 'Trouve la clé du gardien. Il la cachait dans un casier cabossé.' },
    { groupe: 'b', si: ['objet:cle-rouillee', '!drapeau:vanne'], texte: 'Escalier : coupe la vapeur aux sanitaires, puis huile la clé à la cuve.' },
    { groupe: 'b', si: ['objet:cle-rouillee', '!objet:burette'], texte: 'Escalier : trouve une burette d’huile.' },
    { groupe: 'b', si: ['objet:cle-rouillee', 'objet:burette'], texte: 'Escalier : plonge la clé dans la cuve, à la chaufferie.' },
    { groupe: 'c', si: ['objet:badge', '!drapeau:treuil', '!drapeau:porte', '!objet:courroie'], texte: 'Ou l’ascenseur : trouve la courroie du treuil.' },
    { groupe: 'c', si: ['objet:badge', '!drapeau:treuil', '!drapeau:porte'], texte: 'Ou l’ascenseur : monte la courroie sur le treuil, à la chaufferie.' },
    { groupe: 'c', si: ['objet:badge', '!drapeau:relais', '!drapeau:porte'], texte: 'Ou l’ascenseur : réarme le relais, au bout des sanitaires.' },
    { groupe: 'c', si: ['objet:badge', 'drapeau:relais', '!drapeau:porte'], texte: 'Ou l’ascenseur : passe le badge.' },
  ],
  sorties: [
    { id: 'escalier',  rect: [36, 25.8, 38.4, 28],     si: ['mobile:porte-escalier=ouverte'] },
    { id: 'ascenseur', rect: [-2.4, 22.4, -1, 24.5],   si: ['mobile:porte-ascenseur=ouverte'] },
  ],

  evenements: {
    'lavabos':             { rect: [28, 4.2, 33.5, 6.1],      objet: [30, 1, 6.6] },
    'pharmacie':           { rect: [32.8, 11.6, 35.6, 15],    objet: [34.9, 1.3, 15.05] },
    'magnetophone':        { rect: [30, 17, 33.5, 19.7],      objet: [32.1, 0.95, 20.2] },
    'chaudiere':           { rect: [2.4, 4.3, 8, 6.9],        objet: [6.1, 1.4, 4.25] },
    'registre':            { rect: [15.5, 10, 20, 12],        objet: [17.5, 1.6, 9.95] },
    'casier-qui-tape':     { rect: [11, 19.9, 15.4, 21.4],    objet: [13, 1.2, 19.85] },
    'jacques-chaussettes': { rect: [14.8, 22.4, 21.2, 24.5],  objet: null },
  },

  cachettes: [
    { id: 'casier-1n',  nom: 'le casier',            position: [14, 1.2, 12.05],   dedans: [14, 12.45],   sortie: [14, 11.3],   yaw: 0 },
    { id: 'casier-1s',  nom: 'le casier',            position: [5, 1.2, 13.05],    dedans: [5, 12.6],     sortie: [5, 13.8],    yaw: Math.PI },
    { id: 'casier-2n',  nom: 'le casier',            position: [22, 1.2, 15.45],   dedans: [22, 15.95],   sortie: [22, 14.7],   yaw: 0 },
    { id: 'casier-2s',  nom: 'le casier',            position: [11, 1.2, 16.45],   dedans: [11, 16],      sortie: [11, 17.2],   yaw: Math.PI },
    { id: 'casier-3n',  nom: 'le casier',            position: [4.6, 1.2, 18.85],  dedans: [4.6, 19.3],   sortie: [4.6, 18.1],  yaw: 0 },
    { id: 'casier-3s',  nom: 'le casier',            position: [21, 1.2, 19.85],   dedans: [21, 19.4],    sortie: [21, 20.55],  yaw: Math.PI },
    { id: 'balais',     nom: 'le placard à balais',  position: [27.5, 1.2, 1.65],  dedans: [27.5, 0.9],   sortie: [27.5, 2.3],  yaw: Math.PI },
    { id: 'loge',       nom: 'l’armoire du gardien', position: [34.4, 1.2, 21.25], dedans: [34.4, 21.65], sortie: [34.4, 20.6], yaw: 0 },
  ],
  // Voir ou être vu à travers ce rectangle : 4 m au plus.
  vapeurs: [{ id: 'douches', rect: [10.3, 0, 22, 7], portee: 4, actif: true }],

  ilots: [
    { zone: 'couloir-sud',  position: [4, 2.7, 24.4],     rayon: 3,   couleur: '#F49A3C' }, // départ
    { zone: 'couloir-sud',  position: [22.8, 2.7, 22.5],  rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'vestiaire',    position: [2.8, 2.6, 10.1],   rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'vestiaire',    position: [15.5, 3.1, 14.5],  rayon: 3,   couleur: '#FFE8BD' },
    { zone: 'vestiaire',    position: [25.9, 2.6, 18.8],  rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir-nord', position: [14.8, 2.7, 9.4],   rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir-nord', position: [29.8, 2.7, 7.5],   rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'chaufferie',   position: [6.1, 0.8, 4.6],    rayon: 3,   couleur: '#A83225' }, // foyer de la chaudière
    { zone: 'sanitaires',   position: [30.8, 2.2, 6.8],   rayon: 3,   couleur: '#FFE8BD' },
    { zone: 'infirmerie',   position: [33, 1.3, 10.3],    rayon: 2.5, couleur: '#FFE8BD' },
    { zone: 'loge',         position: [31, 1.4, 16.4],    rayon: 2.5, couleur: '#F49A3C' }, // lampe de bureau
    { zone: 'couloir-est',  position: [37.2, 2.7, 0.3],   rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir-est',  position: [37.2, 2.5, 24.4],  rayon: 3,   couleur: '#A83225' },
    { zone: 'escalier',     position: [37.2, 2.6, 26.5],  rayon: 3,   couleur: '#FFE8BD' },
    { zone: 'cabine',       position: [-1.3, 2.3, 23.45], rayon: 2.5, couleur: '#FFE8BD' },
  ],
  interrupteurs: [{ point: 'V4', zone: 'vestiaire' }, { point: 'N3', zone: 'couloir-nord' }, { point: 'E4', zone: 'couloir-est' }, { point: 'L1', zone: 'loge' }, { point: 'S3', zone: 'couloir-sud' }],

  incidents: {
    ballon: [{ de: [22.8, 23.45], a: [8.8, 23.45] }, { de: [25.8, 8.45], a: [14.8, 8.45] }, { de: [15.5, 17.65], a: [8, 17.65] }],
    silhouette: [[34.5, 23.45], [37.2, 1], [1.2, 8.45], [25.9, 14.25], [1.1, 17.65], [34.4, 18.3]],
    casier: [[6, 1.2, 13.05], [16, 1.2, 12.05], [12, 1.2, 16.45], [18, 1.2, 19.85], [5, 1.2, 18.85], [22, 1.2, 13.05]],
    porte: [{ mobile: 'porte-vestiaire', position: [20.8, 1.1, 9.75] }],
    telephone: [[32, 0.95, 16.3]],
    vapeur: [[14.8, 8.45], [25.8, 8.45], [37.2, 5.5]],
  },
  tableaux: [
    { position: [18, 2.7, 9.95], face: '+z', taille: [1.6, 0.6] },
    { position: [38.35, 2.4, 18.3], face: '-x', taille: [1.4, 0.5] },
  ],
  panneaux: [
    { texte: 'VESTIAIRE 14', position: [2.8, 2.5, 9.58], face: '-z' },
    { texte: 'VESTIAIRE 14', position: [8.8, 2.5, 22.32], face: '+z' },
    { texte: 'TERRAIN 3, UN ÉTAGE PLUS BAS', position: [4, 2.5, 24.58], face: '-z' },
    { texte: 'CHAUFFERIE', position: [3.8, 2.5, 7.32], face: '+z' },
    { texte: 'DOUCHES (FERMÉES DEPUIS 1974)', position: [14.8, 2.5, 7.32], face: '+z' },
    { texte: 'INFIRMERIE', position: [29.8, 2.5, 9.58], face: '-z' },
    { texte: 'GARDIEN', position: [36.02, 2.5, 18.3], face: '+x' },
    { texte: 'ESCALIER DE SERVICE', position: [37.2, 2.6, 24.58], face: '-z' },
    { texte: 'ASCENSEUR DE SERVICE', position: [0.02, 2.6, 23.5], face: '+x' },
    { texte: '12', position: [14, 1.7, 13.02], face: '+z' },
    { texte: '14', position: [3, 1.7, 15.48], face: '-z' },
    { texte: '17', position: [20, 1.7, 16.42], face: '+z' },
  ],
  poses: [
    { id: 'casiers-noir', position: [7, 17.65], yaw: -Math.PI / 2, noir: true },
    { id: 'casiers-ilot', position: [18, 14.25], yaw: Math.PI / 2, noir: false },
    { id: 'douches-noir', position: [20.8, 5], yaw: Math.PI / 2, noir: true },
  ],
};

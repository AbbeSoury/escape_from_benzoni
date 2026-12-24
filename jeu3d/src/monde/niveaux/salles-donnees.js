// Données pures des salles (-1). Format : docs/studio/briefs/v1-commun.md, C3.
export const SALLES = {
  id: 'salles', niveau: -1, titre: 'LES SALLES',
  zones: [
    { id: 'musculation',     nom: 'en salle de musculation',   rect: [0, 0, 16, 11],            hauteur: 3.6, lumiere: 1, sol: 'vinyle' },
    { id: 'reserve',         nom: 'dans la réserve',           rect: [16.3, 0, 24, 6],          hauteur: 3,   lumiere: 0, sol: 'beton' },
    { id: 'bureau',          nom: 'dans le bureau des profs',  rect: [24.3, 0, 33, 6],          hauteur: 3,   lumiere: 1, sol: 'vinyle' },
    { id: 'technique',       nom: 'dans le local technique',   rect: [33.3, 0, 40, 6],          hauteur: 3,   lumiere: 1, sol: 'metal' },
    { id: 'couloir-nord',    nom: 'dans le couloir nord',      rect: [16.3, 6.3, 40, 8.5],      hauteur: 2.8, lumiere: 1, sol: 'beton' },
    { id: 'dedale',          nom: 'dans le dédale',            rect: [0, 11.3, 16, 18],         hauteur: 2.6, lumiere: 0, sol: 'beton' },
    { id: 'danse',           nom: 'dans la salle aux miroirs', rect: [16.3, 8.8, 33, 18],       hauteur: 3.6, lumiere: 1, sol: 'parquet' },
    { id: 'couloir-est',     nom: 'dans le couloir est',       rect: [33.3, 8.8, 35.5, 18],     hauteur: 2.8, lumiere: 1, sol: 'beton' },
    { id: 'foyer',           nom: 'au foyer',                  rect: [35.8, 8.8, 40, 18],       hauteur: 3,   lumiere: 1, sol: 'vinyle' },
    { id: 'couloir-central', nom: 'dans le grand couloir',     rect: [0, 18.3, 40, 20.5],       hauteur: 2.8, lumiere: 1, sol: 'beton' },
    { id: 'escalier',        nom: 'dans l’escalier',           rect: [-3.3, 18.3, -0.3, 20.5],  hauteur: 3,   lumiere: 1, sol: 'beton' },
  ],

  murs: [
    { id: 'nord',         boite: [-0.3, 0, -0.3, 40.3, 3.6, 0] },
    { id: 'est',          boite: [40, 0, 0, 40.3, 3.6, 20.8] },
    { id: 'sud',          boite: [-0.3, 0, 20.5, 40, 3.6, 20.8] },
    { id: 'ouest-a',      boite: [-0.3, 0, 0, 0, 3.6, 18.7] },
    { id: 'ouest-b',      boite: [-0.3, 0, 20.1, 0, 3.6, 20.5] },
    { id: 'esc-nord',     boite: [-3.6, 0, 18, -0.3, 3.6, 18.3] },
    { id: 'esc-sud',      boite: [-3.6, 0, 20.5, -0.3, 3.6, 20.8] },
    { id: 'esc-ouest',    boite: [-3.6, 0, 18.3, -3.3, 3.6, 20.5] },
    // Musculation et dédale | reste (x = 16)
    { id: 'x16-a',        boite: [16, 0, 0, 16.3, 3.6, 2] },
    { id: 'x16-b',        boite: [16, 0, 3.6, 16.3, 3.6, 6.6] },
    { id: 'x16-c',        boite: [16, 0, 8.2, 16.3, 3.6, 14] },
    { id: 'x16-d',        boite: [16, 0, 15.6, 16.3, 3.6, 18] },
    // Musculation | dédale (z = 11)
    { id: 'z11-a',        boite: [0, 0, 11, 3, 3.6, 11.3] },
    { id: 'z11-b',        boite: [4.6, 0, 11, 12, 3.6, 11.3] },
    { id: 'z11-c',        boite: [13.6, 0, 11, 16, 3.6, 11.3] },
    // Pièces du nord | couloir nord (z = 6)
    { id: 'z6-a',         boite: [16.3, 0, 6, 19, 3.6, 6.3] },
    { id: 'z6-b',         boite: [20.6, 0, 6, 27, 3.6, 6.3] },
    { id: 'z6-c',         boite: [28.6, 0, 6, 36, 3.6, 6.3] },
    { id: 'z6-d',         boite: [37.6, 0, 6, 40, 3.6, 6.3] },
    { id: 'x24-a',        boite: [24, 0, 0, 24.3, 3.6, 3.8] },
    { id: 'x24-b',        boite: [24, 0, 5.4, 24.3, 3.6, 6] },
    { id: 'x33n-a',       boite: [33, 0, 0, 33.3, 3.6, 1] },
    { id: 'x33n-b',       boite: [33, 0, 2.6, 33.3, 3.6, 6] },
    // Couloir nord | danse, couloir est, foyer (z = 8,5)
    { id: 'z8-a',         boite: [16.3, 0, 8.5, 18, 3.6, 8.8] },
    { id: 'z8-b',         boite: [19.6, 0, 8.5, 33.6, 3.6, 8.8] },
    { id: 'z8-c',         boite: [35.2, 0, 8.5, 37, 3.6, 8.8] },
    { id: 'z8-d',         boite: [38.6, 0, 8.5, 40, 3.6, 8.8] },
    { id: 'x33s-a',       boite: [33, 0, 8.8, 33.3, 3.6, 14] },
    { id: 'x33s-b',       boite: [33, 0, 15.6, 33.3, 3.6, 18] },
    { id: 'x35-a',        boite: [35.5, 0, 8.8, 35.8, 3.6, 11] },
    { id: 'x35-b',        boite: [35.5, 0, 12.6, 35.8, 3.6, 18] },
    // Tout | grand couloir (z = 18)
    { id: 'z18-a',        boite: [0, 0, 18, 2.5, 3.6, 18.3] },
    { id: 'z18-b',        boite: [4.1, 0, 18, 11, 3.6, 18.3] },
    { id: 'z18-c',        boite: [12.6, 0, 18, 24, 3.6, 18.3] },
    { id: 'z18-d',        boite: [25.6, 0, 18, 33.6, 3.6, 18.3] },
    { id: 'z18-e',        boite: [35.2, 0, 18, 37, 3.6, 18.3] },
    { id: 'z18-f',        boite: [38.6, 0, 18, 40, 3.6, 18.3] },
  ],

  ouvertures: [
    { id: 'muscu-reserve',   axe: 'x', de: [16, 2],      a: [16, 3.6],    mur: [16, 16.3] },
    { id: 'muscu-couloir',   axe: 'x', de: [16, 6.6],    a: [16, 8.2],    mur: [16, 16.3] },
    { id: 'dedale-danse',    axe: 'x', de: [16, 14],     a: [16, 15.6],   mur: [16, 16.3] },
    { id: 'muscu-dedale-o',  axe: 'z', de: [3, 11],      a: [4.6, 11],    mur: [11, 11.3] },
    { id: 'muscu-dedale-e',  axe: 'z', de: [12, 11],     a: [13.6, 11],   mur: [11, 11.3] },
    { id: 'reserve-couloir', axe: 'z', de: [19, 6],      a: [20.6, 6],    mur: [6, 6.3] },
    { id: 'bureau-couloir',  axe: 'z', de: [27, 6],      a: [28.6, 6],    mur: [6, 6.3] },
    { id: 'tech-couloir',    axe: 'z', de: [36, 6],      a: [37.6, 6],    mur: [6, 6.3] },
    { id: 'reserve-bureau',  axe: 'x', de: [24, 3.8],    a: [24, 5.4],    mur: [24, 24.3] },
    { id: 'bureau-tech',     axe: 'x', de: [33, 1],      a: [33, 2.6],    mur: [33, 33.3] },
    { id: 'danse-nord',      axe: 'z', de: [18, 8.5],    a: [19.6, 8.5],  mur: [8.5, 8.8] },
    { id: 'est-nord',        axe: 'z', de: [33.6, 8.5],  a: [35.2, 8.5],  mur: [8.5, 8.8] },
    { id: 'foyer-nord',      axe: 'z', de: [37, 8.5],    a: [38.6, 8.5],  mur: [8.5, 8.8] },
    { id: 'danse-est',       axe: 'x', de: [33, 14],     a: [33, 15.6],   mur: [33, 33.3] },
    { id: 'foyer-ouest',     axe: 'x', de: [35.5, 11],   a: [35.5, 12.6], mur: [35.5, 35.8] },
    { id: 'dedale-sud-o',    axe: 'z', de: [2.5, 18],    a: [4.1, 18],    mur: [18, 18.3] },
    { id: 'dedale-sud-e',    axe: 'z', de: [11, 18],     a: [12.6, 18],   mur: [18, 18.3] },
    { id: 'danse-sud',       axe: 'z', de: [24, 18],     a: [25.6, 18],   mur: [18, 18.3] },
    { id: 'est-sud',         axe: 'z', de: [33.6, 18],   a: [35.2, 18],   mur: [18, 18.3] },
    { id: 'foyer-sud',       axe: 'z', de: [37, 18],     a: [38.6, 18],   mur: [18, 18.3] },
    { id: 'porte-sortie',    axe: 'x', de: [0, 18.7],    a: [0, 20.1],    mur: [-0.3, 0] },
  ],
  portesFixes: [
    { id: 'arrivee-vestiaires', position: [40, 0, 19.4], versSalle: [-1, 0] },
    { id: 'porte-direction',    position: [40, 0, 7.4],  versSalle: [-1, 0] },
    { id: 'porte-atelier',      position: [0, 0, 17.25], versSalle: [1, 0] },
  ],

  obstacles: [
    // Musculation
    { id: 'tour-poulies',   boite: [2, 0, 2, 4, 2.2, 3.4], vue: false },
    { id: 'banc-muscu',     boite: [6.5, 0, 1.5, 8.5, 1.2, 3.2] },
    { id: 'cage-squat',     boite: [10.5, 0, 1.2, 12.5, 2.2, 2.8], vue: false },
    { id: 'rack-halteres',  boite: [0, 0, 6, 0.7, 1, 9.2] },
    { id: 'velos',          boite: [5, 0, 6.2, 8.4, 1.2, 7.6] },
    { id: 'presse',         boite: [10.4, 0, 6, 12.8, 1.6, 7.8] },
    { id: 'armoire-muscu',  boite: [5.4, 0, 10.2, 7.2, 2, 11] },
    // Réserve
    { id: 'etagere-reserve', boite: [18.8, 0, 1.5, 20.8, 2.2, 2.3] },
    { id: 'caisses',         boite: [22.8, 0, 0, 24, 1.4, 1.4] },
    // Bureau des profs
    { id: 'grand-bureau',   boite: [27.4, 0, 1.8, 30.6, 0.8, 3.2] },
    { id: 'classeurs',      boite: [24.3, 0, 0, 26.6, 1.6, 0.7] },
    { id: 'photocopieuse',  boite: [31.4, 0, 5, 32.8, 1.2, 6] },
    // Local technique
    { id: 'armoire-elec',   boite: [38.8, 0, 1.5, 40, 2.2, 4] },
    { id: 'groupe',         boite: [33.3, 0, 4.2, 35, 1.8, 6] },
    // Couloir nord
    { id: 'placard-nord',   boite: [30, 0, 7.9, 31.6, 2, 8.5] },
    // Dédale : cages de matériel
    { id: 'cage-a1', boite: [1.6, 0, 12.9, 6.4, 2.4, 14],     genre: 'cage' },
    { id: 'cage-a2', boite: [8, 0, 12.9, 14.4, 2.4, 14],      genre: 'cage' },
    { id: 'cage-b1', boite: [0, 0, 15.6, 4.6, 2.4, 16.5],     genre: 'cage' },
    { id: 'cage-b2', boite: [6.2, 0, 15.6, 10, 2.4, 16.5],    genre: 'cage' },
    { id: 'cage-b3', boite: [11.6, 0, 15.6, 14.4, 2.4, 16.5], genre: 'cage' },
    // Salle aux miroirs
    { id: 'armoire-danse', boite: [20, 0, 8.8, 21.6, 2, 9.5] },
    { id: 'barre',         boite: [24, 0, 8.8, 31, 1.1, 9.2] },
    { id: 'miroir-a',      boite: [21, 0, 11.5, 21.2, 2.2, 14],   genre: 'miroir' },
    { id: 'miroir-b',      boite: [25.5, 0, 11.6, 25.7, 2.2, 14.4], genre: 'miroir' },
    { id: 'miroir-c',      boite: [29, 0, 11.6, 29.2, 2.2, 13.6], genre: 'miroir' },
    { id: 'piano',         boite: [30.6, 0, 16.2, 32.4, 1.4, 17.6] },
    // Foyer
    { id: 'vitrine',     boite: [39.3, 0, 10, 40, 2, 13] },
    { id: 'canape',      boite: [35.8, 0, 13.6, 36.6, 0.8, 16] },
    { id: 'table-foyer', boite: [38.4, 0, 14, 39.6, 0.8, 15.4] },
    // Grand couloir
    { id: 'banc-couloir', boite: [16, 0, 20.1, 19, 0.45, 20.5] },
  ],

  mobiles: {
    'chariot': { depart: 'repos', duree: 0.8, etats: {
      repos:    { boite: [7, 0, 18.3, 9.2, 1.3, 18.9],   liens: [] },
      bloquant: { boite: [7.8, 0, 18.3, 8.4, 1.3, 20.5], liens: [['U1', 'U2']] } } },
    'porte-sortie': { depart: 'fermee', duree: 2, etats: {
      fermee:  { boite: [-0.25, 0, 18.7, -0.05, 2.2, 20.1], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'porte-danse': { depart: 'ouverte', duree: 0.4, etats: {
      ouverte: { boite: null, liens: [] },
      fermee:  { boite: [33.05, 0, 14, 33.25, 2.2, 15.6], liens: [['J6', 'Y2']] } } },
    'jacques-halteres': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [23.2, 0, 6.3, 24, 1.7, 8.5], liens: [['K3', 'K4']] } } },
  },

  points: {
    // Musculation
    M1: [3.8, 9.6],   M2: [12.8, 9.6],  M3: [14.4, 7.4],  M4: [14.4, 2.8],  M5: [9.5, 4.7],
    M6: [5.2, 4.7],   M7: [1.2, 4.7],   M8: [9.4, 9.6],   M9: [5.2, 1],     M10: [1, 1],
    // Réserve, bureau, local technique
    Q1: [17.5, 2.8],  Q2: [19.8, 4.4],  Q3: [22.9, 4.6],  Q4: [17.6, 0.7],  Q5: [21.8, 0.75],
    F1: [25.6, 4.6],  F2: [27.8, 4.7],  F3: [31.7, 3.9],  F4: [31.7, 1.8],  F5: [26, 1.4],    F6: [30.8, 0.9],
    Z1: [34.6, 1.8],  Z2: [36.8, 2.6],  Z3: [36.8, 4.6],
    // Couloir nord
    K1: [17.5, 7.4],  K2: [18.8, 7.4],  K3: [19.8, 7.4],  K4: [27.8, 7.4],  K5: [34.4, 7.4],  K6: [36.8, 7.4],  K7: [37.8, 7.4], K8: [39, 7.4],
    // Dédale
    G1: [0.8, 12.1],  G2: [3.8, 12.1],  G3: [7.2, 12.1],  G4: [12.8, 12.1], G5: [15.2, 12.1],
    G6: [0.8, 14.8],  G7: [5.4, 14.8],  G8: [7.2, 14.8],  G9: [10.8, 14.8], G10: [15.2, 14.8],
    G11: [1, 17.25],  G12: [3.3, 17.25],G13: [5.4, 17.25],G14: [10.8, 17.25],G15: [11.8, 17.25],G16: [15.2, 17.25],
    // Salle aux miroirs
    J1: [18.8, 10.4], J2: [17.6, 14.8], J3: [23.3, 10.4], J4: [24.8, 16.4], J5: [23.3, 15.4],
    J6: [31.4, 14.8], J7: [31.2, 10.4], J8: [27.3, 10.4], J9: [27.3, 15.8],
    // Couloir est, foyer, grand couloir
    Y1: [34.4, 11.8], Y2: [34.4, 14.8], O1: [37.8, 10],   O2: [37.2, 11.8], O3: [37.5, 16.6],
    U0: [1.2, 19.4],  U1: [3.3, 19.4],  U2: [11.8, 19.4], U3: [24.8, 19.4], U4: [34.4, 19.4], U5: [37.8, 19.4],
  },
  liens: [
    ['M1','M8'],['M8','M2'],['M2','M3'],['M3','M4'],['M4','M5'],['M5','M6'],['M6','M7'],['M7','M1'],['M5','M8'],
    ['M7','M10'],['M10','M9'],['M9','M6'],['M4','Q1'],['M3','K1'],['M1','G2'],['M2','G4'],
    ['Q1','Q2'],['Q2','Q3'],['Q1','Q4'],['Q4','Q5'],['Q5','Q3'],['Q2','K3'],['Q3','F1'],
    ['F1','F2'],['F2','F3'],['F3','F4'],['F1','F5'],['F5','F6'],['F6','F4'],['F2','K4'],['F4','Z1'],
    ['Z1','Z2'],['Z2','Z3'],['Z3','K6'],
    ['K1','K2'],['K2','K3'],['K3','K4'],['K4','K5'],['K5','K6'],['K6','K7'],['K7','K8'],
    ['K2','J1'],['K5','Y1'],['K7','O1'],
    ['G1','G2'],['G2','G3'],['G3','G4'],['G4','G5'],['G1','G6'],['G3','G8'],['G5','G10'],
    ['G6','G7'],['G7','G8'],['G8','G9'],['G9','G10'],['G7','G13'],['G9','G14'],['G10','G16'],
    ['G11','G12'],['G12','G13'],['G13','G14'],['G14','G15'],['G15','G16'],['G12','U1'],['G15','U2'],['G10','J2'],
    ['J1','J2'],['J1','J3'],['J3','J8'],['J8','J7'],['J7','J6'],['J2','J5'],['J3','J5'],['J5','J4'],
    ['J4','J9'],['J9','J6'],['J8','J9'],['J4','U3'],['J6','Y2'],
    ['Y1','Y2'],['Y2','U4'],['Y1','O2'],['O1','O2'],['O2','O3'],['O3','U5'],
    ['U0','U1'],['U1','U2'],['U2','U3'],['U3','U4'],['U4','U5'],
  ],

  apparitions: {
    valentin: { position: [38.9, 19.4], yaw: Math.PI / 2 }, // face à la sortie, 39 m plus loin
    philippe: [
      { point: 'K8',  porte: 'porte-direction', yaw: Math.PI / 2 },
      { point: 'G11', porte: 'porte-atelier',   yaw: -Math.PI / 2 },
    ],
  },
  jacques: { 'jacques-halteres': { position: [23.6, 7.4], yaw: null, fuite: ['K4', 'K5', 'K6'] } },
  tirage: { evenements: 4, jacques: 'au-plus-un' },

  interactions: [
    { id: 'sifflet', type: 'objet', position: [18, 0.5, 20.2] },
    { id: 'gourde',  type: 'objet', position: [38.95, 0.85, 14.1] },
    { id: 'plan-evacuation', type: 'objet', position: [32.95, 1.5, 3.6],
      effets: [['drapeau', 'note'], ['indice', 'fusible-alarme'], ['indice', 'cisaille'], ['indice', 'gants'],
        ['dire', 'Plan d’évacuation. Au dos, au feutre : « Clavier de secours : l’année de notre seule victoire. »']] },
    { id: 'photo-1978', type: 'lire', position: [24.35, 1.5, 2.6], invite: 'Regarder la photo',
      texte: 'FINALE DÉPARTEMENTALE DE HANDBALL, 1978. Notre seule victoire. Onze joueurs sourient. Au dos, onze prénoms. Et onze croix rouges, plus récentes.' },

    // Solution 1 : rallumer le clavier. Bruyant, éclairé.
    // Solution 2 : couper tout. Silencieux, noir.
    { id: 'armoire-elec', type: 'action', position: [38.75, 1.4, 2.7], cas: [
      { si: ['objet:fusible-alarme', '!drapeau:noir', '!drapeau:clavier'], invite: 'Tenir E : poser le fusible du clavier', tenir: 8, bruit: [6, 2],
        effets: [['perdre', 'fusible-alarme'], ['drapeau', 'clavier'], ['drapeau', 'courant'], ['lumiere', 'couloir-nord', 2], ['lumiere', 'musculation', 2], ['bruit', 14], ['annonce', 'alarme']] },
      { si: ['objet:cisaille', 'objet:gants', '!drapeau:noir', '!drapeau:alarme'], invite: 'Tenir E : sectionner le câble principal', tenir: 15, tenirPar: ['sangFroid', -0.6],
        effets: [['perdre', 'cisaille'], ['drapeau', 'noir'], ['!drapeau', 'courant'], ['lumiere', '*', 0], ['annonce', 'noir'], ['stress', 20]] },
    ], refus: [
      [['!drapeau:noir', '!drapeau:clavier', 'objet:cisaille'], 'Deux mille volts et des mains nues. Il te faut des gants isolants.'],
      [['!drapeau:noir', '!drapeau:clavier'], 'L’armoire de l’étage. Un fusible manque au circuit du clavier. Le câble principal, lui, ne tient qu’à une gaine.'],
    ] },
    { id: 'boitier-alarme', type: 'action', position: [0.05, 1.4, 1.6], cas: [
      { si: ['drapeau:clavier', '!drapeau:alarme', '!drapeau:noir'], invite: 'Tenir E : neutraliser l’alarme', tenir: 12, tenirPar: ['agilite', -0.8], bruit: [5, 2],
        effets: [['drapeau', 'alarme'], ['dire', 'L’alarme s’étrangle. Le clavier de la sortie passe à l’orange.']] },
    ], refus: [[['!drapeau:clavier', '!drapeau:noir'], 'Boîtier d’alarme, hors tension. Tant qu’il l’est, le clavier de la sortie aussi.']] },
    { id: 'clavier', type: 'code', position: [0.05, 1.3, 18.5], code: '1978', invite: 'Composer le code de secours', vue: 9,
      si: ['drapeau:alarme', '!drapeau:verrou', '!drapeau:noir'],
      horsService: 'Le clavier reste sombre. Il lui faut du courant, puis une alarme neutralisée.',
      effets: [['drapeau', 'verrou'], ['solution', 'clavier'], ['moteur', 'verrou'], ['philippe-garde', 'U1'], ['annonce', 'verrou']],
      refus: 'Bip. Bip. BIP. Tout l’étage sait que tu t’es trompé.', bruitRefus: 12 },
    { id: 'batterie', type: 'action', position: [0.1, 1.2, 10.2], cas: [
      { si: ['drapeau:noir', '!drapeau:batterie'], invite: 'Tenir E : débrancher la batterie de secours', tenir: 20, tenirPar: ['force', -0.8], bruit: [5, 2],
        effets: [['drapeau', 'batterie'], ['solution', 'noir'], ['philippe-garde', 'U1'], ['annonce', 'verrou']] },
    ], refus: [[['!drapeau:noir'], 'Batterie de secours du verrou. Elle ne sert que si l’étage est coupé. Il ne l’est pas.']] },
    { id: 'porte-sortie', type: 'action', position: [0, 1.2, 19.4], angle: 45, vue: 12, cas: [
      { si: ['drapeau:batterie', '!drapeau:poussee'], invite: 'Tenir E : pousser la porte', tenir: 12, tenirPar: ['force', -1], bruit: [5, 1],
        effets: [['drapeau', 'poussee'], ['obstacle', 'porte-sortie', 'ouverte', 1], ['bruit', 12]] },
    ], refus: [
      [['moteur:verrou'], 'Le verrou grince. Il lâche prise, cran par cran.'],
      [['!drapeau:verrou', '!drapeau:batterie'], 'Verrou magnétique. L’escalier est derrière. Le rez-de-chaussée aussi. Rien ne bouge.'],
    ] },

    // Le dernier leurre, réutilisable : Philippe garde la porte, il faut l'en décoller.
    { id: 'interphone', type: 'action', position: [29, 0.95, 3.15], cas: [
      { si: ['poste:philippe'], invite: 'Tenir E : appeler Philippe en salle aux miroirs', tenir: 3, recharge: 30,
        effets: [['annonce', 'appel'], ['philippe-leurre', 'J7', 20]] },
    ], refus: [[[], 'Un interphone. Une touche par salle. Ce n’est pas encore le moment de lui parler.']] },
    { id: 'chariot', type: 'action', rayon: 3, angle: 180, mobile: 'chariot',
      positions: { repos: [8.1, 0.9, 18.9], bloquant: [8.1, 0.9, 19.4] }, cas: [
        { si: ['mobile:chariot=repos'],    invite: 'Renverser le chariot en travers', effets: [['obstacle', 'chariot', 'bloquant'], ['bruit', 10]] },
        { si: ['mobile:chariot=bloquant'], invite: 'Dégager le chariot', effets: [['obstacle', 'chariot', 'repos']] },
      ] },
  ],

  emplacements: {
    'fusible-alarme': [
      { id: 'etagere', position: [19.8, 1.1, 2.35],  nom: 'sur l’étagère de la réserve' },
      { id: 'banc',    position: [7.5, 1.25, 3.25],  nom: 'sur le banc de musculation' },
    ],
    'cisaille': [
      { id: 'classeurs', position: [25.5, 1.65, 0.75], nom: 'sur les classeurs du bureau des profs' },
      { id: 'caisses',   position: [22.75, 1, 0.7],    nom: 'derrière les caisses de la réserve' },
    ],
    'gants': [
      { id: 'rack',   position: [0.75, 1.05, 7.6],   nom: 'sur le rack à haltères, en musculation' },
      { id: 'dedale', position: [8, 1, 16.55],       nom: 'accrochés à une cage, au sud du dédale' },
    ],
  },

  moteurs: {
    verrou: { duree: 70, bruitDepart: 16, bruit: [8, 8], texte: 'Le verrou se désaimante. Philippe vient garder la porte.', fin: [['obstacle', 'porte-sortie', 'ouverte', 1], ['bruit', 12]] },
  },

  objectifs: [
    { groupe: 'a', si: ['mobile:porte-sortie=ouverte', 'garde:philippe'], texte: 'La porte est ouverte. Il est devant. Attire-le ailleurs : interphone du bureau, ou sifflet.' },
    { groupe: 'a', si: ['mobile:porte-sortie=ouverte'], texte: 'La porte est ouverte. Cours.' },
    { groupe: 'a', si: ['moteur:verrou'], texte: 'Le verrou cède lentement. Philippe garde la porte. Prépare de quoi l’éloigner.' },
    { groupe: 'a', si: ['drapeau:batterie'], texte: 'Éloigne Philippe de la porte, à l’interphone ou au sifflet. Puis pousse.' },
    { groupe: 'a', si: ['drapeau:noir'], texte: 'Tout est noir. Débranche la batterie de secours, en salle de musculation.' },
    { groupe: 'a', si: ['drapeau:alarme', 'drapeau:note'], texte: 'Compose le code à la sortie : l’année de la seule victoire du club.' },
    { groupe: 'a', si: ['drapeau:alarme'], texte: 'Trouve le code de secours. Le bureau des profs garde tout.' },
    { groupe: 'a', si: ['drapeau:clavier'], texte: 'Neutralise l’alarme : boîtier en salle de musculation.' },
    { groupe: 'a', si: ['!vu:porte-sortie'], texte: 'La sortie est au bout du grand couloir.' },
    { groupe: 'b', si: ['objet:fusible-alarme', '!drapeau:noir'], texte: 'Pose le fusible dans l’armoire du local technique.' },
    { groupe: 'b', si: ['vu:porte-sortie', '!drapeau:clavier', '!drapeau:noir'], texte: 'Rallume le clavier : trouve le fusible de l’alarme.' },
    { groupe: 'c', si: ['objet:cisaille', 'objet:gants', '!drapeau:noir', '!drapeau:alarme'], texte: 'Ou coupe le câble principal, au local technique.' },
    { groupe: 'c', si: ['vu:porte-sortie', '!drapeau:clavier', '!drapeau:noir'], texte: 'Ou coupe tout l’étage : il faut une cisaille et des gants isolants.' },
  ],
  sorties: [{ id: 'escalier', rect: [-3.3, 18.3, -1.2, 20.5], si: ['mobile:porte-sortie=ouverte'] }],

  evenements: {
    'velo':              { rect: [4.6, 7.7, 8.9, 10.1],     objet: [6.7, 1.3, 7.6] },
    'miroir':            { rect: [21.3, 10, 25.3, 14],      objet: [21.25, 1.4, 12.8] },
    'trophees':          { rect: [37, 9.2, 39.2, 13.2],     objet: [39.25, 1.3, 11.5] },
    'photocopieuse':     { rect: [30.4, 3.4, 32.9, 5],      objet: [32.1, 1.25, 5.2] },
    'survetements':      { rect: [6.5, 14, 11.4, 15.6],     objet: [9.4, 1.3, 14.05] },
    'compteur':          { rect: [35.2, 1, 38.6, 5.5],      objet: [35.05, 1.2, 5] },
    'jacques-halteres':  { rect: [20.4, 6.4, 26.8, 8.4],    objet: null },
  },

  cachettes: [
    { id: 'placard-nord',  nom: 'le placard',            position: [30.8, 1.2, 7.85],  dedans: [30.8, 8.2],  sortie: [30.8, 7.35], yaw: 0.9 },
    { id: 'cage-a',        nom: 'la cage à tapis',       position: [3, 1.2, 14.05],    dedans: [3, 13.5],    sortie: [3, 14.7],    yaw: Math.PI },
    { id: 'cage-b',        nom: 'la cage à tapis',       position: [13, 1.2, 15.55],   dedans: [13, 16],     sortie: [13, 14.9],   yaw: 0 },
    { id: 'armoire-muscu', nom: 'l’armoire à disques',   position: [6.3, 1.2, 10.15],  dedans: [6.3, 10.6],  sortie: [6.3, 9.7],   yaw: 0 },
    { id: 'armoire-danse', nom: 'l’armoire à cerceaux',  position: [20.8, 1.2, 9.55],  dedans: [20.8, 9.15], sortie: [20.8, 10.1], yaw: Math.PI },
  ],
  vapeurs: [],

  ilots: [
    { zone: 'couloir-central', position: [38.9, 2.6, 18.5],  rayon: 2.5, couleur: '#F49A3C' }, // départ
    { zone: 'couloir-central', position: [24.8, 2.6, 20.3],  rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir-central', position: [0.2, 2.5, 19.4],   rayon: 3,   couleur: '#75805B' }, // voyant vert de la sortie, visible du départ
    { zone: 'escalier',        position: [-1.8, 2.6, 19.4],  rayon: 3,   couleur: '#FFE8BD' },
    { zone: 'couloir-est',     position: [34.4, 2.6, 17.8],  rayon: 2.5, couleur: '#D95A24' },
    { zone: 'foyer',           position: [39.2, 1.6, 11.5],  rayon: 3,   couleur: '#FFE8BD' }, // vitrine
    { zone: 'danse',           position: [23.3, 3.2, 10],    rayon: 3,   couleur: '#F49A3C' },
    { zone: 'danse',           position: [31.4, 2.6, 17],    rayon: 2.5, couleur: '#D95A24' },
    { zone: 'couloir-nord',    position: [27.8, 2.6, 8.3],   rayon: 2.5, couleur: '#F49A3C' },
    { zone: 'bureau',          position: [29, 1.4, 2.5],     rayon: 3,   couleur: '#F49A3C' },
    { zone: 'technique',       position: [38.7, 2, 2.7],     rayon: 2.5, couleur: '#A83225' },
    { zone: 'musculation',     position: [14.4, 3, 7.4],     rayon: 3,   couleur: '#F49A3C' },
    { zone: 'musculation',     position: [1, 2.6, 1],        rayon: 2.5, couleur: '#A83225' }, // boîtier d'alarme
  ],
  interrupteurs: [{ point: 'J1', zone: 'danse' }, { point: 'M3', zone: 'musculation' }, { point: 'K4', zone: 'couloir-nord' }, { point: 'U3', zone: 'couloir-central' }, { point: 'F1', zone: 'bureau' }],

  incidents: {
    ballon: [{ de: [24.8, 19.4], a: [11.8, 19.4] }, { de: [34.4, 7.4], a: [27.8, 7.4] }, { de: [12.8, 9.6], a: [3.8, 9.6] }],
    silhouette: [[3.3, 19.4], [17.5, 7.4], [39, 7.4], [31.4, 14.8], [0.8, 14.8], [14.4, 2.8]],
    casier: [[30.8, 1.2, 7.85], [6.3, 1.2, 10.15], [20.8, 1.2, 9.55]],
    porte: [{ mobile: 'porte-danse', position: [33.15, 1.1, 14.8] }],
    telephone: [[29, 0.95, 2.5]],
    miroir: ['miroir-a', 'miroir-b', 'miroir-c'],
  },
  tableaux: [
    { position: [0.05, 2.8, 5], face: '+x', taille: [2.4, 0.8] },
    { position: [28, 2.8, 17.95], face: '-z', taille: [2.4, 0.8] },
    { position: [20, 2.4, 20.45], face: '-z', taille: [1.8, 0.5] },
  ],
  panneaux: [
    { texte: 'MUSCULATION', position: [16.32, 2.5, 7.4], face: '+x' },
    { texte: 'RÉSERVE', position: [19.8, 2.5, 6.32], face: '+z' },
    { texte: 'BUREAU DES PROFS', position: [27.8, 2.5, 6.32], face: '+z' },
    { texte: 'LOCAL TECHNIQUE', position: [36.8, 2.5, 6.32], face: '+z' },
    { texte: 'SALLE DE DANSE', position: [18.8, 2.5, 8.48], face: '-z' },
    { texte: 'FOYER', position: [37.8, 2.5, 18.32], face: '+z' },
    { texte: 'SORTIE', position: [0.02, 2.5, 19.4], face: '+x' },
  ],
  poses: [
    { id: 'dedale-noir', position: [7.2, 14.8], yaw: -Math.PI / 2, noir: true },
    { id: 'miroirs-ilot', position: [23.3, 13.5], yaw: 0, noir: false },
    { id: 'couloir-noir', position: [14, 19.4], yaw: Math.PI / 2, noir: true },
  ],
};

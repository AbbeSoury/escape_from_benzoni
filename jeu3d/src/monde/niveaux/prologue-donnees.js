// Données pures de l'introduction jouable, avant le -3. Format : docs/studio/briefs/v1-commun.md, C3. Intentions : v3-intro.md.
// `prologue` : Philippe n'arrive pas, aucun incident, rien ne compte au bilan.
export const PROLOGUE = {
  id: 'prologue', niveau: 'intro', prologue: true, titre: 'LE LOCAL DU COACH',
  zones: [
    { id: 'couloir',  nom: 'dans le couloir',    rect: [0, 0, 2.6, 12],       hauteur: 2.8, lumiere: 2, sol: 'vinyle' },
    { id: 'bureau',   nom: 'chez le coach',      rect: [2.9, 0, 9.5, 6],      hauteur: 2.8, lumiere: 1, sol: 'vinyle' },
    { id: 'reserve',  nom: 'derrière l’armoire', rect: [9.8, 0, 15.8, 6],     hauteur: 2.8, lumiere: 1, sol: 'beton' },
    { id: 'passage',  nom: 'dans le passage',    rect: [11, 6.3, 14.6, 10],   hauteur: 2.8, lumiere: 0, sol: 'beton' },
  ],

  murs: [
    { id: 'nord',      boite: [-0.3, 0, -0.3, 16.1, 2.8, 0] },
    { id: 'ouest',     boite: [-0.3, 0, 0, 0, 2.8, 12.3] },
    { id: 'sud',       boite: [0, 0, 12, 2.9, 2.8, 12.3] },
    { id: 'x2-a',      boite: [2.6, 0, 0, 2.9, 2.8, 2] },
    { id: 'x2-b',      boite: [2.6, 0, 3.6, 2.9, 2.8, 12] },
    { id: 'x9-a',      boite: [9.5, 0, 0, 9.8, 2.8, 2] },
    { id: 'x9-b',      boite: [9.5, 0, 3.6, 9.8, 2.8, 6] },
    { id: 'est',       boite: [15.8, 0, 0, 16.1, 2.8, 6.3] },
    { id: 'z6-a',      boite: [2.9, 0, 6, 12, 2.8, 6.3] },
    { id: 'z6-b',      boite: [13.6, 0, 6, 15.8, 2.8, 6.3] },
    { id: 'passage-o', boite: [10.7, 0, 6.3, 11, 2.8, 10.3] },
    { id: 'passage-e', boite: [14.6, 0, 6.3, 14.9, 2.8, 10.3] },
    { id: 'passage-s', boite: [11, 0, 10, 14.6, 2.8, 10.3] },
  ],
  ouvertures: [
    { id: 'couloir-bureau',  axe: 'x', de: [2.6, 2], a: [2.6, 3.6], mur: [2.6, 2.9] },
    { id: 'bureau-reserve',  axe: 'x', de: [9.5, 2], a: [9.5, 3.6], mur: [9.5, 9.8] },
    { id: 'reserve-passage', axe: 'z', de: [12, 6],  a: [13.6, 6],  mur: [6, 6.3] },
  ],
  portesFixes: [
    { id: 'sortie-club', position: [1.3, 0, 12],   versSalle: [0, -1] },
    { id: 'vers-terrain', position: [12.8, 0, 10], versSalle: [0, -1] },
  ],

  obstacles: [
    { id: 'bureau-coach',  boite: [5.1, 0, 3.7, 7.1, 0.8, 4.7] },
    { id: 'classeurs',     boite: [2.9, 0, 0, 4.7, 1.4, 0.6] },
    { id: 'places',        boite: [9.9, 0, 0, 15.7, 2.2, 0.5] },
    { id: 'table-carnet',  boite: [13.2, 0, 2.4, 14.6, 0.85, 3.3] },
  ],
  mobiles: {
    'armoire': { depart: 'fermee', duree: 2, etats: {
      fermee:  { boite: [9, 0, 1.9, 9.48, 2.25, 3.7],   liens: [['B2', 'D1']] },
      ouverte: { boite: [9, 0, 0.05, 9.48, 2.25, 1.85], liens: [] } } },
    'porte-terrain': { depart: 'fermee', duree: 0.8, etats: {
      fermee:  { boite: [12, 0, 6.05, 13.6, 2.2, 6.25], liens: [['D5', 'E1']] },
      ouverte: { boite: null, liens: [] } } },
  },

  points: {
    C1: [1.3, 10.6], C2: [1.3, 2.8], C3: [1.3, 0.8],
    B1: [3.9, 2.8], B2: [8.2, 2.8], B3: [8.2, 5.35], B4: [3.9, 5.35],
    D1: [10.6, 2.8], D2: [12.4, 1.45], D3: [15.2, 1.45], D4: [15.2, 4.2], D5: [12.6, 4.2],
    E1: [12.8, 8], E2: [12.8, 9.2],
  },
  liens: [
    ['C1', 'C2'], ['C2', 'C3'], ['C2', 'B1'], ['B1', 'B2'], ['B2', 'B3'], ['B3', 'B4'], ['B4', 'B1'], ['B2', 'D1'],
    ['D1', 'D2'], ['D2', 'D3'], ['D3', 'D4'], ['D4', 'D5'], ['D5', 'D1'], ['D5', 'E1'], ['E1', 'E2'],
  ],

  apparitions: {
    valentin: { position: [1.3, 10.6], yaw: 0 },
    philippe: [{ point: 'C3', porte: 'sortie-club', yaw: Math.PI }],
  },
  jacques: {},
  tirage: { evenements: 0, jacques: 'au-plus-un' },

  interactions: [
    { id: 'porte-club', type: 'action', position: [1.3, 1.2, 11.95], cas: [], refus: [
      [['drapeau:noir'], 'Fermée à clé. De l’extérieur. Il est entré par là, et il y tient.'],
      [[], 'La sortie du club. « Retirer sa fiche AVANT de partir. Merci. Philippe. » C’est souligné trois fois.'],
    ] },
    { id: 'fiche-coach', type: 'lire', position: [5.65, 0.84, 4.1], invite: 'Lire ta fiche', drapeau: 'fiche',
      texte: 'FICHE D’ADHÉRENT. Valentin, 27 ans. Numéro 12. Première séance : ce soir. Dernière séance : ce soir.' },
    { id: 'photo-equipe', type: 'lire', position: [6.6, 1.55, 0.05], invite: 'Regarder la photo', drapeau: 'photo',
      texte: 'Onze adhérents, bras croisés. Onze croix rouges, à la règle. Au bout du rang, il reste une place. Quelqu’un y a déjà tracé un cadre, à ta taille.' },
    { id: 'armoire', type: 'action', position: [8.98, 1.2, 2.8], cas: [
      { si: ['drapeau:fiche', '!drapeau:armoire'], invite: 'Tenir E : pousser l’armoire', tenir: 2.5,
        effets: [['drapeau', 'armoire'], ['obstacle', 'armoire', 'ouverte'], ['stress', 8], ['dire', 'Elle glisse sans un bruit. Elle a l’habitude.']] },
    ], refus: [[['!drapeau:fiche'], 'L’armoire du coach. Un courant d’air passe derrière. Ta fiche d’abord : elle est sur le bureau.']] },

    { id: 'places', type: 'lire', position: [14.95, 1.25, 0.55], invite: 'Regarder les places', drapeau: 'places',
      texte: 'Roger, Lucien, Marcel, René, Bernard, Yvon, Serge, Alain, Didier, Patrick, Gérard. Onze places, onze paires de chaussures, onze sifflets. La douzième est vide. L’étiquette est fraîche : VALENTIN.' },
    { id: 'coupures', type: 'lire', position: [10.9, 1.5, 5.95], invite: 'Lire les coupures de presse', drapeau: 'coupures',
      texte: 'ONZIÈME DISPARITION AU GYMNASE. « Toujours aucune piste », dit la police. Le coach Philippe a tenu à offrir le café aux enquêteurs. Dans la marge, au stylo rouge : « Ils ont pris DEUX sucres. »' },
    { id: 'carnet', type: 'lire', position: [13.65, 0.9, 2.75], invite: 'Lire le carnet', drapeau: 'carnet',
      texte: 'N° 1, Roger. A demandé une pause. Repose sous la ligne médiane. N° 7, Serge. A dit : « Je crois que j’ai fini. » Il a fini. N° 11, Gérard. A voulu résilier. Résilié. N° 12, Valentin. CE SOIR.' },
    { id: 'magneto', type: 'action', position: [14.2, 1, 2.85], cas: [
      { si: ['drapeau:carnet', '!drapeau:bande'], invite: 'Appuyer sur LECTURE', effets: [['drapeau', 'bande'], ['moteur', 'bande-1'], ['annonce', 'bande-1']] },
    ], refus: [
      [['!drapeau:carnet'], 'Un magnétophone. Une étiquette, de son écriture : « Voir carnet. »'],
      [['!drapeau:noir'], 'La bande tourne. Tu voudrais qu’elle s’arrête.'],
      [[], 'La bande est finie.'],
    ] },
    { id: 'porte-terrain', type: 'action', position: [12.8, 1.2, 6], cas: [], refus: [
      [['!mobile:porte-terrain=ouverte'], 'ACCÈS TERRAIN. Verrouillée. De ce côté, quelqu’un a beaucoup insisté sur la poignée. Onze fois, peut-être.'],
    ] },
  ],
  emplacements: {},

  // La bande, puis ce qu'elle déclenche. Chaque étape lance la suivante.
  // La coupure a une durée : sans elle, le câble serait sectionné et le couloir ne pourrait plus se rallumer.
  moteurs: {
    'bande-1': { duree: 6.5, bruitDepart: 0, bruit: [0, 99], fin: [['moteur', 'bande-2'], ['annonce', 'bande-2']] },
    'bande-2': { duree: 7, bruitDepart: 0, bruit: [0, 99], fin: [['moteur', 'bande-3'], ['annonce', 'bande-3']] },
    'bande-3': { duree: 8, bruitDepart: 0, bruit: [0, 99], fin: [['drapeau', 'noir'], ['lumiere', '*', 0, 600], ['stress', 15], ['dire', '[Tout s’éteint.]'], ['moteur', 'noir']] },
    'noir':    { duree: 3, bruitDepart: 0, bruit: [0, 99], fin: [['lumiere', 'couloir', 1], ['incident', 'silhouette'], ['annonce', 'derriere'], ['moteur', 'issue']] },
    'issue':   { duree: 5, bruitDepart: 0, bruit: [0, 99], fin: [['obstacle', 'porte-terrain', 'ouverte'], ['lumiere', 'passage', 1], ['annonce', 'issue']] },
  },

  objectifs: [
    { groupe: 'a', si: ['mobile:porte-terrain=ouverte'], texte: 'Une porte vient de s’ouvrir. Cours vers le terrain.' },
    { groupe: 'a', si: ['drapeau:noir'], texte: 'Il est là.' },
    { groupe: 'a', si: ['drapeau:bande'], texte: 'Écoute.' },
    { groupe: 'a', si: ['drapeau:carnet'], texte: 'Il y a une bande dans le magnétophone.' },
    { groupe: 'a', si: ['mobile:armoire=ouverte'], texte: 'Regarde ce qu’il cachait derrière. Un carnet est ouvert sur la table.' },
    { groupe: 'a', si: ['drapeau:fiche'], texte: 'Un courant d’air passe derrière l’armoire du coach. Pousse-la.' },
    { groupe: 'a', si: [], texte: 'Ta séance d’essai est finie. Récupère ta fiche chez le coach, et rentre chez toi.' },
  ],
  sorties: [{ id: 'terrain', rect: [11, 8.6, 14.6, 10], si: ['mobile:porte-terrain=ouverte'] }],

  evenements: {}, cachettes: [], vapeurs: [], interrupteurs: [], tableaux: [],
  ilots: [
    { zone: 'couloir', position: [0.4, 2.3, 2.8],   rayon: 3,   couleur: '#F49A3C' }, // il s'y tiendra, en ombre
    { zone: 'bureau',  position: [6.6, 1.25, 4.2],  rayon: 3.4, couleur: '#F49A3C' }, // lampe de bureau
    { zone: 'reserve', position: [13.9, 2, 2.85],   rayon: 3.2, couleur: '#D95A24' }, // suspension, au-dessus du carnet
    { zone: 'reserve', position: [11.4, 0.9, 0.4],  rayon: 2.4, couleur: '#F49A3C' }, // les bougies des places
    { zone: 'passage', position: [12.8, 2.5, 9.7],  rayon: 3,   couleur: '#75805B' },
  ],
  incidents: { silhouette: [[1.3, 2.8]] }, // dans l'axe des deux portes, vu depuis le magnétophone
  panneaux: [
    { texte: 'COACH', position: [2.58, 2.45, 2.8], face: '-x' },
    { texte: 'SORTIE', position: [1.3, 2.45, 11.98], face: '-z' },
    { texte: 'TERRAIN', position: [12.8, 2.5, 5.98], face: '-z' },
  ],
  poses: [
    { id: 'depart', position: [1.3, 10.6], yaw: 0, noir: false },
    { id: 'places', position: [12.4, 4.2], yaw: 0, noir: false },
  ],
};

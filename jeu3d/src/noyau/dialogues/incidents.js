// Incidents aléatoires, choisis par le metteur en scène (docs/studio/briefs/v1-commun.md, C8).
// intensite : 1 discret, 2 inquiétant, 3 fort.
// niveaux : absent = tous. lieu : liste de `donnees.incidents` où le placer, absent = autour du joueur.
// si : conditions sur la partie. psych : aucun effet de jeu, jamais un faux signe de Philippe proche.
// effets : ceux des dialogues, appliqués au début ; effetsFin : à la fin. [x] = position de l'incident.
// textes : un seul est tiré ; type 'annonce' = haut-parleur, 'son' = sous-titre entre crochets.
export const INCIDENTS = [
  { id: 'coupure', intensite: 3, duree: 8, stress: 12, poids: 1, max: 1,
    si: { philippe: ['ronde', 'absent'], distanceMin: 12, courant: false },
    effets: [['lumiere', '*', 0, 8]],
    type: 'son', textes: ['[Tout s’éteint.]'] },

  { id: 'coupure-zone', intensite: 2, duree: 20, stress: 6, poids: 2, max: 2,
    si: { zoneEclairee: true, distanceMin: 10 },
    effets: [['lumiere', 'ici', 0, 20]],
    type: 'son', textes: ['[Un disjoncteur saute.]', '[La veilleuse meurt.]'] },

  { id: 'ballon', intensite: 2, duree: 5, stress: 6, poids: 3, max: 2, lieu: 'ballon',
    si: { distanceLieu: [4, 16], ligneDeVue: true },
    effets: [], effetsFin: [['bruit', 8, 'x']],
    type: 'son', textes: ['[Un ballon roule. Personne ne l’a lancé.]'] },

  { id: 'casier-claque', intensite: 3, duree: 1, stress: 10, poids: 2, max: 2, lieu: 'casier',
    si: { distanceLieu: [4, 14], derriere: true },
    effets: [['bruit', 10, 'x']],
    type: 'son', textes: ['[Une porte de casier claque.]'] },

  // Disparaît dès que le joueur la fixe 0,6 s, s'approche à 7 m ou cligne : au plus 4 s.
  { id: 'silhouette', intensite: 3, duree: 4, stress: 14, poids: 2, max: 2, lieu: 'silhouette', psych: true,
    si: { distanceLieu: [10, 22], ligneDeVue: true, devant: true, distanceMin: 15 },
    effets: [], textes: [] },

  { id: 'localisation', intensite: 3, duree: 4, stress: 10, poids: 2, max: 2,
    si: { philippe: ['ronde', 'recherche'], distanceMin: 14, tempsMin: 60 },
    effets: [['philippe-zone', 8]], // il part vers un point de la zone, 8 s plus tard
    type: 'annonce', textes: ['« Valentin est {zone}. »', '« Mouvement {zone}. Merci, micro. »', '« Je répète : {zone}. »'] },

  { id: 'sifflet-lointain', intensite: 1, duree: 3, stress: 4, poids: 3, max: 3, psych: true,
    si: { distanceMin: 18 },
    effets: [], type: 'son', textes: ['[Un coup de sifflet, loin, trop long.]'] },

  { id: 'tuyau', intensite: 2, duree: 7, stress: 8, poids: 3, max: 2,
    si: { sansZone: ['grande-salle', 'danse', 'cabine'], distanceMin: 8 },
    effets: [], effetsFin: [['bruit', 7]], // six coups, chacun plus près ; le dernier est au-dessus du joueur
    type: 'son', textes: ['[Le tuyau cogne. Il te suit.]'] },

  { id: 'porte-ferme', intensite: 2, duree: 25, stress: 8, poids: 2, max: 2, lieu: 'porte',
    si: { distanceLieu: [3, 20] },
    effets: [['obstacle', 'x', 'fermee'], ['bruit', 9, 'x']], effetsFin: [['obstacle', 'x', 'ouverte']],
    type: 'son', textes: ['[Une porte se referme. Un verrou tourne.]'] },

  { id: 'tableaux', intensite: 2, duree: 6, stress: 6, poids: 2, max: 2, psych: true,
    si: { tableauVisible: 25 },
    effets: [], type: 'son', textes: ['[Les tableaux s’allument : VALENTIN.]'] },

  { id: 'decompte', intensite: 3, duree: 9, stress: 10, poids: 1, max: 1, psych: true,
    si: { distanceMin: 14, tempsMin: 90 },
    effets: [], type: 'annonce', textes: ['« Cinq. Quatre. Trois. Deux. » … « Non. Pas encore. »'] },

  // Ne résonnent que si le joueur marche ; s'arrêtent une seconde après lui.
  { id: 'echo', intensite: 2, duree: 8, stress: 8, poids: 3, max: 2, psych: true,
    si: { distanceMin: 16, joueurMarche: true },
    effets: [], type: 'son', textes: ['[Tes pas. Puis un de plus.]'] },

  // Coupe net, sans vaciller : le vacillement reste réservé à Philippe.
  { id: 'lampe', intensite: 2, duree: 3, stress: 8, poids: 2, max: 2, psych: true,
    si: { torche: true, distanceMin: 16 },
    effets: [['torche', 3]], type: 'son', textes: ['[La lampe s’éteint.]'] },

  { id: 'micro-ouvert', intensite: 1, duree: 6, stress: 5, poids: 3, max: 2, psych: true,
    si: { distanceMin: 12 },
    effets: [], type: 'son', textes: ['[Haut-parleur : quelqu’un écoute.]', '[Haut-parleur : un chronomètre, tout près du micro.]'] },

  // Philippe va décrocher : c'est aussi une chance.
  { id: 'telephone', intensite: 2, duree: 8, stress: 4, poids: 2, max: 1, lieu: 'telephone',
    si: { distanceLieu: [8, 60], philippe: ['ronde', 'recherche'] },
    effets: [['bruit', 30, 'x']], type: 'son', textes: ['[Un téléphone sonne. Quelqu’un va répondre.]'] },

  { id: 'silence', intensite: 1, duree: 7, stress: 5, poids: 2, max: 2, psych: true,
    si: { distanceMin: 16 },
    effets: [], type: 'son', textes: ['[Plus un bruit. Même la ventilation.]'] },

  { id: 'jet-vapeur', intensite: 2, duree: 10, stress: 7, poids: 3, max: 2, niveaux: [-2], lieu: 'vapeur',
    si: { distanceLieu: [2, 10] },
    effets: [['bruit', 6, 'x']], // masque la vue, ne blesse pas, ne bloque pas
    type: 'son', textes: ['[Un joint lâche. La vapeur barre le couloir.]'] },

  { id: 'miroir', intensite: 3, duree: 5, stress: 12, poids: 3, max: 1, niveaux: [-1], lieu: 'miroir', psych: true,
    si: { zone: ['danse'], distanceLieu: [2, 9], ligneDeVue: true, distanceMin: 12 },
    effets: [], // des lettres se tracent dans la buée du miroir : DERRIÈRE. Il n'y a personne.
    type: 'son', textes: ['[Un doigt crisse sur le miroir.]'] },
];

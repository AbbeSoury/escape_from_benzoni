export const CARACS = {
  sangFroid: { nom: 'Sang-froid', depart: 5 }, endurance: { nom: 'Endurance', depart: 5 },
  agilite: { nom: 'Agilité', depart: 5 },      force: { nom: 'Force', depart: 5 },
  chance: { nom: 'Chance', depart: 3 },
};

export const FACE_A_FACE = {
  titre: 'PHILIPPE TE BARRE LA ROUTE',
  recit: 'Il est là, chronomètre au cou, l’air ravi. Le temps ralentit. Lui aussi, mais pas pour longtemps.',
  repliques: [
    '« VALOUUUUU ! On avait dit : encore une petite série ! »',
    '« Tu as signé pour une séance d’essai. L’essai n’est pas concluant. On recommence. »',
    '« Personne ne quitte le terrain avant la fin. Et il n’y a pas de fin ! »',
  ], // dans l'ordre, puis la dernière
  choix: [
    { id: 'battre', libelle: 'Se battre', carac: 'force', base: 40,
      ok: { texte: 'Tu lui envoies un ballon lesté. Il l’attrape, recule de trois mètres et s’assoit par terre, impressionné.', effets: [['etourdi', 8], ['stat', 'force', 1]] },
      ko: { texte: '« Belle passe ! » Il pose le ballon. « Maintenant, à moi. »', effets: [['charge']] } },
    { id: 'courir', libelle: 'Courir', carac: 'agilite', base: 55,
      ok: { texte: 'Feinte à gauche, départ à droite. Philippe félicite le vide pour son démarrage.', effets: [['etourdi', 4], ['souffle', 100], ['stat', 'agilite', 1]] },
      ko: { texte: 'Tu feintes à gauche. Tu pars à gauche. C’était donc une annonce.', effets: [['charge']] } },
    { id: 'parler', libelle: 'Parler', carac: 'sangFroid', base: 50,
      ok: { texte: '« Jacques range tes plots par couleur. » Philippe pâlit. « Par COULEUR ? » Il part vérifier la réserve.', effets: [['philippe-leurre', 'R4', 15], ['stat', 'sangFroid', 1]] },
      ko: { texte: '« Jacques range tes plots. » Philippe réfléchit. « Jacques n’a jamais rien rangé. »', effets: [['charge']] } },
    // Objet utilisé : sifflet d'abord, sinon gourde. Aucun des deux : grisé, libellé « Utiliser un objet (rien en poche) ».
    { id: 'objet', libelle: 'Utiliser un objet', carac: 'chance', requisUn: ['sifflet', 'gourde'], variantes: {
      sifflet: { libelle: 'Siffler la mi-temps', base: 75,
        ok: { texte: 'Tu siffles la mi-temps. Philippe, par réflexe, part chercher les quartiers d’orange.', effets: [['perdre', 'sifflet'], ['philippe-leurre', 'A1', 15]] },
        ko: { texte: 'Le sifflet fait « pfuit ». Philippe est déçu par ton souffle.', effets: [['perdre', 'sifflet'], ['charge']] } },
      gourde: { libelle: 'Vider la gourde sur le sol', base: 65,
        ok: { texte: 'Philippe glisse, tourne deux fois et termine sur une pose. Il attend une note.', effets: [['perdre', 'gourde'], ['etourdi', 7]] },
        ko: { texte: '« Bravo, on nettoie toujours son parquet ! » Il contourne la flaque.', effets: [['perdre', 'gourde'], ['charge']] } } } },
  ],
  expire: { texte: 'Tu ouvres la bouche. Rien ne sort. Philippe prend ça pour un oui.', effets: [['charge']] },
};

const SOUFFLER = [['souffle', 40]];

export const EVENEMENTS = {
  'distributeur': {
    titre: 'LE DISTRIBUTEUR',
    recit: 'Une gourde pend à sa spirale depuis 1974. Une pancarte dit : « En panne depuis hier. »',
    replique: 'La machine ronronne. Elle n’est branchée à rien.',
    choix: [
      { libelle: 'Secouer la machine', carac: 'force', base: 50,
        ok: { texte: 'La gourde tombe. La machine te rend aussi ta dignité, dans la monnaie.', effets: [['objet', 'gourde'], ['stat', 'force', 1]] },
        ko: { texte: 'La machine se met à chanter l’hymne du club. Très fort.', effets: [['bruit', 15]] } },
      { libelle: 'Glisser un jeton de vestiaire', carac: 'chance', base: 50,
        ok: { texte: 'Elle accepte le jeton. Il ne faudra plus jamais douter des jetons.', effets: [['objet', 'gourde'], ['stat', 'chance', 1]] },
        ko: { texte: 'Elle avale le jeton et affiche : « Merci. »', effets: [['stat', 'sangFroid', -1]] } },
      { libelle: 'Reprendre ton souffle contre la vitre', ok: { texte: 'La vitre est fraîche. C’est le meilleur moment de ta journée.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Tu as fixé une gourde pendant quinze secondes. Elle a gagné.', effets: [['stat', 'sangFroid', -1]] },
  },
  'micro': {
    titre: 'LE MICRO EST OUVERT',
    recit: 'Sur la table de marque, un micro à piles grésille. Il commande tous les haut-parleurs du sous-sol.',
    replique: 'Une étiquette : « Réservé à Philippe. Signé : Philippe. »',
    choix: [
      { libelle: 'Imiter Philippe', carac: 'sangFroid', base: 45,
        ok: { texte: '« ICI PHILIPPE. PHILIPPE EST ATTENDU PRÈS DES GRADINS. » Au loin : « J’ARRIVE, PHILIPPE ! »', effets: [['philippe-leurre', 'A16', 20], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'Ta voix déraille, puis le larsen. Tout le sous-sol sait maintenant où tu es.', effets: [['bruit', 25]] } },
      { libelle: 'Démonter l’ampli', carac: 'agilite', base: 55,
        ok: { texte: 'Le fusible de rechange était scotché dessous. Merci, Philippe.', effets: [['objet', 'fusible']] },
        ko: { texte: 'Un ressort s’échappe. Tu ne sauras jamais d’où.', effets: [['bruit', 12], ['stat', 'sangFroid', -1]] } },
      { libelle: 'Respirer loin du micro', ok: { texte: 'Tu respires. Personne ne t’entend. C’est nouveau.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le micro diffuse quinze secondes de ton hésitation.', effets: [['bruit', 15]] },
  },
  'mannequin': {
    titre: 'LE REMPLAÇANT',
    recit: 'Un mannequin en survêtement t’attend entre les étagères. Son dossard dit : « VALENTIN, TITULAIRE ».',
    replique: 'Il a l’air plus motivé que toi.',
    choix: [
      { libelle: 'L’envoyer rouler sur le terrain', carac: 'agilite', base: 55,
        ok: { texte: 'Il glisse jusqu’au rond central. Au loin : « ENFIN, VALENTIN ! Tiens-toi droit ! »', effets: [['philippe-leurre', 'A7', 20], ['stat', 'agilite', 1]] },
        ko: { texte: 'Il perd un bras, qui trouve les cymbales. Il y avait donc des cymbales.', effets: [['bruit', 15]] } },
      { libelle: 'Lui prendre son brassard', carac: 'chance', base: 50,
        ok: { texte: 'Capitaine Valentin. L’équipe est réduite, mais unie.', effets: [['stat', 'sangFroid', 2]] },
        ko: { texte: 'Sa tête pivote vers toi. C’est le ressort. C’est sûrement le ressort.', effets: [['stat', 'sangFroid', -1]] } },
      { libelle: 'Lui demander conseil', ok: { texte: 'Il ne dit rien. C’est le meilleur coach du bâtiment.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Vous vous êtes regardés longtemps. Il n’a pas cligné.', effets: [['stat', 'sangFroid', -1]] },
  },
  'objets-trouves': {
    titre: 'LES OBJETS TROUVÉS',
    recit: 'Sous les gradins, un carton : « OBJETS TROUVÉS. NE PAS TROUVER. »',
    replique: 'Quelque chose, au fond, fait « pouet ».',
    choix: [
      { libelle: 'Plonger les deux bras dedans', carac: 'chance', base: 50,
        ok: { texte: 'Une gourde pleine ! Et un gant. Tu laisses le gant.', effets: [['objet', 'gourde'], ['stat', 'chance', 1]] },
        ko: { texte: 'C’était un klaxon de supporter. En parfait état.', effets: [['bruit', 15]] } },
      { libelle: 'Trier sans un bruit', carac: 'agilite', base: 55,
        ok: { texte: 'Entre deux moufles gauches, un sifflet. Tes doigts sont des ninjas.', effets: [['objet', 'sifflet'], ['stat', 'agilite', 1]] },
        ko: { texte: 'Une quille tombe. Puis les neuf autres.', effets: [['bruit', 10]] } },
      { libelle: 'T’asseoir sur le carton', ok: { texte: 'Tu souffles un peu. Le carton fait « pouet » avec tact.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le carton s’est affaissé tout seul. Bruyamment.', effets: [['bruit', 10]] },
  },
  'parcours': {
    titre: 'LE PARCOURS DU COACH',
    recit: 'Plinths, tapis, plots : un parcours au millimètre. Un chronomètre géant affiche « VALENTIN : JAMAIS TERMINÉ ».',
    replique: 'Le chronomètre démarre tout seul.',
    choix: [
      { libelle: 'Terminer le parcours', carac: 'endurance', base: 50,
        ok: { texte: 'Terminé ! Le chronomètre affiche « BIEN », puis « ENCORE ».', effets: [['stat', 'endurance', 2], ['souffle', 100]] },
        ko: { texte: 'Le dernier plot était un piège. Les plots sont toujours des pièges.', effets: [['souffle', -60], ['bruit', 10]] } },
      { libelle: 'Saboter le chronomètre', carac: 'agilite', base: 50,
        ok: { texte: 'Il indique désormais « VACANCES ». Une note tombe du boîtier.', effets: [['stat', 'agilite', 1], ['indice', 'manivelle']] },
        ko: { texte: 'Il sonne la fin de la mi-temps. Il n’y avait pas de mi-temps.', effets: [['bruit', 18]] } },
      { libelle: 'Contourner les plots, dignement', ok: { texte: 'Tu marches entre les plots. Quelque part, un coach frissonne.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le chronomètre affiche « FORFAIT » et le fait savoir.', effets: [['bruit', 12]] },
  },
  'telephone': {
    titre: 'LE TÉLÉPHONE MURAL',
    recit: 'Un vieux téléphone sonne dans le couloir. Son fil est coupé.',
    replique: '« Dring », insiste-t-il.',
    choix: [
      { libelle: 'Décrocher et chuchoter', carac: 'sangFroid', base: 55,
        ok: { texte: '« Standard, bonsoir. La manivelle ? Je regarde… Voilà. Bon courage, monsieur. »', effets: [['indice', 'manivelle'], ['stat', 'sangFroid', 1]] },
        ko: { texte: '« Standard, bonsoir. Ne quittez pas, je vous passe Philippe. »', effets: [['philippe-alerte']] } },
      { libelle: 'Arracher l’appareil', carac: 'force', base: 50,
        ok: { texte: 'Silence. Tu tiens un téléphone. Tu te sens plus fort et un peu bête.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Il tient bon. Il sonne plus fort, vexé.', effets: [['bruit', 16]] } },
      { libelle: 'Poser le combiné à côté', ok: { texte: 'Musique d’attente. Pour une fois, c’est le téléphone qui patiente.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le répondeur se déclenche : « VOUS ÊTES BIEN DANS LE COULOIR. »', effets: [['bruit', 14]] },
  },
  'jacques-passage': {
    titre: 'JACQUES FAURE TIENT LE PASSAGE',
    recit: 'Il occupe toute la largeur, un ballon dégonflé sous chaque bras.',
    replique: '« HALTE ! Péage ! C’est un ballon gonflé, ou demi-tour ! »',
    choix: [
      { libelle: 'Te faufiler', carac: 'agilite', base: 50,
        ok: { texte: 'Tu passes entre lui et le tuyau. Il verbalise le tuyau.', effets: [['stat', 'agilite', 1]] },
        ko: { texte: '« FRAUDE ! » Il arme son ballon.', effets: [['jacques-lance']] } },
      { libelle: 'Annoncer un inventaire surprise', carac: 'sangFroid', base: 55,
        ok: { texte: '« Un inventaire ? Avec Philippe ? » Il détale en te laissant ses consignes de rangement.', effets: [['stat', 'sangFroid', 1], ['indice', 'fusible']] },
        ko: { texte: '« J’ADORE les inventaires ! UN BALLON ! DEUX BALLONS ! »', effets: [['bruit', 16]] } },
      { libelle: 'Forcer le passage', carac: 'force', base: 45,
        ok: { texte: 'Il rebondit contre l’armoire. Ses ballons, non.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'C’est comme pousser un matelas qui rit. Il s’écarte et vise.', effets: [['stat', 'sangFroid', -1], ['jacques-lance']] } },
      { libelle: 'Payer avec ta gourde', requis: 'gourde',
        ok: { texte: '« Elle est gonflée ? Presque ! Passez, client ! » Il te souhaite bonne chance, et ça marche.', effets: [['perdre', 'gourde'], ['stat', 'chance', 2]] } },
    ],
    expire: { texte: '« Le client ne sait pas ? Le client reçoit ! »', effets: [['jacques-lance']] },
  },
  'jacques-gradins': {
    titre: 'PLUIE DE BALLONS MOUS',
    recit: 'Jacques Faure bouche la trouée des gradins, debout devant un tas de ballons raplaplas.',
    replique: '« HÉ HÉ ! J’en ai dégonflé cinquante ! ATTRAPE ÇA ! »',
    choix: [
      { libelle: 'Esquiver', carac: 'agilite', base: 55,
        ok: { texte: 'Le ballon s’écrase derrière toi avec un bruit de crêpe.', effets: [['stat', 'agilite', 1]] },
        ko: { texte: 'Tu esquives le premier. Il en avait prévu un second.', effets: [['jacques-lance']] } },
      { libelle: 'Le renvoyer', carac: 'force', base: 45,
        ok: { texte: 'En pleine moustache. « Règlement ! Il me faut le règlement ! » Il part le chercher.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Un ballon mou ne se renvoie pas. Il se subit.', effets: [['souffle', -40], ['jacques-lance']] } },
      { libelle: 'Applaudir', carac: 'sangFroid', base: 60,
        ok: { texte: 'Ému, il salue trois fois et t’offre un secret de gardien de but.', effets: [['stat', 'sangFroid', 1], ['indice', 'fusible']] },
        ko: { texte: '« UN RAPPEL ? » Il chante. Tout le sous-sol en profite.', effets: [['bruit', 18]] } },
      { libelle: 'Lever les mains et attendre', ok: { texte: 'Il cherche sa mire, l’oublie, puis s’en va. Tu as pu souffler.', effets: SOUFFLER } },
    ],
    expire: { texte: '« Trop lent ! »', effets: [['jacques-lance']] },
  },
};

// Annonces du haut-parleur et répliques, tirées sans répétition immédiate.
export const REPLIQUES = {
  'debut': ['« VALOUUUUU… JE DESCENDS ! »'],
  'programme': ['« Valentin. J’ai préparé un petit programme. Il dure toujours. »'],
  'arrivee': ['« JE SUIS EN BAS ! Qui a touché à mes plots ? »'],
  'ronde': [
    '« Une-deux, une-deux… il est où, le trois ? »',
    '« Je ne suis pas fâché ! Je suis échauffé ! »',
    '« Le repos, c’est pour les gens qui dorment ! »',
  ],
  'soupcon': [
    '« Ça, c’était une semelle. »',
    '« J’entends quelqu’un qui ne s’entraîne pas ! »',
    '« Jacques ? Non. Trop discret. »',
  ],
  'poursuite': [
    '« VALENTIN ! C’EST TERMINÉ ! »',
    '« Voilà ! VOILÀ ! C’est ça, le cardio ! »',
    '« Tu cours bien ! Cours moins bien ! »',
  ],
  'recherche': [
    '« On va arrêter de jouer à cache-cache, non ? »',
    '« Tu te caches ? C’est du gainage, ça ! »',
  ],
  'abandon': ['« Bon. Je compte ça comme une série. »'],
  'etourdi': ['« Pause technique. J’ai dit TECHNIQUE. »'],
  'courant': ['« De la lumière ? Parfait. Séance de nuit ! »'],
  'porte': ['« Cette porte est réservée à ceux qui ont fini ! PERSONNE N’A FINI ! »'],
  'jacques-rire': ['« HÉ HÉ HÉ ! »'],
};

const CAUSE_VU = 'Il t’a vu, et tu n’as pas cassé sa ligne de vue à temps.';

export const TEXTES = {
  accueil: {
    titre: 'ESCAPE FROM BENZONI',
    sousTitre: 'Le terrain, niveau -3',
    mention: 'Personnages et lieu entièrement fictifs.',
  },
  fiche: {
    entete: 'GYMNASE MUNICIPAL',
    titre: 'FICHE D’ADHÉRENT',
    lignes: [
      ['Nom', 'Valentin'], ['Âge', '27 ans'], ['Formule', 'une séance d’essai'],
      ['Durée', 'sans fin'], ['Coach', 'Philippe'],
    ],
    auStylo: 'Durée', // cette ligne est écrite au stylo rouge
  },
  boutons: {
    entrer: 'Entrer dans le gymnase', options: 'Options', reprendre: 'Reprendre',
    recommencer: 'Recommencer', accueil: 'Accueil',
  },
  options: {
    volume: 'Volume', sensibilite: 'Sensibilité de la souris',
    reduireEffets: 'Réduire les effets (clignotements, secousses, grain)',
  },
  pause: { titre: 'TEMPS MORT', texte: 'Philippe est contre, mais il attend.' },
  commandes: [
    ['Regarder', 'Souris'], ['Bouger', 'ZQSD ou flèches'], ['Courir', 'Maj'], ['S’accroupir', 'C'], ['Agir', 'E'],
    ['Sifflet', 'F'], ['Gourde', 'G'], ['Choisir', '1 à 4 ou clic'], ['Pause', 'Échap'],
  ],
  objectifs: {
    sortie: 'Trouve une sortie vers les vestiaires.',
    porte: 'Ouvre la porte coupe-feu : rétablis le courant ou trouve une manivelle.',
    fusible: 'Pose le fusible au disjoncteur, dans la réserve.',
    manivelle: 'Actionne la porte coupe-feu avec la manivelle.',
    bouton: 'Appuie sur le bouton de la porte coupe-feu.',
    ouverture: 'La porte se lève lentement. Philippe a entendu : cache-toi, puis reviens.',
    ouverte: 'La porte est ouverte. Cours !',
  },
  indices: { fusible: 'Fusible : {nom}.', manivelle: 'Manivelle : {nom}.' },
  porteBloquee: 'Pas de courant, pas de manivelle. La porte se contente d’être une porte.',
  sansFusible: 'Il manque un fusible. À la place, un mot : « Je l’ai rangé. Jacques. »',
  invites: {
    prendre: 'Prendre : {objet}', disjoncteur: 'Poser le fusible', bouton: 'Appuyer sur le bouton',
    manivelle: 'Tenir E : tourner la manivelle', chariot: 'Déplacer le chariot',
    examiner: 'Examiner',
  },
  solutions: { // au bilan
    courant: 'par le moteur', manivelle: 'à la manivelle', escalier: 'par l’escalier',
    ascenseur: 'par l’ascenseur', clavier: 'par le clavier', noir: 'dans le noir',
  },
  objets: {
    sifflet: 'Sifflet', baskets: 'Baskets oubliées', plan: 'Plan du sous-sol',
    fusible: 'Fusible', manivelle: 'Manivelle', gourde: 'Gourde',
  },
  dialogue: { sur: 'sûr', manque: '(il te manque : {objet})', rienEnPoche: '(rien en poche)' },
  gameover: {
    titre: 'PHILIPPE T’A RATTRAPÉ',
    texte: 'Programme du jour : quatre cents tours. Programme de demain : pareil.',
    causes: {
      vu: CAUSE_VU, proximite: CAUSE_VU, rencontre: CAUSE_VU, apercu: CAUSE_VU,
      bruit: 'Il t’a entendu. Accroupi, tu ne fais aucun bruit.',
      leurre: 'Il inspectait un bruit, et tu étais sur son chemin.',
      echec: 'Il a chargé après ton choix raté. Garde du souffle pour sprinter.',
      autre: 'Il te cherchait, et tu étais au mauvais endroit.',
    },
  },
  bilan: {
    titre: 'SÉANCE TERMINÉE', stats: 'Caractéristiques', objets: 'Objets', temps: 'Temps',
    evenements: 'Événements', graine: 'Graine', suite: 'La suite : vestiaires, à venir.',
  },
};

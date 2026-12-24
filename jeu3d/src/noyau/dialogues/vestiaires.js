// Dialogues des vestiaires (-2). Lieu vide, personne n'y est dévêtu, aucune plaisanterie sur ce thème.
const SOUFFLER = [['souffle', 40], ['stress', -20]];

export const FACE_A_FACE = {
  titre: 'PHILIPPE EST AU BOUT DE L’ALLÉE',
  recit: 'Entre deux rangées de casiers, il n’y a que lui. Il a rangé son sifflet. Le temps ralentit.',
  repliques: [
    '« Trente-deux casiers. J’en ai ouvert trente et un. »',
    '« Tu as une fiche à ton nom, ici. Je l’ai remplie. Jusqu’en 1994. »',
    '« Les autres s’étaient arrêtés avant. Tu tiens le record du club. »',
  ],
  choix: [
    { id: 'battre', libelle: 'Se battre', carac: 'force', base: 30,
      ok: { texte: 'Tu lui rabats une porte de casier dessus. Il reste debout, compte jusqu’à huit, à voix haute, pour lui-même.', effets: [['etourdi', 7], ['stat', 'force', 1]] },
      ko: { texte: 'La porte te revient. Lui n’a pas bougé. « Les appuis, Valentin. »', effets: [['charge']] } },
    { id: 'courir', libelle: 'Courir', carac: 'agilite', base: 45,
      ok: { texte: 'Tu passes par le banc, puis par l’allée d’à côté. Il salue la trajectoire d’un hochement de tête.', effets: [['etourdi', 4], ['souffle', 100], ['stat', 'agilite', 1]] },
      ko: { texte: 'Le carrelage est humide. Tes semelles votent contre toi.', effets: [['charge']] } },
    { id: 'parler', libelle: 'Parler', carac: 'sangFroid', base: 40,
      ok: { texte: '« Quelqu’un a laissé couler l’eau aux lavabos. » Son œil tressaille. « Qui. » Il y va.', effets: [['philippe-leurre', 'P3', 15], ['stat', 'sangFroid', 1]] },
      ko: { texte: '« Quelqu’un a laissé couler l’eau. » Il écoute. Il n’y a pas d’eau. Il sourit.', effets: [['charge']] } },
    { id: 'objet', libelle: 'Utiliser un objet', carac: 'chance', requisUn: ['sifflet', 'gourde'], variantes: {
      sifflet: { libelle: 'Siffler le rassemblement', base: 65,
        ok: { texte: 'Tu siffles le rassemblement. Il court se mettre en rang au bout du couloir. Seul.', effets: [['perdre', 'sifflet'], ['philippe-leurre', 'N0', 15]] },
        ko: { texte: 'Il sort le sien. Il siffle plus fort, plus juste, plus longtemps.', effets: [['perdre', 'sifflet'], ['charge']] } },
      gourde: { libelle: 'Vider la gourde sur le carrelage', base: 55,
        ok: { texte: 'Il glisse sur trois mètres, assis, sans changer d’expression.', effets: [['perdre', 'gourde'], ['etourdi', 7]] },
        ko: { texte: 'Il regarde la flaque. Il regarde la raclette. Il te regarde.', effets: [['perdre', 'gourde'], ['charge']] } } } },
  ],
  expire: { texte: 'Tu recules. Ton dos rencontre un casier. Il n’y a plus de recul.', effets: [['charge']] },
};

export const EVENEMENTS = {
  'lavabos': {
    titre: 'LE ROBINET QUI COMPTE',
    recit: 'Un robinet goutte. Une. Deux. Une. Deux. Dans la buée du miroir, quelqu’un a tracé des bâtons, par paquets de cinq. Il y en a beaucoup.',
    replique: 'Le dernier paquet n’en a que quatre. La buée est fraîche.',
    choix: [
      { libelle: 'Tracer le cinquième bâton', carac: 'sangFroid', base: 50,
        ok: { texte: 'Le robinet s’arrête. Il attendait ça, apparemment. Toi, tu te sens étrangement calme.', effets: [['stat', 'sangFroid', 2], ['stress', -25]] },
        ko: { texte: 'Le robinet s’arrête. Puis tous les autres se mettent à couler.', effets: [['bruit', 14], ['stress', 15]] } },
      { libelle: 'Serrer le robinet à fond', carac: 'force', base: 50,
        ok: { texte: 'Silence. Tu entends enfin les vrais bruits. Tu préférais avant, mais tu sais écouter.', effets: [['stat', 'force', 1], ['stat', 'chance', 1]] },
        ko: { texte: 'Le robinet te reste dans la main. L’eau, elle, reste nulle part.', effets: [['bruit', 16]] } },
      { libelle: 'T’asperger le visage', ok: { texte: 'Froide. Un peu rouille. Tu es réveillé, si c’en était besoin.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Une. Deux. Une. Deux. Tu respirais en rythme. Depuis combien de temps ?', effets: [['stress', 20]] },
  },

  'pharmacie': {
    titre: 'L’ARMOIRE À PHARMACIE',
    recit: 'Une infirmerie impeccable, un lit bordé au carré. Au mur, un registre des blessés. Une seule colonne : « A repris l’entraînement ».',
    replique: 'Toutes les cases sont cochées, sauf une. Elle porte ton nom et la date de demain.',
    choix: [
      { libelle: 'Bander tes semelles', carac: 'agilite', base: 50,
        ok: { texte: 'Deux tours de bande sous chaque chaussure. Tu apprends à poser le pied.', effets: [['stat', 'agilite', 2]] },
        ko: { texte: 'Le rouleau t’échappe et emporte tous les flacons. Ils font exactement le bruit de flacons.', effets: [['bruit', 14]] } },
      { libelle: 'Barrer ton nom du registre', carac: 'sangFroid', base: 50,
        ok: { texte: 'Tu barres. Le stylo écrit très bien. Dessous, une note du gardien : l’emplacement de sa burette.', effets: [['indice', 'burette'], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'L’encre ne prend pas. Ton nom, si.', effets: [['stress', 20]] } },
      { libelle: 'T’adosser au mur', ok: { texte: 'Trente secondes sans bouger. Personne n’est venu cocher la case.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La page se tourne toute seule. Le courant d’air. Sûrement.', effets: [['stress', 15]] },
  },

  'magnetophone': {
    titre: 'LA VOIX DU GARDIEN',
    recit: 'Un magnétophone à bandes, lampe rouge allumée. Une étiquette : « RONDE DU 14. NE PAS EFFACER. NE PAS ÉCOUTER NON PLUS. »',
    replique: 'La bande tourne déjà. Elle est presque finie.',
    choix: [
      { libelle: 'Écouter la fin', carac: 'sangFroid', base: 55,
        ok: { texte: '« … la courroie, je l’ai cachée, il ne remontera pas par l’ascenseur. » Un temps. « Il est derrière la porte. » Fin de bande.', effets: [['indice', 'courroie'], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'Vingt secondes de respiration. Puis la même, sans le magnétophone.', effets: [['stress', 25], ['philippe-alerte']] } },
      { libelle: 'Enregistrer tes propres pas et la laisser tourner', carac: 'agilite', base: 45,
        ok: { texte: 'Tes pas tournent dans la loge. Tu n’y es plus. Il viendra les suivre.', effets: [['philippe-leurre', 'L1', 25], ['stat', 'agilite', 1]] },
        ko: { texte: 'Tu appuies sur LECTURE. Volume : maximum. Sa voix : « VALENTIN. » Il l’avait prévu.', effets: [['bruit', 18]] } },
      { libelle: 'Couper et respirer', ok: { texte: 'La lampe rouge s’éteint. Tu comptes tes battements. Il y en a trop, puis moins.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La bande claque dans le vide. Clac. Clac. Clac. On t’a peut-être appelé.', effets: [['bruit', 12]] },
  },

  'chaudiere': {
    titre: 'CE QUI BRÛLE EN BAS',
    recit: 'La chaudière gronde. Derrière la grille, des centaines de fiches d’adhérents finissent de brûler. Les résiliations.',
    replique: 'La tienne est sur le dessus de la pile. Pas encore dans le feu.',
    choix: [
      { libelle: 'La reprendre à mains nues', carac: 'agilite', base: 50,
        ok: { texte: 'Récupérée. Un coin roussi, mais lisible : « Souhaite arrêter. » Tu la gardes sur toi. Ça aide.', effets: [['stat', 'chance', 2]] },
        ko: { texte: 'Elle s’envole, entre dans le foyer, et fait une très jolie flamme.', effets: [['stat', 'sangFroid', -1], ['stress', 10]] } },
      { libelle: 'Forcer le tirage', carac: 'force', base: 50,
        ok: { texte: 'La chaudière tousse, puis s’apaise. La chaufferie s’éclaire. Tu as la poigne.', effets: [['stat', 'force', 1], ['lumiere', 'chaufferie', 2]] },
        ko: { texte: 'Elle siffle. Longtemps. C’est presque son sifflet à lui.', effets: [['bruit', 18]] } },
      { libelle: 'Rester un instant au chaud', ok: { texte: 'La lumière est rouge, mais c’est de la lumière.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Ta fiche brûle. Officiellement, tu n’as jamais demandé à partir.', effets: [['stress', 20]] },
  },

  'registre': {
    titre: 'LE TABLEAU DE PRÉSENCE',
    recit: 'Un tableau d’appel couvre le mur. Onze noms, onze croix rouges. Dernière ligne : « VALENTIN », et une case vide.',
    replique: 'La craie est posée sur le rebord. Elle est encore tiède.',
    choix: [
      { libelle: 'Écrire « ABSENT »', carac: 'sangFroid', base: 50,
        ok: { texte: 'Absent. Au loin, les pas s’arrêtent. « Absent ? » Il change d’aile.', effets: [['philippe-leurre', 'I1', 15], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'Tu écris « ABSENT ». La craie crie chaque lettre.', effets: [['bruit', 15]] } },
      { libelle: 'Effacer les onze noms', carac: 'endurance', base: 50,
        ok: { texte: 'Onze noms en onze secondes. Dans le bâtiment, quelque chose se détend. Toi aussi.', effets: [['stat', 'endurance', 2], ['souffle', 100]] },
        ko: { texte: 'Les onze noms reviennent, un par un, dans le même ordre. L’ardoise a l’habitude.', effets: [['stress', 20], ['souffle', -40]] } },
      { libelle: 'Souffler la craie de tes doigts', ok: { texte: 'Tu n’as rien écrit. C’est ta première bonne note.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Quand tu regardes de nouveau, la case est cochée.', effets: [['stress', 20]] },
  },

  'casier-qui-tape': {
    titre: 'TROIS COUPS',
    recit: 'Dans la rangée, un casier frappe. Trois coups. De l’intérieur. Il n’a ni poignée, ni numéro.',
    replique: 'Tu ne bouges plus. Il frappe encore : trois coups.',
    choix: [
      { libelle: 'Frapper trois coups', carac: 'chance', base: 50,
        ok: { texte: 'Un temps. Puis un sifflet glisse par la fente d’aération. Tu ne demandes pas à qui il est.', effets: [['objet', 'sifflet'], ['stat', 'chance', 1]] },
        ko: { texte: 'Tous les casiers de la rangée répondent.', effets: [['bruit', 18], ['stress', 15]] } },
      { libelle: 'Arracher la porte', carac: 'force', base: 45,
        ok: { texte: 'Vide. Au fond, un métronome. Tu l’arrêtes d’un doigt. Tu es plus solide que tu ne crois.', effets: [['stat', 'force', 1], ['stress', -10]] },
        ko: { texte: 'La porte tient. Les coups s’arrêtent. C’est pire.', effets: [['bruit', 14], ['stat', 'sangFroid', -1]] } },
      { libelle: 'Reculer lentement', ok: { texte: 'Tu recules. Il te laisse partir. Ton cœur suit, un peu après.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Il ne frappe plus. Il gratte.', effets: [['stress', 20]] },
  },

  'jacques-chaussettes': {
    titre: 'JACQUES FAURE TIENT LE GUICHET',
    recit: 'Une table pliante barre le couloir. Derrière, une lampe sous le menton : Jacques Faure. Devant lui, quarante chaussettes, toutes du pied gauche.',
    replique: '« SERVICE DES PERTES ! Vous avez perdu quoi ? La sortie ? HÉ HÉ ! »',
    choix: [
      { libelle: 'Réclamer une chaussette droite', carac: 'sangFroid', base: 50,
        ok: { texte: 'Il blêmit. « Une droite… » Il part fouiller, et laisse sur la table son inventaire annoté.', effets: [['stat', 'sangFroid', 1], ['indice', 'courroie']] },
        ko: { texte: '« RÉCLAMATION ! » Il a une cloche pour ça. Il en est très fier.', effets: [['bruit', 18]] } },
      { libelle: 'Passer sous la table', carac: 'agilite', base: 45,
        ok: { texte: 'Tu passes. Il tamponne le vide : « SUIVANT ! »', effets: [['stat', 'agilite', 1]] },
        ko: { texte: '« RESQUILLEUR ! » Un ballon mou sort de sous la table. Il le gardait pour ça.', effets: [['jacques-lance']] } },
      { libelle: 'Renverser la table', carac: 'force', base: 40,
        ok: { texte: 'Quarante chaussettes au sol. Il tombe à genoux. « L’ORDRE ALPHABÉTIQUE ! »', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Elle est vissée au sol. Lui aussi, moralement. Il vise.', effets: [['souffle', -30], ['jacques-lance']] } },
      { libelle: 'Déclarer ta gourde perdue', requis: 'gourde',
        ok: { texte: '« Une gourde ! ENFIN un vrai objet ! » Il te serre la main, ému. Ta chance tourne.', effets: [['perdre', 'gourde'], ['stat', 'chance', 2]] } },
    ],
    expire: { texte: '« Le guichet FERME ! » Il ferme bruyamment.', effets: [['jacques-lance'], ['bruit', 10]] },
  },
};

export const REPLIQUES = {
  'debut': ['« Tu as pris l’escalier. Moi aussi. »'],
  'programme': ['« Les vestiaires ferment à vingt-deux heures. Yvon ne le savait pas. Il est toujours là. »'],
  'arrivee': ['« J’ai compté les casiers. Il y en a un qui respire. »'],
  'ascenseur': ['« L’ascenseur. Bien. J’adore attendre les gens à l’arrivée. »'],
  'recherche': ['« Un casier. Puis l’autre. J’ai la nuit. »', '« Je t’entends ne pas respirer. »', '« Tu es dans la rangée du milieu. Ou pas. Ça me va. »'],
};

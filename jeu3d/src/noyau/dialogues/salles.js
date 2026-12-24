// Dialogues des salles (-1).
const SOUFFLER = [['souffle', 40], ['stress', -20]];

export const FACE_A_FACE = {
  titre: 'PHILIPPE N’EST PLUS PRESSÉ',
  recit: 'Il marche vers toi au milieu du couloir. Le chronomètre pend, arrêté. Il n’en a plus besoin. Le temps ralentit.',
  repliques: [
    '« Trois étages. C’est ton meilleur temps. On va le refaire. »',
    '« En haut, il n’y a rien, Valentin. Des rues. Des bancs. Des gens assis. »',
    '« Tu ne veux pas partir. Tu veux qu’on te dise que tu as fini. Tu n’as pas fini. »',
  ],
  choix: [
    { id: 'battre', libelle: 'Se battre', carac: 'force', base: 22,
      ok: { texte: 'Tu fais rouler un disque de vingt kilos. Il l’arrête du pied. Pas du bon.', effets: [['etourdi', 7], ['stat', 'force', 1]] },
      ko: { texte: 'Ton poing passe à côté. Il note quelque chose sur son bloc, puis recule d’un pas pour prendre son élan.', effets: [['charge']] } },
    { id: 'courir', libelle: 'Courir', carac: 'agilite', base: 37,
      ok: { texte: 'Tu pars avant ta propre décision. Il regarde le chronomètre, par habitude. Il est arrêté.', effets: [['etourdi', 4], ['souffle', 100], ['stat', 'agilite', 1]] },
      ko: { texte: 'Il connaît ce départ. C’est lui qui te l’a appris.', effets: [['charge']] } },
    { id: 'parler', libelle: 'Parler', carac: 'sangFroid', base: 32,
      ok: { texte: '« Et toi, Philippe ? Tu as fini, toi ? » Il ouvre la bouche. Il part s’asseoir devant les miroirs.', effets: [['philippe-leurre', 'J8', 18], ['stat', 'sangFroid', 1]] },
      ko: { texte: '« Et toi, tu as fini ? » « Non. » Il ne sourit pas. « Voilà pourquoi. »', effets: [['charge']] } },
    { id: 'objet', libelle: 'Utiliser un objet', carac: 'chance', requisUn: ['sifflet', 'gourde'], variantes: {
      sifflet: { libelle: 'Siffler la fin du match', base: 60,
        ok: { texte: 'Trois coups longs. Il s’arrête, bras ballants, et va serrer la main d’une équipe qui n’est plus là.', effets: [['perdre', 'sifflet'], ['philippe-leurre', 'M8', 18]] },
        ko: { texte: 'Trois coups longs. « Prolongations », dit-il.', effets: [['perdre', 'sifflet'], ['charge']] } },
      gourde: { libelle: 'Vider la gourde sur le sol', base: 48,
        ok: { texte: 'Il glisse, se rattrape à la rampe, et la rampe non.', effets: [['perdre', 'gourde'], ['etourdi', 7]] },
        ko: { texte: 'Il traverse la flaque. Il a changé de semelles depuis la dernière fois.', effets: [['perdre', 'gourde'], ['charge']] } } } },
  ],
  expire: { texte: 'Tu ne choisis pas. Il hoche la tête. C’est ce qu’il a toujours préféré chez toi.', effets: [['charge']] },
};

export const EVENEMENTS = {
  'velo': {
    titre: 'LE VÉLO QUI TOURNE',
    recit: 'Un vélo d’appartement pédale tout seul dans le noir. Le compteur affiche dix-neuf mille kilomètres. Il n’a pas quitté la pièce.',
    replique: 'Les pédales ralentissent. Comme pour te laisser monter.',
    choix: [
      { libelle: 'Monter et finir son étape', carac: 'endurance', base: 50,
        ok: { texte: 'Vingt mille. Une sonnette tinte, très poliment. Tes jambes ne te font plus mal.', effets: [['stat', 'endurance', 2], ['souffle', 100]] },
        ko: { texte: 'Il accélère. Tu descends en marche. Il continue sans toi, vexé.', effets: [['souffle', -60], ['bruit', 12]] } },
      { libelle: 'Bloquer la roue', carac: 'force', base: 50,
        ok: { texte: 'Elle s’arrête net. Le silence d’après est à toi.', effets: [['stat', 'force', 1], ['stress', -15]] },
        ko: { texte: 'La chaîne saute et fouette le cadre. Tout l’étage est au courant.', effets: [['bruit', 16]] } },
      { libelle: 'T’appuyer au guidon, souffler', ok: { texte: 'Le ventilateur de la roue te rafraîchit. C’est la première machine aimable de l’étage.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le compteur repart à zéro. Un long bip.', effets: [['bruit', 12], ['stress', 10]] },
  },

  'miroir': {
    titre: 'LE MIROIR TERNI',
    recit: 'Le tain est mort. On ne s’y voit plus, ou presque. Une tache a ta taille. Quand tu lèves la main, elle attend un peu.',
    replique: 'Une plaque : « CORRIGE TA POSTURE ».',
    choix: [
      { libelle: 'Soutenir son regard', carac: 'sangFroid', base: 48,
        ok: { texte: 'La tache baisse la tête la première. Tu ne diras jamais ça à personne.', effets: [['stat', 'sangFroid', 2], ['stress', -15]] },
        ko: { texte: 'Elle ne cligne pas. Puis il y en a deux.', effets: [['stress', 25]] } },
      { libelle: 'Orienter le miroir vers le couloir', carac: 'agilite', base: 50,
        ok: { texte: 'Au loin : « Je te VOIS, Valentin ! » Il fonce vers la salle. Il se voit lui.', effets: [['philippe-leurre', 'J6', 18], ['stat', 'agilite', 1]] },
        ko: { texte: 'Le pied grince sur le parquet, d’un bout à l’autre de la gamme.', effets: [['bruit', 15]] } },
      { libelle: 'Lui tourner le dos', ok: { texte: 'Tu respires. Derrière toi, quelqu’un respire en même temps. C’est le miroir. C’est forcément le miroir.', effets: SOUFFLER } },
    ],
    expire: { texte: 'De la buée apparaît sur le verre. Du mauvais côté.', effets: [['stress', 20]] },
  },

  'trophees': {
    titre: 'LA VITRINE ALLUMÉE',
    recit: 'Quarante coupes, une seule gravée : 1978. Les autres portent déjà une date. L’année prochaine. Celle d’après. Ton nom, chaque fois.',
    replique: 'La clé de la vitrine est dessus. À l’intérieur.',
    choix: [
      { libelle: 'Prendre la coupe de 1978', carac: 'chance', base: 50,
        ok: { texte: 'Dedans, un papier plié par un ancien : l’endroit où il a laissé le fusible de l’alarme.', effets: [['indice', 'fusible-alarme'], ['stat', 'chance', 1]] },
        ko: { texte: 'Les quarante coupes étaient reliées par un fil. Il y a des gens organisés.', effets: [['bruit', 18]] } },
      { libelle: 'Rayer ton nom avec l’ongle', carac: 'force', base: 48,
        ok: { texte: 'Le métal est tendre. Il ne reste que « VAL ». C’est presque un autre.', effets: [['stat', 'force', 1], ['stress', -10]] },
        ko: { texte: 'Sous ton nom, il y avait ton nom.', effets: [['stress', 20]] } },
      { libelle: 'Rester dans sa lumière', ok: { texte: 'Une vraie ampoule. Tu avais oublié la couleur de tes mains.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La vitrine s’éteint. Tu vois ton reflet. Il porte un sifflet.', effets: [['stress', 20]] },
  },

  'photocopieuse': {
    titre: 'EXEMPLAIRE 412',
    recit: 'La photocopieuse tourne seule. Elle sort la même feuille, encore et encore : ta fiche d’adhérent. « Durée : sans fin. »',
    replique: 'Le bac de sortie déborde. Le compteur dit 412.',
    choix: [
      { libelle: 'Arracher le bac à papier', carac: 'force', base: 50,
        ok: { texte: 'Elle s’étouffe et s’arrête. Sous le bac, le mémo d’un prof prudent : « Gants isolants : voir… »', effets: [['indice', 'gants'], ['stat', 'force', 1]] },
        ko: { texte: 'Bourrage. Elle bipe. Elle bipe comme si elle le connaissait.', effets: [['bruit', 16]] } },
      { libelle: 'Glisser une feuille blanche', carac: 'agilite', base: 50,
        ok: { texte: 'Exemplaire 413 : rien. Pas de nom, pas de durée. Tu le plies dans ta poche.', effets: [['stat', 'agilite', 1], ['stat', 'chance', 1]] },
        ko: { texte: 'Exemplaire 413 : ta main. Vue du dessous. Tu ne l’avais pas posée.', effets: [['stress', 20]] } },
      { libelle: 'La débrancher', ok: { texte: 'Le silence a un son. Il est agréable. Tu en profites.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Exemplaire 420. Il y a maintenant une photo. Elle date de ce soir.', effets: [['stress', 20]] },
  },

  'survetements': {
    titre: 'L’ÉQUIPE AU COMPLET',
    recit: 'Dans la cage, onze survêtements pendent à onze cintres, alignés, vides. Un douzième cintre se balance encore.',
    replique: 'Onze sifflets autour de onze cols. Ils tintent, tout doucement.',
    choix: [
      { libelle: 'Décrocher un sifflet', carac: 'agilite', base: 48,
        ok: { texte: 'Un seul tintement, étouffé dans ta paume. Le col reste droit. Comme si on t’avait laissé faire.', effets: [['objet', 'sifflet'], ['stat', 'agilite', 1]] },
        ko: { texte: 'Les onze tombent ensemble. En rang.', effets: [['bruit', 16], ['stress', 10]] } },
      { libelle: 'Fouiller les poches', carac: 'chance', base: 48,
        ok: { texte: 'Onze listes de courses, jamais faites. Et l’adresse d’une cisaille.', effets: [['indice', 'cisaille'], ['stat', 'chance', 1]] },
        ko: { texte: 'Dans la dernière poche, quelque chose bat. Un chronomètre. Il tourne.', effets: [['stress', 20]] } },
      { libelle: 'Te tenir droit parmi eux, une minute', ok: { texte: 'Douzième homme. D’ici, personne ne te cherche. Ton souffle se pose.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le douzième cintre s’arrête. Juste à ta hauteur.', effets: [['stress', 20]] },
  },

  'compteur': {
    titre: 'LE COMPTEUR',
    recit: 'Un compteur électrique ronronne. Il compte à l’envers. Au feutre, sur le capot : « MINUTES DE REPOS RESTANTES ».',
    replique: 'Il en reste deux.',
    choix: [
      { libelle: 'Bloquer le disque avec un carton', carac: 'agilite', base: 50,
        ok: { texte: 'Il s’arrête sur deux. Deux minutes, pour toujours. C’est peu, mais c’est à toi.', effets: [['stat', 'agilite', 1], ['stat', 'endurance', 1], ['souffle', 100]] },
        ko: { texte: 'Le carton fume, le disque hurle, le compteur affiche : « UNE ».', effets: [['bruit', 16]] } },
      { libelle: 'Mettre une claque au transformateur', carac: 'force', base: 48,
        ok: { texte: 'Les néons de la pièce se réveillent, un par un. Il te respecte.', effets: [['lumiere', 'technique', 2], ['stat', 'force', 1]] },
        ko: { texte: 'Il te la rend, en volts. Rien de grave. Ta lampe, en revanche, boude.', effets: [['torche', 8], ['stress', 15]] } },
      { libelle: 'Utiliser tes deux minutes', ok: { texte: 'Tu les prends. Personne ne les avait jamais prises.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Zéro. Le ronronnement cesse. Des pas, quelque part, reprennent.', effets: [['philippe-alerte']] },
  },

  'jacques-halteres': {
    titre: 'JACQUES FAURE FAIT DU POIDS',
    recit: 'Un grincement régulier dans le couloir. Ta lampe trouve une barre immense, deux bras qui tremblent, puis une moustache. Les disques sont en carton.',
    replique: '« DEUX CENTS KILOS ! Personne ne passe tant que je n’ai pas reposé ! HÉ HÉ ! »',
    choix: [
      { libelle: 'Lui demander de tenir plus longtemps', carac: 'sangFroid', base: 48,
        ok: { texte: '« Plus LONGTEMPS ? Facile ! » Il ferme les yeux et part de profil, au bord des larmes. Sa liste de matériel tombe.', effets: [['stat', 'sangFroid', 1], ['indice', 'cisaille']] },
        ko: { texte: '« UN ! DEUX ! TROIS ! » Il compte à voix haute. Très haute.', effets: [['bruit', 18]] } },
      { libelle: 'Soulever la barre d’une main', carac: 'force', base: 45,
        ok: { texte: 'Quatre cents grammes. Vous vous regardez. Il te supplie des yeux. Tu ne diras rien, il s’en va.', effets: [['stat', 'force', 1], ['stat', 'chance', 1]] },
        ko: { texte: '« VOLEUR DE RECORD ! » Il lâche tout et arme un ballon mou.', effets: [['jacques-lance']] } },
      { libelle: 'Passer dessous', carac: 'agilite', base: 45,
        ok: { texte: 'Tu passes dessous. Un disque te frôle. Il sent le carton neuf.', effets: [['stat', 'agilite', 1]] },
        ko: { texte: 'La barre plie. C’était un manche à balai. Il est très contrarié.', effets: [['jacques-lance'], ['bruit', 10]] } },
      { libelle: 'Lui offrir ta gourde', requis: 'gourde',
        ok: { texte: 'Il boit tout. « Un ADVERSAIRE loyal ! » Il s’écarte et te souhaite une médaille.', effets: [['perdre', 'gourde'], ['stat', 'chance', 2]] } },
    ],
    expire: { texte: 'Ses bras lâchent avant ta réponse. Le carton fait un bruit étonnant.', effets: [['jacques-lance'], ['bruit', 10]] },
  },
};

export const REPLIQUES = {
  'debut': ['« Dernier étage. Je n’ai jamais eu à monter jusqu’ici pour quelqu’un. »'],
  'programme': ['« Il y a une porte au bout du couloir. Gérard l’a touchée. Du bout des doigts. »'],
  'arrivee': ['« J’ai fermé derrière moi. »'],
  'alarme': ['« Quelqu’un a remis le courant. Quelqu’un veut sortir. »'],
  'noir': ['« Tu as éteint. » Un temps. « Merci. Je connais les lieux. »'],
  'verrou': ['« La sortie. Évidemment. Je t’y attends. »'],
  'appel': ['« Philippe est attendu en salle aux miroirs. » … « J’arrive. »'],
  'garde': ['« Prends ton temps. J’ai pris le mien. »', '« Un pas de plus, et on reprend au début. »'],
};

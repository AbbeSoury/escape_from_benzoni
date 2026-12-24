// Dialogues du rez-de-chaussée (0).
const SOUFFLER = [['souffle', 40], ['stress', -20]];

export const FACE_A_FACE = {
  titre: 'LA DERNIÈRE SÉANCE',
  recit: 'Il est là, entre toi et le jour. Il a remis son sifflet droit. Il a l’air fatigué, et ce n’est pas une bonne nouvelle. Le temps ralentit.',
  repliques: [
    '« Personne n’est jamais sorti par cette porte, Valentin. Je l’ai fait vérifier. »',
    '« Dehors, qui comptera tes tours ? Qui ? »',
    '« Encore une série. Après, on parlera de la porte. »',
  ],
  choix: [
    { id: 'battre', libelle: 'Se battre', carac: 'force', base: 20,
      ok: { texte: 'Tu lui rends quatre étages d’un coup d’épaule. Il s’assoit par terre, très surpris d’être assis.', effets: [['etourdi', 8], ['stat', 'force', 1]] },
      ko: { texte: 'Il encaisse sans bouger. « Le bassin, Valentin. Toujours le bassin. »', effets: [['charge']] } },
    { id: 'courir', libelle: 'Courir', carac: 'agilite', base: 35,
      ok: { texte: 'Tes jambes ont tout appris de lui. C’est la première fois qu’elles s’en servent contre lui.', effets: [['etourdi', 4], ['souffle', 100], ['stat', 'agilite', 1]] },
      ko: { texte: 'Le carrelage a été ciré. Pour toi, sans doute.', effets: [['charge']] } },
    { id: 'parler', libelle: 'Parler', carac: 'sangFroid', base: 32,
      ok: { texte: '« Je ne reviendrai pas demain. » Il cherche la réponse dans son bloc. Il n’a rien prévu pour ça. Il va regarder à la buvette.', effets: [['philippe-leurre', 'V5', 18], ['stat', 'sangFroid', 1]] },
      ko: { texte: '« Je ne reviendrai pas demain. » « Tu n’es pas encore parti. »', effets: [['charge']] } },
    { id: 'objet', libelle: 'Utiliser un objet', carac: 'chance', requisUn: ['sifflet', 'gourde'], variantes: {
      sifflet: { libelle: 'Siffler le départ', base: 58,
        ok: { texte: 'Un coup bref. Il part. Loin, vite, très bien placé. Il a toujours su obéir à un sifflet.', effets: [['perdre', 'sifflet'], ['philippe-leurre', 'B4', 18]] },
        ko: { texte: 'Un coup bref. « Faux départ », dit-il.', effets: [['perdre', 'sifflet'], ['charge']] } },
      gourde: { libelle: 'Lui tendre la gourde', base: 48,
        ok: { texte: 'Il boit. Il n’avait pas bu depuis longtemps. Il s’assoit, juste une minute.', effets: [['perdre', 'gourde'], ['etourdi', 9]] },
        ko: { texte: 'Il la vide sur le carrelage, lentement, sans te quitter des yeux.', effets: [['perdre', 'gourde'], ['charge']] } } } },
  ],
  expire: { texte: 'Tu regardes la porte derrière lui. Il regarde que tu la regardes.', effets: [['charge']] },
};

export const EVENEMENTS = {
  'attente': {
    titre: 'NUMÉRO 412',
    recit: 'La banquette est vide. Le distributeur de tickets en sort un, tout seul, et il porte ton nom. L’afficheur dit 411 depuis très longtemps.',
    replique: 'Une voix douce : « Votre séance va reprendre. »',
    choix: [
      { libelle: 'Déchirer le ticket', carac: 'sangFroid', base: 50,
        ok: { texte: 'L’afficheur hésite, puis passe à 413. Quelqu’un d’autre soupire. Ce n’est plus ton tour.', effets: [['stat', 'sangFroid', 1], ['stress', -15]] },
        ko: { texte: 'Il en sort un autre. Puis un autre. La machine n’est pas discrète.', effets: [['bruit', 14]] } },
      { libelle: 'Fouiller sous les coussins', carac: 'chance', base: 48,
        ok: { texte: 'Trois tickets de 1978, et un mot : « J’ai caché un levier. Bon courage au suivant. »', effets: [['indice', 'pied-de-biche'], ['stat', 'chance', 1]] },
        ko: { texte: 'Les coussins sont tièdes. Tous les quatre.', effets: [['stress', 20]] } },
      { libelle: 'T’asseoir, juste un instant', ok: { texte: 'Du vrai cuir faux. Tu comptes jusqu’à dix, et personne ne te corrige.', effets: SOUFFLER } },
    ],
    expire: { texte: 'L’afficheur passe à 412.', effets: [['stress', 15], ['bruit', 10]] },
  },

  'photomaton': {
    titre: 'QUATRE POSES',
    recit: 'Le photomaton se déclenche. Quatre éclairs. La bande tombe : toi, toi, toi. Sur la quatrième, tu as soixante ans, et le même maillot.',
    replique: 'La cabine demande : « Une autre série ? »',
    choix: [
      { libelle: 'Retourner la photo', carac: 'sangFroid', base: 48,
        ok: { texte: 'Au dos, de ton écriture : « Sorti ce matin. » Tu ne l’as pas encore écrit. Tu gardes la photo.', effets: [['stat', 'sangFroid', 1], ['stat', 'chance', 1]] },
        ko: { texte: 'Au dos, la même photo.', effets: [['stress', 25]] } },
      { libelle: 'Démonter le flash', carac: 'agilite', base: 48,
        ok: { texte: 'Tu coupes le fil avant le cinquième éclair. La cabine s’éteint en te remerciant.', effets: [['stat', 'agilite', 2]] },
        ko: { texte: 'Cinquième éclair. Tout le hall te voit. Toi, tu ne vois plus rien.', effets: [['bruit', 14], ['torche', 6]] } },
      { libelle: 'Fermer les yeux et souffler', ok: { texte: 'Derrière tes paupières, il fait orange. Presque comme dehors.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La bande continue de sortir. Sur la dixième photo, il n’y a plus que le maillot.', effets: [['stress', 20]] },
  },

  'flipper': {
    titre: 'SANS FIN',
    recit: 'Le flipper s’allume. « SANS FIN », une partie gratuite. La bille est déjà lancée. Le meilleur score est à PHI. Les neuf autres aussi.',
    replique: 'La machine te vouvoie : « Encore une bille ? »',
    choix: [
      { libelle: 'Battre le record', carac: 'agilite', base: 46,
        ok: { texte: 'VAL, en lettres orange, tout en haut. Une trappe s’ouvre : un vieux sifflet, pour services rendus.', effets: [['objet', 'sifflet'], ['stat', 'agilite', 1]] },
        ko: { texte: 'TILT. Toutes les cloches de la maison sonnent ta défaite.', effets: [['bruit', 18]] } },
      { libelle: 'Lui donner un coup de hanche', carac: 'force', base: 50,
        ok: { texte: 'La bille tombe. Le score aussi, jusqu’à zéro. Quelque part, Philippe a dû le sentir.', effets: [['stat', 'force', 2]] },
        ko: { texte: 'Il te le rend. Au même endroit.', effets: [['lenteur', 4], ['stress', 10]] } },
      { libelle: 'Regarder la bille rouler', ok: { texte: 'Elle monte, elle descend, elle ne va nulle part. Tu compatis. Ça repose.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La bille se perd. « Encore ? » « Encore ? » « Encore ? »', effets: [['bruit', 12], ['stress', 10]] },
  },

  'dossiers': {
    titre: 'V, COMME VALENTIN',
    recit: 'Un tiroir s’avance tout seul. Ta fiche dedans, et trente ans de fiches après elle. Des séances datées, notées, signées. Elles n’ont pas encore eu lieu.',
    replique: 'La dernière page est blanche. Elle a l’air de lui faire peur.',
    choix: [
      { libelle: 'Lire la page blanche', carac: 'sangFroid', base: 48,
        ok: { texte: 'En filigrane : « S’il arrête mon chronomètre, je ne saurai plus quoi faire. » Son écriture. Le chronomètre est dans son bureau.', effets: [['stat', 'sangFroid', 2], ['stress', -10]] },
        ko: { texte: 'Elle se remplit pendant que tu la regardes.', effets: [['stress', 25]] } },
      { libelle: 'Chercher les notes du gardien', carac: 'chance', base: 48,
        ok: { texte: 'Classé à G, comme gentil : l’endroit où il laisse la clé du rideau.', effets: [['indice', 'cle-rideau'], ['stat', 'chance', 1]] },
        ko: { texte: 'Le tiroir se referme. Pas sur tes doigts. Pas loin.', effets: [['bruit', 14]] } },
      { libelle: 'Refermer doucement le tiroir', ok: { texte: 'Il ronronne en rentrant. Trente ans de moins sur les épaules.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Une fiche glisse au sol. Date : ce soir. Appréciation : « Lent à décider. »', effets: [['stress', 15]] },
  },

  'repondeur': {
    titre: 'VOUS AVEZ TRENTE MESSAGES',
    recit: 'Le répondeur du club-house clignote. La bande démarre : la voix de Philippe, plus jeune. « Allô, c’est moi. J’ai fini tard. Personne ne décroche ? »',
    replique: 'Message deux. La même phrase. Il appelait ici, d’ici.',
    choix: [
      { libelle: 'Écouter jusqu’au dernier', carac: 'endurance', base: 50,
        ok: { texte: 'Message trente : « Bon. Alors je reste. » Tu sais maintenant de quoi il a peur. Ça aide, d’une drôle de façon.', effets: [['stat', 'endurance', 1], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'Message trente et un : « Valentin est au club-house. »', effets: [['bruit', 16], ['stress', 10]] } },
      { libelle: 'Enregistrer une annonce', carac: 'agilite', base: 50,
        ok: { texte: '« Philippe est demandé à la cuisine. » La bande part toute seule dans les haut-parleurs. Il y court.', effets: [['philippe-leurre', 'F3', 18], ['stat', 'agilite', 1]] },
        ko: { texte: 'Larsen. Dans toutes les pièces à la fois.', effets: [['bruit', 18]] } },
      { libelle: 'Effacer la bande', ok: { texte: 'Le voyant s’éteint. Le silence qui suit est presque poli.', effets: SOUFFLER } },
    ],
    expire: { texte: 'La bande arrive au bout et tourne à vide. Clac. Clac. Clac.', effets: [['bruit', 12]] },
  },

  'monte-charge': {
    titre: 'LE BON DE LIVRAISON',
    recit: 'Une horloge pointeuse, au mur du quai. Elle avale une carte, la mâche, la recrache. Tes heures. Le total ne tient pas dans la case.',
    replique: 'Elle attend. Le tampon « DÉPART » n’a jamais servi.',
    choix: [
      { libelle: 'Tamponner « DÉPART »', carac: 'force', base: 48,
        ok: { texte: 'Le tampon résiste, puis cède. Un bruit d’os qui se remet en place. Tu te sens plus léger d’un contrat.', effets: [['stat', 'force', 1], ['stat', 'endurance', 1], ['souffle', 100]] },
        ko: { texte: 'Le tampon casse. La sonnerie de fin de poste, elle, marche encore très bien.', effets: [['bruit', 18]] } },
      { libelle: 'Lire la carte de Philippe', carac: 'chance', base: 50,
        ok: { texte: 'Arrivée : 1978. Départ : rien. Au dos, il a noté où il range la télécommande de sa voiture.', effets: [['indice', 'telecommande'], ['stat', 'chance', 1]] },
        ko: { texte: 'La pointeuse referme sa bouche. Elle a gardé un bouton de ta manche.', effets: [['stress', 15]] } },
      { libelle: 'Pointer une pause', ok: { texte: 'Deux minutes, payées. Tu les prends debout, par habitude.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Elle pointe pour toi. « HEURE SUPPLÉMENTAIRE ».', effets: [['stress', 15], ['bruit', 8]] },
  },

  'jacques-serpilliere': {
    titre: 'JACQUES FAURE FAIT BRILLER',
    recit: 'Quelqu’un chantonne dans le couloir. Une moustache, un seau, une serpillière tenue comme une lance. Le sol brille sur dix mètres.',
    replique: '« SOL MOUILLÉ ! Celui qui glisse a PERDU ! HÉ HÉ ! C’est MOI qui ferme, ce matin ! »',
    choix: [
      { libelle: 'Admirer le travail', carac: 'sangFroid', base: 48,
        ok: { texte: '« Personne ne regarde JAMAIS le sol ! » Il essuie une larme avec la serpillière et te glisse où trouver un badge.', effets: [['indice', 'badge-double'], ['stat', 'sangFroid', 1]] },
        ko: { texte: '« Tu as marché LÀ. » Il montre une trace. Il la montre fort.', effets: [['bruit', 18]] } },
      { libelle: 'Traverser en glissade', carac: 'agilite', base: 45,
        ok: { texte: 'Dix mètres, bras écartés. Il note 9,8. Il part chercher un podium.', effets: [['stat', 'agilite', 1], ['stat', 'chance', 1]] },
        ko: { texte: 'Tu finis dans le seau. « PERDU ! » Il arme son ballon mou.', effets: [['jacques-lance']] } },
      { libelle: 'Lui prendre la serpillière', carac: 'force', base: 45,
        ok: { texte: 'Il tire, tu tires. Il lâche le premier et salue. « Relève assurée ! » Il s’en va, libre.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Il ne lâche pas. Le seau, si. Tout le couloir sonne.', effets: [['bruit', 16], ['jacques-lance']] } },
      { libelle: 'Lui offrir ta gourde', requis: 'gourde',
        ok: { texte: 'Il la verse dans le seau. « De la MENTHE ! » Il te jure une amitié éternelle, puis oublie ton nom.', effets: [['perdre', 'gourde'], ['stat', 'chance', 2]] } },
    ],
    expire: { texte: '« Tu SÈCHES ! » Il a l’air très content de sa blague. Il lance quand même.', effets: [['jacques-lance'], ['bruit', 10]] },
  },
};

export const REPLIQUES = {
  'debut': ['« Rez-de-chaussée. Personne ne m’avait encore obligé à monter jusqu’ici. »'],
  'programme': ['« Tu entends ce tic-tac ? C’est mon grand chronomètre. Il tourne depuis 1978. Il ne s’arrête jamais. »'],
  'arrivee': ['« Le jour va se lever. Ça ne nous regarde pas. »'],
  'arme': ['« Quelqu’un touche à mon rideau. »'],
  'rideau': ['« Non. Pas la porte. PAS LA PORTE. »'],
  'portail': ['« Ma voiture. Tu veux partir avec MA lumière. J’arrive. »'],
  'chrono': ['« … » Un long silence dans les haut-parleurs. « Il est quelle heure, Valentin ? »'],
  'appel': ['« Allô ? Oui. À la buvette ? Pour moi ? … J’arrive. »'],
  'garde': ['« Il fait froid, dehors. Je dis ça pour toi. »', '« Je suis resté devant cette porte trente ans. Je peux finir la nuit. »'],
};

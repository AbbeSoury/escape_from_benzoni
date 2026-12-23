// Textes ajoutés par la V1 et communs aux niveaux. Complètent TEXTES de ../dialogues-donnees.js,
// et l'emportent en cas de clé identique (fusion en profondeur, voir docs/studio/briefs/v1-commun.md, C6).
const CAUSE_VU = 'Il t’a vu, et tu n’as pas cassé sa ligne de vue à temps.';

export const TEXTES_V1 = {
  accueil: { sousTitre: 'Trois niveaux sous terre' },
  boutons: { recommencer: 'Recommencer ce niveau', nouvelle: 'Nouvelle partie' },
  options: { reduireEffets: 'Réduire les effets (vacillements, secousses, grain, coupures brusques)' },
  commandes: [
    ['Regarder', 'Souris'], ['Bouger', 'ZQSD ou flèches'], ['Courir', 'Maj'], ['S’accroupir', 'C'],
    ['Agir, se cacher', 'E'], ['Lampe', 'T ou clic droit'], ['Sifflet', 'F'], ['Gourde', 'G'],
    ['Choisir', '1 à 4 ou clic'], ['Pause', 'Échap'],
  ],
  conseils: [ // un seul à la fois, la première fois que le cas se présente
    { id: 'lampe',    texte: 'T : éteindre la lampe. Elle t’éclaire, et elle te montre.' },
    { id: 'vacille',  texte: 'La lampe faiblit quand il approche.' },
    { id: 'cachette', texte: 'E : te cacher. S’il t’a vu entrer, il ouvrira.' },
    { id: 'stress',   texte: 'Ton souffle s’entend. Cherche de la lumière, ou une cachette.' },
  ],
  objets: {
    'fusible': 'Fusible', 'fusible-2': 'Second fusible', 'embout': 'Embout carré', 'manivelle-montee': 'Manivelle montée',
    'pince': 'Coupe-boulon', 'cle-rouillee': 'Clé rouillée', 'cle-huilee': 'Clé huilée', 'badge': 'Badge du gardien',
    'burette': 'Burette d’huile', 'courroie': 'Courroie', 'fusible-alarme': 'Fusible de l’alarme',
    'cisaille': 'Cisaille', 'gants': 'Gants isolants', 'plan-evacuation': 'Plan d’évacuation', 'plan': 'Plan de l’étage',
  },
  // Ligne d'objectif ajoutée par un indice. {objet} vient de `objets`, {nom} de l'emplacement tiré.
  indice: '{objet} : {nom}.',
  cachette: {
    entrer: 'Te cacher dans {nom}', sortir: 'E : sortir',
    fouille: 'Retiens ton souffle : {chance} %',
    reussi: 'La main lâche la poignée. Les pas s’éloignent.',
    rate: 'Le métal grince. La porte s’ouvre.',
    refus: 'Pas maintenant : il te regarde.',
  },
  code: { titre: 'COMPOSE LE CODE', aide: '0 à 9, Retour arrière, Entrée. Échap ou E : renoncer.' },
  interludes: { // affichés entre deux niveaux
    '-3': { titre: 'NIVEAU -3', texte: 'Gymnase municipal, fermé au public. Pas à toi.' },
    '-2': { titre: 'NIVEAU -2', texte: 'Trente-deux marches. En bas, quelqu’un compte les tiennes.' },
    '-1': { titre: 'NIVEAU -1', texte: 'Tu montes. La lumière, non.' },
  },
  bilanCourt: '{titre} : {temps}. {stat}', // {stat} : meilleure progression, ex. « Sang-froid +2 », ou « Tu es entier. »
  gameover: {
    titre: 'PHILIPPE T’A RATTRAPÉ',
    texte: 'Il ne crie pas. Il remet le chronomètre à zéro. « On reprend. »',
    causes: {
      vu: CAUSE_VU, proximite: CAUSE_VU, rencontre: CAUSE_VU, apercu: CAUSE_VU,
      lampe: 'Il a vu ta lampe de loin. Éteins-la quand elle faiblit.',
      bruit: 'Il t’a entendu. Accroupi, tu ne fais aucun bruit.',
      souffle: 'Il a entendu ton souffle. Au calme, il redevient silencieux.',
      cache: 'Il t’a vu entrer dans ta cachette. Sème-le d’abord.',
      fouille: 'Il a ouvert ta cachette, et tu n’as pas réussi à lui échapper.',
      leurre: 'Il inspectait un bruit, et tu étais sur son chemin.',
      garde: 'Il gardait la sortie. Attire-le ailleurs avant de t’approcher.',
      echec: 'Il a chargé après ton choix raté. Garde du souffle pour sprinter.',
      autre: 'Il te cherchait, et tu étais au mauvais endroit.',
    },
  },
  bilan: { titre: 'TU ES SORTI DU SOUS-SOL', niveaux: 'Niveaux', suite: 'La suite : rez-de-chaussée, à venir.' },
};

// Répliques valables à tous les niveaux. Un niveau peut remplacer une clé.
// `poursuite` : une seule réplique à l'entrée, puis plus rien. Son silence est la menace.
export const REPLIQUES_V1 = {
  'ronde': [
    '« Une. Deux. Une. Deux. Il en manque un. »',
    '« J’ai tout mon temps. C’est moi qui tiens le chronomètre. »',
    '« Je connais ton pas, Valentin. Il traîne du gauche. »',
    '« Tu n’es pas perdu. Tu es à l’entraînement. »',
  ],
  'soupcon': ['« … »', '« Ça, c’était une semelle. »', '« Encore un pas. Vas-y. »', '« Jacques ? Non. Trop discret. »'],
  'poursuite': ['« Te voilà. »', '« VALENTIN. »', '« Cours. C’est l’exercice. »'],
  'recherche': ['« Je t’entends ne pas respirer. »', '« On va arrêter de jouer. »', '« Il n’y a qu’une sortie. Je sais laquelle. »'],
  'abandon': ['« Bon. Je note : absent. »', '« Je repasserai. Je repasse toujours. »'],
  'etourdi': ['« Pause technique. J’ai dit TECHNIQUE. »'],
  'fouille': ['« Celui-là est mal fermé. »','« Toc. Toc. »'],
  'lumiere': ['« On économise. »'], // quand il coupe une zone
};

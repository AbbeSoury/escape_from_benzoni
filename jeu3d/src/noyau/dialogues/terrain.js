// Dialogues du terrain (-3). Les huit événements et le face à face restent ceux de la V0 ;
// ce fichier noircit les entrées en matière et retire ce qui ne va pas au handball.
import { EVENEMENTS as V0, FACE_A_FACE as FACE_V0 } from '../dialogues-donnees.js';

const RECITS = {
  'distributeur': 'Seule lumière du couloir. Une gourde pend à sa spirale depuis 1974. Une pancarte dit : « En panne depuis hier. »',
  'micro': 'Sur la table de marque, un micro à piles grésille. Il est ouvert. Il l’était déjà quand tu as parlé tout seul.',
  'mannequin': 'Un mannequin en survêtement t’attend entre les étagères. Tout à l’heure, il était de dos. Son dossard dit : « VALENTIN, TITULAIRE ».',
  'objets-trouves': 'Sous les gradins, un carton : « OBJETS TROUVÉS. NE PAS TROUVER. » Les propriétaires, eux, ne sont pas mentionnés.',
  'parcours': 'Plinths, tapis, plots, alignés au millimètre dans le noir. Un chronomètre géant affiche « VALENTIN : JAMAIS TERMINÉ ».',
  'telephone': 'Un vieux téléphone sonne dans le couloir. Son fil est coupé.',
  'jacques-passage': 'Quelqu’un occupe toute la largeur du passage. Ce n’est pas Philippe. Un ballon dégonflé sous chaque bras.',
  'jacques-gradins': 'Une ombre bouche la trouée des gradins, debout devant un tas de ballons morts. Elle rit. C’est Jacques Faure.',
};

export const EVENEMENTS = {};
for (const id in V0) EVENEMENTS[id] = { ...V0[id], recit: RECITS[id] };

const mannequin = V0['mannequin'], [rouler, ...autres] = mannequin.choix;
EVENEMENTS['mannequin'] = {
  ...EVENEMENTS['mannequin'],
  choix: [
    { ...rouler, ok: { ...rouler.ok, texte: 'Il glisse jusqu’à la ligne médiane. Au loin : « ENFIN, VALENTIN ! Tiens-toi droit ! »' } },
    ...autres,
  ],
};

export const FACE_A_FACE = {
  ...FACE_V0,
  recit: 'Le chronomètre s’arrête. Il est là, à quatre mètres, et il ne crie pas. Le temps ralentit. Pas pour longtemps.',
  repliques: [
    '« Te voilà. On avait dit : encore une petite série. »',
    '« Tu as signé pour une séance d’essai. L’essai n’est pas concluant. On recommence. »',
    '« Personne ne quitte le terrain. Demande aux onze autres. Tu marches dessus. »',
  ],
};

export const REPLIQUES = {
  'debut': ['« Numéro douze. Je descends. »'],
  'programme': ['« J’ai préparé un petit programme. Onze l’ont commencé. »'],
  'arrivee': ['« Je suis en bas. Qui a touché à mon armoire ? »'],
  'courant': ['« De la lumière. Bien. Je vais mieux te voir. »'],
  'porte': ['« Cette porte est pour ceux qui ont fini. Personne n’a fini. »'],
};

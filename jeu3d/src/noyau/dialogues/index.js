// Tout ce que disent les niveaux, par identifiant de niveau.
import * as prologue from './prologue.js';
import * as terrain from './terrain.js';
import * as vestiaires from './vestiaires.js';
import * as salles from './salles.js';
import * as hall from './hall.js';

export const DIALOGUES = { prologue, terrain, vestiaires, salles, hall }; // { EVENEMENTS, FACE_A_FACE, REPLIQUES }
export { INCIDENTS } from './incidents.js';
export { TEXTES_V1, REPLIQUES_V1 } from './commun.js';

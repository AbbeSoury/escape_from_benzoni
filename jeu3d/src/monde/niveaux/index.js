// Niveaux jouables, dans l'ordre de la montée. Le premier est l'introduction, que l'on peut passer.
import { PROLOGUE } from './prologue-donnees.js';
import { TERRAIN } from './terrain-donnees.js';
import { VESTIAIRES } from './vestiaires-donnees.js';
import { SALLES } from './salles-donnees.js';
import { HALL } from './hall-donnees.js';

export const NIVEAUX = { prologue: PROLOGUE, terrain: TERRAIN, vestiaires: VESTIAIRES, salles: SALLES, hall: HALL };
export const ORDRE = ['prologue', 'terrain', 'vestiaires', 'salles', 'hall'];

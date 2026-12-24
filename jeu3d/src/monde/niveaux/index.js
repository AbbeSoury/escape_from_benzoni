// Niveaux jouables, dans l'ordre de la montée.
import { TERRAIN } from './terrain-donnees.js';
import { VESTIAIRES } from './vestiaires-donnees.js';
import { SALLES } from './salles-donnees.js';
import { HALL } from './hall-donnees.js';

export const NIVEAUX = { terrain: TERRAIN, vestiaires: VESTIAIRES, salles: SALLES, hall: HALL };
export const ORDRE = ['terrain', 'vestiaires', 'salles', 'hall'];

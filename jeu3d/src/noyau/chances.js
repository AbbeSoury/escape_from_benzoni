import { CARACS } from './dialogues-donnees.js';
import { REGLAGES } from './constantes.js';

const { min, max, parPoint, parChance, parUsage, stressHaut, parStress } = REGLAGES.chance;

// Entier de 5 à 95, ou 100 si le choix ne teste rien. Seuls les choix du face à
// face ont un `id`, donc seuls eux perdent des chances à l'usage.
export function calculerChance(choix, etat) {
  if (!choix.carac) return 100;
  let chance = choix.base + parPoint * (etat.stats[choix.carac] - CARACS[choix.carac].depart);
  if (choix.carac !== 'chance') chance += parChance * (etat.stats.chance - CARACS.chance.depart);
  if (choix.id) chance -= parUsage * (etat.usages[choix.id] || 0);
  if (etat.stress >= stressHaut) chance -= parStress;
  return Math.round(Math.min(max, Math.max(min, chance)));
}

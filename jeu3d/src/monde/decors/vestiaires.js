// Décor gris en attendant R2 : volumes exacts, lumière, portes et objets. Voir l'API en tête de ../socle.js.
export function creerDecorVestiaires(socle) {
  socle.mursEtSols();
  return socle.decorGris();
}

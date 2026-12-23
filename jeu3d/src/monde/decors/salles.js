// Décor gris en attendant R1 : volumes exacts, lumière, portes et objets. Voir l'API en tête de ../socle.js.
export function creerDecorSalles(socle) {
  socle.mursEtSols();
  return socle.decorGris();
}

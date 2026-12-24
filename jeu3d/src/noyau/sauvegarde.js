const CLE = 'benzoni3d.progression', VERSION = 2;

export const FINS = ['grande-porte', 'parking', 'chrono'];

// Renvoie les fins déjà découvertes, celle-ci comprise.
export function sauverProgression(etat, fin) {
  const vues = FINS.filter((f) => f === fin || lireProgression()?.fins?.includes(f));
  try {
    localStorage.setItem(CLE, JSON.stringify({
      version: VERSION, niveauSuivant: 0, stats: etat.stats, objets: etat.objets,
      temps: Math.round(etat.tempsTotal), graine: etat.graine, fins: vues,
      solutions: Object.fromEntries(etat.historique.niveaux.map(({ id, solution }) => [id, solution])),
    }));
  } catch { /* stockage refusé : la partie compte quand même */ }
  return vues;
}

export function lireProgression() {
  try {
    const lue = JSON.parse(localStorage.getItem(CLE));
    return lue && lue.version === VERSION ? lue : null;
  } catch { return null; }
}

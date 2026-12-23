const CLE = 'benzoni3d.progression', VERSION = 2;

export function sauverProgression(etat) {
  try {
    localStorage.setItem(CLE, JSON.stringify({
      version: VERSION, niveauSuivant: 0, stats: etat.stats, objets: etat.objets,
      temps: Math.round(etat.tempsTotal), graine: etat.graine,
      solutions: Object.fromEntries(etat.historique.niveaux.map(({ id, solution }) => [id, solution])),
    }));
    return true;
  } catch { return false; }
}

export function lireProgression() {
  try {
    const lue = JSON.parse(localStorage.getItem(CLE));
    return lue && lue.version === VERSION ? lue : null;
  } catch { return null; }
}

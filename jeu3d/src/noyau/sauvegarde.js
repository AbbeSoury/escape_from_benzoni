const CLE = 'benzoni3d.progression';

export function sauverProgression(etat) {
  try {
    localStorage.setItem(CLE, JSON.stringify({
      version: 1, niveauSuivant: -2, stats: etat.stats, objets: etat.objets,
      temps: Math.round(etat.temps), graine: etat.graine,
    }));
    return true;
  } catch { return false; }
}

export function lireProgression() {
  try {
    const lue = JSON.parse(localStorage.getItem(CLE));
    return lue && lue.version === 1 ? lue : null;
  } catch { return null; }
}

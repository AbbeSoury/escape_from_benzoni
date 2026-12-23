const CLE = 'benzoni3d.options';

export function creerOptions(bus) {
  const valeurs = {
    volume: 0.8,
    sensibilite: 1,
    reduireEffets: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  const bornes = { volume: [0, 1], sensibilite: [0.2, 3] };

  function valider(cle, valeur) {
    if (cle === 'reduireEffets') return typeof valeur === 'boolean' ? valeur : valeurs[cle];
    const n = Number(valeur);
    return Number.isFinite(n) ? Math.min(bornes[cle][1], Math.max(bornes[cle][0], n)) : valeurs[cle];
  }

  try {
    const lues = JSON.parse(localStorage.getItem(CLE)) || {};
    for (const cle of Object.keys(valeurs)) if (cle in lues) valeurs[cle] = valider(cle, lues[cle]);
  } catch { /* stockage indisponible ou illisible : valeurs par défaut */ }

  return {
    valeurs,
    definir(cle, valeur) {
      if (!(cle in valeurs)) return;
      valeurs[cle] = valider(cle, valeur);
      try { localStorage.setItem(CLE, JSON.stringify(valeurs)); } catch { /* sans sauvegarde */ }
      bus.emit('options:change', { ...valeurs });
    },
  };
}

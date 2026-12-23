// Générateur à graine (mulberry32). deriver(nom) donne une suite indépendante.
function hacher(texte) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export function creerAleatoire(graine) {
  let etat = hacher(`graine:${graine}`);
  const alea = {
    graine,
    suivant() {
      etat = (etat + 0x6D2B79F5) | 0;
      let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    entier(n) { return Math.floor(alea.suivant() * n); }, // de 0 à n - 1
    choisir(tableau) { return tableau[alea.entier(tableau.length)]; },
    melanger(tableau) { // renvoie une copie
      const copie = tableau.slice();
      for (let i = copie.length - 1; i > 0; i--) {
        const j = alea.entier(i + 1);
        const tampon = copie[i]; copie[i] = copie[j]; copie[j] = tampon;
      }
      return copie;
    },
    deriver(nom) { return creerAleatoire(`${graine}/${nom}`); },
  };
  return alea;
}

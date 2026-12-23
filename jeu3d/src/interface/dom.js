// Petit constructeur d'éléments. enfants : textes ou éléments.
export function el(balise, classe, ...enfants) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  e.append(...enfants);
  return e;
}

// Écrit seulement si le texte change : évite de recalculer la page à chaque image.
export function ecrire(element, texte) {
  if (element.textContent !== texte) element.textContent = texte;
}

export function duree(secondes) {
  const s = Math.round(secondes);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
}

// Espaces insécables : ni guillemet ni ponctuation seuls en bout de ligne.
export function typo(texte) {
  return texte.replace(/« /g, '«\u00a0').replace(/ ([»!?:;%])/g, '\u00a0$1');
}

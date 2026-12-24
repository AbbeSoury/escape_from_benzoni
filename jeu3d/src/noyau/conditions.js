// Conditions des données de niveau (v1-commun, C4) : 'objet:x', '!drapeau:x', 'mobile:id=etat'…
const TESTS = {
  objet: (c, nom) => c.etat.objets.includes(nom),
  drapeau: (c, nom) => !!c.etat.drapeaux[nom],
  mobile: (c, nom, valeur) => c.collisions.etatObstacle(nom) === valeur && !c.collisions.enMouvement(nom),
  moteur: (c, nom) => c.etat.moteurs[nom] > 0,
  vu: (c, nom) => !!c.etat.vues[nom],
  poste: (c) => c.philippe.poste !== null,
  garde: (c) => c.philippe.enGarde,
};
const analysees = new Map(); // lues à chaque image : le découpage n'est fait qu'une fois

export function analyser(texte) {
  let a = analysees.get(texte);
  if (a) return a;
  const nie = texte[0] === '!';
  const [type, reste] = (nie ? texte.slice(1) : texte).split(':');
  const [nom, valeur] = reste.split('=');
  if (!TESTS[type]) throw new Error(`Condition inconnue : ${texte}`);
  a = { nie, type, nom, valeur, test: TESTS[type] };
  analysees.set(texte, a);
  return a;
}

export function verifier(liste, contexte) {
  if (liste) for (let i = 0; i < liste.length; i++) {
    const a = analyser(liste[i]);
    if (a.test(contexte, a.nom, a.valeur) === a.nie) return false;
  }
  return true;
}

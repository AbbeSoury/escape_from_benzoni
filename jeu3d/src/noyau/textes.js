// Textes de la V0 complétés par ceux de la V1, et recherche des répliques (v1-commun, C6).
import { CARACS, REPLIQUES, TEXTES as V0 } from './dialogues-donnees.js';
import { DIALOGUES, REPLIQUES_V1, TEXTES_V1 } from './dialogues/index.js';

const estObjet = (v) => v && typeof v === 'object' && !Array.isArray(v);
function fusionner(a, b) {
  const sortie = { ...a };
  for (const cle in b) sortie[cle] = estObjet(a[cle]) && estObjet(b[cle]) ? fusionner(a[cle], b[cle]) : b[cle];
  return sortie;
}

export { CARACS };
export const TEXTES = fusionner(V0, TEXTES_V1);

// Du plus précis au plus général : niveau, V1, V0.
export function repliques(contexte, cle) {
  return contexte.dialoguesNiveau.REPLIQUES[cle] ?? REPLIQUES_V1[cle] ?? REPLIQUES[cle];
}

export const titreEvenement = (niveau, id) => DIALOGUES[niveau].EVENEMENTS[id].titre;

export const dureeLecture = (texte) => 1.5 + texte.length * 0.05; // s

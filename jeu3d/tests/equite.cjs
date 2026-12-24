#!/usr/bin/env node
// Mesure d'équité : des parties entières jouées par un pilote, avec événements, incidents et Philippe.
// Aucun critère ici, seulement des chiffres. Touches et souris sont simulées par des événements de page.
// REGLAGES='stress.cache=-4 cache.base=60' essaie des constantes sans toucher au jeu. DETAIL=1 : une ligne par essai.
// node jeu3d/tests/equite.cjs [parties=20] [prudent|presse|cherche] [première graine=1]
const { servir, ouvrir, chromium } = require('./outils.cjs');
// Verrou de souris immédiat et pas de son : des centaines de parties n'ont pas à attendre le navigateur.
const VERROU = () => {
  delete window.AudioContext; delete window.webkitAudioContext;
  let tenu = null; const dire = () => document.dispatchEvent(new Event('pointerlockchange'));
  Object.defineProperty(document, 'pointerLockElement', { get: () => tenu });
  Element.prototype.requestPointerLock = function () { tenu = this; dire(); return Promise.resolve(); };
  document.exitPointerLock = () => { if (tenu) { tenu = null; dire(); } };
};
const STYLES = { prudent: { prudent: true }, cherche: { prudent: true, cherche: true }, presse: {} };

async function jouerParties(p, { parties, style, depart = 1, essaisMax = 8 }) {
  const lignes = [];
  for (let g = depart; g < depart + parties; g++) lignes.push(...await p.ev(async ([graine, options, max]) => {
    const sortie = [], ordre = graine % 2 ? ['courant', 'escalier', 'clavier', 'grande-porte'] : ['manivelle', 'ascenseur', 'noir', 'parking'];
    __jeu.demarrer(graine, -3); __jeu.contexte.entrees.verrouiller(); // rendu au bilan précédent
    let s = graine * 7919; const alea = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const solution of ordre) for (let essai = 0; essai < max; essai++) {
      const r = await __pilote.jouer({ solution, alea, ...options }, 900);
      const p = r.passages, k = p.map((x) => x[2]).lastIndexOf('poursuite');
      const morte = r.phase === 'gameover';
      sortie.push({ graine, solution, essai, t: r.t, gagne: !!r.gagne, cause: r.cause, bilan: r.bilan, fouilles: r.fouilles, incidents: r.incidents, etape: r.etape, phase: r.phase,
        // Ce que le joueur a eu pour réagir avant la fin.
        sansFace: morte && !r.bilan.faceDansPoursuite, depuisAlerte: morte && r.bilan.tAlerte >= 0 ? +(r.t - r.bilan.tAlerte).toFixed(1) : null,
        depuisPoursuite: morte && r.bilan.tPoursuite >= 0 ? +(r.t - r.bilan.tPoursuite).toFixed(1) : null,
        origine: k >= 0 ? p[k][3] : null, premier: p.find((x) => x[2] === 'poursuite')?.[0] ?? null, ecart: r.D });
      if (r.gagne) { if (r.phase === 'interlude') __jeu.avancer(7); break; }
      if (!morte || essai === max - 1) return sortie;
      __jeu.recommencer();
    }
    return sortie;
  }, [g, STYLES[style], essaisMax]));
  return lignes;
}

const med = (l) => (l.length ? [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] : null);
const compter = (l) => Object.entries(l.reduce((a, x) => ((a[x] = (a[x] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
function resumer(l) {
  const sortie = [];
  for (const s of ['courant', 'manivelle', 'escalier', 'ascenseur', 'clavier', 'noir', 'grande-porte', 'parking']) {
    const x = l.filter((r) => r.solution === s); if (!x.length) continue;
    const g = x.filter((r) => r.gagne), m = x.filter((r) => r.phase === 'gameover'), un = x.filter((r) => r.essai === 0);
    sortie.push(`${s} : ${un.filter((r) => r.gagne).length}/${un.length} au 1er essai, ${g.length}/${x.length} essais réussis, durée médiane ${med(g.map((r) => r.t))} s ; morts : ${compter(m.map((r) => r.cause))} ; `
      + `poursuites/essai ${(x.reduce((a, r) => a + r.bilan.fuites, 0) / x.length).toFixed(1)}, faces ${(x.reduce((a, r) => a + r.bilan.faces, 0) / x.length).toFixed(1)}, cachettes ${(x.reduce((a, r) => a + r.bilan.caches, 0) / x.length).toFixed(1)}, campé ${x.filter((r) => r.bilan.campe).length} ; `
      + `mort sans face à face dans la poursuite ${m.filter((r) => r.sansFace).length}/${m.length}, moins de 3 s après le premier signe ${m.filter((r) => r.depuisAlerte !== null && r.depuisAlerte < 3).length}`
      + (x.some((r) => !r.gagne && r.phase !== 'gameover') ? ` ; INACHEVÉS ${x.filter((r) => !r.gagne && r.phase !== 'gameover').map((r) => `${r.graine}/${r.etape}/${r.bilan.bloque}/${r.phase}/${r.t}`).slice(0, 4)}` : ''));
  }
  return sortie.join('\n');
}

const regler = (p, texte) => p.ev(async (t) => {
  const { REGLAGES } = await import('/jeu3d/src/noyau/constantes.js');
  for (const x of t.split(' ')) {
    const [chemin, v] = x.split('='), cles = chemin.split('.'), fin = cles.pop();
    const o = cles.reduce((a, k) => a[k], REGLAGES); if (!(fin in o)) throw new Error(`Réglage inconnu : ${chemin}`); o[fin] = JSON.parse(v);
  }
}, texte);

async function principal() {
  const [parties = '20', style = 'prudent', depart = '1'] = process.argv.slice(2);
  // Un navigateur par page : une seule page à la fois peut tenir le verrou de la souris.
  const { serveur, base } = await servir(), navs = await Promise.all([0, 1, 2].map(() => chromium.launch()));
  try {
    const pages = await Promise.all(navs.map(async (nav) => { const p = await ouvrir(nav, base, { init: VERROU }); await p.entrer(); if (process.env.REGLAGES) await regler(p, process.env.REGLAGES); return p; }));
    let g = +depart; const l = [], fin = +depart + +parties;
    await Promise.all(pages.map(async (p) => { while (g < fin) l.push(...await jouerParties(p, { parties: 1, style, depart: g++ })); }));
    const p = { defauts: pages.flatMap((x) => x.defauts) };
    console.log(`Style ${style}, ${parties} parties\n${resumer(l)}`);
    if (process.env.DETAIL) for (const r of l) console.log(JSON.stringify(r));
    if (p.defauts.length) console.log('Console :', p.defauts.slice(0, 5));
  } finally { await Promise.all(navs.map((n) => n.close())); serveur.close(); }
}
if (require.main === module) principal().catch((e) => { console.error(e); process.exit(2); });
module.exports = { jouerParties, resumer, VERROU };

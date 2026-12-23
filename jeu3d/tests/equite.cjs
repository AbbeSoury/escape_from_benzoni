#!/usr/bin/env node
// Mesure d'équité : des parties entières jouées par un pilote, avec événements, incidents et Philippe.
// Aucun critère ici, seulement des chiffres. Touches et souris sont simulées par des événements de page.
// node jeu3d/tests/equite.cjs [parties=20] [prudent|presse|cherche] [première graine=1]
const { servir, ouvrir, chromium } = require('./outils.cjs');
const STYLES = { prudent: { prudent: true }, cherche: { prudent: true, cherche: true }, presse: {} };

async function jouerParties(p, { parties, style, depart = 1, essaisMax = 8, reglages = null }) {
  const lignes = [];
  for (let g = depart; g < depart + parties; g++) lignes.push(...await p.ev(async ([graine, options, max, R]) => {
    const sortie = [], ordre = graine % 2 ? ['courant', 'escalier', 'clavier'] : ['manivelle', 'ascenseur', 'noir'];
    __jeu.demarrer(graine);
    if (R) new Function('j', R)(__jeu);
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
  }, [g, STYLES[style], essaisMax, reglages]));
  return lignes;
}

const med = (l) => (l.length ? [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] : null);
const compter = (l) => Object.entries(l.reduce((a, x) => ((a[x] = (a[x] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
function resumer(l) {
  const sortie = [];
  for (const s of ['courant', 'manivelle', 'escalier', 'ascenseur', 'clavier', 'noir']) {
    const x = l.filter((r) => r.solution === s); if (!x.length) continue;
    const g = x.filter((r) => r.gagne), m = x.filter((r) => r.phase === 'gameover'), un = x.filter((r) => r.essai === 0);
    sortie.push(`${s} : ${un.filter((r) => r.gagne).length}/${un.length} au 1er essai, ${g.length}/${x.length} essais réussis, durée médiane ${med(g.map((r) => r.t))} s ; morts : ${compter(m.map((r) => r.cause))} ; `
      + `poursuites/essai ${(x.reduce((a, r) => a + r.bilan.fuites, 0) / x.length).toFixed(1)}, faces ${(x.reduce((a, r) => a + r.bilan.faces, 0) / x.length).toFixed(1)}, cachettes ${(x.reduce((a, r) => a + r.bilan.caches, 0) / x.length).toFixed(1)} ; `
      + `mort sans face à face dans la poursuite ${m.filter((r) => r.sansFace).length}/${m.length}, moins de 3 s après le premier signe ${m.filter((r) => r.depuisAlerte !== null && r.depuisAlerte < 3).length}`
      + (x.some((r) => !r.gagne && r.phase !== 'gameover') ? ` ; INACHEVÉS ${x.filter((r) => !r.gagne && r.phase !== 'gameover').map((r) => `${r.graine}/${r.etape}/${r.bilan.bloque}/${r.phase}/${r.t}`).slice(0, 4)}` : ''));
  }
  return sortie.join('\n');
}

async function principal() {
  const [parties = '20', style = 'prudent', depart = '1'] = process.argv.slice(2);
  const { serveur, base } = await servir(), nav = await chromium.launch();
  try {
    const pages = await Promise.all([0, 1, 2].map(async () => { const p = await ouvrir(nav, base); await p.entrer(); return p; }));
    let g = +depart; const l = [], fin = +depart + +parties;
    await Promise.all(pages.map(async (p) => { while (g < fin) l.push(...await jouerParties(p, { parties: 1, style, depart: g++ })); }));
    const p = { defauts: pages.flatMap((x) => x.defauts) };
    console.log(`Style ${style}, ${parties} parties\n${resumer(l)}`);
    if (process.env.DETAIL) for (const r of l) console.log(JSON.stringify(r));
    if (p.defauts.length) console.log('Console :', p.defauts.slice(0, 5));
  } finally { await nav.close(); serveur.close(); }
}
if (require.main === module) principal().catch((e) => { console.error(e); process.exit(2); });
module.exports = { jouerParties, resumer };

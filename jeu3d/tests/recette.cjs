#!/usr/bin/env node
// Recette du jeu 3D : lance les critères des briefs v1-*.md et ce qui reste de terrain-3.md. Mode d'emploi : LISEZMOI.md.
// Les actions du joueur passent par le vrai clavier et la vraie souris. __jeu prépare et lit.
const fs = require('fs');
const { servir, ouvrir, verifier, chromium, CAPTURES } = require('./outils.cjs');
const GROUPES = ['prologue', 'commun', 'cachettes', 'image', 'terrain', 'vestiaires', 'salles', 'hall', 'parties'];

async function principal() {
  fs.mkdirSync(CAPTURES, { recursive: true });
  const filtre = process.argv.slice(2);
  const voulus = GROUPES.flatMap((g) => Object.entries(require(`./criteres/${g}.cjs`)).map(([nom, essai]) => ({ g, nom, essai })))
    .filter(({ g, nom }) => !filtre.length || filtre.some((x) => x === g || nom.split(' ')[0].split('+').includes(x) || (x.length > 4 && nom.includes(x))));
  verifier(voulus.length, `Aucun critère ne correspond à ${filtre}`);
  const { serveur, base } = await servir(), nav = await chromium.launch(), ouvertes = [];
  const neuve = async (o) => { const p = await ouvrir(nav, base, o); ouvertes.push(p); return p; };
  let p = null, rates = 0;
  try {
    for (const { nom, essai } of voulus) {
      const debut = Date.now();
      let texte, ok = true;
      try {
        if (!p) { p = await ouvrir(nav, base); await p.entrer(); }
        for (const t of ['KeyW', 'ShiftLeft', 'KeyE']) await p.page.keyboard.up(t);
        const connus = p.defauts.length;
        let minuteur;
        texte = await Promise.race([essai({ p, neuve }),
          new Promise((_, non) => { minuteur = setTimeout(() => non(new Error('Plus de 240 s')), 240000); })]).finally(() => clearTimeout(minuteur));
        verifier(p.defauts.length === connus, p.defauts.slice(connus).join(' | '));
      } catch (e) { ok = false; texte = e.message.split('\n')[0]; await p?.ctx.close(); p = null; }
      for (const o of ouvertes.splice(0)) await o.ctx.close();
      if (!ok) rates++;
      console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom} (${((Date.now() - debut) / 1000).toFixed(0)} s)\n      ${texte}`);
    }
  } finally { await nav.close(); serveur.close(); }
  console.log(`\n${voulus.length - rates} sur ${voulus.length} réussis`);
  process.exitCode = rates ? 1 : 0;
}
principal().catch((e) => { console.error(e); process.exit(2); });

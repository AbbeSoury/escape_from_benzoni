// Parties entières, du clic d'accueil au bilan : événements, incidents et Philippe actifs, clavier réel, aucune téléportation ni objet donné.
const { verifier } = require('../outils.cjs');
const TITRES = { terrain: 'NIVEAU -2', vestiaires: 'NIVEAU -1', salles: 'REZ-DE-CHAUSSÉE' };
const PERSISTANTS = ['sifflet', 'gourde', 'baskets', 'badge'];

async function partie(neuve, graine, solutions, { intro = false, essaisMax = 15 } = {}) {
  const p = await neuve({ url: `/jeu3d/?debug=1&graine=${graine}` }), trace = [];
  if (intro) { // jouée au clavier, elle mène au -3 sans rien changer à la partie
    await p.entrer(); verifier(await p.ev(() => __jeu.etat.niveau) === 'prologue', "Pas d'introduction");
    const b = await p.piloter({ solution: 'prologue' }, 200); verifier(b.phase === 'interlude', JSON.stringify(b)); trace.push(`intro ${b.fin.temps.toFixed(0)} s`);
    verifier(await p.page.locator('.interlude h2').innerText() === 'NIVEAU -3' && !await p.page.locator('.interlude .court').innerText(), 'Interlude du -3');
    await p.capture('interlude-prologue'); await p.ev(() => { while (__jeu.etat.phase === 'interlude') __jeu.avancer(0.05); return __verrou(); });
    const e = await p.ev(() => ({ s: Object.values(__jeu.etat.stats).join(), o: __jeu.etat.objets.length, h: __jeu.etat.historique.niveaux.length, t: __jeu.etat.tempsTotal < 1, g: __jeu.etat.graine }));
    verifier(e.s === '5,5,5,5,3' && !e.o && !e.h && e.t && e.g === graine, JSON.stringify(e));
  } else await p.entrer('Passer l’intro');
  verifier(await p.ev(() => __jeu.etat.niveau) === 'terrain', 'La partie ne commence pas au -3');
  for (const solution of solutions) {
    let essais = 1, b;
    for (;; essais++) {
      b = await p.piloter({ solution, prudent: true }, 1200);
      if (b.phase !== 'gameover') break;
      verifier(essais < essaisMax, `${solution} : ${essais} essais perdus`);
      await p.geler(false); await p.clic('Recommencer ce niveau');
      await p.page.waitForFunction(() => __jeu.etat.phase === 'jeu' && document.pointerLockElement); await p.geler();
    }
    verifier(['interlude', 'victoire'].includes(b.phase) && b.fin?.solution === (solution === 'temps-libre' ? 'grande-porte' : solution), `${solution} : ${JSON.stringify(b)}`);
    trace.push(`${solution} ${b.fin.temps.toFixed(0)} s, essai ${essais}`);
    if (b.phase === 'victoire') break;
    // L'interlude, puis le niveau suivant, sans recharger la page.
    const titre = await p.page.locator('.interlude h2').innerText(), avant = await p.ev(() => structuredClone({ s: __jeu.etat.stats, o: __jeu.etat.objets, u: __jeu.etat.usages }));
    verifier(titre === TITRES[b.fin.id], `Interlude : ${titre}`); await p.capture(`interlude-${b.fin.id}`);
    verifier(!await p.page.locator('.victoire').isVisible(), 'Bilan trop tôt');
    // Sans carte graphique, l'image va trop lentement pour chronométrer : temps simulé, plus le calcul réel du chargement.
    const duree = await p.ev(() => { const d = performance.now(); let t = 0; while (__jeu.etat.phase === 'interlude' && t < 20) { __jeu.avancer(0.05); t += 0.05; } return t + (performance.now() - d) / 1000; });
    await p.ev(() => __verrou());
    const apres = await p.ev(() => ({ s: __jeu.etat.stats, o: __jeu.etat.objets, u: __jeu.etat.usages }));
    verifier(JSON.stringify(apres) === JSON.stringify({ ...avant, o: avant.o.filter((o) => PERSISTANTS.includes(o)) }), `${JSON.stringify(avant)} puis ${JSON.stringify(apres)}`);
    verifier(duree < 8, `Interlude de ${duree} s`); trace.push(`interlude ${duree.toFixed(1)} s`);
  }
  // La fin de l'histoire, puis le bilan.
  const fin3 = { 'grande-porte': 'LE JOUR', parking: 'LA RUE', 'temps-libre': 'LE TEMPS LIBRE' }[solutions.at(-1)];
  const titreFin = await p.page.locator('.ecran.fin h2').innerText(); verifier(titreFin === fin3, `Fin : ${titreFin}`);
  await p.page.waitForTimeout(8000); await p.capture(`fin-${solutions.at(-1)}`);
  await p.geler(false); await p.clic('Voir le bilan'); await p.geler();
  const texte = await p.page.locator('.victoire').innerText(), fin = (await p.ev(() => __jeu.journal.filter((e) => e.nom === 'partie:victoire').at(-1).contenu));
  for (const mot of ['Sang-froid', 'Endurance', 'Agilité', 'Force', 'Chance', 'Temps', fin3, 'Fins découvertes : 1 sur 3']) verifier(texte.includes(mot), `Bilan sans « ${mot} »`);
  verifier(fin.niveaux.map((n) => n.solution).join() === solutions.join().replace('temps-libre', 'grande-porte'), JSON.stringify(fin.niveaux));
  await p.capture(`bilan-${solutions[0]}`);
  const sauve = await p.ev(() => JSON.parse(localStorage.getItem('benzoni3d.progression'))); verifier(sauve.version === 2 && sauve.niveauSuivant === 0, JSON.stringify(sauve));
  await p.geler(false); await p.clic('Nouvelle partie'); await p.page.waitForFunction(() => __jeu.etat.phase === 'jeu' && __jeu.etat.niveau === 'terrain' && document.pointerLockElement);
  verifier(!p.defauts.length, p.defauts.join(' | '));
  return trace.join(' ; ');
}

module.exports = {
  'T2+V1+S2+C1+C3+C4+C6 partie entière : introduction, courant, escalier, clavier, grande porte': ({ neuve }) => partie(neuve, 1, ['courant', 'escalier', 'clavier', 'grande-porte'], { intro: true }),
  'T2+V1+S2+C1+C3+C4+C6 partie entière : manivelle, ascenseur, noir, parking': ({ neuve }) => partie(neuve, 32, ['manivelle', 'ascenseur', 'noir', 'parking']),
  'T2+V1+S2+H2 partie entière : courant, escalier, noir, temps libre': ({ neuve }) => partie(neuve, 5, ['courant', 'escalier', 'noir', 'temps-libre']),
  'aucun ordre ne bloque la sortie': async ({ p }) => {
    // Actions au hasard, dans n'importe quel ordre, événements et incidents compris : la porte finit toujours par s'ouvrir.
    const r = [];
    for (const n of [-3, -2, -1, 0]) r.push(...await p.ev(async (n) => {
      const l = []; for (let g = 1; g <= 12; g++) {
        __jeu.demarrer(g, n); __jeu.contexte.entrees.verrouiller(); __jeu.figerPhilippe(true); let s = g * 7919; const h = (k) => (s = (s * 16807) % 2147483647) % k, e = __jeu.etat, D = __jeu.donnees;
        const tape = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })), clic = (c) => { tape('keydown', c); tape('keyup', c); };
        const lieux = [...D.interactions.map((i) => i.id), ...Object.keys(D.emplacements)], ouverte = () => D.sorties.some((o) => o.si.every((c) => { const [m, x] = c.replace('mobile:', '').split('='); return __jeu.collisions.etatObstacle(m) === x; }));
        let k = 0; for (; k < 500 && !ouverte() && e.phase === 'jeu'; k++) {
          const evt = h(6) === 0 && e.evenementsTires.find((x) => !e.evenementsJoues.some((y) => y.id === x));
          if (evt) __jeu.ouvrirDialogue(evt);
          if (__jeu.dialogues.courant) { __jeu.avancer(0.1); clic(`Digit${1 + h(4)}`); __jeu.avancer(18); continue; }
          const id = lieux[h(lieux.length)], p = __pilote.lieu(id), q = __pilote.poste(p, { x: p[0], z: p[2] }, 1.2); if (!q) continue;
          const o = __jeu.joueur; __jeu.teleporter(q.x, q.z, Math.atan2(q.x - p[0], q.z - p[2])); o.pitch = Math.atan2(p[1] - 1.6, Math.hypot(q.x - p[0], q.z - p[2])); __jeu.avancer(0.05);
          tape('keydown', 'KeyE'); __jeu.avancer(h(3) ? 0.1 : 0.4); for (let t = 0; t < 90 && __jeu.objectifs.enAction; t++) __jeu.avancer(1); tape('keyup', 'KeyE'); __jeu.avancer(0.05);
          if (__jeu.objectifs.saisie) { const c = D.interactions.find((i) => i.id === __jeu.objectifs.saisie.id)?.code; if (c) for (const x of h(2) ? c : '0'.repeat(c.length)) clic(`Digit${x}`); if (__jeu.objectifs.saisie) clic('KeyE'); __jeu.avancer(0.05); }
          if (h(3) === 0) __jeu.avancer(h(30));
        }
        __jeu.objectifs.fermerSaisie(); l.push({ n, g, k, ouverte: ouverte() || e.phase !== 'jeu', solution: e.solution, objets: e.objets.join(), drapeaux: Object.keys(e.drapeaux).join() });
      } return l;
    }, n));
    const bloques = r.filter((x) => !x.ouverte); verifier(!bloques.length, JSON.stringify(bloques.slice(0, 3)));
    return `${r.length} parties au hasard, ${Math.max(...r.map((x) => x.k))} actions au plus ; solutions ${['courant', 'manivelle', 'escalier', 'ascenseur', 'clavier', 'noir', 'grande-porte', 'parking'].map((s) => `${s} ${r.filter((x) => x.solution === s).length}`).join(', ')}`;
  },
  "Échap et changement d'onglet pendant l'interlude": async ({ p }) => {
    const r = [];
    for (const cas of ['souris', 'onglet']) {
      await p.partie(7, -3, { calme: true });
      await p.ev(() => { __jeu.contexte.niveaux.terminer(__jeu.donnees.sorties[0]); __jeu.avancer(0.5); });
      verifier(await p.ev(() => __jeu.etat.phase) === 'interlude', "Pas d'interlude");
      if (cas === 'souris') await p.ev(() => document.exitPointerLock()); // Échap : Chromium piloté ne le transmet pas au verrou
      else await p.ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.page.waitForTimeout(200); await p.touche('Escape', 0);
      await p.ev((c) => { if (c === 'onglet') { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); } }, cas);
      await p.geler(false);
      await p.page.waitForFunction(() => __jeu.etat.phase !== 'interlude');
      // Soit la partie a repris la souris, soit elle attend en pause : jamais un jeu qui court sans contrôle.
      await p.page.waitForFunction(() => (__jeu.etat.phase === 'jeu' && document.pointerLockElement) || __jeu.etat.phase === 'pause', null, { timeout: 15000 });
      await p.geler(); const e = await p.ev(() => ({ phase: __jeu.etat.phase, niveau: __jeu.etat.niveau })); r.push(`${cas} → ${e.phase} (${e.niveau})`);
      verifier(e.niveau === 'vestiaires', e.niveau);
    }
    return r.join(' ; ');
  },
  "recommencer depuis la pause pendant un code rend la souris": async ({ neuve, p: commune }) => {
    await commune.ev(() => document.exitPointerLock()); // une seule page à la fois tient la souris
    const rates = [];
    for (const bouton of ['Recommencer', 'Reprendre']) {
      const p = await neuve(); await p.entrer();
      await p.partie(7, -2, { calme: true }); await p.devant('casier-14'); await p.touche('KeyE', 0.1);
      await p.page.waitForFunction(() => !document.pointerLockElement); await p.geler(false);
      await p.ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
      await p.clic(bouton); if (bouton === 'Reprendre') await p.page.keyboard.press('KeyE');
      const tenu = await p.page.waitForFunction(() => (window.__tenue = __jeu.etat.phase === 'jeu' && document.pointerLockElement ? (window.__tenue || 0) + 1 : 0) > 10, null, { timeout: 8000, polling: 100 }).catch(() => 0);
      if (!tenu) rates.push(bouton);
      await p.ctx.close();
    }
    verifier(!rates.length, `La souris n'est jamais reprise après « ${rates} » : le joueur ne peut plus tourner la tête`);
    return 'reprendre et recommencer';
  },
};

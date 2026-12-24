// Les quinze cachettes, par la touche E.
const { verifier } = require('../outils.cjs');

module.exports = {
  'C17+V5 entrer, passer inaperçu, ressortir': async ({ p }) => {
    let n = 0;
    for (const niveau of [-3, -2, -1, 0]) {
      await p.partie(7, niveau, { calme: true });
      for (const c of await p.ev(() => __jeu.donnees.cachettes)) {
        await p.partie(7, niveau, { calme: true });
        const invite = await p.devant(c.id);
        verifier(/Te cacher dans/.test(invite), `${c.id} : invite « ${invite} »`);
        await p.page.keyboard.press('KeyE'); await p.avancer(0.55);
        verifier(await p.ev(() => __jeu.etat.cache?.phase) === 'entre', `${c.id} : phase`);
        await p.avancer(0.1);
        const d = await p.ev(() => ({ phase: __jeu.etat.cache.phase, lampe: __jeu.contexte.torche.active, vu: __jeu.etat.cache.vuEntrer }));
        verifier(d.phase === 'dedans' && !d.lampe && !d.vu, `${c.id} : ${JSON.stringify(d)}`);
        // Il passe à un mètre, en ronde, sans fouiller.
        await p.ev((s) => { __jeu.placerPhilippe(s[0], s[1], 0, 'ronde'); }, c.sortie); await p.avancer(6);
        verifier((await p.etat()).philippe === 'ronde', `${c.id} : trouvé en ronde`);
        await p.ev(() => __jeu.placerPhilippe(...Object.values(__jeu.donnees.points)[0], 0, 'etourdi'));
        await p.page.keyboard.press('KeyE'); await p.avancer(0.6);
        const q = await p.ev(() => ({ c: __jeu.etat.cache, libre: __jeu.collisions.cercleLibre(__jeu.joueur.position.x, __jeu.joueur.position.z, 0.29) }));
        verifier(!q.c && q.libre, `${c.id} : sortie ${JSON.stringify(q)}`); n++;
      }
    }
    return `${n} cachettes : 0,6 s, lampe éteinte, ronde sans danger, sortie libre`;
  },
  'C18 vu en entrant, fouille réussie, fouille ratée': async ({ p }) => {
    // Vu : il est à 6 m, face au casier.
    await p.partie(7, -2, { calme: true }); await p.devant('casier-1n');
    await p.ev(() => { __jeu.figerPhilippe(false); __jeu.placerPhilippe(18, 11.2, Math.PI / 2, 'poursuite'); __jeu.philippe.faceFermee(); __jeu.avancer(0.05); });
    await p.page.keyboard.press('KeyE');
    verifier(await p.jusqua("e.phase === 'gameover'", 10) > 0, 'Pas de game over');
    const cause = await p.page.locator('.gameover .cause').innerText(); verifier(/Il t.a vu entrer/.test(cause), cause);
    const fouiller = async (jet) => {
      await p.partie(7, -2, { calme: true }); await p.devant('casier-1n'); await p.page.keyboard.press('KeyE'); await p.avancer(0.7);
      await p.ev((j) => { __jeu.definirStats({ sangFroid: 7, chance: 4 }); __jeu.figerPhilippe(false); __jeu.forcerFouille(j); __jeu.placerPhilippe(18, 11.2, Math.PI / 2, 'recherche'); }, jet);
      verifier(await p.jusqua("e.cache?.phase === 'fouille'", 30) >= 0, 'Pas de fouille'); await p.avancer(0.1);
      return p.ev(() => document.querySelector('.hud-invite.visible').textContent);
    };
    const lu = await fouiller(true); verifier(/67\s%/.test(lu), `Chance lue : ${lu}`); // 55 + 5 × 2 + 2 × 1
    await p.avancer(3); const a = await p.ev(() => [__jeu.etat.cache?.phase, __jeu.philippe.etat, __jeu.etat.stats.sangFroid, __jeu.philippe.distanceJoueur()]);
    const t = await p.jusqua('j.philippe.distanceJoueur() > 9.5', 25);
    verifier(a[0] === 'dedans' && a[1] === 'ronde' && a[2] === 8 && t >= 0, JSON.stringify([a, t]));
    await fouiller(false); await p.jusqua('j.dialogues.courant', 4);
    const s = await p.etat(); verifier(s.dialogue === 'face' && !await p.ev(() => __jeu.etat.cache), JSON.stringify(s));
    return `vu : game over « Il t’a vu entrer » ; ${lu} ; réussite : il repart ; échec : face à face`;
  },
  'cachette sans issue : le souffle ne doit pas le retenir': async ({ p }) => {
    // Caché sans avoir été vu, stress nul, on ne touche plus à rien pendant 5 min : il ne doit jamais camper plus de 45 s devant.
    const pires = [];
    for (const niveau of [-3, -2, -1, 0]) for (const c of await p.ev(async (n) => { __jeu.demarrer(3, n); return __jeu.donnees.cachettes.map((x) => x.id); }, niveau)) {
      await p.partie(3, niveau); await p.ev((id) => { __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); __jeu.entrerCachette(id, false); }, c);
      const t = await p.ev(() => { let t = 0, max = 0; for (let i = 0; i < 300 && __jeu.etat.phase === 'jeu'; i++) { __jeu.avancer(1); t = __jeu.philippe.distanceJoueur() < 2 ? t + 1 : 0; max = Math.max(max, t); } return max; });
      pires.push([t, `${niveau} ${c}`]);
    }
    const longs = pires.filter(([t]) => t > 45);
    verifier(!longs.length, `Il campe devant ${longs.length} cachettes sur ${pires.length} : ${longs.map(([t, c]) => `${c} ${t} s`).join(', ')}`);
    return `au pire ${Math.max(...pires.map((x) => x[0]))} s devant la même cachette`;
  },
};

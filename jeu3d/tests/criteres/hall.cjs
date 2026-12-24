// Le rez-de-chaussée (0) : v2-hall.md. Les parties entières sont dans parties.cjs.
const { verifier } = require('../outils.cjs');
const sousTitre = (p) => p.ev(() => document.querySelector('.hud-sous-titres').innerText);

module.exports = {
  'H1 la grande porte se voit du départ (à regarder)': async ({ p }) => {
    await p.partie(7, 0, { calme: true }); await p.avancer(0.5);
    verifier(await p.ev(() => __jeu.collisions.ligneLibre(__jeu.joueur.position, { x: 16.5, y: 1.5, z: 19.9 })), 'Porte masquée');
    await p.capture('depart-hall'); return 'ligne libre sur 19 m ; capture depart-hall';
  },
  'H3 grande porte : clé, puis badge ou double': async ({ p }) => {
    await p.partie(7, 0, { calme: true });
    await p.devant('lecteur'); await p.touche('KeyE'); verifier(/commande est dans la loge/.test(await sousTitre(p)), await sousTitre(p));
    await p.ev(() => __jeu.donner('cle-rideau')); verifier(await p.agir('tableau-rideau', "e.drapeaux['rideau-arme']", 16) > 0, 'Rideau non armé');
    await p.devant('lecteur'); await p.touche('KeyE'); verifier(!await p.ev(() => __jeu.etat.drapeaux.rideau) && /attend un badge/.test(await sousTitre(p)), 'Ouvert sans badge');
    const r = {};
    for (const badge of ['badge', 'badge-double']) {
      await p.partie(7, 0, { calme: true }); await p.ev((b) => { __jeu.donner(b); __jeu.drapeau('rideau-arme'); }, badge);
      r[badge] = await p.agir('lecteur', 'e.drapeaux.rideau', 14); verifier(r[badge] >= 0, badge);
      verifier(await p.ev(() => __jeu.philippe.poste === 'H8'), 'Philippe pas appelé');
      const t = await p.jusqua("!j.collisions.enMouvement('porte-hall')", 85); verifier(Math.abs(t - 80) < 2.5, `Rideau en ${t} s`);
    }
    verifier(r.badge < 1 && r['badge-double'] > 8, JSON.stringify(r));
    return `deux refus expliqués ; vrai badge immédiat, double en ${r['badge-double'].toFixed(0)} s, rideau en 80 s`;
  },
  'H4 une sortie lancée éteint l’autre, sans bloquer': async ({ p }) => {
    await p.partie(7, 0, { calme: true });
    await p.ev(() => { for (const o of ['pied-de-biche', 'telecommande', 'badge']) __jeu.donner(o); __jeu.drapeau('rideau-arme'); });
    verifier(await p.agir('porte-quai', 'e.drapeaux.quai', 20) > 0, 'Porte du parking'); verifier(await p.agir('portail', 'e.drapeaux.portail', 6) > 0, 'Portail');
    await p.devant('lecteur'); await p.touche('KeyE'); const a = await p.ev(() => ({ rideau: !!__jeu.etat.drapeaux.rideau, solution: __jeu.etat.solution }));
    verifier(!a.rideau && a.solution === 'parking' && /autre sortie est déjà en marche/.test(await sousTitre(p)), JSON.stringify(a));
    verifier(await p.jusqua("!j.collisions.enMouvement('portail')", 75) > 65, 'Portail fermé');
    return 'portail lancé, lecteur éteint et expliqué, portail ouvert';
  },
  'H5 le standard laisse le temps de sortir': async ({ p }) => {
    const temps = [];
    for (const [solution, mobile, drapeaux, poste, lieu] of [['grande-porte', 'porte-hall', ['rideau-arme', 'rideau', 'sortie'], 'H8', [16.9, 17.6]], ['parking', 'portail', ['quai', 'portail', 'sortie'], 'P2', [31.4, 16.7]]]) for (const graine of [1, 2, 3]) {
      await p.partie(graine, 0); await p.ev(([m, d, po, l]) => { __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); for (const x of d) __jeu.drapeau(x); if (m === 'portail') for (const x of ['porte-quai', 'porte-parking']) __jeu.collisions.definirObstacle(x, 'ouverte'); __jeu.collisions.definirObstacle(m, 'ouverte'); __jeu.philippe.garder(po); __jeu.placerPhilippe(l[0], l[1], 0, 'ronde'); __jeu.teleporter(2.8, 12.4, 0); __jeu.torche(false); __jeu.avancer(1.5); }, [mobile, drapeaux, poste, lieu]);
      const b = await p.piloter({ solution, depuis: 'standard' }, 90);
      verifier(b.phase === 'victoire', `${solution}, graine ${graine} : ${b.phase} à ${b.temps.toFixed(0)} s, étape ${b.etape}, ${JSON.stringify(await p.etat())}`); temps.push(`${solution} ${b.temps.toFixed(0)} s`);
    }
    return temps.join(', ');
  },
  'H6 trois fins, retenues d’une partie à l’autre': async ({ p }) => {
    await p.ev(() => localStorage.removeItem('benzoni3d.progression')); const vus = [];
    for (const [sortie, chrono, titre, n] of [['parking', false, 'LA RUE', 1], ['grande-porte', false, 'LE JOUR', 2], ['parking', true, 'LE TEMPS LIBRE', 3], ['parking', false, 'LA RUE', 3]]) {
      await p.partie(7, 0, { calme: true }); if (chrono) verifier(await p.agir('chronometre', 'e.drapeaux.chrono', 30) > 0, 'Chronomètre');
      await p.ev((s) => __jeu.terminerNiveau(s), sortie); await p.page.waitForTimeout(200);
      vus.push(await p.page.locator('.ecran.fin h2').innerText()); verifier(vus.at(-1) === titre, vus.join());
      await p.geler(false); await p.clic('Voir le bilan'); await p.geler();
      const t = await p.page.locator('.victoire').innerText(); verifier(t.includes(`Fins découvertes : ${n} sur 3`), t);
    }
    return vus.join(', ');
  },
  'H7 il ne ronde pas dans le parking fermé': async ({ p }) => {
    const n = await p.ev(() => { let dedans = 0; for (let g = 1; g <= 4; g++) { __jeu.demarrer(g, 0); __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); __jeu.entrerCachette('photomaton', false); for (let i = 0; i < 1200 && __jeu.etat.phase === 'jeu'; i++) { __jeu.stress(0); __jeu.avancer(0.2); const f = __jeu.philippe.position; if (__jeu.philippe.etat !== 'absent' && f.x > 25.5 && f.z > 13.6) dedans++; } } return dedans; });
    verifier(n === 0, `${n} relevés dans le parking`); return 'jamais, en 4 × 4 min';
  },
  'H8+18 tirages': async ({ p }) => {
    const r = await p.ev(() => { const l = []; for (let g = 1; g <= 20; g++) { __jeu.demarrer(g, 0); l.push(__jeu.etat.evenementsTires.slice()); } return l; });
    verifier(r.every((e) => new Set(e).size === 4 && e.filter((i) => i.startsWith('jacques')).length <= 1), JSON.stringify(r));
    return `20 graines, ${new Set(r.map((e) => e.slice().sort().join())).size} combinaisons`;
  },
};

// Introduction jouable (v3-intro.md).
const { verifier } = require('../outils.cjs');

module.exports = {
  'I1 accueil : jouer ou passer': async ({ neuve }) => {
    const p = await neuve({ url: '/jeu3d/?debug=1&graine=7' });
    const boutons = (await p.page.locator('.accueil button:visible').allInnerTexts()).join(', ');
    verifier(boutons === 'Entrer dans le gymnase, Passer l’intro, Options', boutons);
    verifier(!/tueur|disparu/i.test(await p.page.locator('.accueil').innerText()), "L'accueil dévoile l'intrigue");
    await p.entrer(); verifier(await p.ev(() => __jeu.etat.niveau) === 'prologue', 'Entrer ne lance pas l’introduction');
    const q = await neuve({ url: '/jeu3d/?debug=1&graine=7' });
    await q.entrer('Passer l’intro'); const e = await q.ev(() => ({ n: __jeu.etat.niveau, g: __jeu.etat.graine }));
    verifier(e.n === 'terrain' && e.g === 7, JSON.stringify(e));
    return 'les deux boutons';
  },
  'I2 révélation dans l’ordre, au clavier': async ({ p }) => {
    await p.partie(7, 'intro');
    const but = () => p.ev(() => document.querySelector('.hud-objectif').innerText), dit = () => p.ev(() => document.querySelector('.hud-sous-titres').innerText);
    const lire = async (id, motif) => { await p.devant(id); await p.touche('KeyE', 0.2); const t = await p.ev(() => __jeu.objectifs.saisie?.texte || ''); verifier(motif.test(t), `${id} : ${t}`); await p.capture(`intro-${id}`); await p.touche('KeyE', 0.2); };
    verifier(/fiche/.test(await but()), await but());
    await p.devant('armoire'); await p.touche('KeyE', 0.2); verifier(!await p.ev(() => __jeu.etat.drapeaux.armoire) && /fiche/.test(await dit()), 'Armoire ouverte sans la fiche');
    await lire('fiche-coach', /27 ans/); await lire('photo-equipe', /Onze croix/);
    verifier(await p.agir('armoire', "j.collisions.etatObstacle('armoire') === 'ouverte' && !j.collisions.enMouvement('armoire')", 8) >= 0, 'Armoire');
    await p.devant('magneto'); await p.touche('KeyE', 0.2); verifier(!await p.ev(() => __jeu.etat.drapeaux.bande), 'Bande avant le carnet');
    await lire('places', /VALENTIN/); await lire('coupures', /ONZIÈME DISPARITION/); await lire('carnet', /CE SOIR/);
    await p.devant('magneto'); await p.touche('KeyE', 0.5); verifier(/Gérard/.test(await dit()), await dit());
    verifier(await p.jusqua('e.drapeaux.noir', 30) >= 0 && await p.ev(() => Object.values(__jeu.etat.lumieres).every((v) => v === 0)), 'Pas de coupure'); await p.capture('intro-noir');
    await p.ev(() => { __jeu.teleporter(14.2, 1.85, Math.PI); }); // dos à la porte
    verifier(await p.jusqua("e.incident?.id === 'silhouette'", 6) >= 0, 'Pas de silhouette'); await p.viser([1.3, 1.5, 2.8]); await p.avancer(0.3);
    const s = await p.ev(() => ({ i: __jeu.etat.incident?.id, c: __jeu.etat.lumieres.couloir })); verifier(s.i === 'silhouette' && s.c === 1, JSON.stringify(s)); await p.capture('intro-silhouette');
    verifier(await p.jusqua("j.collisions.etatObstacle('porte-terrain') === 'ouverte'", 10) >= 0, 'Porte du terrain'); await p.avancer(1.5); verifier(/terrain/.test(await but()), await but()); await p.capture('intro-issue');
    return 'fiche, photo, armoire, places, presse, carnet, bande, noir, silhouette, porte';
  },
  'I3 personne n’y perd': async ({ p }) => {
    await p.partie(7, 'intro'); await p.avancer(300);
    const r = await p.ev(() => ({ phase: __jeu.etat.phase, philippe: __jeu.philippe.etat, faits: __jeu.journal.slice(__jeu.journal.map((e) => e.nom).lastIndexOf('niveau:pret')).filter((e) => /^(incident|annonce|dialogue)/.test(e.nom)).length }));
    verifier(r.phase === 'jeu' && r.philippe === 'absent' && !r.faits, JSON.stringify(r));
    return 'cinq minutes sans rien faire : ni Philippe, ni incident, ni annonce';
  },
  'I4 image : appels et triangles': async ({ p }) => {
    await p.partie(7, 'intro'); let max = [0, 0];
    for (const [x, z, y] of [[1.3, 10.6, 0], [4.2, 2.4, -1.9], [12.4, 4.6, 0], [10.6, 2.8, -1.57], [14.2, 1.8, 1.7]]) { await p.ev(([a, b, c]) => __jeu.teleporter(a, b, c), [x, z, y]); await p.capture('intro-mesure', 2); const m = await p.ev(() => __jeu.mesures()); max = [Math.max(max[0], m.appels), Math.max(max[1], m.triangles)]; }
    verifier(max[0] <= 200 && max[1] <= 210000, max.join()); return `${max[0]} appels, ${max[1]} triangles au plus`;
  },
};

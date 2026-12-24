// Le terrain de handball (-3) : v1-terrain.md.
const { verifier } = require('../outils.cjs');

module.exports = {
  'T1 vue de dessus du terrain (à regarder)': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    const h = await p.ev(async () => {
      const { DIALOGUES } = await import('/jeu3d/src/noyau/dialogues/index.js');
      return JSON.stringify([DIALOGUES.terrain, __jeu.donnees]).match(/basket(?!s)|panier|raquette|rond central/gi);
    });
    verifier(!h, `Vocabulaire de basket : ${h}`);
    await p.ev(() => { // caméra au plafond, tout allumé
      const c = __jeu.contexte, r = c.rendu, vrai = r.camera.updateMatrixWorld; __jeu.interfaceVisible(false);
      for (const z of __jeu.donnees.zones) __jeu.lumiere(z.id, 2); __jeu.torche(true); __jeu.teleporter(23, 13, 0); __jeu.avancer(1);
      r.camera.position.set(23, 6.8, 13.5); r.camera.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); r.camera.fov = 128; r.camera.updateProjectionMatrix(); void vrai;
    });
    await p.capture('terrain-dessus');
    await p.ev(() => { __jeu.contexte.rendu.camera.fov = 75; __jeu.contexte.rendu.camera.updateProjectionMatrix(); __jeu.interfaceVisible(true); });
    return 'aucun mot de basket ; capture terrain-dessus';
  },
  'T3 sans coupe-boulon, rien ne marche et on sait pourquoi': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.donner('manivelle-montee'); for (const d of ['courant', 'coffret-gradins', 'coffret-couloir']) __jeu.drapeau(d); });
    await p.devant('porte'); await p.tenir(['KeyE'], 3);
    const s = await p.ev(() => ({ t: document.querySelector('.hud-sous-titres').innerText, m: __jeu.etat.moteurs, p: __jeu.etat.progres }));
    verifier(/chaîne barre la porte/.test(s.t) && !Object.keys(s.m).length && !Object.keys(s.p).length, JSON.stringify(s));
    return 'refus : « Une chaîne barre la porte… »';
  },
  'T4 un coffret rallume sa zone': async ({ p }) => {
    await p.partie(7, -3, { calme: true }); await p.ev(() => __jeu.drapeau('courant'));
    for (const [id, zone] of [['coffret-gradins', 'sous-gradins'], ['coffret-couloir', 'couloir']]) {
      await p.devant(id); await p.capture(`${id}-avant`);
      verifier(await p.agir(id, `e.lumieres['${zone}'] === 2`, 8) > 0, `${zone} éteinte`); await p.avancer(1); await p.capture(`${id}-apres`);
    }
    return 'sous-gradins et couloir à l’état 2 ; captures avant et après';
  },
  'T5 la porte à moteur tient 45 s, Philippe est prévenu': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { for (const d of ['courant', 'chaine', 'coffret-gradins', 'coffret-couloir']) __jeu.drapeau(d); });
    await p.devant('porte'); await p.touche('KeyE', 0.2);
    await p.page.keyboard.down('KeyW'); await p.avancer(44); const a = await p.ev(() => __jeu.joueur.position.z); await p.avancer(4); await p.page.keyboard.up('KeyW');
    const b = await p.ev(() => [__jeu.joueur.position.z, __jeu.etat.phase]);
    verifier(a < 27.05 && (b[0] > 27.3 || b[1] === 'interlude'), `z = ${a} à 44 s, ${b} à 48 s`);
    return 'fermée à 44 s, franchie à 48 s';
  },
  'T6 à travers un but : vu, pas traversé': async ({ p }) => {
    const but = await p.ev(() => __jeu.demarrer(7, -3) || __jeu.donnees.obstacles.filter((o) => /^but-/.test(o.id)));
    verifier(but.length && but.every((o) => o.vue === false), JSON.stringify(but));
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.teleporter(45, 13.5, 0); __jeu.placerPhilippe(40, 13.5, -Math.PI / 2, 'ronde'); });
    verifier(await p.jusqua("j.philippe.etat === 'poursuite'", 2) >= 0, 'Il ne voit pas à travers le filet');
    const dedans = await p.ev(() => { __jeu.figerPhilippe(false); __jeu.philippe.faceFermee(); const B = __jeu.donnees.obstacles.filter((o) => /^but-/.test(o.id)).map((o) => o.boite); let n = 0; for (let i = 0; i < 400 && __jeu.etat.phase === 'jeu'; i++) { __jeu.avancer(0.02); const f = __jeu.philippe.position; if (B.some((b) => f.x > b[0] && f.x < b[3] && f.z > b[2] && f.z < b[5])) n++; } return n; });
    verifier(!dedans, 'Il traverse le but');
    return 'vu en 1,2 s au plus, contourné';
  },
  'T7 au centre, lampe éteinte : deux îlots visibles': async ({ p }) => {
    await p.partie(7, -3, { calme: true }); await p.ev(() => { __jeu.teleporter(23, 13.5, 0); __jeu.torche(false); });
    const n = await p.ev(() => __jeu.donnees.ilots.filter((i) => i.zone === 'grande-salle' && __jeu.collisions.ligneLibre(__jeu.joueur.position, { x: i.position[0], y: i.position[1], z: i.position[2] }, 0.3)).length);
    for (let k = 0; k < 4; k++) { await p.ev((k) => __jeu.teleporter(23, 13.5, k * Math.PI / 2), k); await p.avancer(0.3); await p.capture(`centre-${k}`); }
    verifier(n >= 2, `${n} îlots`); return `${n} îlots en vue ; quatre captures`;
  },
  'T8+18 tirages': async ({ p }) => {
    const r = await p.ev(() => { const lire = (g) => { __jeu.demarrer(g, -3); return JSON.stringify([__jeu.etat.evenementsTires, __jeu.etat.emplacements]); }, t = []; for (let g = 1; g <= 20; g++) { const a = lire(g); t.push([a === lire(g), JSON.parse(a)[0]]); } return t; });
    verifier(r.every(([m, e]) => m && new Set(e).size === 5 && e.filter((i) => i.startsWith('jacques')).length === 1), JSON.stringify(r));
    return `20 graines, ${new Set(r.map(([, e]) => e.slice().sort().join())).size} combinaisons, cinq événements dont un de Jacques`;
  },
  '17 le chariot arrête tout le monde': async ({ p }) => {
    const bilans = [];
    for (const [n, avant, dir, cote] of [[-3, [48.5, 11.7], 0, [48.5, 7]], [-2, [12, 8.45], Math.PI / 2, [7, 8.45]], [-1, [10.5, 19.4], Math.PI / 2, [5, 19.4]]]) {
      await p.partie(7, n, { calme: true });
      await p.devant('chariot'); await p.touche('KeyE', 1.2);
      verifier(await p.ev(() => __jeu.collisions.etatObstacle('chariot')) === 'bloquant', `${n} : chariot immobile`);
      await p.ev(([a, d]) => __jeu.teleporter(a[0], a[1], d), [avant, dir]); await p.tenir(['KeyW'], 4);
      const libre = await p.ev((c) => Math.hypot(__jeu.joueur.position.x - c[0], __jeu.joueur.position.z - c[1]), cote);
      verifier(libre > 1.6, `${n} : Valentin a traversé`);
      await p.ev(([a, c]) => { __jeu.teleporter(c[0], c[1], 0); __jeu.figerPhilippe(false); __jeu.placerPhilippe(a[0], a[1], 0, 'poursuite'); __jeu.philippe.faceFermee(); }, [avant, cote]);
      const r = await p.ev((a) => { let loin = 0; for (let i = 0; i < 900 && __jeu.etat.phase === 'jeu' && !__jeu.dialogues.courant; i++) { __jeu.philippe.placer; __jeu.avancer(0.05); loin = Math.max(loin, Math.hypot(__jeu.philippe.position.x - a[0], __jeu.philippe.position.z - a[1])); } return { loin, d: __jeu.philippe.distanceJoueur(), fin: __jeu.etat.phase, t: __jeu.etat.temps }; }, avant);
      verifier(r.loin > 4, `${n} : Philippe reste derrière le chariot, ${JSON.stringify(r)}`);
      bilans.push(`${n} : détour jusqu’à ${r.loin.toFixed(0)} m`);
    }
    return bilans.join(', ');
  },
};

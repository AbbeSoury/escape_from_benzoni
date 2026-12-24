// Règles valables à tous les niveaux.
const { verifier, pause } = require('../outils.cjs');
const NIVEAUX = [-3, -2, -1, 0];

module.exports = {
  'C1 démarrage normal, sans outil de test': async ({ neuve }) => {
    const p = await neuve({ url: '/jeu3d/?niveau=-2' });
    const texte = await p.page.locator('.accueil').innerText();
    verifier(/Valentin/.test(texte) && /27 ans/.test(texte) && /entièrement fictifs/.test(texte), 'Fiche ou mention de fiction absente');
    await p.page.locator('button:visible', { hasText: 'Entrer dans le gymnase' }).click();
    await p.page.waitForFunction(() => document.pointerLockElement && /couloir est de l’autre côté du terrain/.test(document.querySelector('.hud-objectif').innerText));
    verifier(!await p.ev(() => '__jeu' in window), '__jeu exposé sans ?debug=1');
    verifier(!p.defauts.length, p.defauts.join(' | '));
    return 'fiche « 27 ans », fiction, départ au -3 malgré ?niveau=-2, console et réseau propres';
  },
  'C2 plans vérifiés': async ({ p }) => {
    const e = await p.ev(() => __jeu.verifierPlan());
    verifier(!e.length, e.join(' | '));
    return '[] pour les trois niveaux';
  },
  'C5 recommencer ce niveau, nouvelle partie': async ({ p }) => {
    await p.partie(7, -3);
    await p.ev(() => { __jeu.definirStats({ force: 8 }); __jeu.donner('gourde'); __jeu.allerNiveau(-2); });
    const lire = () => p.ev(() => ({ niveau: __jeu.etat.niveau, stats: __jeu.etat.stats, objets: __jeu.etat.objets, lieux: __jeu.etat.emplacements, tires: __jeu.etat.evenementsTires }));
    const avant = JSON.stringify(await lire());
    const perdre = async () => {
      await p.ev(() => { __jeu.donner('sifflet'); __jeu.definirStats({ force: 3 }); __jeu.etat.evenementsTires.length = 0; __jeu.teleporter(20.8, 11.2, 0); __jeu.placerPhilippe(20.8, 13, 0, 'poursuite'); __jeu.philippe.faceFermee(); });
      verifier(await p.jusqua("e.phase === 'gameover'", 10) >= 0, 'Pas de game over');
    };
    await perdre();
    const boutons = (await p.page.locator('button:visible').allInnerTexts()).join(', ');
    verifier(boutons === 'Recommencer ce niveau, Nouvelle partie, Accueil', boutons);
    await p.geler(false); await p.clic('Recommencer ce niveau');
    await p.page.waitForFunction(() => __jeu.etat.phase === 'jeu' && document.pointerLockElement); await p.geler();
    const apres = JSON.stringify(await lire());
    verifier(apres === avant, `${avant} puis ${apres}`);
    await perdre();
    await p.geler(false); await p.clic('Nouvelle partie');
    await p.page.waitForFunction(() => __jeu.etat.phase === 'jeu' && document.pointerLockElement); await p.geler();
    const n = await lire();
    verifier(n.niveau === 'terrain' && !n.objets.length && Object.values(n.stats).join() === '5,5,5,3,5' || Object.values(n.stats).sort().join() === '3,5,5,5,5', JSON.stringify(n));
    return 'même entrée au -2, puis -3 aux valeurs de départ';
  },
  'C7 niveau demandé par l’adresse': async ({ neuve }) => {
    const p = await neuve({ url: '/jeu3d/?debug=1&niveau=-2' });
    verifier(await p.ev(() => __jeu.etat.niveau) === 'vestiaires', 'Pas au -2');
    return '?debug=1&niveau=-2 ouvre le -2 (sans debug : voir C1)';
  },
  'C8+C22 changements de niveau : fuites et durée': async ({ p }) => {
    await p.partie(7, -3);
    const r = await p.ev(() => {
      const mesurer = () => { __jeu.contexte.rendu.rendre(0); const m = __jeu.mesures(); return [m.geometries, m.textures]; };
      const durees = [], aller = (n) => { const t = performance.now(); __jeu.allerNiveau(n); __jeu.avancer(0.05); __jeu.contexte.rendu.rendre(0); durees.push(Math.round(performance.now() - t)); };
      aller(-2); aller(-1); aller(-3); // un premier tour remplit les caches
      const avant = mesurer();
      for (let i = 0; i < 3; i++) { aller(-2); aller(-1); aller(-3); }
      return { avant, apres: mesurer(), durees };
    });
    for (const i of [0, 1]) verifier(Math.abs(r.apres[i] - r.avant[i]) <= 0.05 * r.avant[i], JSON.stringify(r));
    verifier(Math.max(...r.durees) <= 3000, `Chargements ${r.durees} ms`);
    return `géométries et textures ${r.avant} puis ${r.apres} ; chargement au pire ${Math.max(...r.durees)} ms`;
  },
  'C9 durée minimale en marchant : 135 s': async ({ p }) => {
    const r = await p.ev(() => {
      const l = {};
      for (const s of Object.keys(__pilote.DE)) for (let g = 1; g <= 10; g++) { __jeu.demarrer(g, __pilote.DE[s]); (l[s] ??= []).push(__pilote.tempsMinimal(s).temps); }
      return l;
    });
    const leurre = { clavier: 70, noir: 41, 'grande-porte': 13, parking: 21 }; // les deux du 0 : mesurés par H5. Verrou, pendant lequel on prépare le leurre ; aller, appel et retour de l'interphone
    const min = Object.entries(r).map(([s, l]) => [s, Math.min(...l) + (leurre[s] || 0)]);
    const courts = min.filter(([, t]) => t < 135);
    verifier(!courts.length, courts.map(([s, t]) => `${s} ${t.toFixed(0)} s`).join(', '));
    return min.map(([s, t]) => `${s} ${t.toFixed(0)} s`).join(', ');
  },
  'C12 lampe : touches et portée de vue': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    const allumee = () => p.ev(() => __jeu.etat.torche.allumee);
    await p.touche('KeyT'); const a = await allumee();
    await p.page.mouse.click(480, 270, { button: 'right' }); const b = await allumee();
    verifier(!a && b, `T : ${a}, clic droit : ${b}`);
    // De face, sur la médiane, loin des veilleuses.
    const vu = async (d, lampe) => {
      await p.partie(7, -3, { calme: true });
      await p.ev(([d, l]) => { __jeu.torche(l); __jeu.teleporter(14, 9.5, 0); __jeu.placerPhilippe(14 + d, 9.5, Math.PI / 2, 'ronde'); }, [d, lampe]);
      return await p.jusqua("j.philippe.etat === 'poursuite'", 5) >= 0;
    };
    const r = [await vu(16, true), await vu(8, false), await vu(5.5, false)];
    verifier(r[0] && !r[1] && r[2], `16 m avec lampe ${r[0]}, 8 m sans ${r[1]}, 5,5 m sans ${r[2]}`);
    return 'T et clic droit ; vu à 16 m avec lampe, pas à 8 m sans, vu à 5,5 m sans';
  },
  'C13+C23 vacillement et effets réduits': async ({ p }) => {
    const mesurer = (d, reduire) => p.ev(([d, r]) => {
      __jeu.options.definir('reduireEffets', r); __jeu.teleporter(14, 9.5, 0); __jeu.placerPhilippe(14 + d, 9.5, 0, 'etourdi');
      let n = 0, max = 0; const t = [], off = __jeu.bus.on('torche:vacille', () => t.push(__jeu.etat.temps)), v = [];
      for (let i = 0; i < 600; i++) { __jeu.placerPhilippe(14 + d, 9.5, 0, 'etourdi'); __jeu.avancer(1 / 60); v.push(__jeu.etat.torche.intensite); }
      off(); for (const x of t) { n = t.filter((y) => y >= x && y < x + 1).length; max = Math.max(max, n); }
      return { creux: t.length, parSeconde: max, min: Math.min(...v), saut: Math.max(...v.slice(31).map((x, i) => Math.abs(x - v[i + 30]))) };
    }, [d, reduire]);
    await p.partie(7, -3, { calme: true });
    const loin = await mesurer(15.5, false), pres = await mesurer(6, false), sobre = await mesurer(6, true);
    await p.ev(() => __jeu.options.definir('reduireEffets', false));
    verifier(loin.creux === 0 && loin.min > 0.99, `À 15,5 m : ${JSON.stringify(loin)}`);
    verifier(pres.creux >= 10 && pres.parSeconde <= 3, `À 6 m : ${JSON.stringify(pres)}`);
    verifier(sobre.creux === 0 && sobre.saut < 0.05 && sobre.min < 0.75, `Effets réduits : ${JSON.stringify(sobre)}`);
    return `15,5 m : aucun creux ; 6 m : ${pres.creux} creux en 10 s, ${pres.parSeconde}/s au plus ; réduit : baisse continue à ${sobre.min.toFixed(2)}`;
  },
  'C14 stress et souffle': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    const r = await p.ev(() => {
      const pente = (prepare) => { prepare(); const a = __jeu.stress(); __jeu.avancer(5); return (__jeu.stress() - a) / 5; };
      const noir = () => { __jeu.placerPhilippe(1.6, -7.2, 0, 'etourdi'); __jeu.teleporter(31, 10.5, 0); __jeu.avancer(11); __jeu.stress(30); };
      const o = { noir: pente(() => { noir(); __jeu.torche(false); }), lampe: pente(() => { noir(); __jeu.torche(true); }), ilot: pente(() => { noir(); __jeu.teleporter(23, 1.5, 0); }) };
      const souffles = (s) => { let n = 0; const off = __jeu.bus.on('bruit', (e) => { if (e.source === 'souffle') n++; }); for (let i = 0; i < 1500; i++) { __jeu.stress(s); __jeu.avancer(1 / 60); } off(); return n; };
      return { ...o, a80: souffles(80), a60: souffles(60) };
    });
    const pres = (x, v) => Math.abs(x - v) <= 0.1 * Math.abs(v) + 0.01;
    verifier(pres(r.noir, 1.2) && pres(r.lampe, 0.2) && pres(r.ilot, -3), JSON.stringify(r));
    verifier(r.a80 >= 9 && r.a80 <= 11 && r.a60 === 0, `Souffles en 25 s : ${r.a80} à 80, ${r.a60} à 60`);
    return `noir ${r.noir.toFixed(2)}, lampe ${r.lampe.toFixed(2)}, îlot ${r.ilot.toFixed(2)} par s ; ${r.a80} souffles en 25 s à 80, aucun à 60`;
  },
  'C15 écoute, sifflotement, coupures': async ({ p }) => {
    const bilans = [];
    for (const n of NIVEAUX) {
      await p.partie(7, n);
      const r = await p.ev(() => {
        const e = __jeu.etat, f = __jeu.philippe, o = { trou: 0, durees: [], coupures: [], fautes: 0 };
        e.evenementsTires.length = 0; __jeu.incidents(false);
        const c = __jeu.donnees.cachettes[0]; __jeu.entrerCachette(c.id, false); __jeu.avancer(1); // il ronde sans rien trouver
        let fin = 0, debut = 0, actif = false;
        const off = [__jeu.bus.on('philippe:ecoute', (x) => { actif = x.active; if (x.active) { if (fin) o.trou = Math.max(o.trou, e.temps - fin); debut = e.temps; } else { fin = e.temps; o.durees.push(e.temps - debut); } }),
          __jeu.bus.on('philippe:pas', () => { if (actif) o.fautes++; }), __jeu.bus.on('philippe:sifflote', (x) => { if (actif && x.actif) o.fautes++; }),
          __jeu.bus.on('lumiere:change', (x) => { if (x.cause === 'philippe' && x.etat === 0) o.coupures.push(e.temps); })];
        for (let i = 0; i < 2400 && e.phase === 'jeu'; i++) { __jeu.stress(0); __jeu.avancer(0.1); if (f.etat !== 'ronde') { fin = 0; actif = false; } }
        off.forEach((x) => x()); return o;
      });
      const ecart = Math.min(Infinity, ...r.coupures.slice(1).map((t, i) => t - r.coupures[i]));
      verifier(r.durees.length >= 5 && Math.min(...r.durees) >= 2.4 && Math.max(...r.durees) <= 4.1 && r.trou <= 30, `${n} : ${JSON.stringify(r)}`);
      verifier(!r.fautes && ecart >= 74.9, `${n} : ${r.fautes} pas ou sifflotements pendant l’écoute, coupures à ${ecart} s`);
      bilans.push(`${n} : ${r.durees.length} écoutes, ${r.coupures.length} coupures`);
    }
    return bilans.join(' ; ') + ' en 4 min';
  },
  'musique présente pendant toute la partie': async ({ neuve }) => {
    const p = await neuve({ init: () => { const A = window.Audio; window.Audio = function (...x) { return (window.__theme = new A(...x)); }; } });
    await p.entrer(); await p.geler(false); await p.ev(() => { __jeu.incidents(false); __jeu.figerPhilippe(true); __jeu.etat.evenementsTires.length = 0; });
    // Attend que le volume réel du thème arrive dans la fourchette, morceau en marche.
    const attendre = (quoi, min, max) => p.page.waitForFunction(([a, b]) => { const m = __jeu.mesures(); return m.musique && m.volumeMusique >= a && m.volumeMusique <= b; }, [min, max], { polling: 100, timeout: 20000 })
      .catch(async () => { throw new Error(`${quoi} : ${JSON.stringify(await p.ev(() => { const m = __jeu.mesures(); return [m.musique, m.volumeMusique]; }))}`); });
    const etat = (vers) => p.ev((v) => __jeu.bus.emit('philippe:etat', { de: 'ronde', vers: v }), vers);
    for (const n of NIVEAUX) {
      if (n !== -3) await p.ev((x) => { __jeu.allerNiveau(x); __jeu.incidents(false); __jeu.figerPhilippe(true); }, n);
      await attendre(`${n} calme`, 0.13, 0.27);
    }
    await etat('soupcon'); await attendre('soupçon', 0, 0.03);
    await etat('poursuite'); await attendre('poursuite', 0.29, 0.31);
    await etat('ronde'); await attendre('retour au calme', 0.13, 0.27);
    await p.ev(() => { window.__theme.currentTime = 170; });
    await p.page.waitForFunction(() => window.__theme.currentTime >= 12 && window.__theme.currentTime < 30, null, { timeout: 10000 });
    await p.ev(() => __jeu.recommencer()); await attendre('niveau recommencé', 0.13, 0.27);
    verifier(!p.defauts.length, p.defauts.join(' | '));
    return 'à tous les niveaux, retirée au soupçon, ouverte en poursuite, bouclée sans trou, reprise après un nouvel essai';
  },
  'C16 accroupi, immobile, dans le noir à 3 m': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.torche(false); __jeu.teleporter(31, 10.5, 0); });
    await p.touche('KeyC', 0.3);
    await p.ev(() => { __jeu.placerPhilippe(34, 10.5, Math.PI / 2, 'ronde'); });
    await p.avancer(10);
    const s = await p.etat(); verifier(s.philippe === 'ronde', JSON.stringify(s));
    return 'pas vu en 10 s';
  },
  'C19 incidents : nombre, écarts, variété': async ({ p }) => {
    const bilans = [];
    for (const n of NIVEAUX) {
      const r = await p.ev(async (niveau) => {
        const l = [];
        for (let g = 1; g <= 10; g++) {
          __jeu.demarrer(g, niveau); __jeu.etat.evenementsTires.length = 0; __jeu.figerPhilippe(true); // l'arrivée est figée : cinq minutes de jeu calme
          const t = [], off = __jeu.bus.on('incident:debut', (x) => t.push([__jeu.etat.temps, x.id]));
          const P = Object.values(__jeu.donnees.points); let k = g;
          for (let i = 0; i < 300; i++) { if (i % 6 === 0) { const q = P[(k += 7) % P.length]; if (__jeu.collisions.cercleLibre(q[0], q[1], 0.3)) __jeu.teleporter(q[0], q[1], k); } __jeu.avancer(1); }
          off(); l.push(t);
        }
        return l;
      }, n);
      for (const [i, t] of r.entries()) {
        const ids = t.map((x) => x[1]), ecart = Math.min(...t.slice(1).map((x, k) => x[0] - t[k][0]));
        verifier(t.length >= 6 && t.length <= 14 && ecart >= 19.9 && ids.every((x, k) => x !== ids[k - 1]) && new Set(ids).size >= 5, `${n}, graine ${i + 1} : ${t.length} incidents, écart ${ecart}, ${ids}`);
      }
      bilans.push(`${n} : ${Math.min(...r.map((t) => t.length))} à ${Math.max(...r.map((t) => t.length))}, ${new Set(r.flat().map((x) => x[1])).size} différents`);
    }
    return bilans.join(' ; ');
  },
  'C19 aucun incident quand le joueur est occupé': async ({ p }) => {
    await p.partie(7, -2, { calme: true });
    const r = await p.ev(() => {
      let n = 0; __jeu.incidents(true); const off = __jeu.bus.on('incident:debut', () => n++); const o = {};
      const essai = (nom, prepare, tenir) => { __jeu.demarrer(7, -2); __jeu.etat.evenementsTires.length = 0; __jeu.figerPhilippe(true); prepare(); n = 0; for (let i = 0; i < 120; i++) { tenir?.(); __jeu.avancer(1); } o[nom] = n; };
      essai('poursuite', () => {}, () => { __jeu.teleporter(1.2, 23.45, 0); __jeu.placerPhilippe(37.2, 1, 0, 'poursuite'); __jeu.figerPhilippe(true); });
      essai('lecture', () => __jeu.objectifs.saisie = { type: 'lecture', id: 'note-gardien', texte: '' });
      off(); return o;
    });
    verifier(r.poursuite === 0 && r.lecture === 0, JSON.stringify(r));
    return 'aucun en 2 min de poursuite ni de lecture';
  },
  'C20 dix-huit incidents, puis retour à l’état précédent': async ({ p }) => {
    const r = await p.ev(async () => {
      const { INCIDENTS } = await import('/jeu3d/src/noyau/dialogues/index.js'), o = { joues: new Set(), fautes: [], total: INCIDENTS.length };
      for (const n of [-3, -2, -1, 0]) for (const { id, niveaux } of INCIDENTS) {
        __jeu.demarrer(7, n); __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); __jeu.figerPhilippe(true); __jeu.avancer(1);
        const lire = () => JSON.stringify([__jeu.etat.lumieres, Object.keys(__jeu.donnees.mobiles).map((m) => __jeu.collisions.etatObstacle(m)), __jeu.etat.torche.panne > 0, __jeu.etat.incident]);
        const avant = lire(), ok = __jeu.forcerIncident(id), attendu = !niveaux || niveaux.includes(n);
        if (ok !== attendu) o.fautes.push(`${id} au ${n} : ${ok}`);
        if (ok) o.joues.add(id);
        __jeu.avancer(27);
        if (lire() !== avant) o.fautes.push(`${id} au ${n} : ${lire()}`);
      }
      return { ...o, joues: o.joues.size };
    });
    verifier(r.total === 18 && r.joues === 18 && !r.fautes.length, `${r.joues} sur ${r.total} ; ${r.fautes.join(' | ')}`);
    return '18 identifiants, trois niveaux, tout revient';
  },
  '4 déplacements et murs': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    for (const [touche, dx, dz] of [['KeyW', 0, -1], ['ArrowUp', 0, -1], ['KeyS', 0, 1], ['ArrowDown', 0, 1], ['KeyA', -1, 0], ['ArrowLeft', -1, 0], ['KeyD', 1, 0], ['ArrowRight', 1, 0]]) {
      await p.ev(() => __jeu.teleporter(31, 10.5, 0)); await p.tenir([touche], 0.5);
      const q = await p.ev(() => __jeu.joueur.position);
      verifier((q.x - 31) * dx + (q.z - 10.5) * dz > 0.8, `${touche} : ${JSON.stringify(q)}`);
    }
    const dehors = [];
    for (const n of NIVEAUX) {
      await p.partie(7, n, { calme: true });
      await p.page.keyboard.down('KeyW'); await p.page.keyboard.down('ShiftLeft');
      dehors.push(...await p.ev(() => {
        const d = [];
        for (const [id, [x, z]] of Object.entries(__jeu.donnees.points)) for (let a = 0; a < 8; a++) {
          __jeu.teleporter(x, z, a * Math.PI / 4);
          for (let k = 0; k < 14; k++) { if (k > 8) window.__souris(k % 2 ? 90 : -120, 0); __jeu.avancer(0.25); const q = __jeu.joueur.position; if (!__jeu.collisions.zoneEn(q.x, q.z) || !__jeu.collisions.cercleLibre(q.x, q.z, 0.29)) d.push([id, a, q.x, q.z]); }
        }
        return d;
      }));
      await p.page.keyboard.up('KeyW'); await p.page.keyboard.up('ShiftLeft');
    }
    verifier(!dehors.length, `Hors du plan : ${JSON.stringify(dehors.slice(0, 3))}`);
    return '8 touches ; de chaque point des trois niveaux, 8 directions : jamais hors du plan';
  },
  '5 souffle : 6,5 s de sprint': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => __jeu.teleporter(1, 21.8, -Math.PI / 2));
    await p.page.keyboard.down('KeyW'); await p.page.keyboard.down('ShiftLeft');
    const t = await p.jusqua('j.joueur.souffle <= 0', 10, 1 / 60); await p.avancer(0.1);
    const s = await p.etat(); await p.page.keyboard.up('KeyW'); await p.page.keyboard.up('ShiftLeft');
    verifier(Math.abs(t - 6.5) <= 0.3 && s.allure === 'marche', `Vidé en ${t} s, allure ${s.allure}`);
    return `${t.toFixed(2)} s, puis marche`;
  },
  '6 arrivée de Philippe, hors de vue et annoncée': async ({ p }) => {
    const delais = { '-3': 40, '-2': 30, '-1': 25, 0: 22 }, vus = [];
    for (const n of NIVEAUX) for (let k = 0; k < 6; k++) {
      await p.partie(7, n); await p.ev((i) => { __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); const P = Object.values(__jeu.donnees.points), q = P[(i * 11 + 3) % P.length]; __jeu.teleporter(q[0], q[1], i); }, k);
      const t = await p.jusqua("j.philippe.etat !== 'absent'", 60, 1 / 60);
      verifier(t >= delais[n] - 0.05, `${n} : arrivé à ${t} s`);
      const r = await p.ev(() => {
        const j = __jeu.journal.slice(__jeu.journal.map((e) => e.nom).lastIndexOf('niveau:pret')), a = j.findIndex((e) => e.nom === 'philippe:arrivee'), q = j[a].contenu.position, o = __jeu.joueur.position, y = __jeu.joueur.yaw, d = Math.hypot(q.x - o.x, q.z - o.z);
        return { titre: j.some((e) => e.nom === 'sous-titre' && /Porte qui claque/.test(e.contenu.texte)), d, vu: (-Math.sin(y) * (q.x - o.x) - Math.cos(y) * (q.z - o.z)) / d > Math.cos(55 * Math.PI / 180) && __jeu.collisions.ligneLibre(o, { x: q.x, y: 1.6, z: q.z }) };
      });
      verifier(r.titre && !r.vu && r.d >= 8, `${n} : ${JSON.stringify(r)}`); vus.push(r.d);
    }
    return `40, 30, 25, 22 s ; annoncé, jamais sous les yeux, à ${Math.min(...vus).toFixed(0)} m au moins`;
  },
  '7+9 repère, poursuit, perd, abandonne': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.teleporter(31, 10.5, 0); __jeu.placerPhilippe(27, 10.5, -Math.PI / 2, 'ronde'); });
    const t = await p.jusqua("j.philippe.etat === 'poursuite'", 2, 1 / 60);
    verifier(t >= 0 && t < 0.5, `Poursuite après ${t} s`);
    await p.ev(() => { __jeu.teleporter(27, 2, 0); __jeu.placerPhilippe(27, -1.3, Math.PI, 'ronde'); }); await p.avancer(20);
    verifier((await p.etat()).philippe === 'ronde', 'Repéré à travers le mur');
    await p.ev(() => { __jeu.figerPhilippe(false); __jeu.teleporter(41, 8, 0); __jeu.placerPhilippe(33, 8, -Math.PI / 2, 'poursuite'); __jeu.philippe.faceFermee(); __jeu.avancer(0.1); __jeu.teleporter(1.6, -7.2, 0); });
    const a = await p.jusqua("j.philippe.etat === 'recherche'", 8), b = await p.jusqua("j.philippe.etat === 'ronde'", 25);
    verifier(Math.abs(a - 5) < 0.3 && b >= 11.8 && b < 16, `${a} s puis ${b} s`);
    return `à vue ${t.toFixed(2)} s, derrière un mur jamais ; perd après ${a.toFixed(1)} s, abandonne après ${b.toFixed(1)} s`;
  },
  '8 bruit de pas dans le dos': async ({ p }) => {
    const essai = async (bas) => {
      await p.partie(7, -3, { calme: true }); await p.ev(() => { __jeu.teleporter(31, 10.5, -Math.PI / 2); __jeu.placerPhilippe(35, 10.5, -Math.PI / 2, 'ronde'); });
      if (bas) await p.touche('KeyC', 0.3);
      await p.tenir(['KeyW'], bas ? 1.8 : 0.8); return (await p.evenements('philippe:etat')).at(-1).contenu;
    };
    const debout = await essai(false), bas = await essai(true);
    verifier(debout.vers === 'soupcon' && debout.cause === 'bruit' && bas.vers === 'ronde', JSON.stringify([debout, bas]));
    return 'marche : soupçon ; accroupi : rien';
  },
  '10+12 face à face, silence, fuite possible': async ({ p }) => {
    const bilans = [];
    // Dans chaque niveau : le long d'une longue ligne droite, Philippe à 6 m derrière. Le rez-de-chaussée n'en a pas de 21 m.
    for (const n of NIVEAUX) {
      await p.partie(7, n, { calme: true });
      const lieux = await p.ev((min) => {
        const l = [], P = Object.values(__jeu.donnees.points), C = __jeu.collisions;
        for (const a of P) for (const b of P) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > min && C.passageLibre(a[0], a[1], b[0], b[1], 0.4)) l.push([a, b]); }
        return l.filter((_, i) => i % Math.ceil(l.length / 3) === 0);
      }, n ? 21 : 17);
      verifier(lieux.length, `${n} : aucune ligne droite`); let fuites = 0;
      for (const [a, b] of lieux) {
        await p.partie(7, n, { calme: true });
        await p.ev(([a, b]) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = a[0] + (b[0] - a[0]) * 6 / d, z = a[1] + (b[1] - a[1]) * 6 / d; __jeu.figerPhilippe(false); __jeu.teleporter(x, z, 0); __jeu.placerPhilippe(a[0], a[1], Math.atan2(a[0] - x, a[1] - z), 'poursuite'); }, [a, b]);
        verifier(await p.jusqua('j.dialogues.courant', 6, 1 / 60) >= 0, `${n} : pas de face à face`);
        const x = await p.etat(), j = await p.ev(() => ({ ...__jeu.joueur.position })), dist = Math.hypot(x.x - j.x, x.z - j.z);
        await p.avancer(6); const y = await p.etat();
        verifier(x.dialogue === 'face' && dist >= 3 && dist <= 6.05 && x.x === y.x && x.z === y.z, `${n} : à ${dist} m, ${JSON.stringify(y)}`);
        await p.avancer(6.2); // dix secondes sans répondre, deux de résultat
        const c = await p.evenements('philippe:charge'); verifier(c[0]?.contenu.phase === 'elan', `${n} : pas de charge`);
        await p.viser(b); await p.tenir(['KeyW', 'ShiftLeft'], 3.4);
        verifier((await p.etat()).phase === 'jeu', `${n} : rattrapé depuis ${a}`); fuites++;
      }
      bilans.push(`${n} : ${fuites} sur ${lieux.length}`);
    }
    return `distances et immobilité justes, fuites réussies ${bilans.join(', ')}`;
  },
  '11 chances affichées, choix grisé, touches et clic': async ({ p }) => {
    let vus = 0;
    for (const n of NIVEAUX) for (const [stats, stress] of [[{}, 0], [{ sangFroid: 8, endurance: 2, agilite: 10, force: 1, chance: 7 }, 80], [{ sangFroid: 1, endurance: 10, agilite: 1, force: 10, chance: 1 }, 0]]) {
      const r = await p.ev(async ([n, st, stress]) => {
        const D = (await import('/jeu3d/src/noyau/dialogues/index.js')).DIALOGUES, l = [];
        __jeu.demarrer(7, n); const fiches = D[__jeu.etat.niveau];
        for (const id of ['face', ...Object.keys(fiches.EVENEMENTS)]) {
          __jeu.demarrer(7, n); const q = Object.values(__jeu.donnees.points)[4]; __jeu.teleporter(q[0], q[1], 0); __jeu.definirStats(st); __jeu.stress(stress);
          if (id === 'face') __jeu.etat.usages = { courir: 1 };
          __jeu.ouvrirDialogue(id); __jeu.avancer(0.05);
          const fiche = id === 'face' ? fiches.FACE_A_FACE : fiches.EVENEMENTS[id], s = __jeu.etat.stats, dep = { sangFroid: 5, endurance: 5, agilite: 5, force: 5, chance: 3 };
          [...document.querySelectorAll('.choix button')].forEach((b, k) => {
            const c = fiche.choix[k]; let attendu = 'sûr';
            if (c.carac) attendu = Math.min(95, Math.max(5, c.base + 5 * (s[c.carac] - dep[c.carac]) + (c.carac === 'chance' ? 0 : 2 * (s.chance - 3)) - 15 * (__jeu.etat.usages[c.id] || 0) - (stress >= 70 ? 5 : 0))) + ' %';
            l.push({ id, lu: b.innerText.replace(/\s+/g, ' ').trim(), grise: b.disabled, attendu: c.requis || c.requisUn ? null : attendu });
          });
        }
        return l;
      }, [n, stats, stress]);
      for (const c of r) {
        vus++;
        if (c.attendu === null) verifier(c.grise && /rien en poche|il te manque/.test(c.lu), JSON.stringify(c)); else verifier(c.lu.endsWith(c.attendu), `${n} : ${JSON.stringify(c)}`);
      }
    }
    for (let k = 1; k <= 4; k++) for (const t of ['Digit', 'Numpad']) {
      await p.partie(7, -2); await p.ev(() => { __jeu.donner('gourde'); __jeu.teleporter(18, 11.2, 0); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.05); });
      await p.page.keyboard.press(t + k);
      verifier(await p.ev(() => __jeu.dialogues.courant.resultat?.choix) === k - 1, `Touche ${t}${k} sans effet`);
    }
    await p.partie(7, -2);
    await p.ev(() => { __jeu.teleporter(18, 11.2, 0); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.05); window.__souris(0, 100); __jeu.avancer(0.05); });
    await pause(400); await p.page.mouse.click(480, 200);
    verifier(await p.ev(() => __jeu.dialogues.courant.resultat?.choix) === 2, 'Clic sous verrou sans effet');
    return `${vus} choix lus à l’écran dans les trois niveaux, -5 au-delà de 70 de stress, touches, pavé, clic`;
  },
  '13+14 un face à face par minute, contact, causes': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.teleporter(31, 10.5, 0); __jeu.forcerJet(true); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); }); await p.page.keyboard.press('Digit2');
    await p.jusqua('!j.dialogues.courant', 5, 1 / 60);
    const attente = await p.ev(() => { const t = __jeu.etat.temps; for (let i = 0; i < 600 && !__jeu.dialogues.courant; i++) { __jeu.placerPhilippe(36, 10.5, Math.PI / 2, 'poursuite'); __jeu.avancer(0.4); } return __jeu.dialogues.courant ? __jeu.etat.temps - t : -1; });
    verifier(attente >= 59.9 && attente < 62, `Second après ${attente} s`);
    await p.partie(7, -3, { calme: true }); await p.ev(() => { __jeu.teleporter(31, 10.5, 0); __jeu.placerPhilippe(31.7, 10.5, Math.PI / 2, 'etourdi'); }); await p.avancer(2);
    verifier((await p.etat()).phase === 'jeu', 'Game over contre un Philippe étourdi');
    await p.partie(7, -3, { calme: true });
    await p.ev(() => { __jeu.figerPhilippe(false); __jeu.teleporter(31, 10.5, 0); __jeu.forcerJet(false); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); }); await p.page.keyboard.press('Digit1');
    verifier(await p.jusqua("e.phase === 'gameover'", 12, 1 / 60) > 0, 'Aucun game over');
    const texte = await p.page.locator('.gameover').innerText(); verifier(/Il a chargé après ton choix raté/.test(texte), texte);
    await p.capture('gameover');
    return `second après ${attente.toFixed(1)} s ; étourdi : sans danger ; contact : écran et cause dans la même image`;
  },
  '19 un événement ne s’ouvre qu’une fois, jamais en poursuite': async ({ p }) => {
    await p.partie(7, -3);
    const ev = await p.ev(() => { __jeu.figerPhilippe(true); __jeu.incidents(false); const id = __jeu.etat.evenementsTires.find((x) => !x.startsWith('jacques')), r = __jeu.donnees.evenements[id].rect; __jeu.etat.evenementsTires.splice(0, 9, id); return [id, r]; });
    const centre = [(ev[1][0] + ev[1][2]) / 2, (ev[1][1] + ev[1][3]) / 2];
    await p.ev((c) => { __jeu.placerPhilippe(47.8, -7, 0, 'poursuite'); __jeu.teleporter(c[0], c[1], 0); __jeu.avancer(3); }, centre);
    verifier(!(await p.etat()).dialogue, 'Ouvert pendant une poursuite');
    await p.ev(() => __jeu.placerPhilippe(47.8, -7, 0, 'ronde')); await p.avancer(0.2);
    verifier((await p.etat()).dialogue === ev[0], `${ev[0]} ne s’ouvre pas`);
    await p.page.keyboard.press('Digit3'); await p.avancer(35);
    verifier((await p.evenements('dialogue:ouvert')).length === 1, 'Rouvert');
    return ev[0];
  },
  '20 pause : Échap, souris perdue, onglet': async ({ p }) => {
    // cas : dialogue, code, lecture, cachette
    const cas = { dialogue: () => __jeu.ouvrirDialogue('pharmacie'), code: null, lecture: null, cachette: () => { __jeu.entrerCachette('casier-1n', false); __jeu.avancer(0.8); } }, faits = [];
    for (const [nom, prepare] of Object.entries(cas)) for (const cause of nom === 'dialogue' ? ['echap', 'souris', 'onglet'] : ['onglet']) {
      await p.partie(7, -2, { calme: true });
      await p.ev(() => { __jeu.teleporter(18, 11.2, 0); __jeu.placerPhilippe(37.2, 1, 0, 'etourdi'); });
      if (prepare) await p.ev(prepare);
      else { await p.devant(nom === 'code' ? 'casier-14' : 'note-gardien'); await p.touche('KeyE', 0.1); verifier(await p.ev((n) => __jeu.objectifs.saisie?.type === n, nom), `${nom} non ouvert`); }
      await p.geler(false); await p.page.waitForFunction((t) => __jeu.etat.temps > t, await p.ev(() => __jeu.etat.temps));
      if (cause === 'echap') await p.page.keyboard.press('Escape');
      if (cause === 'souris') await p.ev(() => document.exitPointerLock());
      if (cause === 'onglet') await p.ev(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.page.waitForFunction(() => __jeu.etat.phase === 'pause' && __jeu.mesures().contexteAudio === 'suspended', null, { timeout: 5000 });
      const lire = () => p.ev(() => JSON.stringify([__jeu.etat.temps, __jeu.philippe.position, __jeu.dialogues.courant?.restant, __jeu.etat.cache, __jeu.objectifs.saisie]));
      const a = await lire(); await pause(600); const b = await lire();
      verifier(a === b, `${nom}, ${cause} : le jeu continue`);
      if (cause === 'onglet') await p.ev(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      await pause(1200); // Chrome refuse le verrou une seconde après Échap
      await p.clic('Reprendre');
      await p.page.waitForFunction(([t, code]) => __jeu.etat.phase === 'jeu' && __jeu.etat.temps > t && __jeu.mesures().contexteAudio === 'running' && (code || document.pointerLockElement), [JSON.parse(b)[0], nom === 'code'], { timeout: 20000 });
      await p.geler();
      const s = await p.ev(() => ({ s: __jeu.objectifs.saisie?.type, c: __jeu.etat.cache?.phase, d: __jeu.dialogues.courant?.id }));
      verifier({ dialogue: s.d, code: s.s === 'code', lecture: s.s === 'lecture', cachette: s.c === 'dedans' }[nom], `${nom} : perdu à la reprise, ${JSON.stringify(s)}`);
      if (nom === 'code') { for (const c of '314') await p.page.keyboard.press(`Digit${c}`); await p.avancer(0.1); verifier(await p.ev(() => __jeu.etat.objets.includes('badge')), 'Code sans effet après la pause'); }
      if (nom === 'lecture') { await p.touche('KeyE'); verifier(!await p.ev(() => __jeu.objectifs.saisie), 'Lecture bloquée'); }
      if (nom === 'cachette') { await p.touche('KeyE', 1); verifier(!await p.ev(() => __jeu.etat.cache), 'Cachette bloquée'); }
      faits.push(`${nom} (${cause})`);
    }
    return faits.join(', ') + ' : figé, puis repris';
  },
  '22 options gardées': async ({ neuve }) => {
    const p = await neuve();
    await p.clic('Options');
    const b = await p.page.locator('input[name=volume]:visible').boundingBox(); await p.page.mouse.click(b.x + b.width * 0.3, b.y + b.height / 2);
    await p.page.locator('input[name=reduireEffets]:visible').click();
    const a = await p.ev(() => ({ ...__jeu.options.valeurs })); await p.page.reload(); await p.page.waitForFunction(() => document.documentElement.dataset.pret === '1');
    const c = await p.ev(() => ({ ...__jeu.options.valeurs }));
    verifier(a.reduireEffets && a.volume < 0.5 && JSON.stringify(a) === JSON.stringify(c), JSON.stringify([a, c]));
    return JSON.stringify(c);
  },
  'verrou de souris refusé': async ({ neuve }) => {
    const p = await neuve({ init: () => { delete Element.prototype.requestPointerLock; } });
    await p.clic('Entrer dans le gymnase'); await p.page.waitForFunction(() => __jeu.etat.phase === 'jeu');
    await p.page.mouse.move(100, 200); const a = await p.ev(() => __jeu.joueur.yaw);
    await p.page.mouse.move(400, 200, { steps: 5 }); await p.page.waitForFunction((y) => Math.abs(__jeu.joueur.yaw - y) > 0.4, a, { timeout: 10000 });
    await p.page.keyboard.down('KeyW'); await p.page.waitForFunction(() => Math.hypot(__jeu.joueur.position.x - 5, __jeu.joueur.position.z - 17) > 0.5, null, { timeout: 10000 }); await p.page.keyboard.up('KeyW');
    await p.ev(() => __jeu.ouvrirDialogue('micro')); await pause(500);
    const r = await p.page.locator('.choix button').nth(1).boundingBox(); await p.page.mouse.click(r.x + 20, r.y + 10);
    await p.page.waitForFunction(() => __jeu.dialogues.courant?.resultat?.choix === 1, null, { timeout: 5000 });
    return 'vue, marche et clic';
  },
  'jeu 2D intact': async ({ neuve }) => {
    const p = await neuve({ url: '/index.html', tiers: true });
    const n = await p.page.locator('button:visible').count();
    verifier(n > 0 && !p.defauts.length, `${n} boutons ; ${p.defauts.join(' | ')}`);
    await p.page.locator('button:visible').first().click();
    await p.page.screenshot({ path: `${require('../outils.cjs').CAPTURES}/jeu-2d.png` });
    verifier(!p.defauts.length, p.defauts.join(' | '));
    return `${await p.page.title()}, ${n} boutons, console propre après un clic`;
  },
};

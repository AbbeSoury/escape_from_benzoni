#!/usr/bin/env node
// Recette du terrain (-3) : brief docs/studio/briefs/terrain-3.md. Mode d'emploi : LISEZMOI.md.
// Les actions passent par le vrai clavier et la vraie souris. __jeu prépare et lit.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const RACINE = path.resolve(__dirname, '../..');
const CAPTURES = process.env.CAPTURES || '/tmp/captures-tests';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };

// ------------------------------------------------ outils
function servir() {
  const serveur = http.createServer((q, r) => {
    let f = path.join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f.endsWith(path.sep)) f += 'index.html';
    if (!f.startsWith(RACINE + path.sep)) { r.writeHead(403).end(); return; }
    fs.readFile(f, (e, d) => {
      if (e) { r.writeHead(404).end(); return; }
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d);
    });
  });
  return new Promise((ok) => serveur.listen(0, '127.0.0.1', () => ok({ serveur, base: `http://127.0.0.1:${serveur.address().port}` })));
}

function verifier(vrai, message) { if (!vrai) throw new Error(message); }
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Ouvre une page. L'image s'arrête quand __gel est vrai : seul avancer() fait alors passer le temps.
async function ouvrir(nav, base, { url = '/jeu3d/?debug=1&graine=7&qualite=haute', taille = [960, 540], init, contexte, tiers = false } = {}) {
  const ctx = contexte || await nav.newContext({ viewport: { width: taille[0], height: taille[1] }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const defauts = [];
  page.on('console', (m) => { if (m.type() === 'error' || /Animation absente|Son indisponible/.test(m.text())) defauts.push('console : ' + m.text()); });
  page.on('pageerror', (e) => defauts.push('exception : ' + e.message));
  page.on('requestfailed', (q) => { if (q.failure()?.errorText !== 'net::ERR_ABORTED') defauts.push(`requête : ${q.url()} ${q.failure()?.errorText}`); });
  page.on('response', (r) => { if (r.status() >= 400) defauts.push(`${r.status()} : ${r.url()}`); });
  page.on('request', (q) => { if (/^(https?|wss?):/.test(q.url()) && !q.url().startsWith(base) && !tiers) defauts.push('hôte tiers : ' + q.url()); });
  await page.addInitScript(() => {
    const vrai = window.requestAnimationFrame.bind(window), file = [];
    window.requestAnimationFrame = (f) => (window.__gel ? file.push(f) : vrai(f));
    window.__geler = (b) => { window.__gel = b; if (!b) for (const f of file.splice(0)) vrai(f); };
    // En mode sans écran, Chromium envoie de faux mouvements sous verrou : on ne garde que les nôtres.
    window.addEventListener('mousemove', (e) => { if (e.isTrusted && document.pointerLockElement) e.stopImmediatePropagation(); }, true);
    window.__souris = (dx, dy) => {
      while (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
        const x = Math.max(-300, Math.min(300, dx)), y = Math.max(-300, Math.min(300, dy));
        dx -= x; dy -= y;
        document.querySelector('#jeu canvas').dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y, bubbles: true }));
      }
    };
  });
  if (init) await page.addInitScript(init);
  await page.goto(base + url);
  if (url.startsWith('/jeu3d')) await page.waitForFunction(() => document.documentElement.dataset.pret === '1');
  const p = { page, ctx, defauts };
  Object.assign(p, {
    ev: (f, a) => page.evaluate(f, a),
    geler: (b = true) => page.evaluate((x) => window.__geler(x), b),
    avancer: (s) => page.evaluate((x) => __jeu.avancer(x), s),
    // Clic réel au centre d'un élément visible.
    async clic(texte) {
      const b = await page.locator('button:visible', { hasText: texte }).first().boundingBox();
      verifier(b, `Bouton introuvable : ${texte}`);
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    },
    async entrer() {
      await p.clic('Entrer dans le gymnase');
      await page.waitForFunction(() => __jeu.etat.phase === 'jeu' && document.pointerLockElement);
      await p.geler();
    },
    // Nouvelle partie. Un clic dans l'image reprend le verrou s'il a été rendu.
    async partie(graine = 7) {
      if (await page.evaluate(() => __jeu.etat.phase !== 'jeu')) await attendre(300); // le verrou se rend sans prévenir
      await page.evaluate((g) => __jeu.demarrer(g), graine);
      if (!await page.evaluate(() => !!document.pointerLockElement)) {
        await page.mouse.click(taille[0] / 2, taille[1] / 2);
        await page.waitForFunction(() => document.pointerLockElement);
      }
      await p.geler();
      await page.evaluate((g) => __jeu.demarrer(g), graine); // repart de zéro, à l'arrêt
    },
    // Oriente la tête avec la souris vers [x, y, z] ou [x, z].
    viser: (cible) => page.evaluate((c) => {
      const j = __jeu.joueur, o = j.position, y = c.length > 2 ? c[1] : o.y, z = c[c.length - 1];
      const dx = c[0] - o.x, dz = z - o.z, f = 0.0022 * __jeu.options.valeurs.sensibilite;
      let e = Math.atan2(-dx, -dz) - j.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
      window.__souris(-e / f, -(Math.atan2(y - o.y, Math.hypot(dx, dz)) - j.pitch) / f);
      __jeu.avancer(1 / 60);
    }, cible),
    async tenir(touches, secondes) {
      for (const t of touches) await page.keyboard.down(t);
      await p.avancer(secondes);
      for (const t of touches) await page.keyboard.up(t);
    },
    async capture(nom, attente = 700) { // laisse passer quelques vraies images
      const gele = await page.evaluate(() => { const g = window.__gel; window.__geler(false); return g; });
      if (attente) await attendre(attente);
      await page.screenshot({ path: path.join(CAPTURES, nom + '.png') });
      if (gele) await p.geler();
    },
  });
  return p;
}

// ------------------------------------------------ pilote : joue une partie au clavier et à la souris
// Il suit le graphe de passage, tourne la tête à la souris et garde les touches enfoncées.
function creerPilote(p) {
  const { page, ev } = p, tenues = new Set(), notes = [];
  const lire = () => ev(() => ({
    phase: __jeu.etat.phase, temps: __jeu.etat.temps, philippe: __jeu.philippe.etat, porte: __jeu.etat.porteOuverte,
    objets: __jeu.etat.objets.slice(), invite: __jeu.objectifs.invite,
    dialogue: __jeu.dialogues.courant && { id: __jeu.dialogues.courant.id, phase: __jeu.dialogues.courant.phase, choix: __jeu.dialogues.courant.choix.map((c) => (c.actif ? c.chance : -1)) },
  }));
  async function touches(...voulues) {
    for (const t of [...tenues]) if (!voulues.includes(t)) { await page.keyboard.up(t); tenues.delete(t); }
    for (const t of voulues) if (!tenues.has(t)) { await page.keyboard.down(t); tenues.add(t); }
  }
  async function repondre() { // meilleure chance, à la touche 1-4
    for (let d = (await lire()).dialogue; d; d = (await lire()).dialogue) {
      await touches();
      if (d.phase === 'choix') {
        const i = d.choix.indexOf(Math.max(...d.choix));
        await page.keyboard.press(`Digit${i + 1}`);
        notes.push(`${d.id}:${i + 1}`);
      }
      await p.avancer(0.2);
    }
  }
  // Avance d'une demi-seconde au plus vers but. « fuite » : but choisi loin de Philippe.
  const etape = (but, fuite) => ev(([b, fuir]) => {
    const { joueur: j, philippe: f, navigation: n, etat, dialogues } = __jeu;
    if (fuir) {
      let mieux = -Infinity;
      for (const q of n.points) {
        const c = n.chemin(j.position, q, []); if (!c) continue;
        let x = j.position.x, z = j.position.z, d = 0, marge = Infinity;
        for (const r of c) { d += Math.hypot(r.x - x, r.z - z); x = r.x; z = r.z; marge = Math.min(marge, Math.hypot(x - f.position.x, z - f.position.z) - d * 0.75); }
        const cache = n.points && !__jeu.collisions.ligneLibre({ x: q.x, y: 1.4, z: q.z }, { x: f.position.x, y: 1.6, z: f.position.z });
        const note = marge + (cache ? 4 : 0) + Math.min(d, 14) * 0.5;
        if (d > 4 && note > mieux) { mieux = note; b = [q.x, q.z]; }
      }
    }
    const debut = f.etat;
    for (let i = 0; i < 10; i++) {
      if (etat.phase !== 'jeu' || dialogues.courant || Math.hypot(b[0] - j.position.x, b[1] - j.position.z) < 0.25) break;
      const c = n.chemin(j.position, { x: b[0], z: b[1] }, []);
      const q = c && (c.find((r) => Math.hypot(r.x - j.position.x, r.z - j.position.z) > 0.25) || c[c.length - 1]);
      if (!q) break;
      let e = Math.atan2(-(q.x - j.position.x), -(q.z - j.position.z)) - j.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
      window.__souris(-e / 0.0022, 0);
      __jeu.avancer(0.05);
      if (f.etat !== debut) break;
    }
    return Math.hypot(b[0] - j.position.x, b[1] - j.position.z);
  }, [but, fuite]);

  async function aller(but, { vite = false, sauf = '' } = {}) {
    for (let n = 0; n < 1500; n++) {
      const s = await lire();
      if (s.phase !== 'jeu') { await touches(); return s.phase; }
      if (s.dialogue) { await repondre(); continue; }
      const fuite = s.philippe === 'poursuite' && sauf !== 'fuite';
      await touches('KeyW', ...(fuite || vite ? ['ShiftLeft'] : []));
      if (await etape(but, fuite) < 0.25 && !fuite) break;
    }
    await touches();
    return 'arrivé';
  }
  // Va devant un objet, le regarde et appuie sur E. Renvoie l'invite lue à l'écran.
  async function prendre(but, regard) {
    if (await aller(but) !== 'arrivé') return '';
    await p.viser(regard);
    const invite = await ev(() => document.querySelector('.hud-invite.visible')?.textContent || '');
    await page.keyboard.press('KeyE');
    await p.avancer(0.1);
    return invite;
  }
  async function sortir() { return aller([35.8, 24.3], { vite: true, sauf: 'fuite' }); }
  return { lire, touches, repondre, aller, prendre, sortir, notes, etape };
}

// ------------------------------------------------ critères du brief
const POSTES = { // où se tenir, quoi regarder
  'table-marque': [[17, 1.4], [17, 0.85, 0.5]], 'sous-gradins-est': [[25, 20.9], [25, 0.15, 21.6]],
  etabli: [[27, -1], [27, 1, -2]], 'crochet-reserve': [[10.6, -5.5], [11.9, 1.3, -5.5]],
  sifflet: [[1.2, 12.5], [0.25, 0.55, 12.5]], baskets: [[9, 20.9], [9, 0.15, 21.6]],
  plan: [[36, 2.9], [37.2, 1.5, 2.9]], disjoncteur: [[1.6, -6.9], [1.2, 1.4, -7.9]], porte: [[35.8, 20.9], [35.8, 1.2, 21.95]],
};
// Prépare une partie sans événement, et sans Philippe si fige.
async function calme(p, fige = true) {
  await p.partie();
  await p.ev((x) => { __jeu.etat.evenementsTires.length = 0; __jeu.figerPhilippe(x); }, fige);
}
// Journal de la partie en cours : celui du jeu garde aussi la fin des précédentes.
const evenements = (p, nom) => p.ev((n) => {
  const j = __jeu.journal, d = j.map((e) => e.nom).lastIndexOf('partie:preparer');
  return j.slice(d + 1).filter((e) => !n || e.nom === n);
}, nom);
const etat = (p) => p.ev(() => ({ phase: __jeu.etat.phase, philippe: __jeu.philippe.etat, temps: __jeu.etat.temps, dialogue: __jeu.dialogues.courant?.id || null, restant: __jeu.dialogues.courant?.restant, x: __jeu.philippe.position.x, z: __jeu.philippe.position.z, souffle: __jeu.joueur.souffle, allure: __jeu.joueur.allure, objets: __jeu.etat.objets.slice() }));
// Avance par pas jusqu'à ce que la condition (évaluée dans la page) soit vraie. Renvoie le temps de jeu écoulé, ou -1.
const jusqua = (p, condition, max, pas = 0.05) => p.ev(([c, m, d]) => {
  const vrai = new Function('j', `return ${c}`), t = __jeu.etat.temps;
  for (let s = 0; s < m; s += d) { if (vrai(__jeu)) return __jeu.etat.temps - t; __jeu.avancer(d); if (__jeu.etat.phase !== 'jeu' && !vrai(__jeu)) return -1; }
  return vrai(__jeu) ? __jeu.etat.temps - t : -1;
}, [condition, max, pas]);
// Une partie entière sans téléportation ni donner().
async function partieEntiere(p, solution, { visite, graine = 7 } = {}) {
  await p.partie(graine);
  const b = creerPilote(p), lieux = await p.ev(() => ({ ...__jeu.etat.emplacements })), vus = [];
  const cueillir = async (nom, but, regard) => {
    for (let n = 0; n < 5; n++) { // un dialogue peut s'ouvrir juste avant la touche E
      if ((await b.lire()).phase !== 'jeu') return;
      const invite = await b.prendre(but, regard);
      if (invite) { vus.push(`${nom} « ${invite} »`); return; }
    }
    throw new Error(`${nom} : aucune invite`);
  };
  if (visite) for (const o of ['sifflet', 'baskets', 'porte', 'plan']) await cueillir(o, ...POSTES[o]);
  if (solution === 'courant') { await cueillir('fusible', ...POSTES[lieux.fusible]); await cueillir('disjoncteur', ...POSTES.disjoncteur); }
  else await cueillir('manivelle', ...POSTES[lieux.manivelle]);
  for (let n = 0; n < 30; n++) {
    let s = await b.lire();
    if (s.phase !== 'jeu' || s.porte) break;
    if (await b.aller(POSTES.porte[0]) !== 'arrivé') break;
    await p.viser(POSTES.porte[1]);
    if (solution === 'courant') { // 18 s de moteur : s'éloigner de la porte, fuir au besoin, revenir
      await p.page.keyboard.press('KeyE');
      for (let k = 0; k < 40 && s.phase === 'jeu' && !s.porte; k++) {
        await b.aller(k % 2 ? [32.5, 17.3] : [31.5, 20.5]); await p.avancer(0.5); s = await b.lire();
      }
      continue;
    }
    await b.touches('KeyE');
    for (let k = 0; k < 60 && s.phase === 'jeu' && !s.porte && !s.dialogue && s.philippe !== 'poursuite'; k++) { await p.avancer(0.25); s = await b.lire(); }
    await b.touches();
  }
  await b.sortir();
  const fin = (await evenements(p, 'partie:victoire')).at(-1)?.contenu;
  verifier(fin?.solution === solution && (await etat(p)).phase === 'victoire', `Partie non terminée : ${JSON.stringify(await etat(p))} ${b.notes}`);
  return { fin, vus, choix: b.notes };
}

const CRITERES = {
  '1 démarrage sans erreur ni hôte tiers': async ({ neuve }) => {
    const p = await neuve({ url: '/jeu3d/' }); // le jeu normal, sans outil de débogage
    await p.clic('Entrer dans le gymnase');
    await p.page.waitForFunction(() => document.pointerLockElement);
    await attendre(3000);
    verifier(!await p.ev(() => '__jeu' in window), '__jeu exposé sans ?debug=1');
    verifier(!p.defauts.length, p.defauts.join(' | '));
    return 'console et réseau propres, un seul hôte';
  },
  '2 fiche « 27 ans », clic, première personne': async ({ neuve }) => {
    const p = await neuve();
    const texte = await p.page.locator('.accueil').innerText();
    verifier(/Valentin/.test(texte) && /27 ans/.test(texte) && /entièrement fictifs/.test(texte), 'Texte d’accueil incomplet');
    await p.capture('accueil', 1500);
    await p.entrer();
    const y = await p.ev(() => __jeu.joueur.position.y);
    await p.capture('depart');
    verifier(Math.abs(y - 1.6) < 0.01, `Yeux à ${y} m`);
    return 'fiche lue à l’écran, phase « jeu », yeux à 1,6 m';
  },
  '3 plan vérifié': async ({ p }) => {
    const e = await p.ev(() => __jeu.verifierPlan());
    verifier(!e.length, e.join(' | '));
    return '[]';
  },
  '4 déplacements et murs': async ({ p }) => {
    await calme(p);
    for (const [touche, dx, dz] of [['KeyW', 0, -1], ['ArrowUp', 0, -1], ['KeyS', 0, 1], ['ArrowDown', 0, 1], ['KeyA', -1, 0], ['ArrowLeft', -1, 0], ['KeyD', 1, 0], ['ArrowRight', 1, 0]]) {
      await p.ev(() => __jeu.teleporter(12, 8, 0));
      await p.tenir([touche], 0.5);
      const q = await p.ev(() => __jeu.joueur.position);
      verifier((q.x - 12) * dx + (q.z - 8) * dz > 0.8, `${touche} : ${JSON.stringify(q)}`);
    }
    await p.page.keyboard.down('KeyW'); await p.page.keyboard.down('ShiftLeft');
    const r = await p.ev(() => { // de chaque point, dans 16 directions, puis en longeant
      const dehors = []; let n = 0;
      for (const [id, [x, z]] of Object.entries(__jeu.donnees.points)) for (let a = 0; a < 16; a++) {
        __jeu.etat.temps = 0; __jeu.teleporter(x, z, a * Math.PI / 8);
        for (let k = 0; k < 16; k++) {
          if (k > 9) window.__souris(k % 2 ? 90 : -120, 0);
          __jeu.avancer(0.25); n++;
          const q = __jeu.joueur.position;
          if (!__jeu.collisions.zoneEn(q.x, q.z) || !__jeu.collisions.cercleLibre(q.x, q.z, 0.29)) dehors.push([id, a, q.x, q.z]);
        }
      }
      return { dehors: dehors.slice(0, 3), n };
    });
    await p.page.keyboard.up('KeyW'); await p.page.keyboard.up('ShiftLeft');
    verifier(!r.dehors.length, `Hors du plan : ${JSON.stringify(r.dehors)}`);
    return `8 touches, ${r.n} positions contrôlées, aucune hors du plan`;
  },
  '5 souffle : 6,5 s de sprint': async ({ p }) => {
    await calme(p);
    await p.ev(() => __jeu.teleporter(1, 17, -Math.PI / 2));
    await p.page.keyboard.down('KeyW'); await p.page.keyboard.down('ShiftLeft');
    const t = await jusqua(p, 'j.joueur.souffle <= 0', 10, 1 / 60);
    await p.avancer(0.1);
    const s = await etat(p);
    await p.page.keyboard.up('KeyW'); await p.page.keyboard.up('ShiftLeft');
    verifier(Math.abs(t - 6.5) <= 0.3, `Vidé en ${t} s`);
    verifier(s.allure === 'marche', `Allure ${s.allure}`);
    return `${t.toFixed(2)} s, puis marche`;
  },
  '6 arrivée de Philippe': async ({ p }) => {
    const vus = [];
    for (const [x, z, yaw] of [[5, 12, -1.57], [35.8, 2, 0], [2, 20.9, 1.57], [17, 8, 1.57], [35.8, 20, 0], [26, 8, 1.57]]) {
      await calme(p, false);
      await p.ev((v) => __jeu.teleporter(...v), [x, z, yaw]);
      await p.avancer(39.9);
      verifier((await etat(p)).philippe === 'absent', 'Présent avant 40 s');
      verifier(await jusqua(p, "j.philippe.etat !== 'absent'", 10, 1 / 60) >= 0, `Jamais arrivé (${x}, ${z})`);
      const r = await p.ev((j) => {
        const a = j.findIndex((e) => e.nom === 'philippe:arrivee'), b = j.findIndex((e) => e.nom === 'philippe:etat');
        const q = j[a].contenu.position, o = __jeu.joueur.position, y = __jeu.joueur.yaw, d = Math.hypot(q.x - o.x, q.z - o.z);
        const devant = (-Math.sin(y) * (q.x - o.x) - Math.cos(y) * (q.z - o.z)) / d;
        return { titre: j.slice(0, b).some((e) => e.nom === 'sous-titre' && /Porte qui claque/.test(e.contenu.texte)), t: j[a].t, d,
          vu: devant > Math.cos(55 * Math.PI / 180) && __jeu.collisions.ligneLibre(o, { x: q.x, y: 1.6, z: q.z }) };
      }, await evenements(p));
      verifier(r.titre, 'Pas de sous-titre avant son entrée');
      verifier(!r.vu, `Apparu sous les yeux du joueur (${x}, ${z})`);
      vus.push(`${r.t.toFixed(0)} s à ${r.d.toFixed(0)} m`);
    }
    return vus.join(', ');
  },
  '7 vue de Philippe': async ({ p }) => {
    await calme(p);
    await p.ev(() => { __jeu.teleporter(20, 8, 0); __jeu.placerPhilippe(16, 8, -Math.PI / 2, 'ronde'); });
    const t = await jusqua(p, "j.philippe.etat === 'poursuite'", 2, 1 / 60);
    verifier(t >= 0 && t < 0.5, `Poursuite après ${t} s`);
    await calme(p);
    await p.ev(() => { __jeu.teleporter(24, 2.7, 0); __jeu.placerPhilippe(24, -1.3, Math.PI, 'ronde'); });
    await p.avancer(20);
    verifier((await etat(p)).philippe === 'ronde', 'Repéré à travers le mur');
    return `à vue ${t.toFixed(2)} s, derrière un mur jamais (20 s)`;
  },
  '8 bruit de pas dans le dos': async ({ p }) => {
    const essai = async (accroupi) => {
      await calme(p);
      await p.ev(() => { __jeu.teleporter(17, 8, -Math.PI / 2); __jeu.placerPhilippe(21, 8, -Math.PI / 2, 'ronde'); });
      if (accroupi) { await p.page.keyboard.press('KeyC'); await p.avancer(0.3); }
      await p.tenir(['KeyW'], accroupi ? 1.8 : 0.8);
      return (await evenements(p, 'philippe:etat')).at(-1).contenu;
    };
    const debout = await essai(false), bas = await essai(true);
    verifier(debout.vers === 'soupcon' && debout.cause === 'bruit', `En marchant : ${JSON.stringify(debout)}`);
    verifier(bas.vers === 'ronde', `Accroupi : ${JSON.stringify(bas)}`);
    return 'marche : soupçon (bruit) ; accroupi sur 2,1 m : rien';
  },
  '9 perte de trace et abandon': async ({ p }) => {
    await calme(p, false);
    await p.ev(() => { __jeu.teleporter(27, 8, 0); __jeu.placerPhilippe(20, 8, -Math.PI / 2, 'poursuite'); __jeu.teleporter(1.6, -7.2, 0); });
    await p.avancer(19);
    const e = (await evenements(p, 'philippe:etat')).slice(-3);
    const suite = e.map((x) => x.contenu.vers).join(' ');
    verifier(suite === 'poursuite recherche ronde', suite);
    const a = e[1].t - e[0].t, b = e[2].t - e[1].t;
    verifier(Math.abs(a - 5) < 0.2 && Math.abs(b - 12) < 0.3, `${a} s puis ${b} s`);
    return `recherche après ${a.toFixed(1)} s, ronde après ${b.toFixed(1)} s`;
  },
  '10 mise en place du face à face': async ({ p }) => {
    let n = 0; const d = [];
    for (const [jx, jz, x, z] of [[12.5, 8, 20, 8], [12.5, 16.8, 19, 16.8], [20.6, -1.2, 29, -1.2], [35.8, 20.8, 35.8, 13], [1.6, -7.2, 9, -7.2], [7, 21.1, 15, 21.1], [35.8, -7, 35.8, 1], [27, 8, 27, 1.5]]) {
      await calme(p, false);
      await p.ev((v) => { __jeu.teleporter(v[0], v[1], 0); __jeu.placerPhilippe(v[2], v[3], Math.atan2(v[2] - v[0], v[3] - v[1]), 'poursuite'); }, [jx, jz, x, z]);
      const t = await jusqua(p, 'j.dialogues.courant', 6, 1 / 60);
      verifier(t >= 0, `Pas de face à face en (${jx}, ${jz}) : ${JSON.stringify(await etat(p))}`);
      const a = await etat(p); await p.avancer(6); const b = await etat(p);
      const dist = Math.hypot(a.x - jx, a.z - jz); d.push(dist.toFixed(1)); n++;
      verifier(dist >= 3 && dist <= 6.05, `Distance ${dist}`);
      verifier(a.dialogue === 'face' && a.x === b.x && a.z === b.z, 'Philippe a bougé');
    }
    return `${n} lieux, distances ${d.join(', ')} m, immobile`;
  },
  '11 chances affichées, touches, clic, choix grisé': async ({ p }) => {
    await p.partie();
    let vus = 0;
    for (const stats of [{}, { sangFroid: 8, endurance: 2, agilite: 10, force: 1, chance: 7 }, { sangFroid: 1, endurance: 10, agilite: 1, force: 10, chance: 1 }]) {
      for (const id of ['face', 'distributeur', 'micro', 'mannequin', 'objets-trouves', 'parcours', 'telephone', 'jacques-passage', 'jacques-gradins']) {
        await p.partie();
        const r = await p.ev(async ([i, st]) => {
          __jeu.teleporter(12.5, 8, 0); __jeu.definirStats(st);
          if (i === 'face') __jeu.etat.usages = { courir: 1 };
          const D = await import('/jeu3d/src/noyau/dialogues-donnees.js');
          __jeu.ouvrirDialogue(i); __jeu.avancer(0.05);
          const fiche = i === 'face' ? D.FACE_A_FACE : D.EVENEMENTS[i], s = __jeu.etat.stats, dep = { sangFroid: 5, endurance: 5, agilite: 5, force: 5, chance: 3 };
          return [...document.querySelectorAll('.choix button')].map((b, k) => {
            const c = fiche.choix[k]; let attendu = 'sûr';
            if (c.carac) attendu = Math.min(95, Math.max(5, c.base + 5 * (s[c.carac] - dep[c.carac]) + (c.carac === 'chance' ? 0 : 2 * (s.chance - 3)) - 15 * (__jeu.etat.usages[c.id] || 0))) + ' %';
            return { lu: b.innerText.replace(/\s+/g, ' ').trim(), grise: b.disabled, attendu: c.requis || c.requisUn ? null : attendu };
          });
        }, [id, stats]);
        for (const c of r) {
          vus++;
          if (c.attendu === null) verifier(c.grise && /rien en poche|il te manque/.test(c.lu), `Choix sans objet : ${JSON.stringify(c)}`);
          else verifier(c.lu.endsWith(c.attendu), `${id} : ${JSON.stringify(c)}`);
        }
        if (id === 'face' || id === 'jacques-passage') { // le 4 est grisé
          await p.page.keyboard.press('Digit4'); await p.avancer(0.05);
          verifier(await p.ev(() => __jeu.dialogues.courant?.phase === 'choix'), 'Le choix grisé a répondu');
        }
      }
    }
    for (let k = 1; k <= 4; k++) for (const t of ['Digit', 'Numpad']) {
      await p.partie();
      await p.ev(() => { __jeu.donner('gourde'); __jeu.teleporter(12.5, 8, 0); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.05); });
      await p.page.keyboard.press(t + k);
      verifier(await p.ev(() => __jeu.dialogues.courant.resultat?.choix) === k - 1, `Touche ${t}${k} sans effet`);
    }
    // Souris verrouillée : le mouvement choisit, le clic valide.
    await p.partie();
    await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.05); window.__souris(0, 100); __jeu.avancer(0.05); });
    await attendre(400); await p.page.mouse.click(480, 200);
    verifier(await p.ev(() => __jeu.dialogues.courant.resultat?.choix) === 2, 'Clic sous verrou sans effet');
    return `${vus} choix lus à l’écran, touches 1-4 et pavé, clic sous verrou (clic libre : voir « verrou refusé »)`;
  },
  '12 charge après silence, fuite possible': async ({ p }) => {
    let reussis = 0;
    for (const [jx, jz, but] of [[14, 8, [30, 8]], [9, 21.1, [27, 21.1]], [12.5, 16.8, [31.5, 16.8]]]) {
      await calme(p, false);
      await p.ev((v) => { const s = Math.sign(v[2] - v[0]) * 4, vert = Math.abs(v[3] - v[1]) > 1; __jeu.teleporter(v[0], v[1], 0); __jeu.placerPhilippe(vert ? v[0] : v[0] - s, vert ? v[1] + 4 : v[1], 0, 'poursuite'); __jeu.ouvrirDialogue('face'); }, [jx, jz, ...but]);
      await p.avancer(12.2);
      const c = await evenements(p, 'philippe:charge');
      verifier(c.length && c[0].contenu.phase === 'elan', `Pas de charge : ${JSON.stringify(await etat(p))}`);
      await p.viser(but);
      await p.tenir(['KeyW', 'ShiftLeft'], 4);
      verifier((await etat(p)).phase === 'jeu', `Rattrapé depuis (${jx}, ${jz})`);
      reussis++;
    }
    return `charge à 10 s, ${reussis} fuites sur 3 sans contact pendant l’élan et les 3 s`;
  },
  '13 un face à face par minute': async ({ p }) => {
    await calme(p, false);
    await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.forcerJet(true); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); });
    await p.page.keyboard.press('Digit2');
    await jusqua(p, '!j.dialogues.courant', 5, 1 / 60);
    const attente = await p.ev(() => { // il reste collé à 5 m, en poursuite, bien en vue
      const t = __jeu.etat.temps;
      for (let i = 0; i < 600 && !__jeu.dialogues.courant; i++) { __jeu.placerPhilippe(17.5, 8, Math.PI / 2, 'poursuite'); __jeu.avancer(0.4); }
      return __jeu.dialogues.courant ? __jeu.etat.temps - t : -1;
    });
    verifier(attente >= 59.9 && attente < 62, `Second face à face après ${attente} s`);
    return `second après ${attente.toFixed(1)} s`;
  },
  '14 contact et game over': async ({ p }) => {
    await calme(p, false);
    // Étourdi : sans danger.
    await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.placerPhilippe(13.2, 8, Math.PI / 2, 'etourdi'); });
    await p.avancer(2);
    verifier((await etat(p)).phase === 'jeu', 'Game over au contact d’un Philippe étourdi');
    // Distrait après « Parler » réussi : sans danger pendant 6 s.
    await calme(p, false);
    await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.forcerJet(true); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); });
    await p.page.keyboard.press('Digit3');
    await jusqua(p, '!j.dialogues.courant', 5, 1 / 60);
    await p.ev(() => { const f = __jeu.philippe.position; __jeu.teleporter(f.x + 0.6, f.z, 0); });
    await p.avancer(1);
    verifier((await etat(p)).phase === 'jeu', 'Game over au contact d’un Philippe distrait');
    // Raté, puis contact.
    await calme(p, false);
    await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.forcerJet(false); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); });
    await p.page.keyboard.press('Digit1');
    const t = await jusqua(p, "j.etat.phase === 'gameover'", 12, 1 / 60);
    verifier(t > 0, 'Aucun game over');
    const texte = await p.page.locator('.gameover').innerText();
    verifier(/Il a chargé après ton choix raté/.test(texte), `Cause : ${texte}`);
    const boutons = await p.page.locator('button:visible').allInnerTexts();
    verifier(boutons.join() === 'Recommencer,Accueil', boutons.join());
    await p.capture('gameover');
    return 'écran affiché dans l’image du contact, cause « echec », boutons Recommencer et Accueil ; étourdi et distrait sans danger';
  },
  '15 partie entière par le courant': async ({ p }) => {
    const a = await partieEntiere(p, 'courant', { visite: true, graine: 7 });
    verifier(!a.fin.objets.includes('manivelle'), 'Manivelle en poche');
    return `victoire en ${a.fin.temps.toFixed(0)} s ; ${a.vus.length} invites lues ; dialogues ${a.choix.join(' ')}`;
  },
  '16 partie entière par la manivelle': async ({ p }) => {
    const a = await partieEntiere(p, 'manivelle', { visite: true, graine: 7 });
    verifier(!await p.ev(() => __jeu.etat.courant), 'Courant rétabli');
    await calme(p);
    await p.ev(() => { __jeu.donner('manivelle'); __jeu.teleporter(35.8, 20.9, Math.PI); });
    await p.viser(POSTES.porte[1]);
    await p.tenir(['KeyE'], 3);
    const un = await p.ev(() => __jeu.etat.progressionPorte);
    await p.avancer(3);
    const deux = await p.ev(() => __jeu.etat.progressionPorte);
    verifier(un > 0.18 && un < 0.25 && un === deux, `Progression ${un} puis ${deux}`);
    await p.tenir(['KeyE'], 11.2); await p.avancer(3.1);
    verifier(await p.ev(() => __jeu.etat.porteOuverte), 'Porte fermée après 14 s');
    return `victoire en ${a.fin.temps.toFixed(0)} s ; progression conservée (${Math.round(un * 100)} %) ; dialogues ${a.choix.join(' ')}`;
  },
  '17 chariot': async ({ p }) => {
    await calme(p, false);
    await p.ev(() => __jeu.teleporter(35, 8.8, Math.PI));
    await p.viser([36.5, 0.9, 8]);
    await p.page.keyboard.press('KeyE'); await p.avancer(0.8);
    verifier(await p.ev(() => __jeu.collisions.etatObstacle('chariot')) === 'bloquant', 'Chariot immobile');
    await p.ev(() => __jeu.teleporter(36.5, 8.8, Math.PI));
    await p.tenir(['KeyW'], 3);
    const z = await p.ev(() => __jeu.joueur.position.z);
    verifier(z < 9.5, `Valentin a traversé (z = ${z})`);
    await p.ev(() => { __jeu.teleporter(35, 7, Math.PI); __jeu.placerPhilippe(35.4, 14.5, 0, 'poursuite'); });
    const r = await p.ev(() => {
      let salle = false, avant = __jeu.philippe.position.z, saut = false;
      for (let i = 0; i < 1200 && __jeu.etat.phase === 'jeu' && !__jeu.dialogues.courant; i++) {
        __jeu.avancer(0.05);
        const f = __jeu.philippe.position; if (f.x < 33.5) salle = true;
        if (f.x > 34.3 && avant > 10.5 && f.z < 9.7) saut = true; avant = f.z;
      }
      return { salle, saut, fin: __jeu.etat.phase, dialogue: __jeu.dialogues.courant?.id, t: __jeu.etat.temps };
    });
    verifier(!r.saut && r.salle && (r.dialogue === 'face' || r.fin === 'gameover'), JSON.stringify(r));
    return `Valentin arrêté à z = ${z.toFixed(2)} ; Philippe fait le tour par la salle et rejoint en ${r.t.toFixed(0)} s`;
  },
  '18 tirages': async ({ p }) => {
    const r = await p.ev(() => {
      const lire = (g) => { __jeu.demarrer(g); return JSON.stringify([__jeu.etat.evenementsTires, __jeu.etat.emplacements]); };
      const t = []; for (let g = 1; g <= 20; g++) { const a = lire(g); t.push({ meme: a === lire(g), e: JSON.parse(a) }); }
      return t;
    });
    verifier(r.every((x) => x.meme), 'Même graine, tirage différent');
    verifier(r.every((x) => new Set(x.e[0]).size === 5 && x.e[0].filter((i) => i.startsWith('jacques')).length === 1), 'Nombre d’événements faux');
    const n = new Set(r.map((x) => JSON.stringify(x.e[0].slice().sort()))).size;
    verifier(n >= 5, `${n} tirages`);
    return `20 graines, ${n} combinaisons`;
  },
  '19 événements : une fois, jamais en poursuite': async ({ p }) => {
    await p.partie(); // graine 7 : le téléphone est tiré
    await p.ev(() => { __jeu.figerPhilippe(true); __jeu.teleporter(35, 0.6, 0); });
    await p.avancer(0.1);
    verifier((await etat(p)).dialogue === 'telephone', 'Le téléphone ne s’ouvre pas');
    await p.page.keyboard.press('Digit3'); await p.avancer(2.5);
    await p.avancer(30);
    verifier((await evenements(p, 'dialogue:ouvert')).length === 1, 'Événement rouvert');
    await p.partie();
    await p.ev(() => { __jeu.figerPhilippe(true); __jeu.teleporter(35, 0.6, 0); __jeu.placerPhilippe(35, 8.5, 0, 'poursuite'); });
    await p.avancer(15);
    const s = await etat(p);
    verifier(s.philippe === 'poursuite' && !s.dialogue, JSON.stringify(s));
    return 'joué une fois en 30 s sur place ; rien pendant 15 s de poursuite';
  },
  '20 pause : Échap, souris perdue, onglet': async ({ p }) => {
    const bilan = [];
    for (const cause of ['echap', 'souris', 'onglet']) {
      await calme(p, false);
      await p.ev(() => { __jeu.teleporter(12.5, 8, 0); __jeu.placerPhilippe(30, 8, Math.PI / 2, 'poursuite'); __jeu.ouvrirDialogue('micro'); });
      await p.geler(false); // la vraie boucle tourne : c'est elle qui doit s'arrêter
      await attendre(700);
      if (cause === 'echap') await p.page.keyboard.press('Escape');
      if (cause === 'souris') await p.ev(() => document.exitPointerLock());
      if (cause === 'onglet') await p.ev(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await attendre(500);
      const a = await etat(p); await attendre(900); const b = await etat(p);
      const son = await p.ev(() => __jeu.mesures().contexteAudio);
      const raison = (await evenements(p, 'partie:pause')).at(-1)?.contenu.raison;
      verifier(a.phase === 'pause' && raison === cause, `${cause} : phase ${a.phase}, raison ${raison}`);
      verifier(a.x === b.x && a.restant === b.restant && a.temps === b.temps, `${cause} : le jeu continue en pause`);
      verifier(son === 'suspended', `${cause} : son ${son}`);
      if (cause === 'echap') await p.capture('pause');
      if (cause === 'onglet') await p.ev(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      await attendre(900);
      await p.clic('Reprendre');
      // On attend l'état, pas une durée : une machine lente avance moins vite que l'horloge.
      await p.page.waitForFunction((r) => __jeu.etat.phase === 'jeu' && __jeu.dialogues.courant?.restant < r - 0.5 && document.pointerLockElement && __jeu.mesures().contexteAudio === 'running', b.restant, { timeout: 20000 }).catch(() => {});
      const c = await etat(p);
      verifier(c.phase === 'jeu' && c.restant < b.restant - 0.5, `${cause} : pas de reprise (${JSON.stringify(c)})`);
      verifier(await p.ev(() => !!document.pointerLockElement && __jeu.mesures().contexteAudio === 'running'), `${cause} : verrou ou son non repris`);
      bilan.push(cause);
      await p.geler();
    }
    return `${bilan.join(', ')} : position, compte à rebours et son figés, puis repris`;
  },
  '21 bilan et sauvegarde': async ({ neuve }) => {
    const p = await neuve();
    await p.entrer();
    const { fin } = await partieEntiere(p, 'manivelle');
    const texte = await p.page.locator('.victoire').innerText();
    for (const mot of ['Sang-froid', 'Endurance', 'Agilité', 'Force', 'Chance', 'Manivelle', 'Temps', 'Événements', 'La suite : vestiaires, à venir.']) verifier(texte.includes(mot), `Bilan sans « ${mot} »`);
    await p.capture('bilan');
    const lire = () => p.ev(() => JSON.parse(localStorage.getItem('benzoni3d.progression')));
    const a = await lire();
    verifier(JSON.stringify(a.stats) === JSON.stringify(fin.stats) && a.niveauSuivant === -2, JSON.stringify(a));
    await p.page.reload();
    verifier(JSON.stringify(await lire()) === JSON.stringify(a), 'Perdu au rechargement');
    return `bilan complet, ${JSON.stringify(a.stats)} relu après rechargement`;
  },
  '22 options et effets réduits': async ({ neuve }) => {
    const p = await neuve();
    await p.clic('Options');
    const curseur = async (nom, part) => { const b = await p.page.locator(`input[name=${nom}]:visible`).boundingBox(); await p.page.mouse.click(b.x + b.width * part, b.y + b.height / 2); };
    // Variation de l'image entière d'une vraie image à l'autre, joueur immobile, néon fatigué en vue.
    const agiter = async () => {
      await p.entrer();
      await calme(p);
      await p.ev(() => { __jeu.etat.courant = true; __jeu.bus.emit('courant:retabli', { position: { x: 1, y: 1, z: -7 } }); __jeu.teleporter(35.4, 18, 0); });
      await p.geler(false); await attendre(2500);
      return p.ev(async () => {
        const c = document.createElement('canvas'); c.width = 96; c.height = 54;
        const g = c.getContext('2d', { willReadFrequently: true }), toile = document.querySelector('#jeu canvas');
        let avant = null, max = 0, luMin = 1e9, luMax = 0;
        for (let i = 0; i < 40; i++) {
          if (i === 20) { __jeu.bus.emit('philippe:charge', { position: { x: 0, y: 0, z: 0 }, phase: 'depart' }); }
          await new Promise((ok) => requestAnimationFrame(ok));
          g.drawImage(toile, 0, 0, 96, 54);
          const d = g.getImageData(0, 0, 96, 54).data; let ecart = 0, lu = 0;
          for (let k = 0; k < d.length; k += 4) { lu += d[k]; if (avant) ecart += Math.abs(d[k] - avant[k]); }
          if (avant) max = Math.max(max, ecart / (d.length / 4));
          luMin = Math.min(luMin, lu); luMax = Math.max(luMax, lu); avant = d;
        }
        return { ecart: +max.toFixed(2), lumiere: +((luMax - luMin) / luMax * 100).toFixed(1) };
      });
    };
    const normal = await agiter();
    verifier(normal.ecart > 0.1, `Mesure invalide : image immobile sans réduction (${JSON.stringify(normal)})`);
    await p.page.keyboard.press('Escape'); await p.clic('Accueil').catch(() => {});
    await p.page.reload(); await p.page.waitForFunction(() => document.documentElement.dataset.pret === '1');
    await p.clic('Options'); await curseur('volume', 0.3); await curseur('sensibilite', 0.7);
    const boite = await p.page.locator('input[name=reduireEffets]:visible').boundingBox();
    await p.page.mouse.click(boite.x + 6, boite.y + 6);
    const a = await p.ev(() => ({ ...__jeu.options.valeurs }));
    verifier(a.reduireEffets && a.volume < 0.5 && a.sensibilite > 1.5, JSON.stringify(a));
    await p.page.reload(); await p.page.waitForFunction(() => document.documentElement.dataset.pret === '1');
    const b = await p.ev(() => ({ ...__jeu.options.valeurs }));
    verifier(JSON.stringify(a) === JSON.stringify(b), `Relues : ${JSON.stringify(b)}`);
    await p.clic('Options');
    verifier(await p.page.locator('input[name=reduireEffets]:visible').isChecked(), 'Case non cochée au retour');
    await p.clic('Options');
    const reduit = await agiter();
    verifier(reduit.ecart < 0.1, `Image encore agitée : ${JSON.stringify(reduit)}`);
    return `options relues ${JSON.stringify(b)} ; variation d’image ${normal.ecart} → ${reduit.ecart} (lumière ${normal.lumiere} % → ${reduit.lumiere} %)`;
  },
  '23 trois parties par « Recommencer »': async ({ neuve }) => {
    const p = await neuve();
    await p.entrer();
    const traces = [];
    for (let n = 0; n < 4; n++) {
      const d = await p.ev(() => ({ objets: __jeu.etat.objets.length, philippe: __jeu.philippe.etat, stats: JSON.stringify(__jeu.etat.stats), joues: __jeu.etat.evenementsJoues.length }));
      verifier(d.objets === 0 && d.philippe === 'absent' && d.joues === 0 && d.stats.includes('"force":5'), `Partie ${n + 1} : ${JSON.stringify(d)}`);
      await p.ev(() => { __jeu.donner('sifflet'); __jeu.definirStats({ force: 8 }); __jeu.etat.evenementsTires.length = 0; __jeu.teleporter(12.5, 8, 0); __jeu.placerPhilippe(12.5, 4, Math.PI, 'etourdi'); });
      await p.geler(false); await attendre(900);
      traces.push(await p.ev(() => { const m = __jeu.mesures(); return [m.geometries, m.textures, m.appels]; }));
      await p.geler();
      if (n === 3) break;
      await p.ev(() => { __jeu.forcerJet(false); __jeu.ouvrirDialogue('face'); __jeu.avancer(0.1); });
      await p.page.keyboard.press('Digit1');
      verifier(await jusqua(p, "j.etat.phase === 'gameover'", 12) > 0, 'Pas de game over');
      await attendre(500);
      await p.clic('Recommencer');
      await p.page.waitForFunction(() => document.pointerLockElement);
      await p.geler();
    }
    verifier(new Set(traces.map(String)).size === 1, `Scène qui grossit : ${JSON.stringify(traces)}`);
    verifier(!p.defauts.length, p.defauts.join(' | '));
    return `géométries, textures, appels identiques à chaque partie : ${traces[0].join(', ')}`;
  },
  '24 appels de dessin et triangles': async ({ p }) => {
    await calme(p);
    const r = await p.ev(async () => {
      const image = () => new Promise((ok) => requestAnimationFrame(ok)); // après celle du jeu
      __jeu.placerPhilippe(17, 8, 0, 'ronde'); __jeu.figerPhilippe(true); window.__geler(false);
      let pire = { appels: 0, triangles: 0 }, n = 0;
      __jeu.etat.courant = true; __jeu.bus.emit('courant:retabli', { position: { x: 1, y: 1, z: -7 } });
      await image(); await image();
      for (const [id, [x, z]] of Object.entries(__jeu.donnees.points)) for (let a = 0; a < 4; a++) {
        __jeu.placerPhilippe(17, 8, 0, 'etourdi'); __jeu.teleporter(x, z, a * Math.PI / 2 + 0.3); await image(); n++;
        const m = __jeu.mesures();
        if (m.appels > pire.appels) pire = { ...pire, appels: m.appels, ouA: id };
        if (m.triangles > pire.triangles) pire = { ...pire, triangles: m.triangles, ouT: id };
      }
      return { ...pire, n };
    });
    await p.geler();
    verifier(r.appels < 200 && r.triangles < 150000, JSON.stringify(r));
    return `${r.n} vues, au pire ${r.appels} appels (${r.ouA}) et ${r.triangles} triangles (${r.ouT})`;
  },
  '25 captures des personnages à 4 m (à regarder)': async ({ p }) => {
    await p.partie();
    for (const [nom, prepare] of Object.entries({
      'philippe-face': () => __jeu.placerPhilippe(16.5, 8, Math.PI / 2, 'etourdi'),
      'philippe-profil': () => __jeu.placerPhilippe(16.5, 8, 0, 'etourdi'),
      'philippe-dos': () => __jeu.placerPhilippe(16.5, 8, -Math.PI / 2, 'etourdi'),
    })) {
      await p.ev(() => { __jeu.teleporter(12.5, 8, -Math.PI / 2); __jeu.figerPhilippe(true); __jeu.etat.evenementsTires.length = 0; });
      await p.ev(prepare); await p.capture(nom, 500);
    }
    await p.ev(() => { __jeu.demarrer(7); __jeu.teleporter(17, 14.3, Math.PI); __jeu.etat.evenementsTires.length = 0; });
    await p.capture('jacques-face', 500);
    return `captures dans ${CAPTURES}, jugement humain`;
  },
  'plus : invite visible collé à chaque objet': async ({ p }) => { // on marche contre l'objet en le regardant à hauteur d'homme
    const muets = [];
    for (const [nom, de, vers, objet] of [['porte', [35.8, 20], [35.8, 21.95], 'manivelle'], ['disjoncteur', [1.2, -6.5], [1.2, -7.9], 'fusible'], ['plan', [36, 2.9], [37.2, 2.9]]]) {
      await calme(p);
      await p.ev(([d, o]) => { __jeu.teleporter(d[0], d[1], 0); if (o) __jeu.donner(o); }, [de, objet]);
      await p.viser(vers); await p.tenir(['KeyW'], 1.5);
      if (!await p.ev(() => __jeu.objectifs.invite)) muets.push(nom);
    }
    verifier(!muets.length, `Aucune invite une fois collé à : ${muets.join(', ')}`);
    return 'porte, disjoncteur, plan';
  },
  'plus : sous-titres et poches séparés à 960 × 540': async ({ p }) => {
    await calme(p);
    const n = await p.ev(() => {
      for (const o of ['sifflet', 'baskets', 'gourde', 'plan', 'fusible', 'manivelle']) __jeu.donner(o);
      for (const texte of ['« Cette porte est réservée à ceux qui ont fini ! PERSONNE N’A FINI ! »', '« Le repos, c’est pour les gens qui dorment ! »', '« J’entends quelqu’un qui ne s’entraîne pas ! »']) __jeu.bus.emit('sous-titre', { texte, qui: 'philippe', position: { x: 9, y: 1, z: 9 }, duree: 9 });
      __jeu.avancer(0.1);
      const boites = (q) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
      let c = 0;
      for (const a of boites('.hud-objets span, .hud-caracs span')) for (const b of boites('.hud-sous-titres p')) if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) c++;
      return c;
    });
    await p.capture('hud-plein', 300);
    verifier(n === 0, `${n} recouvrements`);
    return 'aucun recouvrement';
  },
  'plus : sons dans le jeu assemblé': async ({ p }) => {
    const ecouter = async (nom, attendus, prepare, touche) => {
      await calme(p);
      await p.ev(prepare);
      await p.ev(() => { window.__voix = new Set(); clearInterval(window.__oreille); window.__oreille = setInterval(() => __jeu.mesures().voix.forEach((v) => __voix.add(v)), 10); });
      await p.geler(false);
      await attendre(700);
      if (touche) await p.page.keyboard.down(touche);
      try { await p.page.waitForFunction((l) => l.every((v) => __voix.has(v)), attendus, { timeout: 40000, polling: 50 }); } catch { throw new Error(`${nom} : entendu ${await p.ev(() => [...__voix].join(', '))}, attendu ${attendus.join(', ')}`); }
      if (touche) await p.page.keyboard.up(touche);
      await p.geler();
    };
    await ecouter('courant', ['claquement', 'annonce'], () => { __jeu.donner('fusible'); __jeu.teleporter(1.2, -6.9, 0); }, 'KeyE');
    await ecouter('porte', ['verin', 'annonce'], () => { __jeu.etat.courant = true; __jeu.teleporter(35.8, 20.8, Math.PI); }, 'KeyE');
    await ecouter('manivelle', ['rouages'], () => { __jeu.donner('manivelle'); __jeu.teleporter(35.8, 20.8, Math.PI); }, 'KeyE');
    await ecouter('sifflet', ['lancer', 'siffletRoule'], () => { __jeu.donner('sifflet'); __jeu.teleporter(12, 8, 0); }, 'KeyF');
    await ecouter('ballon de Jacques', ['vise', 'ballonVol', 'flop'], () => { __jeu.teleporter(17, 14.6, Math.PI); __jeu.forcerJet(false); __jeu.ouvrirDialogue('jacques-gradins'); }, 'Digit1');
    await ecouter('rire de Jacques', ['rire'], () => { __jeu.teleporter(17, 10, Math.PI); __jeu.avancer(11.5); });
    await ecouter('contact', ['sifflet'], () => { __jeu.teleporter(12.5, 8, 0); __jeu.forcerJet(false); __jeu.ouvrirDialogue('face'); __jeu.figerPhilippe(false); }, 'Digit1');
    await attendre(1800);
    const m = await p.ev(() => __jeu.mesures());
    verifier(!m.voix.length && !m.musique && m.niveau < 0.002, `Pas de silence après le game over : ${JSON.stringify(m)}`);
    await ecouter('victoire', ['porteClaque'], () => { __jeu.etat.courant = true; __jeu.collisions.definirObstacle('porte-coupe-feu', 'ouverte'); __jeu.avancer(3.1); __jeu.etat.porteOuverte = true; __jeu.teleporter(35.8, 22.6, Math.PI); }, 'KeyW');
    return 'courant, porte, manivelle, sifflet, Jacques (rire, tir, impact), game over puis silence, victoire';
  },
  'plus : verrou de souris refusé': async ({ neuve }) => {
    const p = await neuve({ init: () => { delete Element.prototype.requestPointerLock; } });
    await p.clic('Entrer dans le gymnase'); await attendre(500);
    await p.page.mouse.move(100, 200); await attendre(200);
    const a = await p.ev(() => __jeu.joueur.yaw);
    await p.page.mouse.move(400, 200, { steps: 5 }); await attendre(300);
    const b = await p.ev(() => __jeu.joueur.yaw);
    verifier(Math.abs(b - a) > 0.4, `Vue immobile (${a} → ${b})`);
    await p.page.keyboard.down('KeyW'); await attendre(700); await p.page.keyboard.up('KeyW');
    verifier(await p.ev(() => Math.hypot(__jeu.joueur.position.x - 5, __jeu.joueur.position.z - 12)) > 0.5, 'Ne marche pas');
    await p.ev(() => __jeu.ouvrirDialogue('micro')); await attendre(700);
    const r = await p.page.locator('.choix button').nth(1).boundingBox();
    await p.page.mouse.click(r.x + 20, r.y + 10); await attendre(200);
    verifier(await p.ev(() => __jeu.dialogues.courant?.resultat?.choix) === 1, 'Clic libre sans effet');
    // Bord à bord, la souris doit permettre un demi-tour.
    await jusqua(p, '!j.dialogues.courant', 5);
    await p.page.mouse.move(1, 100); await attendre(200);
    const c = await p.ev(() => __jeu.joueur.yaw);
    await p.page.mouse.move(959, 100, { steps: 12 }); await attendre(300);
    const lire = () => p.ev(() => __jeu.joueur.yaw), ecart = (u, v) => Math.atan2(Math.sin(v - u), Math.cos(v - u));
    let total = 0, avant = c;
    for (let k = 0; k < 25 && Math.abs(total) < 3.2; k++) { const y = await lire(); total += ecart(avant, y); avant = y; await attendre(200); }
    verifier(total <= -3.2, `La vue bute au bord : ${Math.round(-total * 180 / Math.PI)}°`);
    await p.page.mouse.move(480, 100); await attendre(300);
    const fixe = await lire(); await attendre(500);
    verifier(Math.abs(ecart(fixe, await lire())) < 0.01, 'La vue tourne encore, souris au centre');
    return 'vue, marche, clic, demi-tour';
  },
  'plus : porte à moteur, 18 s et Philippe prévenu': async ({ p }) => {
    await p.partie();
    await p.ev(() => { __jeu.etat.evenementsTires.length = 0; __jeu.etat.courant = true; __jeu.teleporter(35.8, 21, Math.PI); });
    await p.page.keyboard.press('KeyE'); await p.avancer(6);
    verifier(await p.ev(() => __jeu.philippe.etat) !== 'absent', 'Philippe toujours absent');
    await p.ev(() => { __jeu.figerPhilippe(true); __jeu.placerPhilippe(1.6, -7.2, 0, 'ronde'); __jeu.figerPhilippe(true); });
    await p.avancer(11);
    verifier(!await p.ev(() => __jeu.etat.porteOuverte), 'Ouverte trop tôt');
    await p.avancer(1.5);
    verifier(await p.ev(() => __jeu.etat.porteOuverte), 'Toujours fermée après 18 s');
    return 'Philippe arrive, porte ouverte à 18 s';
  },
  'plus : jeu 2D intact': async ({ neuve }) => {
    const p = await neuve({ url: '/index.html', tiers: true });
    await attendre(1000);
    verifier(!p.defauts.length, p.defauts.join(' | '));
    const n = await p.page.locator('button:visible').count();
    verifier(n > 0, 'Aucun bouton');
    await p.capture('jeu-2d', 300);
    return `${await p.page.title()}, ${n} boutons, console propre`;
  },
};

// ------------------------------------------------ lancement
async function principal() {
  fs.mkdirSync(CAPTURES, { recursive: true });
  const filtre = process.argv.slice(2);
  const { serveur, base } = await servir();
  const nav = await chromium.launch();
  const ouvertes = [];
  const neuve = async (o) => { const p = await ouvrir(nav, base, o); ouvertes.push(p); return p; };
  let p = null, rates = 0, faits = 0;
  try {
    for (const [nom, essai] of Object.entries(CRITERES)) {
      if (filtre.length && !filtre.some((x) => (/^\d+$/.test(x) ? nom.split(' ')[0] === x : nom.includes(x)))) continue;
      faits++;
      const debut = Date.now();
      let texte, ok = true;
      try {
        if (!p) { p = await ouvrir(nav, base); await p.entrer(); }
        for (const t of ['KeyW', 'ShiftLeft', 'KeyE']) await p.page.keyboard.up(t);
        const connus = p.defauts.length;
        let minuteur;
        texte = await Promise.race([essai({ p, neuve }),
          new Promise((_, non) => { minuteur = setTimeout(() => non(new Error('Plus de 180 s')), 180000); })]).finally(() => clearTimeout(minuteur));
        verifier(p.defauts.length === connus, p.defauts.slice(connus).join(' | '));
      } catch (e) { ok = false; texte = e.message.split('\n')[0]; await p?.ctx.close(); p = null; }
      for (const o of ouvertes.splice(0)) await o.ctx.close();
      if (!ok) rates++;
      console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${nom} (${((Date.now() - debut) / 1000).toFixed(0)} s)\n      ${texte}`);
    }
  } finally { await nav.close(); serveur.close(); }
  verifier(faits, `Aucun critère ne correspond à ${filtre}`);
  console.log(`\n${faits - rates} sur ${faits} réussis`);
  process.exitCode = rates ? 1 : 0;
}
if (require.main === module) principal().catch((e) => { console.error(e); process.exit(2); });

module.exports = { servir, creerPilote, partieEntiere, ouvrir, verifier, attendre, chromium, CAPTURES, RACINE };

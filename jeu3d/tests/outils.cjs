// Outils communs : serveur, page, vraies touches, pilote.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const RACINE = path.resolve(__dirname, '../..');
const CAPTURES = process.env.CAPTURES || '/tmp/captures-tests-v1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };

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
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms)); // réservé aux essais où c'est l'horloge réelle que l'on teste

// Ouvre une page. L'image s'arrête quand __gel est vrai : seul avancer() fait alors passer le temps.
async function ouvrir(nav, base, { url = '/jeu3d/?debug=1&graine=7&qualite=haute', taille = [960, 540], init, tiers = false } = {}) {
  const ctx = await nav.newContext({ viewport: { width: taille[0], height: taille[1] }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(), defauts = [];
  page.on('console', (m) => { if (m.type() === 'error' || /Animation absente|Son indisponible|incomplet/.test(m.text())) defauts.push('console : ' + m.text()); });
  page.on('pageerror', (e) => defauts.push('exception : ' + e.message));
  page.on('requestfailed', (q) => { if (q.failure()?.errorText !== 'net::ERR_ABORTED') defauts.push(`requête : ${q.url()} ${q.failure()?.errorText}`); });
  page.on('response', (r) => { if (r.status() >= 400) defauts.push(`${r.status()} : ${r.url()}`); });
  page.on('request', (q) => { if (/^(https?|wss?):/.test(q.url()) && !q.url().startsWith(base) && !tiers) defauts.push('hôte tiers : ' + q.url()); });
  await page.addInitScript(() => {
    const vrai = window.requestAnimationFrame.bind(window), file = [];
    window.requestAnimationFrame = (f) => (window.__gel ? file.push(f) : vrai(f));
    window.__image = () => new Promise((ok) => vrai(() => vrai(ok)));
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
  await page.addInitScript(() => {
    // Attend que le jeu ait repris la souris, sauf pendant la saisie d'un code.
    window.__verrou = async () => {
      if (document.pointerLockElement || __jeu.etat.phase !== 'jeu' || __jeu.objectifs.saisie?.type === 'code') return;
      for (let i = 0; i < 400 && !document.pointerLockElement; i++) await new Promise((ok) => setTimeout(ok, 10));
    };
  });
  if (init) await page.addInitScript(init);
  if (url.startsWith('/jeu3d')) await page.addInitScript({ path: path.join(__dirname, 'pilote.js') });
  await page.goto(base + url);
  if (url.startsWith('/jeu3d')) await page.waitForFunction(() => document.documentElement.dataset.pret === '1');
  const p = { page, ctx, defauts };
  const ev = (f, a) => page.evaluate(f, a);
  Object.assign(p, {
    ev,
    geler: (b = true) => ev((x) => window.__geler(x), b),
    avancer: (s) => ev((x) => __jeu.avancer(x), s),
    touche: async (code, apres = 0.05) => { await page.keyboard.press(code); if (apres) await p.avancer(apres); },
    async clic(texte) { // clic réel au centre d'un bouton visible
      const l = page.locator('button:visible', { hasText: texte }).first();
      await l.waitFor({ timeout: 60000 });
      const b = await l.boundingBox();
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    },
    async entrer() {
      await p.clic('Entrer dans le gymnase');
      await page.waitForFunction(() => window.__jeu?.etat.phase === 'jeu' && document.pointerLockElement);
      await p.geler();
    },
    // Partie neuve à l'arrêt. calme : ni événement, ni incident, ni Philippe.
    async partie(graine = 7, niveau = -3, { calme = false } = {}) {
      await ev(([g, n]) => __jeu.demarrer(g, n), [graine, niveau]);
      if (!await ev(() => !!document.pointerLockElement)) {
        await p.geler(false);
        await page.waitForFunction(() => { if (!document.pointerLockElement) document.querySelector('#jeu canvas').requestPointerLock()?.catch?.(() => {}); return !!document.pointerLockElement; }, null, { polling: 400 });
      }
      await p.geler();
      await ev(([g, n]) => __jeu.demarrer(g, n), [graine, niveau]);
      if (calme) await p.calmer();
    },
    calmer: () => ev(() => { __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); __jeu.figerPhilippe(true); }),
    // Oriente la tête à la souris vers [x, y, z] ou [x, z].
    viser: (cible) => ev((c) => {
      const j = __jeu.joueur, o = j.position, y = c.length > 2 ? c[1] : o.y, z = c[c.length - 1];
      const dx = c[0] - o.x, dz = z - o.z;
      let e = Math.atan2(-dx, -dz) - j.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
      window.__souris(-e / 0.0022, -(Math.atan2(y - o.y, Math.hypot(dx, dz)) - j.pitch) / 0.0022);
      __jeu.avancer(1 / 60);
    }, cible),
    async tenir(touches, secondes) {
      for (const t of touches) await page.keyboard.down(t);
      await p.avancer(secondes);
      for (const t of touches) await page.keyboard.up(t);
    },
    // Se place devant une interaction (téléportation) et la vise. Renvoie l'invite affichée.
    async devant(id) {
      const c = await ev((i) => { const P = __pilote, l = P.lieu(i), q = P.poste(l, __jeu.joueur.position, 1.2) || P.poste(l, { x: l[0], z: l[2] }, 1.2); __jeu.teleporter(q.x, q.z, 0); return l; }, id);
      await p.viser(c); await p.avancer(0.05);
      return ev(() => document.querySelector('.hud-invite.visible')?.textContent || '');
    },
    // Maintient E devant une interaction jusqu'à la condition. Renvoie la durée, ou -1.
    async agir(id, condition, max = 90) {
      await p.devant(id);
      await page.keyboard.down('KeyE');
      const t = await p.jusqua(condition, max);
      await page.keyboard.up('KeyE'); await p.avancer(0.05);
      return t;
    },
    // Avance jusqu'à ce que la condition soit vraie. Temps de jeu écoulé, ou -1.
    jusqua: (condition, max, pas = 0.05) => ev(([c, x, d]) => {
      const vrai = new Function('j', 'e', `return ${c}`), e = __jeu.etat, t = e.temps;
      for (let s = 0; s < x; s += d) { if (vrai(__jeu, e)) return Math.max(0, e.temps - t); __jeu.avancer(d); if (!['jeu', 'interlude'].includes(e.phase)) return vrai(__jeu, e) ? Math.max(0, e.temps - t) : -1; }
      return vrai(__jeu, e) ? Math.max(0, e.temps - t) : -1;
    }, [condition, max, pas]),
    etat: () => ev(() => ({ phase: __jeu.etat.phase, niveau: __jeu.etat.niveau, philippe: __jeu.philippe.etat, cause: __jeu.philippe.cause, temps: __jeu.etat.temps, dialogue: __jeu.dialogues.courant?.id || null, restant: __jeu.dialogues.courant?.restant, x: __jeu.philippe.position.x, z: __jeu.philippe.position.z, allure: __jeu.joueur.allure, objets: __jeu.etat.objets.slice() })),
    // Événements du bus depuis le dernier chargement de niveau.
    evenements: (nom) => ev((n) => { const j = __jeu.journal, d = j.map((e) => e.nom).lastIndexOf('niveau:pret'); return j.slice(d + 1).filter((e) => !n || e.nom === n); }, nom),
    async capture(nom, images = 4) { // laisse peindre quelques vraies images, sans faire avancer le jeu
      await ev(async (n) => { const e = __jeu.etat, ph = e.phase; const g = window.__gel; if (ph === 'jeu') e.phase = 'image'; window.__geler(false); for (let i = 0; i < n; i++) await window.__image(); window.__geler(g); if (ph === 'jeu') e.phase = ph; }, images);
      await page.screenshot({ path: path.join(CAPTURES, nom + '.png') });
    },
    // Le pilote joue un niveau avec le vrai clavier. Renvoie son bilan.
    async piloter(options, tempsMax = 900) {
      await ev((o) => __pilote.creer(o), options);
      const bas = new Set(), niveau = await ev(() => __jeu.etat.niveau);
      for (;;) {
        const d = await ev(async () => { await __verrou(); return __pilote.avancer(); });
        for (const c of [...bas]) if (!d.tenues.includes(c)) { await page.keyboard.up(c); bas.delete(c); }
        for (const c of d.tenues) if (!bas.has(c)) { await page.keyboard.down(c); bas.add(c); }
        for (const c of d.appuis) await page.keyboard.press(c);
        const s = await ev((n) => { __jeu.avancer(0.05); return { fin: __jeu.etat.phase !== 'jeu' || __jeu.etat.niveau !== n, t: __jeu.etat.temps }; }, niveau);
        if (d.fini || s.fin || s.t > tempsMax) break;
      }
      for (const c of bas) await page.keyboard.up(c);
      return ev(() => ({ ...__pilote.bilan, etape: __pilote.etape, phase: __jeu.etat.phase, temps: __jeu.etat.temps, fin: __jeu.journal.filter((e) => e.nom === 'niveau:termine').at(-1)?.contenu }));
    },
  });
  return p;
}

module.exports = { servir, ouvrir, verifier, pause, chromium, CAPTURES, RACINE };

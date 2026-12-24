// Lumière, silhouettes, budget. Les captures sont à regarder : aucun nombre ne remplace l'œil.
const fs = require('fs'), path = require('path');
const { verifier, CAPTURES } = require('../outils.cjs');
const NIVEAUX = [-3, -2, -1, 0];

// Luminance moyenne d'une capture, ou écart avec une autre, sur la silhouette seule.
async function lire(p, nom) { await p.capture(nom, 12); return fs.readFileSync(path.join(CAPTURES, nom + '.png')).toString('base64'); }
const pixels = `async (b) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }`;
const luminance = (p, b) => p.ev(async ([f, b]) => { const d = await eval(f)(b); let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4); }, [pixels, b]);
const parNiveau = (nom, essai) => Object.fromEntries(NIVEAUX.map((n) => [`${nom}, niveau ${n}`, (o) => essai(o, [n])])); // chacun assez court pour la limite de 240 s
const grand = (neuve) => neuve({ taille: [1280, 720] });

module.exports = {
  ...parNiveau('C10 obscurité aux poses', async ({ neuve }, NIVEAUX) => {
    const p = await grand(neuve); await p.entrer(); const bilans = [], fautes = [];
    for (const n of NIVEAUX) {
      await p.partie(7, n, { calme: true });
      for (const pose of await p.ev(() => __jeu.donnees.poses)) {
        await p.partie(7, n, { calme: true }); await p.ev((id) => { __jeu.allerPose(id); __jeu.interfaceVisible(false); __jeu.torche(false); __jeu.avancer(1); __jeu.stress(0); }, pose.id);
        const sans = await luminance(p, await lire(p, `pose-${pose.id}`));
        await p.ev(() => { __jeu.torche(true); __jeu.avancer(0.5); __jeu.stress(0); });
        const avec = await luminance(p, await lire(p, `pose-${pose.id}-lampe`)); await p.ev(() => __jeu.interfaceVisible(true));
        bilans.push(`${pose.id} ${sans.toFixed(1)} → ${avec.toFixed(1)}`);
        if (pose.noir ? Math.round(sans) < 4 || sans > 16 || avec < 18 || avec > 55 || avec < 2.2 * sans : sans < 14 || sans > 45) fautes.push(bilans.at(-1));
      }
    }
    verifier(!fautes.length, fautes.join(' ; '));
    return bilans.join(' ; ');
  }),
  ...parNiveau('C11 silhouette de Philippe devant un îlot à 12 m', async ({ neuve }, NIVEAUX) => {
    const p = await grand(neuve); await p.entrer(); const bilans = []; await p.ev(() => __jeu.options.definir('reduireEffets', true)); // sans grain
    for (const n of NIVEAUX) {
      await p.partie(7, n, { calme: true });
      const lieux = await p.ev(() => { // îlot, Philippe à 1,2 m devant, joueur 12 m plus loin, vue libre
        const l = [], C = __jeu.collisions;
        for (const i of __jeu.donnees.ilots) for (let a = 0; a < 48; a++) {
          const u = [Math.cos(a * Math.PI / 24), Math.sin(a * Math.PI / 24)], q = (d) => ({ x: i.position[0] + u[0] * d, y: 1.6, z: i.position[2] + u[1] * d }), f = q(1.2), j = q(13.2);
          if (C.zoneEn(j.x, j.z) && C.cercleLibre(f.x, f.z, 0.35) && C.cercleLibre(j.x, j.z, 0.3) && C.ligneLibre(j, f) && C.ligneLibre({ ...j, y: 0.95 }, { ...f, y: 0.6 })) { l.push({ i: i.position, f, j }); break; }
        }
        return l.slice(0, 3);
      });
      verifier(lieux.length, `${n} : aucun îlot visible à 12 m`);
      for (const [k, { f, j }] of lieux.entries()) {
        await p.partie(7, n, { calme: true });
        await p.ev(([f, j]) => { __jeu.interfaceVisible(false); __jeu.torche(false); __jeu.teleporter(j.x, j.z, Math.atan2(j.x - f.x, j.z - f.z)); __jeu.avancer(0.6); }, [f, j]);
        const vide = await lire(p, `silhouette${n}-${k}-vide`);
        await p.ev(([f, j]) => { __jeu.placerPhilippe(f.x, f.z, Math.atan2(f.x - j.x, f.z - j.z), 'etourdi'); __jeu.figerPhilippe(true); }, [f, j]);
        const plein = await lire(p, `silhouette${n}-${k}`);
        const e = await p.ev(async ([f, a, b]) => { const x = await eval(f)(a), y = await eval(f)(b); let s = 0, c = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.abs(0.2126 * (x[i] - y[i]) + 0.7152 * (x[i + 1] - y[i + 1]) + 0.0722 * (x[i + 2] - y[i + 2])); if (d > 2) { s += d; c++; } } return c > 150 ? s / c : 0; }, [pixels, vide, plein]);
        bilans.push([n, e]);
      }
    }
    await p.ev(() => __jeu.options.definir('reduireEffets', false));
    verifier(bilans.every(([, e]) => e >= 12), bilans.map(([n, e]) => `${n} : ${e.toFixed(1)}`).join(', '));
    return `écart moyen ${bilans.map(([n, e]) => `${n} : ${e.toFixed(1)}`).join(', ')}`;
  }),
  ...parNiveau('C21 appels de dessin et triangles', async ({ neuve }, NIVEAUX) => {
    const p = await neuve(); await p.entrer(); await p.page.setViewportSize({ width: 240, height: 135 }); // petite image : les nombres ne changent pas
    const bilans = [], trop = [];
    for (const n of NIVEAUX) {
      await p.partie(7, n, { calme: true });
      const r = await p.ev(async () => {
        const o = { appels: 0, triangles: 0 }; for (const z of __jeu.donnees.zones) __jeu.lumiere(z.id, 2); __jeu.torche(true); __jeu.avancer(1);
        for (const [id, [x, z]] of Object.entries(__jeu.donnees.points)) for (let a = 0; a < 6; a++) {
          __jeu.teleporter(x, z, a * Math.PI / 3); __jeu.avancer(1 / 60); __jeu.contexte.rendu.rendre(1 / 60);
          const m = __jeu.mesures(); if (m.appels > o.appels) { o.appels = m.appels; o.ouA = id; } if (m.triangles > o.triangles) { o.triangles = m.triangles; o.ouT = id; }
          if (a % 3 === 2) await window.__image(); // laisse le navigateur vider sa file
        }
        let ombres = 0; __jeu.contexte.scene.traverse((x) => { if (x.isLight && x.castShadow) ombres++; }); return { ...o, ombres };
      });
      bilans.push(`${n} : ${r.appels} appels (${r.ouA}), ${r.triangles} triangles (${r.ouT})`);
      if (r.appels > 200 || r.triangles > 210000 || r.ombres > 1) trop.push(bilans.at(-1)); // 200 000 demandés, 210 000 tolérés
    }
    verifier(!trop.length, trop.join(' ; '));
    return bilans.join(' ; ');
  }),
  '25 captures des personnages (à regarder)': async ({ p }) => {
    await p.partie(7, -3, { calme: true });
    for (const [nom, cap, lampe] of [['face', Math.PI / 2, true], ['profil', 0, true], ['dos', -Math.PI / 2, true], ['sans-lampe', Math.PI / 2, false]]) {
      await p.ev(([c, l]) => { __jeu.teleporter(31, 10.5, -Math.PI / 2); __jeu.torche(l); __jeu.placerPhilippe(35, 10.5, c, 'etourdi'); __jeu.avancer(0.5); }, [cap, lampe]); await p.capture(`philippe-${nom}`);
    }
    await p.ev(() => { __jeu.placerPhilippe(1.6, -7.2, 0, 'etourdi'); __jeu.teleporter(23, 19.8, Math.PI); __jeu.torche(true); __jeu.ouvrirDialogue('jacques-gradins'); __jeu.avancer(0.5); }); await p.capture('jacques');
    return `captures dans ${CAPTURES}`;
  },
  ...Object.fromEntries(NIVEAUX.map((niveau) => [`captures du ${niveau} (à regarder)`, async ({ p }) => {
    let n = 0; const prendre = async (nom) => { await p.capture(nom); n++; };
    await p.partie(7, niveau, { calme: true });
    const d = await p.ev(() => ({ zones: __jeu.donnees.zones.map((z) => { const C = __jeu.collisions; let m = null; for (const [x, y] of Object.values(__jeu.donnees.points)) if (C.zoneEn(x, y)?.id === z.id) { for (let a = 0; a < 16; a++) { const l = C.distanceLibre(x, 1.6, y, -Math.sin(a * Math.PI / 8), -Math.cos(a * Math.PI / 8), 14); if (!m || l > m.l) m = { l, x, z: y, a: a * Math.PI / 8 }; } } return { id: z.id, m }; }), cachettes: __jeu.donnees.cachettes.map((c) => c.id), evenements: Object.keys(__jeu.donnees.evenements), objets: Object.entries(__jeu.donnees.emplacements).flatMap(([o, l]) => l.map((x) => [o, x.id, x.position])) }));
    for (const { id, m } of d.zones) if (m) { await p.ev((m) => { __jeu.torche(true); __jeu.teleporter(m.x, m.z, m.a); __jeu.avancer(0.4); }, m); await prendre(`piece${niveau}-${id}`); }
    for (const id of d.cachettes) {
      await p.partie(7, niveau, { calme: true });
      await p.ev((i) => { const c = __jeu.donnees.cachettes.find((x) => x.id === i), u = [c.sortie[0] - c.position[0], c.sortie[1] - c.position[2]], l = Math.hypot(...u); __jeu.entrerCachette(i, false); __jeu.avancer(0.8); __jeu.placerPhilippe(c.position[0] + u[0] / l * 1.8, c.position[2] + u[1] / l * 1.8, c.yaw + Math.PI, 'etourdi'); __jeu.avancer(0.2); }, id); await prendre(`cachette${niveau}-${id}`);
    }
    for (const id of d.evenements) { // du bord du rectangle, comme un joueur qui arrive
      await p.partie(7, niveau, { calme: true });
      const o = await p.ev((i) => { const e = __jeu.donnees.evenements[i], r = e.rect, k = __jeu.donnees.jacques[i]?.position, o = e.objet || [k[0], 1.2, k[1]]; let m = null; for (let x = r[0]; x <= r[2]; x += 0.3) for (let z = r[1]; z <= r[3]; z += 0.3) { const l = Math.abs(Math.hypot(x - o[0], z - o[2]) - 2.3); if (__jeu.collisions.cercleLibre(x, z, 0.32) && (!m || l < m[0])) m = [l, x, z]; } __jeu.teleporter(m[1], m[2], 0); return o; }, id);
      await p.viser(o); await p.ev((i) => { __jeu.ouvrirDialogue(i); __jeu.avancer(0.6); }, id); await prendre(`evenement${niveau}-${id}`);
    }
    for (const [o, l, pos] of d.objets) { // chaque objet à chacun de ses emplacements
      let g = 1; for (; g < 40; g++) if (await p.ev(([g, n, o, l]) => { __jeu.demarrer(g, n); return __jeu.etat.emplacements[o] === l; }, [g, niveau, o, l])) break;
      await p.calmer(); await p.devant(o); void pos; await p.avancer(0.4); const invite = await p.ev(() => __jeu.objectifs.invite); await prendre(`objet${niveau}-${o}-${l}`);
      verifier(/^Prendre/.test(invite), `${o} (${l}) : invite « ${invite} »`);
    }
    return `${n} captures dans ${CAPTURES}`;
  }])),
  'incidents visuels (à regarder)': async ({ p }) => {
    // Là où le jeu les autoriserait : le lieu devant le joueur, à distance permise.
    const cas = [[-3, 'ballon'], [-3, 'silhouette'], [-3, 'tableaux'], [-3, 'porte-ferme'], [-2, 'silhouette'], [-2, 'jet-vapeur'], [-2, 'tableaux'], [-2, 'coupure-zone'], [-1, 'silhouette'], [-1, 'miroir'], [-1, 'tableaux'], [-1, 'coupure'], [-1, 'ballon']], sans = [];
    for (const [n, id] of cas) {
      await p.partie(7, n, { calme: true });
      const ok = await p.ev(async (id) => {
        const { INCIDENTS } = await import('/jeu3d/src/noyau/dialogues/index.js'), def = INCIDENTS.find((x) => x.id === id), D = __jeu.donnees, C = __jeu.collisions;
        const lieux = id === 'tableaux' ? D.tableaux.map((t) => t.position) : id === 'miroir' ? D.incidents.miroir.map((i) => { const b = D.obstacles.find((o) => o.id === i).boite; return [(b[0] + b[3]) / 2, 1.4, (b[2] + b[5]) / 2]; }) : (D.incidents[def.lieu] || []).map((b) => { const q = b.de || b.position || b; return q.length === 3 ? q : [q[0], 1.2, q[1]]; });
        if (!lieux.length) { const q = Object.values(D.points)[3]; __jeu.teleporter(q[0], q[1], 0); __jeu.avancer(0.5); return __jeu.forcerIncident(id); }
        const [min, max] = id === 'silhouette' ? [10, 14] : id === 'miroir' ? [2, 5] : [4, 9];
        for (const l of lieux) for (const q of Object.values(D.points)) { const d = Math.hypot(q[0] - l[0], q[1] - l[2]); if (d < min || d > max || !C.ligneLibre({ x: q[0], y: 1.6, z: q[1] }, { x: l[0], y: l[1], z: l[2] }, 0.3)) continue; __jeu.torche(id !== 'tableaux'); __jeu.teleporter(q[0], q[1], Math.atan2(q[0] - l[0], q[1] - l[2]) + (id === 'silhouette' ? 0.35 : 0)); __jeu.avancer(0.5); return __jeu.forcerIncident(id); }
        return false;
      }, id);
      if (!ok) { sans.push(`${n} ${id}`); continue; }
      await p.avancer(id === 'silhouette' ? 0.5 : id === 'miroir' ? 3 : 1.5); await p.capture(`incident${n}-${id}`);
    }
    verifier(!sans.length, `Pas de point de vue pour ${sans}`);
    return `${cas.length} captures`;
  },
  'textes à 960 × 540 et 1440 × 900': async ({ p, neuve }) => {
    const fautes = [], a = await neuve({ taille: [960, 540] });
    await a.page.screenshot({ path: `${CAPTURES}/texte-960x540-accueil.png` });
    await a.page.setViewportSize({ width: 1440, height: 900 }); await a.page.screenshot({ path: `${CAPTURES}/texte-1440x900-accueil.png` });
    await a.ctx.close(); await p.page.bringToFront(); // deux pages se disputeraient la souris
    for (const taille of [[960, 540], [1440, 900]]) {
      const nom = taille.join('x'); await p.page.setViewportSize({ width: taille[0], height: taille[1] });
      const croiser = async (quoi, a, b) => { const c = await p.ev(([a, b]) => { const B = (q) => [...document.querySelectorAll(q)].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height); const l = []; for (const [x, r] of [...B(a), ...B(b)]) if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) l.push('hors écran : ' + x.textContent.slice(0, 40)); for (const [x, r] of B(a)) for (const [y, s] of B(b)) if (x !== y && r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) l.push(`${x.textContent.slice(0, 40)} × ${y.textContent.slice(0, 30)}`); return l; }, [a, b]); if (c.length) fautes.push(`${nom} ${quoi} : ${c.slice(0, 3).join(' | ')}`); };
      const parler = () => p.ev(() => { for (const texte of ['« Dernier étage. Je n’ai jamais eu à monter jusqu’ici pour quelqu’un. »', '[Une porte se referme. Un verrou tourne.]']) __jeu.bus.emit('sous-titre', { texte, qui: 'philippe', position: null, duree: 60 }); __jeu.avancer(0.1); });
      await p.partie(7, -2, { calme: true });
      await p.ev(() => { for (const o of ['sifflet', 'baskets', 'gourde', 'badge', 'cle-rouillee', 'burette', 'courroie', 'plan']) __jeu.donner(o); }); await parler(); await p.capture(`texte-${nom}-poches`); await croiser('poches', '.hud-objets span, .hud-caracs span, .hud-haut', '.hud-sous-titres p, .hud-centre');
      await p.partie(7, -2, { calme: true }); await p.devant('note-gardien'); await p.touche('KeyE', 0.1); await parler(); await p.capture(`texte-${nom}-lecture`); await croiser('lecture', '.lecture', '.hud-sous-titres p, .hud-haut');
      await p.partie(7, -2, { calme: true }); await p.devant('casier-14'); await p.touche('KeyE', 0.1); await parler(); await p.capture(`texte-${nom}-code`); await croiser('code', '.code', '.hud-sous-titres p, .hud-haut'); await p.touche('KeyE', 0.1);
      for (const n of NIVEAUX) for (const id of await p.ev((n) => { __jeu.demarrer(7, n); return ['face', ...Object.keys(__jeu.donnees.evenements)]; }, n)) { await p.partie(7, n, { calme: true }); await p.ev((i) => { const q = Object.values(__jeu.donnees.points)[4]; __jeu.teleporter(q[0], q[1], 0); __jeu.ouvrirDialogue(i); }, id); await parler(); await croiser(`dialogue ${id}`, '.dialogue-recit, .rebours, .choix button', '.hud-sous-titres p'); }
    }
    verifier(!fautes.length, fautes.join(' ; '));
    return 'poches, lecture, code et tous les dialogues : ni recouvrement ni débordement';
  },
};

// Les vestiaires (-2) : v1-vestiaires.md. Les parties entières sont dans parties.cjs.
const { verifier } = require('../outils.cjs');
const composer = async (p, code) => { for (const c of code) await p.page.keyboard.press(`Digit${c}`); await p.avancer(0.1); };

module.exports = {
  'V2 casier 14 : code juste, code faux, forcé': async ({ p }) => {
    await p.partie(7, -2, { calme: true });
    const invite = await p.devant('casier-14'); verifier(/cadran du casier 14/.test(invite), invite);
    await p.touche('KeyE'); await composer(p, '413');
    verifier(!await p.ev(() => __jeu.etat.objets.length), '413 accepté'); await p.capture('code-413');
    // La souris est libre : chiffres cliqués à l'écran.
    await p.page.waitForFunction(() => !document.pointerLockElement);
    for (const c of '314') await p.page.locator('.touches button', { hasText: c }).click();
    await p.avancer(0.1); const a = await p.ev(() => __jeu.etat.objets.slice()); verifier(a.join() === 'cle-rouillee,badge', `314 : ${a}`);
    await p.partie(7, -2, { calme: true });
    const t = await p.agir('casier-14', "e.objets.length > 0", 20), b = await p.ev(() => __jeu.etat.objets.slice());
    verifier(b.join() === 'cle-rouillee' && Math.abs(t - 14.3) < 0.5, `Forcé : ${b} en ${t} s`);
    return '413 refusé, 314 (cliqué) : clé et badge ; forcé en 14 s : clé seule';
  },
  'V3 cuve : vapeur d’abord, puis 25 s': async ({ p }) => {
    await p.partie(7, -2, { calme: true }); await p.ev(() => { __jeu.donner('burette'); __jeu.donner('cle-rouillee'); });
    await p.devant('cuve'); await p.tenir(['KeyE'], 1);
    verifier(await p.ev(() => /couper la vapeur/.test(document.querySelector('.hud-sous-titres').innerText) && !__jeu.etat.moteurs.trempage), 'Vapeur ignorée');
    verifier(await p.agir('vanne', '!e.vapeurs.douches', 10) > 0, 'Vanne'); verifier(await p.agir('cuve', 'e.moteurs.trempage', 8) > 0, 'Trempage');
    await p.avancer(23); await p.devant('cuve'); await p.touche('KeyE'); verifier(!await p.ev(() => __jeu.etat.objets.includes('cle-huilee')), 'Prise avant 25 s');
    await p.avancer(2.5); await p.devant('cuve'); await p.touche('KeyE'); verifier(await p.ev(() => __jeu.etat.objets.includes('cle-huilee')), 'Pas de clé huilée');
    return 'refus expliqué, vanne, trempage, clé reprise après 25 s';
  },
  'V4 vapeur : cache à 6 m, plus une fois coupée': async ({ p }) => {
    const vu = async (active) => {
      await p.partie(7, -2, { calme: true }); await p.ev((a) => { __jeu.contexte.lumiere.definirVapeur('douches', a); __jeu.teleporter(18.8, 5.3, 0); __jeu.torche(true); __jeu.placerPhilippe(12.8, 5.3, -Math.PI / 2, 'ronde'); }, active);
      return await p.jusqua("j.philippe.etat === 'poursuite'", 4) >= 0;
    };
    const r = [await vu(true), await vu(false)]; verifier(!r[0] && r[1], r.join()); return 'invisible dans la vapeur, vu sans elle';
  },
  'V7+18 tirages': async ({ p }) => {
    const r = await p.ev(() => { const l = []; for (let g = 1; g <= 20; g++) { __jeu.demarrer(g, -2); l.push(__jeu.etat.evenementsTires.slice()); } return l; });
    verifier(r.every((e) => new Set(e).size === 4 && e.filter((i) => i.startsWith('jacques')).length <= 1), JSON.stringify(r));
    return `20 graines, ${new Set(r.map((e) => e.slice().sort().join())).size} combinaisons`;
  },
  'V8 textes sans ambiguïté': async ({ p }) => {
    const mots = await p.ev(async () => { // tout le texte du jeu, y compris décor et interface
      const t = []; for (const f of ['noyau/dialogues-donnees.js', 'noyau/dialogues/commun.js', 'noyau/dialogues/incidents.js', 'noyau/dialogues/prologue.js', 'noyau/dialogues/terrain.js', 'noyau/dialogues/vestiaires.js', 'noyau/dialogues/salles.js', 'noyau/dialogues/hall.js', 'monde/niveaux/prologue-donnees.js', 'monde/niveaux/terrain-donnees.js', 'monde/niveaux/vestiaires-donnees.js', 'monde/niveaux/salles-donnees.js', 'monde/niveaux/hall-donnees.js', 'monde/decors/hall.js', 'monde/decors/prologue.js']) t.push(...(await (await fetch(`/jeu3d/src/${f}`)).text()).split('\n').filter((l) => !/^\s*\/\//.test(l)));
      return t.filter((l) => /(^|[^a-zà-ü])(nue?s?|déshabill\w*|dévêtu\w*|slip|caleçon|culotte|sexe\w*|sexy|sensuel\w*|caress\w*|bais(?:er|ers|é)|fess\w+|érotiq\w*|pervers\w*|corps|poitrine|cuisse\w*|torse|excit\w*|douche ensemble|masser?|intime\w*)(?=[^a-zà-ü]|$)/i.test(l)).map((l) => l.trim().slice(0, 160));
    });
    const connus = mots.filter((l) => !/mains nues/.test(l));
    verifier(!connus.length, connus.join(' | '));
    return 'aucun mot du corps ou de la nudité (« mains nues » sur l’armoire électrique excepté)';
  },
};

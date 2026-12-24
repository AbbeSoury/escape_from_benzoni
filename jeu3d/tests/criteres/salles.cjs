// Les salles (-1) : v1-salles.md. Les parties entières sont dans parties.cjs.
const { verifier } = require('../outils.cjs');

module.exports = {
  'S1 la sortie se voit du départ (à regarder)': async ({ p }) => {
    await p.partie(7, -1, { calme: true }); await p.avancer(0.5);
    verifier(await p.ev(() => __jeu.collisions.ligneLibre(__jeu.joueur.position, { x: 0.3, y: 2.5, z: 19.4 })), 'Voyant masqué');
    await p.capture('depart-salles'); return 'ligne libre sur 39 m ; capture depart-salles';
  },
  'S3 clavier : courant, alarme, code faux bruyant': async ({ p }) => {
    await p.partie(7, -1, { calme: true });
    await p.devant('clavier'); await p.touche('KeyE'); verifier(!await p.ev(() => __jeu.objectifs.saisie) && await p.ev(() => /Il lui faut du courant/.test(document.querySelector('.hud-sous-titres').innerText)), 'Clavier ouvert sans courant');
    await p.ev(() => { __jeu.drapeau('clavier'); __jeu.drapeau('courant'); }); await p.devant('clavier'); await p.touche('KeyE'); verifier(!await p.ev(() => __jeu.objectifs.saisie), 'Clavier ouvert avant l’alarme');
    await p.ev(() => __jeu.drapeau('alarme')); await p.devant('clavier'); await p.touche('KeyE');
    for (const c of '1979') await p.page.keyboard.press(`Numpad${c}`); await p.avancer(0.1);
    const b = (await p.evenements('bruit')).at(-1).contenu; verifier(b.rayon === 12 && !await p.ev(() => __jeu.etat.drapeaux.verrou), JSON.stringify(b));
    for (const c of '1978') await p.page.keyboard.press(`Digit${c}`); await p.avancer(0.1);
    verifier(await p.ev(() => __jeu.etat.moteurs.verrou > 69 && __jeu.philippe.poste === 'U1'), 'Verrou ou garde absents');
    const t = await p.jusqua("j.collisions.etatObstacle('porte-sortie') === 'ouverte'", 75); verifier(Math.abs(t - 69.9) < 0.5, `${t} s`);
    return 'deux refus expliqués, 1979 : bruit de 12 m, 1978 : verrou en 70 s et Philippe appelé';
  },
  'S4 noir complet et définitif': async ({ p }) => {
    await p.partie(7, -1, { calme: true }); await p.ev(() => { __jeu.donner('cisaille'); __jeu.donner('gants'); });
    verifier(await p.agir('armoire-elec', 'e.drapeaux.noir', 18) > 0, 'Câble intact');
    await p.ev(() => { __jeu.lumiere('foyer', 2); __jeu.forcerIncident('coupure-zone'); }); await p.avancer(30);
    const z = await p.ev(() => Object.values(__jeu.etat.lumieres)); verifier(z.every((x) => x === 0), z.join());
    const mesurer = async (lampe) => {
      const l = []; for (const id of ['dedale-noir', 'miroirs-ilot', 'couloir-noir']) {
        await p.ev(([i, t]) => { __jeu.allerPose(i); __jeu.stress(0); __jeu.torche(t); __jeu.interfaceVisible(false); __jeu.avancer(1); __jeu.stress(0); }, [id, lampe]); await p.capture(`noir-${id}-${lampe}`, 10);
        const b = require('fs').readFileSync(`${require('../outils.cjs').CAPTURES}/noir-${id}-${lampe}.png`).toString('base64');
        l.push(await p.ev(async (b) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return s / (d.length / 4); }, b));
      } return l;
    };
    const sans = await mesurer(false), avec = await mesurer(true); await p.ev(() => __jeu.interfaceVisible(true));
    verifier(sans.every((x) => Math.round(x) >= 2 && x <= 10) && avec.every((x) => x >= 18), `${sans.map((x) => x.toFixed(1))} puis ${avec.map((x) => x.toFixed(1))}`);
    return `luminance ${sans.map((x) => x.toFixed(1))} sans lampe, ${avec.map((x) => x.toFixed(1))} avec`;
  },
  'S5 il garde la porte et y revient': async ({ p }) => {
    await p.partie(7, -1, { calme: true }); await p.ev(() => { for (const d of ['clavier', 'courant', 'alarme']) __jeu.drapeau(d); });
    await p.devant('clavier'); await p.touche('KeyE'); for (const c of '1978') await p.page.keyboard.press(`Digit${c}`);
    await p.ev(() => { __jeu.figerPhilippe(false); __jeu.placerPhilippe(37.8, 10, 0, 'ronde'); __jeu.teleporter(30.8, 7.35, 0); __jeu.entrerCachette('placard-nord', false); });
    const a = await p.jusqua('j.philippe.enGarde', 60); await p.ev(() => __jeu.philippe.leurrer('J7', 5)); const b = await p.jusqua('!j.philippe.enGarde', 5), c = await p.jusqua('j.philippe.enGarde', 60);
    verifier(a >= 0 && b >= 0 && c >= 0, `${a}, ${b}, ${c}`); return `en place en ${a.toFixed(0)} s, de retour ${c.toFixed(0)} s après un leurre`;
  },
  'S6 l’interphone laisse le temps de sortir en marchant': async ({ p }) => {
    const temps = [];
    for (const [solution, drapeaux] of [['noir', ['noir', 'batterie']], ['clavier', ['clavier', 'courant', 'alarme', 'verrou']]]) for (const graine of [1, 2, 3]) {
      await p.partie(graine, -1); await p.ev(([s, d]) => { __jeu.etat.evenementsTires.length = 0; __jeu.incidents(false); for (const x of d) __jeu.drapeau(x); __jeu.etat.solution = s; if (s === 'noir') __jeu.lumiere('*', 0); else __jeu.collisions.definirObstacle('porte-sortie', 'ouverte'); __jeu.philippe.garder('U1'); __jeu.placerPhilippe(3.3, 19.4, -Math.PI / 2, 'ronde'); __jeu.teleporter(27.8, 4.7, 0); __jeu.torche(false); __jeu.avancer(1.5); }, [solution, drapeaux]);
      const b = await p.piloter({ solution, depuis: 'interphone' }, 90);
      verifier(b.phase === 'interlude', `${solution}, graine ${graine} : ${b.phase} à ${b.temps.toFixed(0)} s, étape ${b.etape}, ${JSON.stringify(await p.etat())}`); temps.push(`${solution} ${(b.fin ?? b).temps.toFixed(0)} s`);
    }
    return temps.join(', ');
  },
  'S7 le sifflet lancé du dédale le décolle': async ({ p }) => {
    await p.partie(7, -1, { calme: true });
    await p.ev(() => { __jeu.figerPhilippe(false); __jeu.donner('sifflet'); __jeu.philippe.garder('U1'); __jeu.placerPhilippe(3.3, 19.4, -Math.PI / 2, 'ronde'); __jeu.torche(false); __jeu.teleporter(11.8, 17.2, -Math.PI / 2); __jeu.avancer(1); });
    await p.touche('KeyF'); verifier(await p.jusqua('!j.philippe.enGarde', 12) >= 0, 'Il ne bouge pas');
    return 'il quitte son poste';
  },
  'S8+18 tirages': async ({ p }) => {
    const r = await p.ev(() => { const l = []; for (let g = 1; g <= 20; g++) { __jeu.demarrer(g, -1); l.push(__jeu.etat.evenementsTires.slice()); } return l; });
    verifier(r.every((e) => new Set(e).size === 4 && e.filter((i) => i.startsWith('jacques')).length <= 1), JSON.stringify(r));
    return `20 graines, ${new Set(r.map((e) => e.slice().sort().join())).size} combinaisons`;
  },
};

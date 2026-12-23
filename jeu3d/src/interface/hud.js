// Affichage en jeu : objectif, souffle, poches, invite, sous-titres.
import { CARACS, TEXTES } from '../noyau/textes.js';
import { el, ecrire, typo } from './dom.js';

const LIGNES = 3; // sous-titres affichés en même temps
const CONSEIL = { duree: 8, lampe: 12 }; // s à l'écran ; s de jeu avant le premier

export function creerHud(contexte) {
  const { bus, etat, joueur, objectifs, cache, conteneurInterface: racine } = contexte;

  const objectif = el('div', 'hud-objectif');
  const jauge = el('i');
  const souffle = el('div', 'hud-souffle', el('span', '', 'Souffle'), el('div', 'jauge', jauge));
  const filet = el('div', 'hud-stress', el('i')); // bat plus vite quand le stress monte, sans chiffre
  const objets = el('div', 'hud-objets');
  const caracs = el('div', 'hud-caracs');
  const valeurs = {};
  for (const id in CARACS) {
    valeurs[id] = el('b');
    caracs.append(el('span', '', `${CARACS[id].nom} `, valeurs[id]));
  }
  const invite = el('div', 'hud-invite');
  const progres = el('i');
  const progression = el('div', 'jauge hud-progression', progres);
  const conseil = el('div', 'hud-conseil');
  const fente = el('div', 'fente', el('i'), el('i'));
  const sousTitres = el('div', 'hud-sous-titres');
  const lignes = Array.from({ length: LIGNES }, () => {
    const fleche = el('span', 'fleche', '▲'), texte = el('span');
    const ligne = el('p', '', fleche, texte);
    ligne.hidden = true;
    sousTitres.append(ligne);
    return { ligne, fleche, texte, reste: 0, position: null, angle: 0 };
  });
  sousTitres.setAttribute('aria-live', 'polite');

  const hud = el('div', 'hud',
    fente, el('div', 'hud-haut', objectif, conseil), el('div', 'hud-point'), el('div', 'hud-centre', invite, progression),
    el('div', 'hud-bas', objets, caracs), el('div', 'hud-souffles', souffle, filet), sousTitres);
  conseil.hidden = fente.hidden = true;
  hud.hidden = true;
  let largeurSouffle = -1, largeurProgres = -1, resteConseil = 0, inviteAffichee = '';
  const conseilsVus = new Set(); // une fois chacun, jusqu'au rechargement de la page

  function afficherPoches() {
    objets.replaceChildren(...etat.objets.map((id) => {
      const touche = id === 'sifflet' ? ' (F)' : id === 'gourde' ? ' (G)' : '';
      return el('span', '', TEXTES.objets[id] + touche);
    }));
    for (const id in valeurs) ecrire(valeurs[id], String(etat.stats[id]));
  }

  function conseiller(id) {
    if (conseilsVus.has(id) || resteConseil > 0) return;
    conseilsVus.add(id);
    conseil.textContent = typo(TEXTES.conseils.find((c) => c.id === id).texte);
    conseil.hidden = false;
    resteConseil = CONSEIL.duree;
  }

  function texteInvite() {
    const c = etat.cache;
    if (!c) return objectifs.invite;
    if (c.phase === 'fouille') return TEXTES.cachette.fouille.replace('{chance}', c.chance);
    return c.phase === 'dedans' ? TEXTES.cachette.sortir : '';
  }

  function sousTitre({ texte: brut, qui, position, duree }) {
    const texte = typo(brut);
    // La ligne libre, sinon celle qui allait disparaître.
    const l = lignes.find((x) => x.reste > 0 && x.texte.textContent === texte)
      || lignes.find((x) => x.reste <= 0) || lignes.reduce((a, b) => (b.reste < a.reste ? b : a));
    l.reste = duree;
    l.position = position ? { x: position.x, z: position.z } : null;
    l.angle = NaN;
    l.texte.textContent = texte;
    l.ligne.className = qui || '';
    l.ligne.hidden = false;
    l.fleche.hidden = !position;
    sousTitres.append(l.ligne); // le plus récent en bas
  }

  function vider() {
    for (const l of lignes) { l.reste = 0; l.ligne.hidden = true; }
  }

  return {
    init() {
      racine.append(hud);
      bus.on('partie:preparer', () => { hud.hidden = true; });
      bus.on('niveau:charger', () => {
        hud.classList.remove('en-dialogue', 'touche');
        filet.className = 'hud-stress';
        resteConseil = 0; conseil.hidden = true;
        vider(); afficherPoches();
      });
      bus.on('niveau:pret', () => { hud.hidden = etat.phase === 'accueil'; });
      bus.on('partie:debut', () => { hud.hidden = false; });
      bus.on('niveau:termine', () => { hud.hidden = true; });
      bus.on('torche:vacille', () => conseiller('vacille'));
      bus.on('stress:seuil', ({ seuil, sens }) => {
        filet.classList.toggle(`s${seuil}`, sens > 0);
        if (seuil === 70 && sens > 0) conseiller('stress');
      });
      bus.on('partie:gameover', () => { hud.hidden = true; });
      bus.on('objectif:change', ({ texte }) => {
        objectif.replaceChildren(...texte.split('\n').map((t) => el('p', '', typo(t))));
      });
      for (const nom of ['objet:pris', 'objet:utilise']) bus.on(nom, afficherPoches);
      bus.on('stat:change', ({ stat, avant, apres }) => {
        afficherPoches();
        const ligne = valeurs[stat].parentElement;
        ligne.className = '';
        void ligne.offsetWidth; // relance l'animation
        ligne.className = apres > avant ? 'gagne' : 'perd';
      });
      bus.on('joueur:souffle', ({ etat: e }) => { souffle.classList.toggle('vide', e === 'vide'); });
      bus.on('joueur:touche', () => {
        hud.classList.remove('touche');
        void hud.offsetWidth;
        hud.classList.add('touche');
      });
      bus.on('dialogue:ouvert', () => hud.classList.add('en-dialogue'));
      bus.on('dialogue:ferme', () => hud.classList.remove('en-dialogue'));
      bus.on('sous-titre', sousTitre);
    },
    update(dt, dtReel) {
      const s = Math.round(joueur.souffle * 200) / 200;
      if (s !== largeurSouffle) {
        largeurSouffle = s;
        jauge.style.transform = `scaleX(${s})`;
        souffle.classList.toggle('visible', s < 1);
      }
      const texte = texteInvite();
      if (texte !== inviteAffichee) {
        inviteAffichee = texte;
        invite.textContent = typo(texte);
        invite.classList.toggle('visible', texte !== '');
        invite.classList.toggle('tenir', /^(E :|Tenir E)/.test(texte) || etat.cache !== null); // le texte dit déjà « E »
      }
      const dedans = cache.invisible;
      if (fente.hidden === dedans) { fente.hidden = !dedans; hud.classList.toggle('cache', dedans); }
      const m = etat.cache ? 0 : Math.round(objectifs.progression * 200) / 200;
      if (m !== largeurProgres) {
        largeurProgres = m;
        progres.style.transform = `scaleX(${m})`;
        progression.classList.toggle('visible', m > 0);
      }
      if (resteConseil > 0 && (resteConseil -= dtReel) <= 0) conseil.hidden = true;
      if (etat.temps > CONSEIL.lampe) conseiller('lampe');
      if (objectifs.cible?.type === 'cachette') conseiller('cachette');
      for (let i = 0; i < lignes.length; i++) {
        const l = lignes[i];
        if (l.reste <= 0) continue;
        l.reste -= dtReel;
        if (l.reste <= 0) { l.ligne.hidden = true; continue; }
        if (!l.position) continue;
        // Vers le haut : devant. À droite : à droite.
        const dx = l.position.x - joueur.position.x, dz = l.position.z - joueur.position.z;
        const angle = Math.round((joueur.yaw - Math.atan2(-dx, -dz)) * 180 / Math.PI / 5) * 5;
        if (angle === l.angle) continue;
        l.angle = angle;
        l.fleche.style.transform = `rotate(${angle}deg)`;
      }
    },
  };
}

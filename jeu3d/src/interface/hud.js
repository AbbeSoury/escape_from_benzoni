// Affichage en jeu : objectif, souffle, poches, invite, sous-titres.
import { CARACS, TEXTES } from '../noyau/dialogues-donnees.js';
import { el, ecrire, typo } from './dom.js';

const LIGNES = 3; // sous-titres affichés en même temps

export function creerHud(contexte) {
  const { bus, etat, joueur, objectifs, conteneurInterface: racine } = contexte;

  const objectif = el('div', 'hud-objectif');
  const jauge = el('i');
  const souffle = el('div', 'hud-souffle', el('span', '', 'Souffle'), el('div', 'jauge', jauge));
  const objets = el('div', 'hud-objets');
  const caracs = el('div', 'hud-caracs');
  const valeurs = {};
  for (const id in CARACS) {
    valeurs[id] = el('b');
    caracs.append(el('span', '', `${CARACS[id].nom} `, valeurs[id]));
  }
  const invite = el('div', 'hud-invite');
  const progres = el('i');
  const manivelle = el('div', 'jauge hud-manivelle', progres);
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
    objectif, el('div', 'hud-point'), el('div', 'hud-centre', invite, manivelle),
    el('div', 'hud-bas', objets, caracs), souffle, sousTitres);
  hud.hidden = true;
  let largeurSouffle = -1, largeurManivelle = -1;

  function afficherPoches() {
    objets.replaceChildren(...etat.objets.map((id) => {
      const touche = id === 'sifflet' ? ' (F)' : id === 'gourde' ? ' (G)' : '';
      return el('span', '', TEXTES.objets[id] + touche);
    }));
    for (const id in valeurs) ecrire(valeurs[id], String(etat.stats[id]));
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
      bus.on('partie:preparer', () => { hud.hidden = true; hud.classList.remove('en-dialogue', 'touche'); vider(); });
      bus.on('partie:debut', () => { hud.hidden = false; afficherPoches(); });
      bus.on('partie:gameover', () => { hud.hidden = true; });
      bus.on('partie:victoire', () => { hud.hidden = true; });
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
      ecrire(invite, objectifs.invite);
      invite.classList.toggle('visible', objectifs.invite !== '');
      invite.classList.toggle('tenir', objectifs.invite === TEXTES.invites.manivelle); // le texte dit déjà « E »
      const enPorte = objectifs.cible?.id === 'porte' && etat.progressionPorte > 0;
      const m = enPorte ? Math.round(etat.progressionPorte * 200) / 200 : 0;
      if (m !== largeurManivelle) {
        largeurManivelle = m;
        progres.style.transform = `scaleX(${m})`;
        manivelle.classList.toggle('visible', m > 0);
      }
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

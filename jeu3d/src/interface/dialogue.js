// Vue des dialogues : récit à gauche, choix à droite, le centre reste libre pour voir l'adversaire.
import { CARACS, TEXTES } from '../noyau/dialogues-donnees.js';
import { el, ecrire, typo } from './dom.js';

export function creerVueDialogue(contexte) {
  const { bus, joueur, philippe, dialogues, conteneurInterface: racine } = contexte;
  const titre = el('h2'), recit = el('p', 'recit'), fleche = el('span', 'fleche', '▲');
  const texteReplique = el('span'), replique = el('p', 'replique', fleche, texteReplique);
  const secondes = el('b'), barre = el('i');
  const rebours = el('div', 'rebours', secondes, el('div', 'jauge', barre));
  const liste = el('div', 'choix');
  const issue = el('div', 'issue');
  issue.setAttribute('aria-live', 'assertive');
  const vue = el('section', 'dialogue',
    el('div', 'dialogue-recit', titre, recit, replique), el('div', 'dialogue-choix', rebours, liste, issue));
  vue.hidden = true;
  let boutons = [], selection = -1, fraction = -1, angle = NaN;

  const cacher = () => { vue.hidden = true; };

  function ouvrir({ type, titre: t, recit: r, replique: p, choix }) {
    vue.className = `dialogue ${type}`;
    titre.textContent = t;
    recit.textContent = typo(r);
    texteReplique.textContent = typo(p);
    fleche.hidden = type !== 'face';
    issue.hidden = true;
    rebours.hidden = false;
    boutons = choix.map((c, i) => {
      const nom = c.carac ? `${i + 1}. ${c.libelle} (${CARACS[c.carac].nom.toLowerCase()})` : `${i + 1}. ${c.libelle}`;
      const b = el('button', '', el('span', 'libelle', c.actif ? nom : `${i + 1}. ${c.libelle}`));
      if (c.actif) {
        b.append(el('span', 'deux-points', ' : '),
          el('strong', c.carac ? '' : 'sur', c.carac ? `${c.chance} %` : TEXTES.dialogue.sur));
      }
      b.type = 'button';
      b.disabled = !c.actif;
      b.addEventListener('mouseenter', () => dialogues.selectionner(i));
      b.addEventListener('click', (e) => {
        e.currentTarget.blur();
        if (e.detail > 0) dialogues.valider(i); // au clavier, seules les touches 1 à 4 comptent
      });
      return b;
    });
    liste.replaceChildren(...boutons);
    selection = fraction = -1; angle = NaN;
    vue.hidden = false;
  }

  function conclure({ choix, succes, texte, expire }) {
    boutons.forEach((b, i) => {
      b.disabled = true;
      b.classList.remove('choisi');
      b.classList.toggle('retenu', i === choix);
    });
    rebours.hidden = true;
    issue.className = `issue ${succes ? 'reussi' : 'rate'}`;
    issue.replaceChildren(el('b', '', expire ? 'Trop tard' : succes ? 'Réussi' : 'Raté'), el('p', '', typo(texte)));
    issue.hidden = false;
  }

  return {
    init() {
      racine.append(vue);
      bus.on('dialogue:ouvert', ouvrir);
      bus.on('dialogue:resultat', conclure);
      bus.on('dialogue:ferme', cacher);
      bus.on('partie:preparer', cacher);
      bus.on('partie:gameover', cacher);
    },
    update() {
      const d = dialogues.courant;
      if (!d) return;
      if (d.type === 'face') { // il arrive souvent de dos : la flèche dit où il est
        const dx = philippe.position.x - joueur.position.x, dz = philippe.position.z - joueur.position.z;
        const a = Math.round((joueur.yaw - Math.atan2(-dx, -dz)) * 180 / Math.PI / 5) * 5;
        if (a !== angle) { angle = a; fleche.style.transform = `rotate(${a}deg)`; }
      }
      if (d.phase !== 'choix') return;
      const f = Math.max(0, Math.round(d.restant / d.duree * 250) / 250);
      if (f !== fraction) {
        fraction = f;
        barre.style.transform = `scaleX(${f})`;
        ecrire(secondes, String(Math.max(0, Math.ceil(d.restant))));
        rebours.classList.toggle('urgent', d.restant <= 3);
      }
      if (d.selection !== selection) {
        boutons[selection]?.classList.remove('choisi');
        selection = d.selection;
        boutons[selection].classList.add('choisi');
      }
    },
  };
}

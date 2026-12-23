// Clavier d'un code et textes à lire. Le jeu continue derrière : le centre reste dégagé.
import { TEXTES as T } from '../noyau/textes.js';
import { el, typo } from './dom.js';

const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'effacer', '0', 'fermer'];
const SIGNES = { effacer: '←', fermer: '×' };
const NOMS = { effacer: 'Effacer', fermer: 'Renoncer' };

export function creerSaisie(contexte) {
  const { bus, objectifs, conteneurInterface: racine } = contexte;
  const chiffres = el('div', 'chiffres');
  chiffres.setAttribute('aria-live', 'polite');
  const touches = el('div', 'touches', ...TOUCHES.map((t) => {
    const b = el('button', '', SIGNES[t] ?? t);
    b.type = 'button';
    if (NOMS[t]) b.setAttribute('aria-label', NOMS[t]);
    b.addEventListener('click', () => {
      b.blur(); // sinon Entrée ou Espace la presserait de nouveau
      if (t === 'fermer') objectifs.fermerSaisie(); else objectifs.toucheCode(t);
    });
    return b;
  }));
  const code = el('section', 'code', el('h2', '', T.code.titre), chiffres, touches, el('p', 'aide', T.code.aide));
  const texte = el('p');
  const lecture = el('section', 'lecture', texte, el('p', 'aide', 'E : reposer'));
  code.hidden = lecture.hidden = true;
  let longueur = 0;

  const ecrireCode = (saisi) => chiffres.replaceChildren(
    ...Array.from({ length: longueur }, (_, i) => el('span', saisi[i] ? 'plein' : '', saisi[i] ?? '')));

  return {
    init() {
      racine.append(code, lecture);
      bus.on('code:ouvert', ({ longueur: n }) => { longueur = n; code.classList.remove('faux'); ecrireCode(''); code.hidden = false; });
      bus.on('code:touche', ({ saisi }) => { code.classList.remove('faux'); ecrireCode(saisi); });
      bus.on('code:resultat', ({ succes }) => { if (!succes) { ecrireCode(''); void code.offsetWidth; code.classList.add('faux'); } });
      bus.on('code:ferme', () => { code.hidden = true; });
      bus.on('lecture:ouverte', ({ texte: t }) => { texte.textContent = typo(t); lecture.hidden = false; });
      bus.on('lecture:fermee', () => { lecture.hidden = true; });
      bus.on('niveau:charger', () => { code.hidden = lecture.hidden = true; });
    },
    update() {},
  };
}

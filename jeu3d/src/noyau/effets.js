// Seul interpréteur des effets : dialogues, interactions, moteurs, incidents (A7 et C4).
import { REGLAGES } from './constantes.js';
import { dureeLecture } from './textes.js';

const { statMin, statMax } = REGLAGES.chance;

export function creerEffets(contexte) {
  const { bus, etat, collisions } = contexte;

  // lieu : { position, mobile } désigné par 'x' ; ici : position du bruit sans 'x', le joueur par défaut.
  function appliquer(effets, { lieu = null, ici = null, source = 'dialogue', cause = 'jeu' } = {}) {
    const { joueur, philippe, jacques, objectifs, lumiere, torche } = contexte;
    for (const [nom, a, b, c] of effets || []) switch (nom) {
      case 'stat': changerStat(a, b); break;
      case 'objet': if (!objectifs.recevoirObjet(a)) changerStat('chance', 1); break;
      case 'indice': if (!objectifs.recevoirIndice(a)) changerStat('chance', 1); break;
      case 'perdre': objectifs.consommer(a); break;
      case 'drapeau': etat.drapeaux[a] = true; break;
      case '!drapeau': delete etat.drapeaux[a]; break;
      case 'solution': etat.solution = a; break;
      case 'moteur': objectifs.demarrerMoteur(a); break;
      case 'obstacle': collisions.definirObstacle(a === 'x' ? lieu.mobile : a, b, c); break;
      case 'bruit': {
        const p = (b === 'x' ? lieu?.position : ici) || joueur.position;
        bus.emit('bruit', { position: { x: p.x, y: 0, z: p.z }, rayon: a, source });
        break;
      }
      case 'dire': dire(a); break;
      case 'annonce': philippe.annoncer(a); break;
      case 'lumiere': {
        const zone = a === 'ici' ? collisions.zoneEn(joueur.position.x, joueur.position.z)?.id : a;
        if (zone) lumiere.definir(zone, b, c, cause);
        break;
      }
      case 'vapeur': lumiere.definirVapeur(a, b); break;
      case 'stress': changerStress(a); break;
      case 'torche': torche.panne(a); break;
      case 'souffle': joueur.changerSouffle(a / 100); break;
      case 'lenteur': joueur.ralentir(a); break;
      case 'etourdi': philippe.etourdir(a); break;
      case 'charge': philippe.charger(); break;
      case 'philippe-leurre': philippe.leurrer(a, b); break;
      case 'philippe-alerte': philippe.alerter(); break;
      case 'philippe-garde': philippe.garder(a); break;
      case 'philippe-zone': philippe.viserZone(a); break;
      case 'incident': contexte.metteur.forcer(a); break;
      case 'jacques-lance': jacques.lancer(); break;
      default: console.error(`Effet inconnu : ${nom}`);
    }
    objectifs.rafraichir();
  }

  function changerStat(stat, delta) {
    const avant = etat.stats[stat];
    const apres = Math.min(statMax, Math.max(statMin, avant + delta));
    if (apres === avant) return;
    etat.stats[stat] = apres;
    bus.emit('stat:change', { stat, avant, apres });
  }

  function changerStress(delta) { etat.stress = Math.min(REGLAGES.stress.max, Math.max(0, etat.stress + delta)); }

  function dire(texte, position = null) {
    bus.emit('sous-titre', { texte, qui: null, position, duree: dureeLecture(texte) });
  }

  return { appliquer, changerStat, changerStress, dire, init() {}, update() {} };
}

// Dialogues : ouverture, compte à rebours, jet, effets. L'affichage est ailleurs.
import { REGLAGES } from './constantes.js';
import { EVENEMENTS, FACE_A_FACE, TEXTES } from './dialogues-donnees.js';
import { calculerChance } from './chances.js';

const R = REGLAGES.dialogue;
const NON_JOUABLE = { poursuite: true, face: true };

export function creerDialogues(contexte) {
  const { bus, etat, donnees, options, entrees } = contexte;
  let jets = null, jetForce = null;
  let dernier = -Infinity, faces = 0, defilement = 0;
  let cible = 1; // échelle de temps visée

  const dialogues = {
    // null, ou { id, type, choix, duree, restant, phase: 'choix' | 'resultat', selection, resultat }
    courant: null,
    init() {
      bus.on('partie:preparer', () => {
        jets = contexte.alea.deriver('jets');
        jetForce = null; dernier = -Infinity; faces = 0;
        dialogues.courant = null; cible = 1; etat.echelleTemps = 1;
      });
      bus.on('partie:gameover', interrompre);
      for (let i = 0; i < 4; i++) entrees.sur(`choix${i + 1}`, () => dialogues.choisir(i));
      entrees.sur('clic', () => dialogues.valider(dialogues.courant?.selection));
    },
    update,
    ouvrirFace(force = false) {
      if (dialogues.courant || etat.phase !== 'jeu') return false;
      if (!contexte.philippe.preparerFace(force)) return false;
      const { repliques } = FACE_A_FACE;
      ouvrir('face', 'face', FACE_A_FACE, repliques[Math.min(faces++, repliques.length - 1)], R.dureeFace);
      return true;
    },
    ouvrirEvenement(id) {
      if (dialogues.courant || etat.phase !== 'jeu' || !EVENEMENTS[id]) return false;
      ouvrir(id, 'evenement', EVENEMENTS[id], EVENEMENTS[id].replique, R.dureeEvenement);
      return true;
    },
    choisir(i) { // clavier : i de 0 à 3
      const d = dialogues.courant;
      if (etat.phase !== 'jeu' || !d || d.phase !== 'choix' || !d.choix[i]?.actif) return;
      const choix = d.choix[i];
      const succes = !choix.carac || (jetForce ?? jets.entier(100) < choix.chance);
      d.selection = i;
      if (d.type === 'face') etat.usages[choix.source.id] = (etat.usages[choix.source.id] || 0) + 1;
      conclure(i, succes, succes ? choix.source.ok : choix.source.ko, false);
    },
    valider(i) { // souris : un clic déjà parti à l'ouverture ne compte pas
      const d = dialogues.courant;
      if (d && performance.now() - d.ouvertA >= R.gardeClic * 1000) dialogues.choisir(i);
    },
    selectionner(i) {
      const d = dialogues.courant;
      if (d && d.phase === 'choix' && d.choix[i]?.actif) d.selection = i;
    },
    forcerJet(valeur) { jetForce = valeur; },
  };

  function ouvrir(id, type, fiche, replique, duree) {
    const choix = fiche.choix.map(preparerChoix);
    dialogues.courant = {
      id, type, fiche, choix, duree, restant: duree, phase: 'choix', resultat: null,
      selection: Math.max(0, choix.findIndex((c) => c.actif)), ouvertA: performance.now(),
    };
    defilement = 0;
    entrees.prendreY();
    changerEchelle(R.echelle);
    bus.emit('dialogue:ouvert', {
      id, type, titre: fiche.titre, recit: fiche.recit, replique, duree,
      choix: choix.map(({ libelle, carac, chance, actif }) => ({ libelle, carac, chance, actif })),
    });
  }

  function preparerChoix(brut) {
    let source = brut, libelle = brut.libelle, actif = true;
    if (brut.requisUn) {
      const objet = brut.requisUn.find((o) => etat.objets.includes(o));
      if (objet) {
        source = { ...brut.variantes[objet], id: brut.id, carac: brut.carac };
        libelle = source.libelle;
      } else { actif = false; libelle += ` ${TEXTES.dialogue.rienEnPoche}`; }
    } else if (brut.requis && !etat.objets.includes(brut.requis)) {
      actif = false;
      libelle += ` ${TEXTES.dialogue.manque.replace('{objet}', TEXTES.objets[brut.requis].toLowerCase())}`;
    }
    return { source, libelle, actif, carac: brut.carac ?? null, chance: actif ? calculerChance(source, etat) : 0 };
  }

  function conclure(choix, succes, issue, expire) {
    const d = dialogues.courant;
    d.phase = 'resultat';
    d.restant = R.dureeResultat;
    d.resultat = { choix, succes, texte: issue.texte, effets: issue.effets };
    if (d.type === 'evenement') etat.evenementsJoues.push({ id: d.id, choix, succes });
    bus.emit('dialogue:resultat', { id: d.id, choix, succes, texte: issue.texte, expire });
  }

  function fermer() {
    const d = dialogues.courant;
    dialogues.courant = null;
    dernier = etat.temps;
    changerEchelle(1);
    if (d.type === 'face') contexte.philippe.faceFermee();
    for (const effet of d.resultat.effets) appliquer(effet);
    bus.emit('dialogue:ferme', { id: d.id }); // après les effets : Jacques peut déjà viser
  }

  function interrompre() { // la partie s'arrête sous le dialogue
    changerEchelle(1);
    if (!dialogues.courant) return;
    const { id } = dialogues.courant;
    dialogues.courant = null;
    bus.emit('dialogue:ferme', { id });
  }

  function changerEchelle(echelle) {
    if (cible === echelle) return;
    cible = echelle;
    bus.emit('temps:echelle', { echelle, dureeFondu: R.fondu });
  }

  function update(dt, dtReel) {
    if (etat.echelleTemps !== cible) {
      const pas = (1 - R.echelle) * dtReel / R.fondu;
      const ecart = cible - etat.echelleTemps;
      etat.echelleTemps = Math.abs(ecart) <= pas ? cible : etat.echelleTemps + Math.sign(ecart) * pas;
    }
    const d = dialogues.courant;
    if (!d) { chercherEvenement(); return; }
    d.restant -= dtReel;
    if (d.phase === 'choix') {
      defiler(d);
      if (d.restant <= 0) conclure(null, false, d.fiche.expire, true);
    } else if (d.restant <= 0) fermer();
  }

  function defiler(d) { // souris verrouillée : son mouvement vertical change de ligne
    defilement += entrees.prendreY() * Math.min(2, options.valeurs.sensibilite);
    while (Math.abs(defilement) >= R.pixelsParChoix) {
      const sens = Math.sign(defilement);
      defilement -= sens * R.pixelsParChoix;
      let i = d.selection + sens;
      while (d.choix[i] && !d.choix[i].actif) i += sens;
      if (d.choix[i]) d.selection = i;
    }
  }

  function chercherEvenement() {
    if (etat.temps - dernier < R.delaiEvenement) return;
    const { position } = contexte.joueur;
    for (let i = 0; i < etat.evenementsTires.length; i++) {
      const id = etat.evenementsTires[i], r = donnees.evenements[id].rect;
      if (position.x < r[0] || position.x > r[2] || position.z < r[1] || position.z > r[3]) continue;
      if (dejaJoue(id) || NON_JOUABLE[contexte.philippe.etat] || contexte.philippe.aVue(R.distancePhilippe)) continue;
      dialogues.ouvrirEvenement(id);
      return;
    }
  }
  function dejaJoue(id) {
    for (let i = 0; i < etat.evenementsJoues.length; i++) if (etat.evenementsJoues[i].id === id) return true;
    return false;
  }

  // ------------------------------------------------ effets (A7)
  function appliquer([nom, a, b]) {
    const { joueur, philippe, jacques, objectifs } = contexte;
    switch (nom) {
      case 'stat': changerStat(a, b); break;
      case 'objet': if (!objectifs.recevoirObjet(a)) changerStat('chance', 1); break;
      case 'indice': if (!objectifs.recevoirIndice(a)) changerStat('chance', 1); break;
      case 'perdre': objectifs.consommer(a); break;
      case 'bruit': {
        const { x, z } = joueur.position;
        bus.emit('bruit', { position: { x, y: 0, z }, rayon: a, source: 'dialogue' });
        break;
      }
      case 'souffle': joueur.changerSouffle(a / 100); break;
      case 'lenteur': joueur.ralentir(a); break;
      case 'etourdi': philippe.etourdir(a); break;
      case 'philippe-leurre': philippe.leurrer(a, b); break;
      case 'philippe-alerte': philippe.alerter(); break;
      case 'charge': philippe.charger(); break;
      case 'jacques-lance': jacques.lancer(); break;
      default: console.error(`Effet inconnu : ${nom}`);
    }
  }

  function changerStat(stat, delta) {
    const avant = etat.stats[stat];
    const apres = Math.min(REGLAGES.chance.statMax, Math.max(REGLAGES.chance.statMin, avant + delta));
    if (apres === avant) return;
    etat.stats[stat] = apres;
    bus.emit('stat:change', { stat, avant, apres });
  }

  return dialogues;
}

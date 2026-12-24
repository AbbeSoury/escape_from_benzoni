// Un son par incident (v1-commun.md, C8 et C11). Les règles et les sous-titres sont au metteur en scène.
// `o` : outils fournis par index.js (jouer, couper, plusTard, position, autour, hautParleur…).
export function creerIncidents(o) {
  // Les sons soudains passent par `sec` : attaque de 80 ms avec « Réduire les effets ».
  const sec = (nom, options) => o.jouer(nom, { priorite: 3, ...options, attaqueMin: o.doux() ? 0.08 : 0 });
  const surPlace = (nom, options) => sec(nom, { sortie: o.effets(), ...options });

  const debuts = {
    coupure() { surPlace('coupure', { gain: 0.5 }); },
    'coupure-zone'({ position }) {
      if (position) sec('disjoncteur', { position, reference: 6, gain: 0.8 });
      else surPlace('disjoncteur', { gain: 0.4 });
    },
    ballon({ position, duree = 5, params }) {
      const depart = o.point(params?.de, 0.2) ?? position ?? o.autour(8);
      const arrivee = o.point(params?.a, 0.2) ?? depart;
      o.jouer('roule', { position: depart, trajet: { arrivee, duree }, reference: 5, gain: 1.5, priorite: 2, params: { duree } });
    },
    'casier-claque'({ position }) {
      sec('casierClaque', { position: position ?? o.derriere(5), reference: 4, gain: o.doux() ? 0.27 : 2 });
    },
    silhouette({ position, duree = 4, params }) {
      o.baisser(duree);
      o.jouer('presence', { position: o.point(params?.position) ?? position ?? undefined, sortie: o.effets(), reference: 12, gain: 0.35, priorite: 2, params: { duree } });
    },
    localisation() { o.jouer('larsen', { sortie: o.hautParleur(), gain: 0.7, priorite: 2 }); },
    // Loin par nature : toujours étouffé et noyé dans la résonance.
    'sifflet-lointain'({ duree = 3 }) {
      o.jouer('siffletLointain', { position: o.autour(24), lointain: true, reference: 6, gain: 6, priorite: 2, params: { duree } });
    },
    tuyau({ duree = 7, params }) {
      const coups = params?.coups ?? Array.from({ length: 6 }, (_, i) => ({ t: i * duree / 6, position: o.autour(14 - i * 2.4, 2.8) }));
      coups.forEach(({ t = 0, position }) => {
        o.plusTard(t, () => sec('tuyauCogne', { position: o.point(position, 2.8) ?? o.autour(3, 2.8), reference: 3, gain: 1.7 }));
      });
    },
    // Le claquement vient de `obstacle:etat` ; ici, la charge d'air juste après.
    'porte-ferme'({ position }) { sec('verrou', { position: position ?? o.autour(8), reference: 4, gain: 1.1 }); },
    tableaux({ position, duree = 6 }) {
      sec('tableauAllume', { position: position ?? o.tableauProche() ?? o.autour(10, 3), reference: 6, gain: 0.7, params: { duree } });
    },
    decompte() { o.baisser(9); o.jouer('decompte', { sortie: o.hautParleur(), gain: 0.8, priorite: 3 }); },
    echo() {}, // joué par `joueur:pas`
    lampe() { surPlace('filament', { gain: 0.5 }); },
    'micro-ouvert'({ duree = 6 }) { o.jouer('microOuvert', { sortie: o.hautParleur(), gain: 1, priorite: 2, params: { duree } }); },
    telephone({ position, duree = 8 }) {
      sec('telephone', { position: position ?? o.autour(15), reference: 7, gain: 1.4, params: { duree } });
    },
    silence() {}, // l'ambiance se coupe : voir `facteurAmbiance`
    'jet-vapeur'({ position, duree = 10 }) {
      sec('jetVapeur', { position: position ?? o.autour(5), reference: 3, gain: 0.8, params: { duree } });
    },
    miroir({ position, duree = 5, params }) {
      const lieu = (params?.obstacle && o.repere(params.obstacle)) ?? position ?? o.derriere(4);
      o.jouer('crisse', { position: lieu, reference: 4, gain: 1.4, priorite: 2, params: { duree } });
    },
  };

  const fins = {
    coupure() { surPlace('courantRevient', { gain: 0.4 }); },
    silhouette() { o.couper('presence', 0.15); }, // elle disparaît, le grave aussi
    telephone({ position }) { o.couper('telephone', 0.03); if (position) o.jouer('decroche', { position, reference: 6, gain: 0.7, priorite: 2 }); },
    decompte() { o.couper('decompte', 0.05); },
    ballon() { o.couper('roule', 0.25); },
    tableaux() { o.couper('tableauAllume', 0.05); },
    'micro-ouvert'() { o.couper('microOuvert', 0.03); },
    'jet-vapeur'() { o.couper('jetVapeur', 0.6); },
    miroir() { o.couper('crisse', 0.05); },
  };

  return {
    ids: Object.keys(debuts),
    debut(e) { debuts[e.id]?.(e); },
    fin(e) { fins[e.id]?.(e); },
  };
}

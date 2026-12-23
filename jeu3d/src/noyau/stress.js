// Jauge cachée (v1-commun, C7). Elle trouble la vue et fait entendre le souffle, sans jamais faire perdre.
import { REGLAGES } from './constantes.js';

const R = REGLAGES.stress;

export function creerStress(contexte) {
  const { bus, etat, rendu } = contexte;
  let atteints = 0, delaiSouffle = 0;

  function parSeconde() {
    const { joueur, philippe, lumiere, torche } = contexte;
    const cache = contexte.cache.invisible, distance = philippe.distanceJoueur();
    const poursuite = philippe.etat === 'poursuite';
    let hausse = 0, baisse = 0;
    if (distance < R.distancePhilippe) hausse += R.philippe;
    if (poursuite) hausse += R.poursuite;
    if (cache) { if (distance > R.distanceCache) baisse += R.cache; }
    else if (lumiere.en(joueur.position.x, joueur.position.z) < REGLAGES.lumiere.seuil) hausse += torche.active ? R.noirLampe : R.noirSansLampe;
    else if (!poursuite) baisse += R.eclaire;
    return hausse * (1 - R.parSangFroid * (etat.stats.sangFroid - 5)) + baisse;
  }

  function surveillerSeuils() {
    const { seuils } = R;
    while (atteints < seuils.length && etat.stress >= seuils[atteints]) {
      bus.emit('stress:seuil', { seuil: seuils[atteints++], sens: 1 });
    }
    while (atteints > 0 && etat.stress < seuils[atteints - 1] - R.recul) {
      bus.emit('stress:seuil', { seuil: seuils[--atteints], sens: -1 });
    }
  }

  return {
    init() {
      bus.on('niveau:charger', () => { atteints = 0; delaiSouffle = 0; rendu.definirStress(etat.stress / R.max); });
    },
    update(dt) {
      contexte.effets.changerStress(parSeconde() * dt);
      surveillerSeuils();
      if (etat.stress >= R.souffle) {
        delaiSouffle -= dt;
        if (delaiSouffle <= 0) {
          delaiSouffle += R.souffleDelai;
          const { x, z } = contexte.joueur.position;
          const force = (etat.stress - R.souffle) / (R.max - R.souffle);
          bus.emit('bruit', { position: { x, y: 0, z }, rayon: R.souffleMin + (R.souffleMax - R.souffleMin) * force, source: 'souffle' });
        }
      } else delaiSouffle = R.souffleDelai;
      rendu.definirStress(etat.stress / R.max);
    },
  };
}

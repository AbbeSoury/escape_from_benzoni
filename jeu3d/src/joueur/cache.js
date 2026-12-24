// Casiers et placards (v1-commun, C7). Philippe décide de fouiller, ce module tient la porte.
import { REGLAGES } from '../noyau/constantes.js';
import { TEXTES } from '../noyau/textes.js';

const R = REGLAGES.cache;

export function creerCache(contexte) {
  const { bus, etat } = contexte;
  let def = null, minuteur = 0, deX = 0, deZ = 0, deYaw = 0, alea = null, jetForce = null;

  const cache = {
    oeil: { x: 0, z: 0 }, // la caméra se place contre la fente, le joueur reste dans la boîte
    get def() { return def; },
    get invisible() { return !!etat.cache && (etat.cache.phase === 'dedans' || etat.cache.phase === 'fouille'); },
    get fouilleCertaine() { return jetForce !== null; },
    trouver: (id) => contexte.donnees.cachettes.find((c) => c.id === id),

    entrer(id, vuEntrer) { // vuEntrer imposé par le débogage seulement
      const { joueur, philippe, torche } = contexte;
      if (etat.cache || contexte.dialogues.courant || etat.phase !== 'jeu') return false;
      if (vuEntrer === undefined) {
        if (philippe.voitJoueur && philippe.distanceJoueur() < R.refus) {
          contexte.effets.dire(TEXTES.cachette.refus);
          return false;
        }
        vuEntrer = philippe.aVuDepuis(R.memoire);
      }
      def = cache.trouver(id);
      if (!def) return false;
      torche.basculer(false, 'cachette');
      joueur.accroupi = false;
      etat.cache = { id, phase: 'entre', vuEntrer };
      preparer(R.entree);
      bus.emit('cache:entre', { id, position: ici(), vuEntrer });
      return true;
    },
    sortir() {
      if (etat.cache?.phase !== 'dedans') return;
      etat.cache.phase = 'sort';
      preparer(R.sortie);
      bus.emit('cache:sort', { id: def.id, position: ici() });
    },

    // ------------------------------------------------ appelé par Philippe
    chance() {
      const { sangFroid, chance } = etat.stats, { min, max, stressHaut } = REGLAGES.chance;
      const total = R.base + R.parSangFroid * (sangFroid - 5) + R.parChance * (chance - 3)
        - R.parFouille * etat.fouilles - (etat.stress >= stressHaut ? R.parStress : 0);
      return Math.round(Math.min(max, Math.max(min, total)));
    },
    commencerFouille() {
      const chance = cache.chance();
      etat.cache.phase = 'fouille';
      etat.cache.chance = chance;
      bus.emit('cache:fouille', { id: def.id, chance, duree: R.fouille });
    },
    finirFouille() { // true si le joueur n'a pas bougé
      const succes = jetForce ?? alea.entier(100) < etat.cache.chance;
      etat.fouilles++;
      bus.emit('cache:resultat', { id: def.id, succes, mode: 'fouille' });
      contexte.effets.dire(succes ? TEXTES.cachette.reussi : TEXTES.cachette.rate);
      if (succes) {
        etat.cache.phase = 'dedans';
        if (!etat.fouilleReussie) { etat.fouilleReussie = true; contexte.effets.changerStat('sangFroid', 1); }
      } else {
        bus.emit('cache:sort', { id: def.id, position: ici() });
        quitter();
      }
      return succes;
    },
    ouvrirVu() { bus.emit('cache:resultat', { id: def.id, succes: false, mode: 'vu' }); },
    forcerJet(valeur) { jetForce = valeur; },

    init() {
      bus.on('niveau:charger', () => {
        def = null; jetForce = null;
        alea = contexte.alea.deriver(`fouille:${etat.niveau}:${etat.essai}`);
      });
    },
    update(dt) {
      const { cache: c } = etat, { joueur, philippe } = contexte;
      if (!c || (c.phase !== 'entre' && c.phase !== 'sort')) return;
      if (c.phase === 'entre' && philippe.voitJoueur) c.vuEntrer = true;
      const total = c.phase === 'entre' ? R.entree : R.sortie;
      minuteur -= dt;
      const t = Math.min(1, 1 - minuteur / total), { dedans, sortie, position, yaw } = def;
      const avance = R.avance / (Math.hypot(sortie[0] - position[0], sortie[1] - position[2]) || 1);
      const fenteX = position[0] + (sortie[0] - position[0]) * avance, fenteZ = position[2] + (sortie[1] - position[2]) * avance;
      if (c.phase === 'entre') {
        joueur.position.x = deX + (dedans[0] - deX) * t; joueur.position.z = deZ + (dedans[1] - deZ) * t;
        cache.oeil.x = deX + (fenteX - deX) * t; cache.oeil.z = deZ + (fenteZ - deZ) * t;
        joueur.yaw = deYaw + Math.atan2(Math.sin(yaw - deYaw), Math.cos(yaw - deYaw)) * t;
        joueur.pitch *= 1 - t;
        if (t >= 1) { c.phase = 'dedans'; joueur.yaw = yaw; }
      } else {
        joueur.position.x = deX + (sortie[0] - deX) * t; joueur.position.z = deZ + (sortie[1] - deZ) * t;
        cache.oeil.x = fenteX + (sortie[0] - fenteX) * t; cache.oeil.z = fenteZ + (sortie[1] - fenteZ) * t;
        if (t >= 1) quitter();
      }
    },
  };

  function preparer(duree) {
    const { position, yaw } = contexte.joueur;
    minuteur = duree; deX = position.x; deZ = position.z; deYaw = yaw;
    cache.oeil.x = position.x; cache.oeil.z = position.z;
  }
  const ici = () => ({ x: def.position[0], y: def.position[1], z: def.position[2] });

  function quitter() { // la sortie peut être encombrée : les collisions poussent à côté
    const { joueur } = contexte;
    etat.cache = null;
    joueur.teleporter(def.sortie[0], def.sortie[1], def.yaw);
    contexte.collisions.deplacer(joueur.position, 0, 0, REGLAGES.joueur.rayon);
  }

  return cache;
}

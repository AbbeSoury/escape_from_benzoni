// Collisions en deux dimensions (cercle contre boîtes) et lignes de vue en trois.
// Une boîte s'écrit [x0, y0, z0, x1, y1, z1].
import { REGLAGES } from './constantes.js';

const PAS_MAX = 0.12; // m, plus court que le rayon : aucune boîte ne peut être sautée

export function creerCollisions(contexte) {
  const { bus } = contexte;
  let donnees = contexte.donnees; // relu à chaque niveau
  const boites = []; // ce qui arrête les corps, reconstruit quand un mobile change
  const vues = []; // ce qui arrête les regards : les filets n'en font pas partie
  let mobiles = {};

  function reconstruire() {
    boites.length = vues.length = 0;
    for (const { boite } of donnees.murs) { boites.push(boite); vues.push(boite); }
    for (const { boite, vue } of donnees.obstacles) { boites.push(boite); if (vue !== false) vues.push(boite); }
    for (const id in mobiles) {
      const m = mobiles[id], etats = donnees.mobiles[id].etats;
      // Pendant le mouvement, l'ancienne place reste solide et la nouvelle est réservée.
      if (m.de && etats[m.de].boite) { boites.push(etats[m.de].boite); vues.push(etats[m.de].boite); }
      if (etats[m.etat].boite) { boites.push(etats[m.etat].boite); vues.push(etats[m.etat].boite); }
    }
  }

  function toucheBoite(b, x, z, rayon) {
    const dx = x - Math.max(b[0], Math.min(x, b[3]));
    const dz = z - Math.max(b[2], Math.min(z, b[5]));
    return dx * dx + dz * dz < rayon * rayon;
  }

  function cercleLibre(x, z, rayon) {
    for (let i = 0; i < boites.length; i++) if (toucheBoite(boites[i], x, z, rayon)) return false;
    return true;
  }

  const p = { x: 0, z: 0 };
  function repousser(rayon) { // sort p des boîtes, en glissant le long
    for (let tour = 0; tour < 4; tour++) {
      let touche = false;
      for (let i = 0; i < boites.length; i++) {
        const b = boites[i];
        const px = Math.max(b[0], Math.min(p.x, b[3])), pz = Math.max(b[2], Math.min(p.z, b[5]));
        const dx = p.x - px, dz = p.z - pz, d2 = dx * dx + dz * dz;
        if (d2 >= rayon * rayon - 1e-9) continue;
        touche = true;
        if (d2 > 1e-12) {
          const k = rayon / Math.sqrt(d2);
          p.x = px + dx * k; p.z = pz + dz * k;
        } else { // centre dans la boîte : sortie par le côté le plus proche
          const o = p.x - b[0], e = b[3] - p.x, n = p.z - b[2], s = b[5] - p.z, m = Math.min(o, e, n, s);
          if (m === o) p.x = b[0] - rayon; else if (m === e) p.x = b[3] + rayon;
          else if (m === n) p.z = b[2] - rayon; else p.z = b[5] + rayon;
        }
      }
      if (!touche) return true;
    }
    return cercleLibre(p.x, p.z, rayon - 1e-4);
  }

  // Déplace pos ({x, z}) sur place, renvoie la distance réellement parcourue.
  function deplacer(pos, dx, dz, rayon) {
    const x0 = pos.x, z0 = pos.z;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / PAS_MAX));
    for (let i = 0; i < n; i++) {
      p.x = pos.x + dx / n; p.z = pos.z + dz / n;
      if (!repousser(rayon)) break; // coin trop serré : on reste où l'on est
      pos.x = p.x; pos.z = p.z;
    }
    return Math.hypot(pos.x - x0, pos.z - z0);
  }

  // Segment a → b ({x, y, z}) sans boîte entre les deux. margeCible : ignore les
  // boîtes qui contiennent b ou en sont à moins de cette distance.
  function ligneLibre(a, b, margeCible = 0) {
    const ay = a.y === undefined ? 1 : a.y, by = b.y === undefined ? 1 : b.y;
    for (let i = 0; i < vues.length; i++) {
      const c = vues[i];
      if (margeCible > 0
        && b.x > c[0] - margeCible && b.x < c[3] + margeCible
        && by > c[1] - margeCible && by < c[4] + margeCible
        && b.z > c[2] - margeCible && b.z < c[5] + margeCible) continue;
      if (fractionTouchee(c, a.x, ay, a.z, b.x - a.x, by - ay, b.z - a.z) <= 1) return false;
    }
    return true;
  }

  // Fraction du segment où il entre dans la boîte, ou Infinity.
  function fractionTouchee(c, ax, ay, az, dx, dy, dz) {
    let t0 = 0, t1 = 1;
    for (let axe = 0; axe < 3; axe++) {
      const o = axe === 0 ? ax : axe === 1 ? ay : az;
      const d = axe === 0 ? dx : axe === 1 ? dy : dz;
      const bas = c[axe], haut = c[axe + 3];
      if (Math.abs(d) < 1e-9) { if (o < bas || o > haut) return Infinity; continue; }
      let e = (bas - o) / d, s = (haut - o) / d;
      if (e > s) { const t = e; e = s; s = t; }
      if (e > t0) t0 = e;
      if (s < t1) t1 = s;
      if (t0 > t1) return Infinity;
    }
    return t0;
  }

  // Distance libre dans une direction horizontale, à la hauteur y.
  function distanceLibre(x, y, z, dirX, dirZ, max) {
    let t = 1;
    for (let i = 0; i < boites.length; i++) {
      const f = fractionTouchee(boites[i], x, y, z, dirX * max, 0, dirZ * max);
      if (f < t) t = f;
    }
    return t * max;
  }

  // Couloir de demi-largeur `rayon` entre deux points au sol.
  function passageLibre(ax, az, bx, bz, rayon) {
    const dx = bx - ax, dz = bz - az, d2 = dx * dx + dz * dz;
    for (let i = 0; i < boites.length; i++) {
      if (distanceSegmentBoite2(boites[i], ax, az, dx, dz, d2) < rayon * rayon - 1e-9) return false;
    }
    return true;
  }

  function distanceSegmentBoite2(b, ax, az, dx, dz, d2) {
    // Le segment traverse-t-il la boîte ? Sinon le minimum est à une extrémité ou à un coin.
    if (fractionTouchee2(b, ax, az, dx, dz)) return 0;
    let min = Math.min(pointBoite2(b, ax, az), pointBoite2(b, ax + dx, az + dz));
    if (d2 > 0) for (let i = 0; i < 4; i++) {
      const cx = i & 1 ? b[3] : b[0], cz = i & 2 ? b[5] : b[2];
      const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / d2));
      const ex = ax + dx * t - cx, ez = az + dz * t - cz;
      min = Math.min(min, ex * ex + ez * ez);
    }
    return min;
  }
  function pointBoite2(b, x, z) {
    const dx = x - Math.max(b[0], Math.min(x, b[3])), dz = z - Math.max(b[2], Math.min(z, b[5]));
    return dx * dx + dz * dz;
  }
  function fractionTouchee2(b, ax, az, dx, dz) {
    return fractionTouchee(b, ax, b[1], az, dx, 0, dz) <= 1;
  }

  function personnageTouche(boite) {
    const { joueur, philippe } = contexte;
    if (joueur && toucheBoite(boite, joueur.position.x, joueur.position.z, REGLAGES.joueur.rayon)) return true;
    return !!philippe && philippe.etat !== 'absent'
      && toucheBoite(boite, philippe.position.x, philippe.position.z, REGLAGES.philippe.rayon);
  }

  function peutDefinir(id, etat) {
    const m = mobiles[id], vers = donnees.mobiles[id]?.etats[etat];
    if (!m || !vers || m.de) return false;
    return m.etat === etat || !vers.boite || !personnageTouche(vers.boite);
  }

  function definirObstacle(id, etat, duree = donnees.mobiles[id]?.duree) {
    if (!peutDefinir(id, etat)) return false;
    const m = mobiles[id];
    if (m.etat === etat) return true;
    m.de = duree > 0 ? m.etat : null;
    m.etat = etat;
    m.restant = duree;
    reconstruire();
    bus.emit('obstacle:etat', { id, etat, duree });
    return true;
  }

  function lienOuvert(a, b) {
    for (const id in mobiles) {
      const liens = donnees.mobiles[id].etats[mobiles[id].etat].liens;
      for (let i = 0; i < liens.length; i++) {
        const l = liens[i];
        if ((l[0] === a && l[1] === b) || (l[0] === b && l[1] === a)) return false;
      }
    }
    return true;
  }

  // Zone de données ({ id, nom, sol, … }) au point donné, seuils de porte compris, ou null.
  function zoneEn(x, z) {
    const { zones } = donnees;
    let proche = null, min = 0.2 * 0.2;
    for (let i = 0; i < zones.length; i++) {
      const r = zones[i].rect;
      const dx = x - Math.max(r[0], Math.min(x, r[2])), dz = z - Math.max(r[1], Math.min(z, r[3]));
      const d = dx * dx + dz * dz;
      if (d === 0) return zones[i];
      if (d < min) { min = d; proche = zones[i]; }
    }
    return proche;
  }

  function reinitialiser() {
    donnees = contexte.donnees;
    mobiles = {};
    for (const id in donnees.mobiles) mobiles[id] = { etat: donnees.mobiles[id].depart, de: null, restant: 0 };
    reconstruire();
  }

  return {
    boites, deplacer, ligneLibre, cercleLibre, distanceLibre, passageLibre,
    definirObstacle, peutDefinir, lienOuvert, zoneEn,
    etatObstacle(id) { return mobiles[id]?.etat; },
    enMouvement(id) { return !!mobiles[id]?.de; },
    init() { bus.on('niveau:charger', reinitialiser); },
    update(dt) {
      for (const id in mobiles) {
        const m = mobiles[id];
        if (!m.de) continue;
        m.restant -= dt;
        if (m.restant <= 0) { m.de = null; reconstruire(); }
      }
    },
  };
}

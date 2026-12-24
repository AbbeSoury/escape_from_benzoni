// Lumières par zone et vapeurs (v1-commun, C5 et C7). Une coupure passagère se superpose
// à l'état durable de la zone, et s'efface sans le perdre.
import { REGLAGES } from './constantes.js';

const R = REGLAGES.lumiere;

export function creerLumieres(contexte) {
  const { bus, etat, collisions } = contexte;
  let base = {}, coupures = []; // [{ zones, etat, reste, cause }], la dernière l'emporte
  let general = false; // câble principal sectionné : plus rien ne se rallume
  let jet = null; // vapeur passagère d'un incident
  const point = { x: 0, y: 1.4, z: 0 }, source = { x: 0, y: 0, z: 0 };

  function reinitialiser() {
    base = { ...etat.lumieres };
    coupures = []; general = false; jet = null;
  }

  function calculer(zone) {
    let valeur = base[zone];
    for (const c of coupures) if (c.zones.includes(zone)) valeur = c.etat;
    return valeur;
  }

  function appliquer(cause, duree) { // n'annonce que ce qui change, en une fois si tout l'étage suit
    const zones = Object.keys(base), changees = [];
    for (const zone of zones) {
      const valeur = calculer(zone);
      if (valeur !== etat.lumieres[zone]) { etat.lumieres[zone] = valeur; changees.push(zone); }
    }
    const premier = etat.lumieres[zones[0]];
    if (changees.length > 1 && zones.every((zone) => etat.lumieres[zone] === premier)) {
      bus.emit('lumiere:change', { zone: '*', etat: premier, cause, duree });
    } else for (const zone of changees) bus.emit('lumiere:change', { zone, etat: etat.lumieres[zone], cause, duree });
  }

  const lumiere = {
    // zone : identifiant ou '*'. Avec une durée, l'état précédent revient ensuite.
    definir(zone, valeur, duree = null, cause = 'jeu') {
      if (general) return;
      const zones = zone === '*' ? Object.keys(base) : [zone];
      if (duree) coupures.push({ zones, etat: valeur, reste: duree, cause });
      else {
        for (const z of zones) base[z] = valeur;
        for (const c of coupures) c.zones = c.zones.filter((z) => !zones.includes(z));
        coupures = coupures.filter((c) => c.zones.length);
        if (zone === '*' && valeur === 0) general = true;
      }
      appliquer(cause, duree);
    },

    definirVapeur(id, active) {
      if (etat.vapeurs[id] === active) return;
      etat.vapeurs[id] = active;
      bus.emit('vapeur:change', { id, active });
    },
    jetVapeur(position, duree) {
      const { x, z } = position;
      jet = duree > 0 ? { rect: [x - R.demiJet, z - R.demiJet, x + R.demiJet, z + R.demiJet], portee: R.porteeJet, reste: duree } : null;
    },

    // 0 à 1 : zone à l'état 2, ou îlot actif à portée, dégressif sur le dernier mètre.
    en(x, z) {
      const zone = collisions.zoneEn(x, z);
      if (zone && etat.lumieres[zone.id] === 2) return 1;
      const { ilots } = contexte.donnees;
      let max = 0;
      for (let i = 0; i < ilots.length; i++) {
        const ilot = ilots[i], p = ilot.position;
        if (!(etat.lumieres[ilot.zone] >= 1)) continue;
        const valeur = Math.min(1, (ilot.rayon - Math.hypot(p[0] - x, p[2] - z)) / R.bord);
        if (valeur <= max) continue;
        if (ilot.zone !== zone?.id) { // une veilleuse n'éclaire pas à travers un mur
          source.x = p[0]; source.y = p[1]; source.z = p[2]; point.x = x; point.z = z;
          if (!collisions.ligneLibre(point, source, 0.1)) continue;
        }
        max = valeur;
      }
      return max;
    },

    // Portée de vue la plus courte des vapeurs traversées, ou Infinity.
    porteeVapeur(a, b) {
      let portee = Infinity;
      const { vapeurs } = contexte.donnees;
      for (let i = 0; i < vapeurs.length; i++) {
        if (etat.vapeurs[vapeurs[i].id] && traverse(vapeurs[i].rect, a, b)) portee = Math.min(portee, vapeurs[i].portee);
      }
      if (jet && traverse(jet.rect, a, b)) portee = Math.min(portee, jet.portee);
      return portee;
    },

    init() { bus.on('niveau:charger', reinitialiser); },
    update(dt) {
      if (jet && (jet.reste -= dt) <= 0) jet = null;
      for (let i = coupures.length - 1; i >= 0; i--) {
        const c = coupures[i];
        if ((c.reste -= dt) > 0) continue;
        coupures.splice(i, 1);
        appliquer(c.cause, null);
      }
    },
  };
  return lumiere;
}

function traverse(r, a, b) { // segment a-b contre rectangle [x0, z0, x1, z1]
  let t0 = 0, t1 = 1;
  for (let axe = 0; axe < 2; axe++) {
    const o = axe ? a.z : a.x, d = axe ? b.z - a.z : b.x - a.x, bas = r[axe], haut = r[axe + 2];
    if (Math.abs(d) < 1e-9) { if (o < bas || o > haut) return false; continue; }
    const e = (bas - o) / d, s = (haut - o) / d;
    t0 = Math.max(t0, Math.min(e, s)); t1 = Math.min(t1, Math.max(e, s));
    if (t0 > t1) return false;
  }
  return true;
}

// Pilote injecté dans la page. Il décide des touches ; la recette les enfonce avec le vrai clavier,
// equite.cjs les simule pour jouer beaucoup de parties. Seule la souris est toujours simulée.
(() => {
  // Étapes de chaque solution. mode : E, tenir, lire, code, aller, attendre. fait : expression sur e (l'état) et m(mobile).
  const O = (id) => ({ id, mode: 'E', fait: `e.retires.includes('${id}') || e.objets.includes('${id}')` });
  const T = (id, drapeau) => ({ id, mode: 'tenir', fait: `e.drapeaux['${drapeau}']` });
  const VA = (x, z) => ({ mode: 'aller', p: [x, z], fait: 'false' });
  const SORTIE = { mode: 'sortir', fait: 'false' };
  const LEURRE = [
    { id: 'interphone', mode: 'tenir', fait: 'false', une: true }, VA(17.5, 7.4), VA(12.8, 9.6), VA(12.8, 12.1), VA(7.2, 14.8), VA(3.3, 17.25),
  ];
  // Rez-de-chaussée : le standard de la loge l'envoie à la buvette ; on revient par le club-house, à couvert.
  const APPEL = [{ id: 'standard', mode: 'tenir', fait: 'false', une: true }, VA(4.4, 13.2), VA(5.3, 17.3)];
  const BADGE = { id: 'badge-double', mode: 'E', fait: "e.objets.includes('badge') || e.objets.includes('badge-double')" }; // le vrai badge en dispense
  const PORTE = [O('cle-rideau'), BADGE, T('tableau-rideau', 'rideau-arme'), T('lecteur', 'rideau'), { mode: 'attendre', fait: "m('porte-hall') === 'ouverte'" }, ...APPEL, SORTIE];
  const SOLUTIONS = {
    prologue: [{ id: 'fiche-coach', mode: 'lire', fait: 'e.drapeaux.fiche' }, T('armoire', 'armoire'), { mode: 'attendre', fait: "m('armoire') === 'ouverte'" }, { id: 'carnet', mode: 'lire', fait: 'e.drapeaux.carnet' },
      { id: 'magneto', mode: 'E', fait: 'e.drapeaux.bande' }, { mode: 'attendre', fait: "m('porte-terrain') === 'ouverte'" }, SORTIE],
    'grande-porte': PORTE,
    'temps-libre': [T('chronometre', 'chrono'), ...PORTE], // troisième fin
    parking: [O('pied-de-biche'), O('telecommande'), T('porte-quai', 'quai'), T('portail', 'portail'), { mode: 'attendre', fait: "m('portail') === 'ouverte'" }, ...APPEL, VA(16.9, 17.6), VA(24, 16.8), SORTIE],
    courant: [O('pince'), O('fusible'), O('fusible-2'), T('disjoncteur', 'courant'), T('coffret-gradins', 'coffret-gradins'), T('coffret-couloir', 'coffret-couloir'),
      T('porte', 'chaine'), { id: 'porte', mode: 'E', fait: 'e.drapeaux.porte' }, { mode: 'attendre', fait: "m('porte-coupe-feu') === 'ouverte'" }, SORTIE],
    manivelle: [O('pince'), O('manivelle'), O('embout'), { id: 'etau', mode: 'tenir', fait: "e.objets.includes('manivelle-montee')" },
      T('porte', 'chaine'), T('porte', 'porte'), { mode: 'attendre', fait: "m('porte-coupe-feu') === 'ouverte'" }, SORTIE],
    escalier: [{ id: 'note-gardien', mode: 'lire', fait: 'e.drapeaux.note' }, O('burette'), T('vanne', 'vanne'),
      { id: 'casier-14', mode: 'code', saisi: '314', fait: "e.drapeaux['casier-14']" }, { id: 'cuve', mode: 'tenir', fait: "e.moteurs.trempage !== undefined" },
      { mode: 'attendre', fait: 'e.drapeaux.trempee' }, { id: 'cuve', mode: 'E', fait: "e.drapeaux['cle-reprise']" }, T('porte-escalier', 'porte'),
      { mode: 'attendre', fait: "m('porte-escalier') === 'ouverte'" }, SORTIE],
    ascenseur: [{ id: 'note-gardien', mode: 'lire', fait: 'e.drapeaux.note' }, { id: 'casier-14', mode: 'code', saisi: '314', fait: "e.drapeaux['casier-14']" }, O('courroie'),
      T('treuil', 'treuil'), T('relais', 'relais'), { id: 'ascenseur', mode: 'E', fait: 'e.drapeaux.porte' },
      { mode: 'attendre', fait: "m('porte-ascenseur') === 'ouverte'" }, SORTIE],
    clavier: [O('fusible-alarme'), O('plan-evacuation'), T('armoire-elec', 'clavier'), T('boitier-alarme', 'alarme'),
      { id: 'clavier', mode: 'code', saisi: '1978', fait: 'e.drapeaux.verrou' }, VA(27.8, 4.7), { mode: 'attendre', fait: "m('porte-sortie') === 'ouverte'" }, ...LEURRE, SORTIE],
    noir: [O('cisaille'), O('gants'), T('armoire-elec', 'noir'), T('batterie', 'batterie'), ...LEURRE, T('porte-sortie', 'poussee'),
      { mode: 'attendre', fait: "m('porte-sortie') === 'ouverte'" }, SORTIE],
  };
  const DE = { courant: -3, manivelle: -3, escalier: -2, ascenseur: -2, clavier: -1, noir: -1, 'grande-porte': 0, parking: 0 };
  const SORTIES = { prologue: [12.8, 9.4], ascenseur: [-1.6, 23.45], escalier: [37.2, 26.8], courant: [47.8, 29], manivelle: [47.8, 29], clavier: [-2, 19.4], noir: [-2, 19.4], 'grande-porte': [16.5, 22], 'temps-libre': [16.5, 22], parking: [36.5, 16.7] };

  const lieu = (id) => { // position visée d'une interaction
    const { donnees: d, etat: e, collisions: c } = __jeu;
    const i = d.interactions.find((x) => x.id === id);
    if (i) return i.position || i.positions[c.etatObstacle(i.mobile)];
    if (d.emplacements[id]) return d.emplacements[id].find((l) => l.id === e.emplacements[id]).position;
    return d.cachettes.find((x) => x.id === id)?.position;
  };
  function longueur(de, a) { // chemin à pied, coins coupés comme le ferait un joueur
    const c = __jeu.navigation.chemin(de, a, []); if (!c) return Infinity;
    let d = 0, p = de, i = 0;
    while (i < c.length) {
      let k = c.length - 1;
      while (k > i && !__jeu.collisions.passageLibre(p.x, p.z, c[k].x, c[k].z, 0.31)) k--;
      d += Math.hypot(c[k].x - p.x, c[k].z - p.z); p = c[k]; i = k + 1;
    }
    return d;
  }
  function poste(p, de, portee = 1.45) { // où se tenir pour viser p, au plus court
    const { collisions: c, navigation: nav } = __jeu, libres = [];
    for (const r of [portee, 1.1, 0.75, 0.5]) for (let a = 0; a < 24; a++) {
      const q = { x: p[0] + Math.cos(a * Math.PI / 12) * r, y: 1.6, z: p[2] + Math.sin(a * Math.PI / 12) * r };
      if (c.cercleLibre(q.x, q.z, 0.34) && c.zoneEn(q.x, q.z) && c.ligneLibre(q, { x: p[0], y: p[1], z: p[2] }, 0.1)) libres.push(q);
    }
    if (!libres.length) return null;
    const ch = nav.chemin(de, libres[0], []) || []; // le dernier point de passage d'où il est en vue
    let n = de; for (const x of ch.slice(0, -1)) n = x;
    if (c.passageLibre(de.x, de.z, libres[0].x, libres[0].z, 0.31)) n = de;
    let choix = null, min = Infinity;
    for (const q of libres) {
      const d = Math.hypot(q.x - n.x, q.z - n.z) + (c.passageLibre(n.x, n.z, q.x, q.z, 0.31) ? 0 : 20);
      if (d < min) { min = d; choix = q; }
    }
    return choix;
  }

  // Durée du meilleur ordre possible en marchant, sans Philippe ni événement (C9).
  function tempsMinimal(solution) {
    const { donnees: d, joueur } = __jeu, memo = {};
    const N = { // tâche : [lieu, durée, prérequis]
      courant: { p: ['pince', 0], f: ['fusible', 0], g: ['fusible-2', 0], d: ['disjoncteur', 4, 'fg'], a: ['coffret-gradins', 5, 'd'], b: ['coffret-couloir', 5, 'd'], c: ['porte', 10, 'p'], z: ['porte', d.moteurs.porte?.duree, 'abc'] },
      manivelle: { p: ['pince', 0], m: ['manivelle', 0], e: ['embout', 0], t: ['etau', 12, 'me'], z: ['porte', 70 + 3, 'pt'] },
      escalier: { c: ['casier-14', 0], b: ['burette', 0], v: ['vanne', 8], t: ['cuve', 6 + (d.moteurs.trempage?.duree || 0), 'cbv'], z: ['porte-escalier', 36 + 2, 't'] },
      ascenseur: { c: ['casier-14', 0], k: ['courroie', 0], t: ['treuil', 10, 'k'], r: ['relais', 8, 't'], z: ['ascenseur', (d.moteurs.ascenseur?.duree || 0) + 2, 'cr'] },
      clavier: { f: ['fusible-alarme', 0], e: ['armoire-elec', 8, 'f'], a: ['boitier-alarme', 12, 'e'], z: ['clavier', 0, 'a'] },
      'grande-porte': { k: ['cle-rideau', 0], b: ['badge-double', 0], t: ['tableau-rideau', 12, 'k'], z: ['lecteur', 10 + 2 + d.moteurs.rideau?.duree, 'bt'] },
      parking: { p: ['pied-de-biche', 0], c: ['telecommande', 0], q: ['porte-quai', 16, 'p'], z: ['portail', 3 + 2 + d.moteurs.portail?.duree, 'cq'] },
      noir: { c: ['cisaille', 0], g: ['gants', 0], e: ['armoire-elec', 15, 'cg'], b: ['batterie', 20, 'e'], z: ['porte-sortie', 12 + 1, 'b'] },
    }[solution];
    if (solution === 'parking') for (const id of ['porte-quai', 'porte-parking']) __jeu.collisions.definirObstacle(id, 'ouverte'); // le portail n'est visé qu'après
    const cle = Object.keys(N);
    let mieux = Infinity, ordre = '';
    const ou = {}; for (const k of cle) ou[k] = N[k][0];
    const aller = (de, k) => { const c = `${de.x.toFixed(1)},${de.z.toFixed(1)}>${k}`; return memo[c] ??= (() => { const q = poste(lieu(ou[k]), de, 1.7); return [longueur(de, q), q]; })(); };
    (function pas(de, faits, t) {
      if (t >= mieux) return;
      if (faits.length === cle.length) { mieux = t; ordre = faits; return; }
      for (const k of cle) {
        if (faits.includes(k) || [...(N[k][2] || '')].some((x) => !faits.includes(x))) continue;
        const [l, q] = aller(de, k);
        pas(q, faits + k, t + l / 2.4 + N[k][1]);
      }
    })({ x: joueur.position.x, z: joueur.position.z }, '', 0);
    return { temps: mieux, ordre: [...ordre].map((k) => ou[k]) };
  }

  // Le pilote. prudent : ce qu'un joueur perçoit (lampe qui faiblit, pas, vue) lui dicte d'éteindre, de se cacher, de contourner.
  // cherche : il ne connaît pas les emplacements et fouille tous les lieux possibles.
  function creer({ solution, prudent = false, cherche = false, vite = false, reaction = 0.35, alea = Math.random, depuis = null }) {
    const J = __jeu, { joueur: j, philippe: f, navigation: nav, collisions: col, etat: e, dialogues, objectifs } = J;
    const m = (id) => (col.enMouvement(id) ? 'mouvement' : col.etatObstacle(id));
    let etapes = SOLUTIONS[solution].map((x) => ({ ...x, test: new Function('e', 'm', `return ${x.fait}`) }));
    if (depuis) etapes = etapes.slice(etapes.findIndex((x) => x.id === depuis));
    if (cherche) { // chaque objet à trouver : ses deux lieux, dans le désordre
      const lieux = [];
      for (const s of etapes) if (s.mode === 'E' && J.donnees.emplacements[s.id]) for (const l of J.donnees.emplacements[s.id]) lieux.push({ ...s, visite: l.position, id: s.id, vraie: l.id === e.emplacements[s.id] });
      for (let i = lieux.length - 1; i > 0; i--) { const k = Math.floor(alea() * (i + 1)); [lieux[i], lieux[k]] = [lieux[k], lieux[i]]; }
      const reste = etapes.filter((s) => !(s.mode === 'E' && J.donnees.emplacements[s.id]));
      const note = reste.findIndex((s) => s.mode === 'lire');
      etapes = (note === 0 ? [reste.shift()] : []).concat(lieux, reste);
    }
    let n = 0, but = null, debutE = -1, tempsPas = -1, tE = -9, attente = 0, dernierD = Infinity, fuiteBut = null, fuiteT = -9, poursuiteT = -1, sansVoir = 0, dansCache = 0, dernier = e.temps, patience = 0, stagne = 0, px = 0, pz = 0;
    const bilan = { fuites: 0, caches: 0, faces: 0, evts: 0, choix: [], tAlerte: -1, tPoursuite: -1, faceDansPoursuite: false, bloque: null };
    let evitait = false, dernierEtat = '';

    const tourner = (p) => {
      const o = j.position, dx = p.x - o.x, dz = p.z - o.z;
      let k = Math.atan2(-dx, -dz) - j.yaw; k = Math.atan2(Math.sin(k), Math.cos(k));
      const y = p.y === undefined ? 0 : Math.atan2(p.y - o.y, Math.hypot(dx, dz));
      window.__souris(-k / 0.0022, -(y - j.pitch) / 0.0022);
    };
    function marcher(b, allure, faire) { // vrai une fois arrivé
      const o = j.position;
      if (Math.hypot(b.x - o.x, b.z - o.z) < 0.16) return true;
      const c = nav.chemin(o, b, []); if (!c) { bilan.bloque = bilan.bloque || `pas de chemin vers ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`; return false; }
      let q = c[0];
      for (const r of c) if (Math.hypot(r.x - o.x, r.z - o.z) > 0.3) { q = r; break; }
      tourner(q); faire.tenues.push('KeyW'); if (allure === 'sprint') faire.tenues.push('ShiftLeft');
      return false;
    }
    const accroupir = (oui, faire) => { if (j.accroupi !== oui) faire.appuis.push('KeyC'); };
    const lampe = (oui, faire) => { if (e.torche.allumee !== oui && e.torche.panne <= 0 && !e.cache) faire.appuis.push('KeyT'); };
    const vue = () => f.etat !== 'absent' && col.ligneLibre({ x: j.position.x, y: j.position.y, z: j.position.z }, { x: f.position.x, y: 1.6, z: f.position.z });

    function coupe(b) { // il se rapproche en allant vers b
      const c = nav.chemin(j.position, b, [])?.[0]; if (!c) return true;
      const l = Math.hypot(c.x - j.position.x, c.z - j.position.z) || 1, F = f.position, x = j.position.x + (c.x - j.position.x) / l * Math.min(2, l), z = j.position.z + (c.z - j.position.z) / l * Math.min(2, l);
      return f.distanceJoueur() < 8 && Math.hypot(x - F.x, z - F.z) < f.distanceJoueur() - 1;
    }
    function choisirFuite(poursuivi) {
      let mieux = -Infinity, b = null; const F = f.position, o = j.position;
      const vF = poursuivi ? 3.5 : 2, vJ = poursuivi ? 4.2 : 2.4;
      for (const q of nav.points) {
        const c = nav.chemin(o, q, []); if (!c) continue;
        let x = o.x, z = o.z, d = 0, marge = Infinity;
        for (const r of c) { const l = Math.hypot(r.x - x, r.z - z); for (let s = 0.5; s <= 1; s += 0.5) marge = Math.min(marge, Math.hypot(x + (r.x - x) * s - F.x, z + (r.z - z) * s - F.z) - (d + l * s) * vF / vJ); d += l; x = r.x; z = r.z; }
        const cache = !col.ligneLibre({ x: q.x, y: 1.4, z: q.z }, { x: F.x, y: 1.6, z: F.z });
        const note = marge + (cache ? 4 : 0) + Math.min(d, 14) * 0.5;
        if (d > 3 && note > mieux) { mieux = note; b = { x: q.x, z: q.z }; }
      }
      return b;
    }
    let cacheT = -9;
    function cachetteProche(max) {
      if (e.temps - cacheT < 0.4) return null;
      cacheT = e.temps;
      let choix = null, min = max;
      for (const c of J.donnees.cachettes) {
        if (Math.hypot(c.position[0] - j.position.x, c.position[2] - j.position.z) > max) continue;
        const q = poste(c.position, j.position, 1.4); if (!q) continue;
        const d = longueur(j.position, q);
        if (d < min) { min = d; choix = { id: c.id, q, p: c.position, d }; }
      }
      return choix;
    }
    function seCacher(c, allure, faire) {
      if (!marcher(c.q, allure, faire)) return;
      tourner({ x: c.p[0], y: c.p[1], z: c.p[2] });
      if (objectifs.cible?.id === c.id && e.temps - tE > 0.4) { faire.appuis.push('KeyE'); tE = e.temps; bilan.caches++; dansCache = 0; }
    }
    let cacheVisee = null;

    // Renvoie { tenues, appuis, fini }.
    function decider() {
      const faire = { tenues: [], appuis: [], fini: false }, dt = Math.max(0, e.temps - dernier); dernier = e.temps;
      if (e.phase !== 'jeu') { faire.fini = true; return faire; }
      const D = f.distanceJoueur(), enVue = vue();
      const conscient = f.etat !== 'absent' && (D <= 14 || (enVue && D < 25));
      if (f.etat === 'poursuite') { if (poursuiteT < 0 || dernierEtat !== 'poursuite') { poursuiteT = e.temps; bilan.fuites++; bilan.tPoursuite = e.temps; bilan.faceDansPoursuite = dernierEtat === 'face'; fuiteT = -9; } } else if (f.etat !== 'face') poursuiteT = -1;
      dernierEtat = f.etat;
      if (conscient) { if (bilan.tAlerte < 0) bilan.tAlerte = e.temps; } else bilan.tAlerte = -1;
      const d = dialogues.courant;
      if (d) {
        if (d.type === 'face') bilan.faceDansPoursuite = true;
        if (d.phase === 'choix' && d.duree - d.restant > 1.5) {
          const v = d.choix.map((c) => (c.actif ? c.chance : -1)), i = v.indexOf(Math.max(...v));
          faire.appuis.push(`Digit${i + 1}`); bilan.choix.push(`${d.id}:${i + 1}(${v[i]})`); bilan[d.type === 'face' ? 'faces' : 'evts']++;
        }
        return faire;
      }
      const s = objectifs.saisie;
      if (s) {
        if (prudent && (f.etat === 'poursuite' || (conscient && D < 8))) { if (e.temps - tE > 0.3) { faire.appuis.push('KeyE'); tE = e.temps; } return faire; }
        if (s.type === 'lecture') { if (e.temps - tE > 1) { faire.appuis.push('KeyE'); tE = e.temps; } }
        else faire.appuis.push(`Digit${etapes[n].saisi[s.saisi.length]}`);
        return faire;
      }
      if (e.cache) {
        dansCache += dt; if (dansCache > 30 && D < 2) bilan.campe = true; const eloigne = D > dernierD + 0.005; dernierD = D;
        const auPoste = f.enGarde && f.etat === 'ronde'; // il ne bouge plus : c'est le moment
        attente = eloigne || auPoste || D > 13 ? attente + dt : 0;
        const pret = etapes[n].mode !== 'attendre' || etapes[n].test(e, m);
        if (e.cache.phase === 'dedans' && pret && f.etat !== 'poursuite' && ((D > 13 && attente > 1) || ((D > 8 || auPoste) && attente > 2.5) || (dansCache > 30 && D > 6) || dansCache > 45) && e.temps - tE > 0.5) { faire.appuis.push('KeyE'); tE = e.temps; attente = 0; }
        return faire;
      }
      // ---- danger
      if (prudent && f.etat !== 'absent') {
        if (enVue) sansVoir = 0; else sansVoir += dt;
        if (f.etat === 'poursuite' && e.temps - poursuiteT > reaction) {
          accroupir(false, faire); lampe(false, faire); evitait = true;
          if (sansVoir > 1.6 && D > 4) { cacheVisee ??= cachetteProche(6); if (cacheVisee) { seCacher(cacheVisee, 'sprint', faire); return faire; } } else cacheVisee = null;
          // Il garde son cap, sauf si Philippe le lui coupe.
          if (!fuiteBut || Math.hypot(fuiteBut.x - j.position.x, fuiteBut.z - j.position.z) < 0.5 || (e.temps - fuiteT > 0.5 && coupe(fuiteBut))) { fuiteBut = choisirFuite(true); fuiteT = e.temps; }
          if (fuiteBut) marcher(fuiteBut, 'sprint', faire);
          return faire;
        }
        const garde = f.enGarde && f.etat === 'ronde';
        const seuil = garde ? (enVue ? 7 : 2.5) : Math.max(5, 9.5 - patience * 0.1);
        if (f.etat !== 'etourdi' && !f.distrait && conscient && (D < seuil || (evitait && D < seuil + 2.5)) && f.etat !== 'poursuite') {
          evitait = true; patience += dt;
          lampe(false, faire);
          cacheVisee ??= cachetteProche(Math.min(7, D * 0.8));
          if (cacheVisee && !(enVue && D < 5)) { accroupir(false, faire); seCacher(cacheVisee, 'marche', faire); return faire; }
          cacheVisee = null;
          accroupir(D < 6.5 && !enVue, faire);
          if (!fuiteBut || (e.temps - fuiteT > 1 && coupe(fuiteBut))) { fuiteBut = choisirFuite(false); fuiteT = e.temps; }
          if (fuiteBut && marcher(fuiteBut, 'marche', faire)) fuiteBut = null;
          return faire;
        }
        evitait = false; cacheVisee = null; fuiteBut = null;
        if (D > 14) patience = Math.max(0, patience - dt * 0.5);
        accroupir(garde && D < 8, faire);
        if (conscient && D < 13) lampe(false, faire); else if (D > 15 || f.etat === 'etourdi') lampe(true, faire);
      }
      // ---- étape en cours
      while (n < etapes.length && etapes[n].test(e, m)) { n++; but = null; debutE = -1; tempsPas = e.temps; }
      const et = etapes[n];
      if (!et) { faire.fini = true; return faire; }
      if (tempsPas < 0) tempsPas = e.temps;
      const vif = vite || (prudent && e.temps - tempsPas > 0 && f.enAlerteForte);
      const allure = vif && j.souffle > 0.3 ? 'sprint' : 'marche';
      if (et.mode === 'aller') { if (marcher({ x: et.p[0], z: et.p[1] }, allure, faire)) { n++; but = null; } return faire; }
      if (et.mode === 'sortir') { const p = SORTIES[solution]; marcher({ x: p[0], z: p[1] }, prudent || vite ? 'sprint' : 'marche', faire); return faire; }
      if (et.mode === 'attendre') {
        if (!prudent || e.temps - tempsPas < 0.5) return faire;
        const c = cachetteProche(25); lampe(false, faire); if (c) { cacheVisee = null; seCacher(c, j.souffle > 0.3 ? 'sprint' : 'marche', faire); } return faire;
      }
      const p = et.visite || lieu(et.id);
      if (!but || stagne > 1.5) { but = poste(p, j.position, stagne > 1.5 ? 1.1 : 1.45); stagne = 0; if (!but) { bilan.bloque = `aucun poste pour ${et.id}`; faire.fini = true; return faire; } }
      if (debutE < 0 && !marcher(but, allure, faire)) {
        stagne = Math.hypot(j.position.x - px, j.position.z - pz) < 0.02 ? stagne + dt : 0; px = j.position.x; pz = j.position.z; return faire;
      }
      if (et.visite && !et.vraie) { n++; but = null; return faire; } // rien ici
      if (Math.hypot(but.x - j.position.x, but.z - j.position.z) > 0.6) { debutE = -1; return faire; }
      tourner({ x: p[0], y: p[1], z: p[2] });
      if (et.mode === 'tenir') {
        if (debutE < 0) { debutE = e.temps; return faire; }
        if (e.temps - debutE < 0.1) return faire; // relâché : la visée se met à jour
        faire.tenues.push('KeyE');
        if (e.temps - debutE > 0.8 && !objectifs.enAction) { faire.tenues.length = 0; debutE = -1; if (et.une) { n++; but = null; } }
        return faire;
      }
      if (objectifs.cible?.id === et.id && e.temps - tE > 0.5) {
        if (et.mode === 'code' && faire.appuis.length === 0) { faire.appuis.push('KeyE'); tE = e.temps; } else { faire.appuis.push('KeyE'); tE = e.temps; }
      } else if (debutE < 0) debutE = e.temps; else if (e.temps - debutE > 6) { bilan.bloque = `${et.id} ne se laisse pas viser`; faire.fini = true; }
      return faire;
    }
    return { decider, bilan, get etape() { return etapes[n] ? `${etapes[n].mode} ${etapes[n].id || etapes[n].p || ''}` : 'fin'; } };
  }

  // Fait passer le temps tant que les touches voulues ne changent pas. Renvoie la décision à appliquer.
  let pilote = null, tenues = '';
  window.__pilote = {
    SOLUTIONS, DE, lieu, poste, longueur, tempsMinimal,
    creer(o) { pilote = creer(o); tenues = ''; },
    get bilan() { return pilote.bilan; }, get etape() { return pilote.etape; },
    avancer(max = 2) {
      for (let t = 0; t < max; t += 0.05) {
        const d = pilote.decider(), cle = d.tenues.join();
        if (d.fini || d.appuis.length || cle !== tenues) { tenues = cle; return d; }
        __jeu.avancer(0.05);
      }
      return { tenues: tenues ? tenues.split(',') : [], appuis: [], fini: false };
    },
    // Partie complète d'un niveau, touches simulées par des événements clavier.
    async jouer(o, tempsMax = 600) {
      this.creer(o);
      const env = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
      const bas = new Set(), e = __jeu.etat, passages = [], fin = { };
      const off = [
        __jeu.bus.on('philippe:etat', (x) => passages.push([+e.temps.toFixed(2), x.de, x.vers, x.cause])),
        __jeu.bus.on('partie:gameover', (x) => { fin.cause = x.cause; }),
        __jeu.bus.on('niveau:termine', (x) => { fin.gagne = x.solution; fin.temps = x.temps; }),
        __jeu.bus.on('cache:resultat', (x) => { (fin.fouilles ??= []).push(`${x.mode}:${x.succes}`); }),
        __jeu.bus.on('incident:debut', (x) => { (fin.incidents ??= []).push(x.id); }),
      ];
      const niveau = e.niveau;
      while (e.phase === 'jeu' && e.niveau === niveau && e.temps < tempsMax) {
        await window.__verrou(); // un code libère la souris : elle revient à l'horloge réelle
        const d = pilote.decider();
        for (const c of [...bas]) if (!d.tenues.includes(c)) { env('keyup', c); bas.delete(c); }
        for (const c of d.tenues) if (!bas.has(c)) { env('keydown', c); bas.add(c); }
        for (const c of d.appuis) { env('keydown', c); env('keyup', c); }
        if (d.fini) break;
        __jeu.avancer(0.05);
      }
      for (const c of bas) env('keyup', c);
      off.forEach((x) => x());
      const b = pilote.bilan, D = __jeu.philippe.distanceJoueur();
      return { solution: o.solution, graine: __jeu.graine, t: +(fin.temps ?? e.temps).toFixed(1), ...fin, etape: pilote.etape, bilan: { ...b }, passages, D, phase: e.phase, stats: { ...e.stats } };
    },
  };
})();

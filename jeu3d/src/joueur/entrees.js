// Clavier (event.code), souris et verrouillage du pointeur.
const DEPLACEMENTS = {
  KeyW: 'avant', ArrowUp: 'avant', KeyS: 'arriere', ArrowDown: 'arriere',
  KeyA: 'gauche', ArrowLeft: 'gauche', KeyD: 'droite', ArrowRight: 'droite',
  ShiftLeft: 'sprint', KeyE: 'agir',
};
const ACTIONS = {
  KeyC: 'accroupi', KeyE: 'agir', KeyF: 'sifflet', KeyG: 'gourde', KeyT: 'lampe', Escape: 'pause',
  Digit1: 'choix1', Digit2: 'choix2', Digit3: 'choix3', Digit4: 'choix4',
  Numpad1: 'choix1', Numpad2: 'choix2', Numpad3: 'choix3', Numpad4: 'choix4',
};
// Clavier d'un code : chiffres du haut ou pavé numérique, quelle que soit la disposition.
const CODE = { Backspace: 'effacer', Delete: 'effacer', NumpadEnter: 'valider', Enter: 'valider' };
for (let i = 0; i < 10; i++) CODE[`Digit${i}`] = CODE[`Numpad${i}`] = String(i);
// Chrome refuse un nouveau verrouillage pendant environ une seconde après Échap.
// Sans verrou, la vue continue de tourner quand la souris est près d'un bord.
const BORD = 0.15, ROTATION_BORD = 1100; // part de la largeur, pixels équivalents par seconde
const ESSAIS_VERROU = 6, DELAI_VERROU = 350; // ms

export function creerEntrees(contexte) {
  const { etat, rendu } = contexte;
  const toile = rendu.renderer.domElement;
  const enfoncees = new Set();
  const ecouteurs = {};
  let sourisX = 0, sourisY = 0, essai = 0, minuteur = 0;
  let pointeurX = null; // sans verrou : position du curseur, null hors de la page
  let voulu = false; // le jeu a demandé le verrou et ne l'a pas rendu
  let suspendu = false, reprise = false; // curseur libéré exprès, pour cliquer un code ; à reprendre dès que possible
  let sansVerrou = false; // le navigateur refuse : la souris tourne la tête sans verrou

  const entrees = {
    avant: false, arriere: false, gauche: false, droite: false, sprint: false, agir: false,
    verrouillee: false,
    sur(action, fn) { ecouteurs[action] = fn; },
    prendreX() { const v = sourisX; sourisX = 0; return v; },
    prendreY() { const v = sourisY; sourisY = 0; return v; },
    verrouiller() { voulu = true; clearTimeout(minuteur); essai = 0; demanderVerrou(); },
    reprendreVerrou() { if (voulu && !sansVerrou) entrees.verrouiller(); }, // sans effet s'il est tenu
    liberer() {
      voulu = false;
      clearTimeout(minuteur);
      if (document.pointerLockElement) document.exitPointerLock();
    },
    suspendreVerrou(oui) {
      if (oui) {
        suspendu = true; reprise = false;
        if (document.pointerLockElement) document.exitPointerLock();
      } else if (suspendu && entrees.verrouillee) reprise = true; // le navigateur ne l'a pas encore rendu
      else {
        suspendu = false;
        if (etat.phase === 'jeu') entrees.reprendreVerrou();
      }
    },
    relacher,
    init() {
      addEventListener('keydown', surTouche);
      addEventListener('keyup', (e) => { enfoncees.delete(e.code); actualiser(); });
      addEventListener('blur', relacher);
      addEventListener('mousemove', (e) => {
        pointeurX = e.clientX;
        if (etat.phase !== 'jeu') return;
        if (!entrees.verrouillee && (!sansVerrou || curseurUtile())) return;
        // Certains navigateurs envoient un saut aberrant à la prise du verrou.
        if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
        sourisX += e.movementX; sourisY += e.movementY;
      });
      document.addEventListener('mouseleave', () => { pointeurX = null; });
      addEventListener('mousedown', (e) => {
        if (etat.phase === 'interlude') { appeler('passer'); return; }
        if (etat.phase !== 'jeu' || contexte.objectifs.saisie?.type === 'code') return;
        if (e.button === 2 && (entrees.verrouillee || e.target === toile)) appeler('lampe');
        if (e.button !== 0) return;
        if (entrees.verrouillee) appeler('clic');
        else if (e.target === toile) entrees.verrouiller();
      });
      addEventListener('contextmenu', (e) => { if (etat.phase !== 'accueil') e.preventDefault(); });
      document.addEventListener('pointerlockchange', () => {
        const avant = entrees.verrouillee;
        entrees.verrouillee = document.pointerLockElement === toile;
        sourisX = sourisY = 0;
        if (entrees.verrouillee) sansVerrou = false;
        if (!entrees.verrouillee && reprise) { reprise = suspendu = false; entrees.reprendreVerrou(); return; }
        if (entrees.verrouillee && (suspendu || (etat.phase !== 'jeu' && etat.phase !== 'interlude'))) document.exitPointerLock();
        else if (avant && !entrees.verrouillee && !suspendu) appeler('verrouPerdu');
      });
      document.addEventListener('pointerlockerror', reessayer);
      document.addEventListener('visibilitychange', () => { if (document.hidden) appeler('ongletCache'); });
    },
    update(dt, dtReel) {
      if (!sansVerrou || entrees.verrouillee || pointeurX === null || curseurUtile()) return;
      const x = pointeurX / innerWidth;
      const force = x < BORD ? x / BORD - 1 : x > 1 - BORD ? (x - 1) / BORD + 1 : 0;
      sourisX += force * ROTATION_BORD * dtReel;
    },
  };

  // Sans verrou, le curseur sert alors à cliquer : il ne tourne plus la tête.
  const curseurUtile = () => !!contexte.dialogues.courant || contexte.objectifs.saisie?.type === 'code';

  function appeler(action) { ecouteurs[action]?.(); }

  function actualiser() {
    entrees.avant = entrees.arriere = entrees.gauche = entrees.droite = entrees.sprint = entrees.agir = false;
    for (const code of enfoncees) if (DEPLACEMENTS[code]) entrees[DEPLACEMENTS[code]] = true;
  }

  function relacher() { enfoncees.clear(); sourisX = sourisY = 0; actualiser(); }

  function surTouche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Les flèches doivent encore régler un curseur dans les écrans.
    if (etat.phase === 'jeu' && (DEPLACEMENTS[e.code] || ACTIONS[e.code])) e.preventDefault();
    if (etat.phase === 'interlude' && !e.repeat) appeler('passer');
    if (etat.phase === 'jeu' && contexte.objectifs.saisie?.type === 'code') {
      if (e.code === 'Escape' && !e.repeat) contexte.objectifs.fermerSaisie();
      else if (CODE[e.code] && (!e.repeat || e.code === 'Backspace')) { e.preventDefault(); contexte.objectifs.toucheCode(CODE[e.code]); }
      if (e.code === 'Escape' || CODE[e.code]) return;
    }
    if (e.repeat) return;
    enfoncees.add(e.code);
    actualiser();
    if (ACTIONS[e.code]) appeler(ACTIONS[e.code]);
  }

  function demanderVerrou() {
    if (entrees.verrouillee) return;
    if (!toile.requestPointerLock) { sansVerrou = true; return; }
    try {
      // Selon le navigateur : une promesse, ou seulement l'événement pointerlockerror.
      toile.requestPointerLock()?.catch?.(() => {});
    } catch { reessayer(); }
  }

  function reessayer() {
    clearTimeout(minuteur);
    if (++essai >= ESSAIS_VERROU) { sansVerrou = true; return; }
    minuteur = setTimeout(() => { if (etat.phase === 'jeu' && !suspendu) demanderVerrou(); }, DELAI_VERROU);
  }

  return entrees;
}

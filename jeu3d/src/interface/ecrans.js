// Écrans pleins : accueil, pause, game over, bilan. Un seul visible à la fois.
import { CARACS, TEXTES as T, titreEvenement } from '../noyau/textes.js';
import { FINS } from '../noyau/sauvegarde.js';
import { el, duree, typo } from './dom.js';

export function creerEcrans(contexte) {
  const { bus, options, conteneurInterface: racine } = contexte;
  const ecrans = {};

  function bouton(texte, action, classe = '') {
    const b = el('button', `bouton ${classe}`, texte);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }

  // ------------------------------------------------ options, partagées par l'accueil et la pause
  function curseur(cle, libelle, min, max, pas) {
    const entree = el('input');
    Object.assign(entree, { type: 'range', min, max, step: pas, value: options.valeurs[cle], name: cle });
    entree.addEventListener('input', () => options.definir(cle, entree.valueAsNumber));
    return el('label', '', el('span', '', libelle), entree);
  }
  const caseReduire = el('input');
  Object.assign(caseReduire, { type: 'checkbox', checked: options.valeurs.reduireEffets, name: 'reduireEffets' });
  caseReduire.addEventListener('change', () => options.definir('reduireEffets', caseReduire.checked));
  const panneauOptions = el('div', 'options',
    curseur('volume', T.options.volume, 0, 1, 0.05),
    curseur('sensibilite', T.options.sensibilite, 0.2, 3, 0.1),
    el('label', 'case', caseReduire, el('span', '', T.options.reduireEffets)));

  function boutonOptions(emplacement) {
    const b = bouton(T.boutons.options, () => {
      panneauOptions.hidden = !panneauOptions.hidden;
      b.setAttribute('aria-expanded', String(!panneauOptions.hidden));
      if (panneauOptions.parentElement !== emplacement) emplacement.append(panneauOptions);
    }, 'discret');
    b.setAttribute('aria-expanded', 'false');
    return b;
  }

  const commandes = () => el('dl', 'commandes',
    ...T.commandes.map(([action, touche]) => el('div', '', el('dt', '', action), el('dd', '', touche))));

  function ecran(nom, ...enfants) {
    const e = el('section', `ecran ${nom}`, ...enfants);
    e.hidden = true;
    ecrans[nom] = e;
    return e;
  }

  // ------------------------------------------------ accueil
  const portrait = el('img');
  portrait.alt = 'Valentin';
  portrait.src = new URL('../../../assets/characters/valentin/portraits/valentin_portrait.png', import.meta.url).href;
  const optionsAccueil = el('div');
  ecran('accueil',
    el('div', 'affiche',
      el('header', '', el('h1', '', T.accueil.titre), el('p', 'niveau', T.accueil.sousTitre)),
      commandes(),
      el('div', 'boutons', bouton(T.boutons.entrer, () => contexte.commencer({ intro: true }), 'principal'), bouton(T.boutons.passer, () => contexte.commencer()), boutonOptions(optionsAccueil)),
      optionsAccueil,
      el('p', 'mention', T.accueil.mention)),
    el('div', 'fiche',
      el('header', '', el('span', '', T.fiche.entete), el('h2', '', T.fiche.titre)),
      el('div', 'photo', portrait),
      el('dl', '', ...T.fiche.lignes.map(([cle, valeur]) => el('div', cle === T.fiche.auStylo ? 'stylo' : '',
        el('dt', '', cle), el('dd', '', valeur))))));

  // ------------------------------------------------ pause et fins
  const optionsPause = el('div');
  ecran('pause', el('div', 'carton',
    el('h2', '', T.pause.titre), el('p', '', T.pause.texte),
    el('div', 'boutons', bouton(T.boutons.reprendre, () => contexte.reprendre(), 'principal'), boutonOptions(optionsPause),
      bouton(T.boutons.recommencer, () => contexte.recommencer()),
      bouton(T.boutons.nouvelle, () => contexte.commencer()), bouton(T.boutons.accueil, () => contexte.allerAccueil())),
    optionsPause, commandes()));

  const cause = el('p', 'cause');
  ecran('gameover', el('div', 'carton',
    el('h2', '', T.gameover.titre), el('p', '', typo(T.gameover.texte)), cause,
    el('div', 'boutons', bouton(T.boutons.recommencer, () => contexte.recommencer(), 'principal'),
      bouton(T.boutons.nouvelle, () => contexte.commencer()),
      bouton(T.boutons.accueil, () => contexte.allerAccueil()))));

  // ------------------------------------------------ interlude : noir, sans bouton
  const interTitre = el('h2'), interTexte = el('p'), interBilan = el('p', 'court');
  ecran('interlude', el('div', 'noir', interTitre, interTexte, interBilan));

  function bilanCourt({ titre, temps, avant, apres }) {
    let mieux = '', max = 0;
    for (const id in CARACS) if (apres[id] - avant[id] > max) { max = apres[id] - avant[id]; mieux = id; }
    return T.bilanCourt.replace('{titre}', titre).replace('{temps}', duree(temps))
      .replace('{stat}', mieux ? `${CARACS[mieux].nom} +${max}` : 'Tu es entier.');
  }

  // ------------------------------------------------ fin de l'histoire, puis bilan
  const finTitre = el('h2'), finTextes = el('div', 'recit');
  ecran('fin', el('div', 'epilogue', finTitre, finTextes,
    el('div', 'boutons', bouton(T.fins.suite, () => montrer('victoire'), 'principal'))));
  const illustration = new URL('../../../assets/backgrounds/level-00-ground-floor.png', import.meta.url).href;

  function preparerFin(fin, vues) {
    const { titre, textes } = T.fins.liste[fin];
    finTitre.textContent = bilanTitre.textContent = titre;
    finTextes.replaceChildren(...textes.map((t) => el('p', '', typo(t))));
    ecrans.fin.classList.toggle('rue', fin === 'parking');
    ecrans.fin.style.setProperty('--decor', fin === 'parking' ? 'none' : `url("${illustration}")`);
    bilanFin.textContent = T.fins.compte.replace('{n}', FINS.indexOf(fin) + 1).replace('{vues}', vues.length).replaceAll('{total}', FINS.length);
  }

  const bilan = el('dl', 'bilan'), bilanTitre = el('h2'), bilanFin = el('p', 'suite');
  ecran('victoire', el('div', 'carton large',
    bilanTitre, bilan, bilanFin,
    el('div', 'boutons', bouton(T.boutons.nouvelle, () => contexte.commencer(), 'principal'),
      bouton(T.boutons.accueil, () => contexte.allerAccueil()))));

  function rubrique(nom, ...contenu) {
    return el('div', '', el('dt', '', nom), el('dd', '', ...contenu));
  }
  function remplirBilan({ stats, objets, temps, evenements, graine, niveaux }) {
    const liste = (lignes) => el('ul', '', ...(lignes.length ? lignes : ['Aucun']).map((t) => el('li', '', t)));
    bilan.replaceChildren(
      rubrique(T.bilan.niveaux, liste(niveaux.map((n) => typo(`${n.titre} : ${T.solutions[n.solution] ?? n.solution}, ${duree(n.temps)}`)))),
      rubrique(T.bilan.stats, liste(Object.keys(CARACS).map((id) => `${CARACS[id].nom} : ${stats[id]}`))),
      rubrique(T.bilan.evenements, liste(evenements.map((e) =>
        `${titreEvenement(e.niveau, e.id)} : ${e.choix === null ? 'sans réponse' : e.succes ? 'réussi' : 'raté'}`))),
      rubrique(T.bilan.objets, liste(objets.map((id) => T.objets[id]))),
      rubrique(T.bilan.temps, duree(temps)),
      rubrique(T.bilan.graine, String(graine)));
  }

  function montrer(nom) {
    for (const id in ecrans) ecrans[id].hidden = id !== nom;
    panneauOptions.hidden = true;
    for (const b of racine.querySelectorAll('[aria-expanded]')) b.setAttribute('aria-expanded', 'false');
    racine.classList.toggle('ecran-ouvert', !!nom);
    if (nom) ecrans[nom].querySelector('.principal')?.focus({ preventScroll: true });
  }

  const appliquerEffets = () => racine.classList.toggle('sobre', options.valeurs.reduireEffets);

  return {
    montrer,
    montrerInterlude(niveau, court) {
      const { titre, texte } = T.interludes[niveau];
      interTitre.textContent = titre;
      interTexte.textContent = typo(texte);
      interBilan.textContent = court ? typo(bilanCourt(court)) : '';
      montrer('interlude');
    },
    init() {
      racine.append(...Object.values(ecrans));
      appliquerEffets();
      bus.on('options:change', appliquerEffets);
      bus.on('partie:debut', () => montrer(null));
      bus.on('partie:pause', ({ active }) => montrer(active ? 'pause' : null));
      bus.on('partie:gameover', ({ cause: c }) => {
        const { causes } = T.gameover;
        cause.textContent = Object.hasOwn(causes, c) ? causes[c] : causes.autre;
        montrer('gameover');
      });
      bus.on('partie:victoire', (contenu) => { remplirBilan(contenu); preparerFin(contenu.fin, contenu.fins); montrer('fin'); });
    },
    update() {},
  };
}

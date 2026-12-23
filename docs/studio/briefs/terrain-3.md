# Brief — Le terrain (-3), premier niveau jouable

**Intention** : entendre Philippe arriver dans une salle trop grande, savoir qu'on ne peut pas le battre, et rire une seconde avant de se remettre à courir.

**Déroulé** (visé : 4 à 5 minutes, déduit des 15 à 20 minutes pour quatre niveaux)

1. **Fiche d'adhérent** : « Valentin, 27 ans ». Clic : le jeu démarre au bord du terrain, dans une lumière de veilleuse.
2. **Répit (40 s)** : le haut-parleur annonce que Philippe descend. Le joueur explore, ramasse le sifflet sur le banc ou les baskets sous les gradins.
3. **Obstacle** : au bout du couloir, la porte coupe-feu est bloquée. Deux solutions :
   - **Courant** : trouver le fusible, le poser au disjoncteur de la réserve, puis appuyer sur le bouton de la porte. Rapide à la porte, mais bruyant, et la lumière aide aussi Philippe.
   - **Manivelle** : la trouver, puis tenir E 14 s à la porte. Discret, mais long et exposé.
4. **Philippe entre** : une porte claque, puis ses pas. Il fait sa ronde, soupçonne, poursuit, cherche, abandonne. Le joueur casse la ligne de vue et utilise les boucles.
5. **Face à face** : la première fois qu'il arrive à portée, le temps ralentit à environ 4 m. Se battre, courir, parler ou utiliser un objet, avec le pourcentage affiché et 10 s pour choisir. Un échec déclenche une charge, pas un game over. Un **contact** est un game over immédiat.
6. **Événements** : 5 sur 8 par partie, à des lieux fixes, dont un avec Jacques Faure. Ils changent les caractéristiques, donc les chances suivantes.
7. **Sortie** : franchir la porte ouvre le bilan, puis « La suite : vestiaires, à venir ».

**Hors périmètre** : autres niveaux, points de vie, saut, manette, mobile, voix enregistrées, sauvegarde en cours de niveau, combat en temps réel, nouveaux sprites.

## Travail par agent

- `gameplay-ia` : page, vendor Three.js, noyau, joueur, Philippe, Jacques, dialogues, interface (A1 à A5, A7, A9).
- `decors-rendu` : données et décor du terrain, rendu, sprites (A1, A2, A3, A6, A8).
- `son-ambiance` : tout le son, en réaction au bus (A1, A2, A6, A10).
- `tests-qualite`, ensuite : les critères ci-dessous.

Les trois premiers travaillent en parallèle. Les noms, signatures et valeurs de l'annexe font foi : en cas de doute, suivre l'annexe et signaler l'écart au lieu de le corriger de son côté.

## Critères d'acceptation

Sauf mention contraire, avec `?debug=1&graine=7`.

- [ ] 1. `jeu3d/` s'ouvre sans erreur de console, sans requête en échec et sans requête vers un autre hôte.
- [ ] 2. L'écran d'accueil montre la fiche « Valentin » et « 27 ans ». Un clic lance la partie, à la première personne.
- [ ] 3. `__jeu.verifierPlan()` renvoie `[]` : liens de navigation dégagés et objets accessibles.
- [ ] 4. ZQSD/WASD et les flèches déplacent Valentin. Longer tous les murs et foncer dans les coins ne le fait jamais sortir du plan.
- [ ] 5. En sprint continu à 5 en endurance, la jauge se vide en 6,5 s (± 0,3) et Valentin repasse à la marche.
- [ ] 6. Philippe est absent avant 40 s de jeu. Son arrivée est précédée d'un sous-titre et se fait hors de la vue du joueur.
- [ ] 7. Valentin debout, immobile, 4 m devant Philippe et sans obstacle : `poursuite` en moins de 0,5 s. Même distance derrière un mur : jamais.
- [ ] 8. À 4 m dans le dos de Philippe, marcher le fait passer en `soupcon`. Avancer accroupi, non.
- [ ] 9. Philippe perd la trace du joueur après 5 s sans le voir (`recherche`), puis reprend sa ronde après 12 s sans indice.
- [ ] 10. Le premier rapprochement à 6 m ou moins, à vue, ouvre le face à face. Philippe est entre 3 et 6 m et ne bouge pas tant que le dialogue est ouvert.
- [ ] 11. Chaque choix testé affiche un pourcentage égal à la formule A4. Les touches 1 à 4 et le clic fonctionnent. Un choix sans l'objet requis est grisé et sans effet.
- [ ] 12. Sans réponse au face à face pendant 10 s : Philippe charge. En sprintant aussitôt vers un espace libre, le joueur n'est pas rattrapé pendant les 3 s de charge.
- [ ] 13. Après un face à face, aucun autre ne s'ouvre avant 60 s de jeu.
- [ ] 14. Au contact de Philippe, sauf s'il est `etourdi` ou distrait (A5), l'écran de game over s'affiche en moins d'une seconde avec la cause. Seuls « Recommencer » et « Accueil » sont proposés.
- [ ] 15. Le niveau se termine par le courant, sans manivelle.
- [ ] 16. Le niveau se termine par la manivelle, sans courant. Relâcher E conserve la progression.
- [ ] 17. Le chariot en position bloquante arrête Valentin et Philippe. Philippe rejoint quand même le joueur par un autre chemin.
- [ ] 18. La même graine donne les mêmes 5 événements et emplacements. Sur les graines 1 à 20 : toujours 5 événements, toujours un seul avec Jacques, au moins 5 tirages différents.
- [ ] 19. Un événement déjà joué ne se rouvre pas. Un événement ne s'ouvre jamais pendant une poursuite.
- [ ] 20. Échap, la perte du verrouillage de la souris et le changement d'onglet mettent en pause : position de Philippe, compte à rebours et son sont figés, puis reprennent.
- [ ] 21. Le bilan affiche caractéristiques, objets, temps et événements. Les caractéristiques sont dans `localStorage` et y restent après rechargement.
- [ ] 22. Avec « Réduire les effets », aucun clignotement ni secousse. L'option, le volume et la sensibilité survivent au rechargement.
- [ ] 23. Trois parties d'affilée avec « Recommencer » : ni doublon de Philippe, ni objet conservé, ni erreur de console.
- [ ] 24. Moins de 200 appels de dessin et 150 000 triangles par image (`__jeu.mesures()`).
- [ ] 25. Sur captures à 4 m : Philippe et Jacques ont les pieds au sol, ne sont pas flous, et leur tenue de sport (haut et short) se distingue nettement.

## Hypothèses et questions pour Jules

Aucune ne bloque le code.

1. **Philippe** : tu l'avais décrit comme un « coach pervers ». Le cadre de contenu en fait un coach obsédé par l'entraînement, sans aucun sous-entendu sexuel. Recommandation : garder ce cadre.
2. **Cinquième caractéristique** : la force s'ajoute aux quatre du jeu 2D pour que « se battre » ait un sens. Recommandation : la garder.
3. **Pas de points de vie** : inutiles si un contact suffit à perdre. Les échecs coûtent du souffle, du sang-froid ou du bruit. Recommandation : sans points de vie.
4. **Recommencer** : pas de reprise en cours de niveau. Quand les quatre niveaux existeront, un game over renverra-t-il au début du niveau ou de la partie ? Recommandation : début du niveau.
5. **Sprites et performance** : toujours à valider, sur le premier rendu.

---

# ANNEXE — Contrat technique

## A1. Fichiers et exports

Exports nommés uniquement. Aucun module n'importe celui d'un autre agent : seul `main.js` assemble. Deux exceptions, car ce sont des données pures : `main.js` transmet `terrain-donnees.js` par `contexte.donnees`, et tout le monde peut importer `three`.

**`gameplay-ia`**

| Fichier | Export |
|---|---|
| `jeu3d/index.html` | `<div id="jeu">` (canvas), `<div id="interface">`, import map, `src/main.js` |
| `jeu3d/vendor/three/` | Three.js 0.188.0, `LICENSE`, mêmes sous-dossiers que le paquet npm |
| `src/main.js` | aucun ; crée tout, tient la boucle |
| `src/noyau/bus.js` | `creerBus()` → `{ on(nom, fn) → desabonner, emit(nom, contenu), journal }` |
| `src/noyau/aleatoire.js` | `creerAleatoire(graine)` → `{ graine, suivant(), entier(n), choisir(tableau), melanger(tableau), deriver(nom) }` |
| `src/noyau/constantes.js` | `REGLAGES` (valeurs de A4 et A5, avec unités) |
| `src/noyau/options.js` | `creerOptions(bus)` → `{ valeurs, definir(cle, valeur) }` |
| `src/noyau/etat.js` | `creerEtat()` → objet de A2, avec `reinitialiser(graine)` |
| `src/noyau/collisions.js` | `creerCollisions(contexte)` → `{ deplacer(pos, dx, dz, rayon), ligneLibre(a, b), cercleLibre(x, z, rayon), definirObstacle(id, etat), etatObstacle(id), lienOuvert(a, b), zoneEn(x, z) }` |
| `src/noyau/chances.js` | `calculerChance(choix, etat)` → entier de 5 à 95, ou 100 si aucun test |
| `src/noyau/dialogues-donnees.js` | `CARACS`, `FACE_A_FACE`, `EVENEMENTS`, `REPLIQUES`, `TEXTES` (A7) |
| `src/noyau/dialogues.js` | `creerDialogues(contexte)` : ouverture, compte à rebours, jet, effets |
| `src/noyau/objectifs.js` | `creerObjectifs(contexte)` : interactions, objets, courant, porte, victoire |
| `src/noyau/sauvegarde.js` | `sauverProgression(etat)`, `lireProgression()` |
| `src/noyau/debug.js` | `installerDebug(contexte)` (A9) |
| `src/joueur/entrees.js`, `src/joueur/joueur.js` | `creerEntrees(contexte)`, `creerJoueur(contexte)` |
| `src/ia/navigation.js`, `philippe.js`, `jacques.js` | `creerNavigation(contexte)` → `{ chemin(depart, arrivee), pointProche(x, z) }`, `creerPhilippe(contexte)`, `creerJacques(contexte)` |
| `src/interface/hud.js`, `dialogue.js`, `ecrans.js`, `style.css` | `creerHud(contexte)`, `creerVueDialogue(contexte)`, `creerEcrans(contexte)` |

Import map : `"three": "./vendor/three/build/three.module.js"`. Copier dans `build/` : `three.module.js` et le ou les fichiers qu'il importe. Aucun addon n'est utilisé. **À faire en premier**, car les deux autres agents en ont besoin pour essayer leur part.

**`decors-rendu`**

| Fichier | Export |
|---|---|
| `src/rendu/index.js` | `creerRendu({ conteneur, bus, options })` → `{ renderer, scene, camera, creerPersonnage(nom), creerBallon(), rendre(dtReel), mesures() }` |
| `src/rendu/personnages.js`, `src/rendu/post.js` | internes à `rendu/` |
| `src/monde/terrain-donnees.js` | `TERRAIN` : copie exacte de A3, sans Three.js |
| `src/monde/terrain.js` | `creerTerrain(contexte)` → `{ init(), update(dt, dtReel), detruire() }` |
| `src/monde/materiaux.js` | interne à `monde/` |

**`son-ambiance`**

| Fichier | Export |
|---|---|
| `src/audio/index.js` | `creerAudio(contexte)` → `{ init(), demarrer() → Promise, update(dt, dtReel), mesures() }` |
| `src/audio/synthese.js` | interne à `audio/` |

Chemins des assets : `new URL('../../../assets/…', import.meta.url)`.

## A2. Contexte, cycle de vie, boucle

`rendu` crée renderer, scène et caméra, et gère le redimensionnement. `main.js` crée le reste dans cet ordre : bus, options, rendu, contexte, collisions, monde, navigation, joueur, philippe, jacques, dialogues, objectifs, interface, audio.

```js
contexte = {
  bus, options, alea, etat, donnees /* TERRAIN */, rendu,
  scene, camera, collisions, navigation, monde, joueur, philippe, jacques,
  debug /* booléen */
}
```

- `joueur` : `{ position: {x, y, z}, yaw, pitch, accroupi, allure: 'arret'|'accroupi'|'marche'|'sprint', souffle: 0..1 }`. `y` est celui des yeux.
- `philippe` et `jacques` : `{ position: {x, y, z}, yaw, etat }`, avec `y` = 0. Tous sont lisibles par tous, et modifiables par leur seul propriétaire.
- `yaw` = 0 regarde vers -Z, positif vers la gauche. Regarder vers +X vaut `-Math.PI / 2`.
- `etat` : `{ phase, graine, stats: {sangFroid, endurance, agilite, chance, force}, objets: [], courant, porteOuverte, progressionPorte: 0..1, temps, evenementsTires: [], evenementsJoues: [{id, choix, succes}], emplacements: {fusible, manivelle}, indices: [], echelleTemps }`.
- `phase` : `'accueil' | 'jeu' | 'pause' | 'gameover' | 'victoire'`. Un dialogue n'est pas une phase : `phase` reste `'jeu'`.
- `options.valeurs` : `{ volume: 0.8, sensibilite: 1, reduireEffets: <prefers-reduced-motion> }`.

Chaque système créé expose `init()` (appelé une fois) et `update(dt, dtReel)`. `dt` est le temps du jeu, ralenti pendant un dialogue. `dtReel` est borné à 0,1 s. Le compte à rebours et l'interface utilisent `dtReel`.

Boucle : entrées, dialogues, joueur, philippe, jacques, objectifs, monde, audio, interface, `rendu.rendre`. En pause : seuls l'interface et `rendu.rendre` tournent.

**Nouvelle partie** : `main.js` réinitialise l'état et émet `partie:preparer`. Chaque module se remet alors à zéro **sans recréer** ses maillages, sources ou écouteurs. `partie:debut` suit aussitôt. Sans `?graine=N`, la graine est tirée au hasard et affichée au bilan.

`alea.deriver(nom)` donne un générateur indépendant : `'tirage'` (événements, emplacements), `'jets'` (dialogues), `'ronde'`, `'son'`. Ainsi, une ronde différente ne change pas les jets.

## A3. Plan : `terrain-donnees.js`

X vers l'est, Z vers le sud, Y vers le haut, en mètres. Une boîte s'écrit `[x0, y0, z0, x1, y1, z1]`. Les collisions sont en deux dimensions (X, Z) : il n'y a ni saut ni escalade. Les hauteurs ne servent qu'à la vue et aux interactions.

```
        x=0         12                              34   37.3
 z=-8   +-----------+                                +----+
        |  RÉSERVE  |          (plein)               | C  | arrivée de Philippe
 z=-2.3 |           +--------------------------------+ O  |
        |           :  PASSAGE TECHNIQUE             : U  |
 z=0    +--porte----+--------------------------------+ L  |
        |                                            : O  | porte nord, plan, téléphone
        |   GRANDE SALLE, terrain x 3..31, z 1.5..16.5 | I  |
        |   départ (5, 12)                           | R  | chariot
        |                                            : .  | porte sud
 z=18   |      [gradins ouest]   [gradins est]       |    |
 z=22   +------passage sous les gradins--------------+-##-+ porte coupe-feu
                                                     |SAS | sortie
```

```js
export const TERRAIN = {
  id: 'terrain', niveau: -3,
  zones: [ // la première qui contient le point l'emporte
    { id: 'sous-gradins',  rect: [6, 20.2, 28, 22],        hauteur: 2.2, sombre: true },
    { id: 'grande-salle',  rect: [0, 0, 34, 22],           hauteur: 7,   sombre: false },
    { id: 'reserve',       rect: [0, -8, 12, -0.3],        hauteur: 3.2, sombre: true },
    { id: 'passage',       rect: [12.3, -2.3, 34, -0.3],   hauteur: 2.6, sombre: true },
    { id: 'couloir',       rect: [34.3, -8, 37.3, 22],     hauteur: 3,   sombre: false },
    { id: 'sas',           rect: [34.3, 22.3, 37.3, 25.3], hauteur: 3,   sombre: false },
  ], // rect = [x0, z0, x1, z1]
  terrainDeBasket: [3, 1.5, 31, 16.5],

  murs: [
    { id: 'nord-a',        boite: [-0.3, 0, -0.3, 5, 7, 0] },
    { id: 'nord-b',        boite: [6.6, 0, -0.3, 34, 7, 0] },
    { id: 'ouest',         boite: [-0.3, 0, -8.3, 0, 7, 22.3] },
    { id: 'sud',           boite: [-0.3, 0, 22, 34.3, 7, 22.3] },
    { id: 'est-a',         boite: [34, 0, -8.3, 34.3, 7, -2.1] },
    { id: 'est-b',         boite: [34, 0, -0.5, 34.3, 7, 2] },
    { id: 'est-c',         boite: [34, 0, 3.8, 34.3, 7, 16.4] },
    { id: 'est-d',         boite: [34, 0, 18.2, 34.3, 7, 22.3] },
    { id: 'reserve-est-a', boite: [12, 0, -8.3, 12.3, 3.2, -2.1] },
    { id: 'reserve-est-b', boite: [12, 0, -0.7, 12.3, 3.2, -0.3] },
    { id: 'reserve-nord',  boite: [-0.3, 0, -8.3, 12.3, 3.2, -8] },
    { id: 'passage-nord',  boite: [12.3, 0, -2.6, 34, 2.6, -2.3] },
    { id: 'couloir-est',   boite: [37.3, 0, -8.3, 37.6, 3, 25.6] },
    { id: 'couloir-nord',  boite: [34, 0, -8.3, 37.6, 3, -8] },
    { id: 'porte-cf-a',    boite: [34.3, 0, 22, 35, 3, 22.3] },
    { id: 'porte-cf-b',    boite: [36.6, 0, 22, 37.3, 3, 22.3] },
    { id: 'sas-ouest',     boite: [34, 0, 22.3, 34.3, 3, 25.6] },
    { id: 'sas-sud',       boite: [34, 0, 25.3, 37.6, 3, 25.6] },
  ],

  // Ouvertures de 2,2 m de haut ; au-dessus, un linteau visuel sans collision.
  ouvertures: [
    { id: 'porte-reserve',  axe: 'z', de: [5, 0],        a: [6.6, 0] },       // 1,6 m
    { id: 'reserve-passage',axe: 'x', de: [12, -2.1],    a: [12, -0.7] },     // 1,4 m
    { id: 'passage-couloir',axe: 'x', de: [34, -2.1],    a: [34, -0.5] },     // 1,6 m
    { id: 'porte-nord',     axe: 'x', de: [34, 2],       a: [34, 3.8] },      // 1,8 m
    { id: 'porte-sud',      axe: 'x', de: [34, 16.4],    a: [34, 18.2] },     // 1,8 m
    { id: 'porte-cf',       axe: 'z', de: [35, 22],      a: [36.6, 22] },     // 1,6 m
  ],
  // Portes peintes, toujours fermées, par où Philippe entre.
  portesFixes: [
    { id: 'porte-service',     position: [35.8, 0, -8],  versSalle: [0, 1] },
    { id: 'porte-entraineurs', position: [0, 0, 20.9],   versSalle: [1, 0] },
  ],

  obstacles: [
    { id: 'gradins-ouest',  boite: [6, 0, 18, 16, 2.4, 20.2] },
    { id: 'gradins-est',    boite: [18, 0, 18, 28, 2.4, 20.2] },
    { id: 'banc',           boite: [0, 0, 11, 0.5, 0.5, 14] },
    { id: 'table-marque',   boite: [15.5, 0, 0, 18.5, 0.8, 0.7] },
    { id: 'panier-ouest',   boite: [1.8, 0, 8.8, 2.2, 3, 9.2] },
    { id: 'panier-est',     boite: [31.8, 0, 8.8, 32.2, 3, 9.2] },
    { id: 'plinth-ouest',   boite: [8, 0, 6, 9.6, 1.3, 6.9] },
    { id: 'plinth-est',     boite: [23, 0, 5.5, 24.6, 1.3, 6.4] },
    { id: 'tatamis',        boite: [14, 0, 10, 17, 1.25, 11.6] },
    { id: 'tapis-ouest',    boite: [11, 0, 2.5, 11.5, 2, 5.5] },
    { id: 'tapis-est',      boite: [21, 0, 11, 21.5, 2, 14] },
    { id: 'etagere-a',      boite: [3, 0, -6.5, 3.6, 2.2, -2.5] },
    { id: 'etagere-b',      boite: [8, 0, -6.5, 8.6, 2.2, -2.5] },
    { id: 'bac-ballons',    boite: [5.2, 0, -5, 6.4, 0.9, -4] },
    { id: 'mannequin',      boite: [7.2, 0, -2.9, 7.7, 1.8, -2.4] },
    { id: 'armoire',        boite: [20, 0, -2.3, 21.2, 2, -1.7] },
    { id: 'etabli',         boite: [26.4, 0, -2.3, 27.6, 0.9, -1.8] },
    { id: 'casiers-couloir',boite: [34.3, 0, 9.6, 35.7, 2, 10.6] },
    { id: 'distributeur',   boite: [36.5, 0, 14, 37.3, 1.9, 15] },
  ],

  // boite null = pas de collision. liens = liens coupés dans cet état.
  mobiles: {
    'chariot': { depart: 'repos', duree: 0.6, etats: {
      repos:    { boite: [35.7, 0, 7.6, 37.3, 1.3, 8.4],  liens: [] },
      bloquant: { boite: [35.7, 0, 9.7, 37.3, 1.3, 10.5], liens: [['C5', 'C6']] } } },
    'porte-coupe-feu': { depart: 'fermee', duree: 3, etats: {
      fermee:  { boite: [35, 0, 22.05, 36.6, 2.2, 22.25], liens: [] },
      ouverte: { boite: null, liens: [] } } },
    'jacques-passage': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [23.6, 0, -2.3, 24.4, 1.7, -0.3], liens: [['T2', 'T3']] } } },
    'jacques-gradins': { depart: 'absent', duree: 0, etats: {
      absent:  { boite: null, liens: [] },
      present: { boite: [16, 0, 18.1, 18, 1.7, 18.9], liens: [['A13', 'B2']] } } },
  },

  points: { // [x, z]
    A1: [3.5, 3],    A2: [5.8, 1.2],   A3: [13.5, 2],   A4: [20, 2],     A5: [32.5, 2.9],
    A6: [3.5, 8],    A7: [12.5, 8],    A8: [20, 8],     A9: [27, 8],     A10: [30.5, 8],
    A11: [4, 16.5],  A12: [12.5, 16.8],A13: [17, 16.8], A14: [23, 16.8], A15: [32.5, 17.3],
    A16: [3.5, 21.1],A17: [31.5, 20.5],W0: [1, 20.9],
    B1: [7, 21.1],   B2: [17, 21.1],   B3: [27, 21.1],
    R1: [5.8, -1.4], R2: [1.6, -1.4],  R3: [1.6, -7.2], R4: [5.8, -7.2], R5: [10.3, -7.2], R6: [10.3, -1.4],
    T1: [13.2, -1.4],T2: [20.6, -1],   T3: [27, -1],    T4: [33.2, -1.3],
    C0: [35.8, -7],  C1: [35.8, -1.3], C2: [35.8, 2.9], C3: [35, 7],     C4: [35, 9],
    C5: [36.5, 9],   C6: [36.5, 11.2], C7: [35.4, 14.5],C8: [35.8, 17.3],C9: [35.8, 20.8],
  },
  liens: [ // dans les deux sens
    ['A1','A2'],['A2','A3'],['A3','A4'],['A4','A5'],['A1','A6'],['A3','A7'],['A4','A8'],['A5','A10'],
    ['A6','A7'],['A7','A8'],['A8','A9'],['A9','A10'],['A6','A11'],['A7','A12'],['A8','A13'],['A9','A14'],
    ['A10','A15'],['A11','A12'],['A12','A13'],['A13','A14'],['A14','A15'],['A11','A16'],['A15','A17'],
    ['W0','A16'],['A16','B1'],['B1','B2'],['B2','B3'],['B3','A17'],['A13','B2'],
    ['A2','R1'],['R1','R2'],['R2','R3'],['R3','R4'],['R4','R5'],['R5','R6'],['R6','R1'],
    ['R6','T1'],['T1','T2'],['T2','T3'],['T3','T4'],['T4','C1'],
    ['C0','C1'],['C1','C2'],['C2','A5'],['C2','C3'],['C3','C4'],['C4','C5'],['C5','C6'],['C6','C7'],
    ['C7','C8'],['C8','A15'],['C8','C9'],
  ],

  apparitions: {
    valentin: { position: [5, 12], yaw: -Math.PI / 2 },
    philippe: [
      { point: 'C0', porte: 'porte-service',     yaw: Math.PI },
      { point: 'W0', porte: 'porte-entraineurs', yaw: -Math.PI / 2 },
    ],
    'jacques-passage': { position: [24, -1.3],  yaw: null }, // null = face au joueur
    'jacques-gradins': { position: [17, 18.5],  yaw: 0 }, // vers le terrain
  },

  // angle en degrés, de part et d'autre du centre de l'écran
  interactions: [
    { id: 'sifflet',     type: 'objet', position: [0.25, 0.55, 12.5], rayon: 1.8, angle: 35 },
    { id: 'baskets',     type: 'objet', position: [9, 0.15, 21.6],    rayon: 1.8, angle: 35 },
    { id: 'plan',        type: 'objet', position: [37.2, 1.5, 2.9],   rayon: 1.8, angle: 35 },
    { id: 'disjoncteur', type: 'action', position: [1.2, 1.4, -7.9],  rayon: 1.8, angle: 35 },
    { id: 'porte',       type: 'action', position: [35.8, 1.2, 21.95],rayon: 1.8, angle: 45 },
    { id: 'chariot',     type: 'action', rayon: 3, angle: 180,
      positions: { repos: [36.5, 0.9, 8], bloquant: [36.5, 0.9, 10.1] } },
  ],
  emplacements: { // un seul par objet, tiré avec la graine
    fusible: [
      { id: 'table-marque',     position: [17, 0.85, 0.5],    nom: 'sur la table de marque' },
      { id: 'sous-gradins-est', position: [25, 0.15, 21.6],   nom: 'sous les gradins, côté est' },
    ],
    manivelle: [
      { id: 'etabli',           position: [27, 1, -2],        nom: 'sur l’établi du passage technique' },
      { id: 'crochet-reserve',  position: [11.9, 1.3, -5.5],  nom: 'au crochet rouge de la réserve' },
    ],
  }, // rayon 1.8, angle 35

  evenements: { // rect [x0, z0, x1, z1] qui déclenche ; objet = repère visuel
    'distributeur':    { rect: [34.3, 12.8, 36.5, 16],     objet: [36.9, 1, 14.5] },
    'micro':           { rect: [14.5, 0.7, 19.5, 2.8],     objet: [16, 0.95, 0.4] },
    'mannequin':       { rect: [3.8, -3.5, 7.8, -0.6],     objet: [7.45, 1, -2.65] },
    'objets-trouves':  { rect: [11, 20.2, 15.5, 22],       objet: [13, 0.3, 21.6] },
    'parcours':        { rect: [24.8, 5.5, 29.5, 10.5],    objet: [24.6, 1.3, 6] },
    'telephone':       { rect: [34.3, -0.5, 37.3, 1.6],    objet: [37.2, 1.5, 0.6] },
    'jacques-passage': { rect: [21.3, -2.3, 26.3, -0.3],   objet: null },
    'jacques-gradins': { rect: [14.5, 14.2, 19.5, 17.6],   objet: null },
  },
  sortie: { rect: [34.3, 23.2, 37.3, 25.3] },
};
```

**Vérifié à la main**, pas par un programme : ouvertures et passages de 1,2 m au moins (le plus étroit, entre chariot au repos et casiers du couloir, fait 1,2 m), liens dégagés de 0,45 m, objets à portée. Le critère 3 le contrôle par le code. Toute correction se fait dans `terrain-donnees.js` et se signale.

**Boucles de poursuite** : (1) gradins ouest et (2) gradins est, reliés par la trouée centrale ; (3) salle, porte nord, couloir, porte sud ; (4) salle, réserve, passage technique, couloir ; (5) tour des étagères de la réserve. Le chariot coupe la boucle 3 sans isoler personne.

**Cachettes de vue** : debout derrière les tapis dressés, les étagères et les gradins ; accroupi derrière les plinths, les tatamis et le chariot.

**Règles des mobiles** : `collisions.definirObstacle` refuse (renvoie `false`) si un personnage touche la boîte d'arrivée. La collision change à la fin de `duree`, au moment où l'animation se termine. E bascule le chariot entre ses deux états, de n'importe quel côté.

## A4. Joueur, caractéristiques, objets

| Réglage | Valeur |
|---|---|
| Marche / sprint / accroupi | 2,4 / 4,6 / 1,2 m/s |
| Rayon ; yeux debout / accroupi | 0,30 m ; 1,60 / 0,95 m |
| Point visé par Philippe debout / accroupi | 1,40 / 0,70 m |
| Souffle maximal | 4 + 0,5 × endurance, en secondes de sprint |
| Récupération | 0,6 s/s en marchant, 1,2 s/s à l'arrêt ou accroupi, après 1 s sans sprint |
| À bout de souffle | sprint interdit jusqu'à 20 % de la jauge |
| Bruit : accroupi / marche / sprint | 0 / 5 / 12 m |
| Avec les baskets | sprint 5,0 m/s, bruit de marche 2,5 m, de sprint 8 m |
| Champ de vision | 75° |

**Touches** (`event.code`) : `KeyW/A/S/D` et flèches ; `ShiftLeft` sprint ; `KeyC` bascule accroupi ; `KeyE` interagir ; `KeyF` lancer le sifflet ; `KeyG` boire la gourde ; `Digit1` à `Digit4` et pavé numérique ; `Escape` pause. Ne pas utiliser Ctrl : Ctrl+W ferme l'onglet.

**Caractéristiques** : de 1 à 10. Départ : sang-froid 5, endurance 5, agilité 5, force 5, chance 3.

**Chance de réussite**, entière :

```
chance = borner(base + 5 × (carac − départ de la carac) + 2 × (chance − 3) − 15 × usages, 5, 95)
```

- Le terme `2 × (chance − 3)` est omis quand la caractéristique testée est la chance.
- `usages` : nombre de fois où ce même choix a déjà été joué en face à face. Philippe apprend. Toujours 0 pour un événement.
- Succès si `jets.entier(100) < chance`. Un choix sans test réussit toujours et affiche « sûr ».

**Objets**

| Id | Nom | Effet |
|---|---|---|
| `sifflet` | Sifflet | F : le lancer droit devant, à 12 m au plus ou au premier mur. Bruit de 20 m à l'arrivée. Consommé. Utilisable aussi en face à face |
| `baskets` | Baskets oubliées | Permanent, voir plus haut |
| `plan` | Plan du sous-sol | Révèle les emplacements du fusible et de la manivelle dans l'objectif |
| `fusible` | Fusible | Consommé au disjoncteur |
| `manivelle` | Manivelle | Ouvre la porte à la main. Conservée |
| `gourde` | Gourde | G : souffle à 100 %. Consommée. Utilisable aussi en dialogue |

Recevoir un objet déjà possédé, ou un indice sur un objet déjà possédé, donne +1 chance à la place. Un `fusible` reçu alors que le courant est rétabli donne aussi +1 chance. Un objet reçu par un événement disparaît de son emplacement.

**Interagir** : objet à portée, dans l'angle, avec une ligne libre depuis les yeux, en ignorant les boîtes qui contiennent le point ou en sont à moins de 0,1 m. S'il y en a plusieurs, le plus proche du centre de l'écran.

**Porte**, une seule interaction selon l'état :
- courant rétabli : appui sur E, la porte se lève en 18 s, bruit de 16 m au départ. Si Philippe est absent, il arrive 5 s plus tard. Il faut se cacher puis revenir ;
- sinon, manivelle : tenir E pendant `14 − 0,7 × (force − 5)` s, progression conservée, bruit de 6 m chaque seconde. À 100 %, elle s'ouvre en 3 s, avec le même bruit ;
- sinon : message de A7.

**Disjoncteur** : demande le fusible. Rétablit le courant pour le reste du niveau, bruit de 18 m.

**Sauvegarde** : `benzoni3d.options` et `benzoni3d.progression` = `{ version: 1, niveauSuivant: -2, stats, objets, temps, graine }`, écrite à la victoire seulement. Une nouvelle partie du terrain repart des valeurs de départ. `localStorage` indisponible : le jeu continue sans sauvegarder.

## A5. Philippe et Jacques

| Réglage de Philippe | Valeur |
|---|---|
| Ronde / soupçon / recherche / poursuite | 1,6 / 2,0 / 2,4 / 3,4 m/s |
| Charge après un échec | 1 s d'élan sur place, puis 3,9 m/s pendant 3 s, puis poursuite normale |
| Rayon ; hauteur des yeux | 0,35 m ; 1,60 m |
| Vue | cône de 110°, 12 m, ou 15 m si le courant est rétabli |
| Vue sur un joueur accroupi | 7 m, ou 3 m en zone sombre sans courant |
| Temps à vue avant poursuite | 0,3 s à moins de 5 m, 1,2 s au-delà |
| Proximité | à moins de 1,2 m avec une ligne libre, il remarque le joueur même de dos |
| Perte de trace | 5 s sans voir |
| Recherche | 12 s |
| Contact | 0,9 m entre les centres, avec une ligne libre |

**États** : `absent`, `ronde`, `soupcon`, `face`, `poursuite`, `recherche`, `etourdi`. L'élan et la charge sont dans `poursuite`.

| De | Vers | Cause (`cause`) |
|---|---|---|
| absent | ronde | 40 s de jeu (`arrivee`), par l'apparition la plus éloignée du joueur et hors de sa vue |
| ronde, recherche | soupcon | bruit entendu (`bruit`), annonce ou leurre (`leurre`), silhouette vue moins que le temps requis (`apercu`) |
| ronde, soupcon, recherche | poursuite | joueur vu assez longtemps (`vu`) ou trop proche (`proximite`) |
| poursuite | face | joueur vu à 6 m ou moins, aucun face à face depuis 60 s (`rencontre`) |
| face | etourdi, soupcon | choix réussi (`dialogue`) |
| face | poursuite | choix raté ou temps écoulé (`echec`), avec charge |
| poursuite | recherche | 5 s sans voir (`perdu`) |
| soupcon, recherche | ronde | lieu inspecté pendant 3 s, ou 12 s de recherche (`abandon`) |
| etourdi | recherche | fin de la durée (`reveil`) |

- **Perception honnête** : un bruit donne le lieu du bruit, pas le joueur. Pendant les 5 s de poursuite sans vue, Philippe va au dernier point vu. En recherche, il visite 3 points voisins de ce lieu.
- **Rythme** : pendant 20 s après un `abandon`, ses points de ronde sont à 12 m ou plus du joueur : c'est le répit. Après 60 s sans aucun état d'alerte, sa ronde vise un point de la zone du joueur, jamais sa position exacte.
- **Leurre** : il s'y rend en `soupcon` et y reste la durée indiquée. Il ignore les bruits, mais voit toujours. Exception : s'il part après un face à face réussi, il est **distrait** pendant 6 s, donc aveugle et sans danger au contact. Sinon, il reverrait aussitôt le joueur à 4 m.
- **Mise en place du face à face** : s'il est à moins de 4 m, il recule en ligne droite jusqu'à 4 m ou jusqu'au premier obstacle. Il se tourne vers le joueur et ne bouge plus. Si l'espace manque et qu'il reste à moins de 3 m, pas de face à face : la poursuite continue et le délai n'est pas consommé.
- **Après un échec** : le joueur récupère au moins 60 % de souffle, pour que la fuite soit possible.
- **Bloqué** (moins de 0,3 m en 1,5 s) : il recalcule son chemin. Les liens coupés sont exclus.
- `philippe-leurre`, `philippe-alerte` et `bruit` quand il est `absent` : un leurre retarde son arrivée de 20 s ; une alerte la fixe à 5 s ; un bruit ne fait rien.

**Jacques** ne poursuit pas et ne tue pas. Si son événement est tiré, il est en place dès le début, l'obstacle mobile correspondant est `present`, et il rit toutes les 12 s si le joueur est à moins de 15 m. Dès que l'événement est résolu, l'obstacle passe à `absent`, puis il s'éloigne en marchant (passage : vers T4 puis C0 ; gradins : vers B2 puis B1) et disparaît hors de vue, ou au bout de 10 s.
**Lancer** : 0,8 s d'annonce, puis un ballon dégonflé en ligne droite vers la position du joueur au moment du départ, à 8 m/s, sur 12 m au plus. S'il touche : lenteur de 3 s et bruit de 8 m. Il ne part qu'après la fermeture du dialogue, donc s'esquive.

## A6. Événements du bus

Noms exacts. `position` est `{x, y, z}`. Émetteur en abrégé : G = `gameplay-ia`, R = `decors-rendu`, S = `son-ambiance`. Un écouteur ne modifie jamais le contenu reçu.

| Nom | Contenu | Émis par | Écouté par |
|---|---|---|---|
| `partie:preparer` | `{ graine }` | G main | tous : remise à zéro |
| `partie:debut` | `{ graine }` | G main | G, R, S |
| `partie:pause` | `{ active, raison: 'echap'\|'souris'\|'onglet' }` | G main | G interface, S |
| `partie:gameover` | `{ cause, position, temps }` | G philippe | G, R, S |
| `partie:victoire` | `{ stats, objets, temps, evenements, graine, solution: 'courant'\|'manivelle' }` | G objectifs | G, R, S |
| `options:change` | `{ volume, sensibilite, reduireEffets }` | G options | G, R, S |
| `temps:echelle` | `{ echelle, dureeFondu }` (1 ou 0,1 ; 0,3 s) | G dialogues | R, S |
| `joueur:pas` | `{ position, allure, zone }` | G joueur | S |
| `joueur:souffle` | `{ etat: 'court'\|'vide'\|'retrouve' }` (25 %, 0 %, 60 %) | G joueur | S, G interface |
| `joueur:touche` | `{ par: 'ballon' }` | G jacques | R, S, G interface |
| `bruit` | `{ position, rayon, source }` | G joueur, objectifs, effets | G philippe |
| `philippe:etat` | `{ de, vers, cause, position }` | G philippe | R, S, G interface |
| `philippe:pas` | `{ position, etat, zone }` | G philippe | S |
| `philippe:charge` | `{ position, phase: 'elan'\|'depart' }` | G philippe | R, S |
| `philippe:arrivee` | `{ position, porte }` | G philippe | S |
| `jacques:etat` | `{ etat: 'attend'\|'rit'\|'vise'\|'part'\|'absent', position }` | G jacques | R, S |
| `jacques:lance` | `{ depart, direction }` | G jacques | S |
| `jacques:impact` | `{ position, touche }` | G jacques | R, S |
| `dialogue:ouvert` | `{ id, type: 'face'\|'evenement', titre, recit, replique, choix: [{ libelle, carac, chance, actif }], duree }` | G dialogues | G interface, S |
| `dialogue:resultat` | `{ id, choix, succes, texte, expire }` (`choix` = indice de 0 à 3, `null` si expiré) | G dialogues | G interface, philippe, jacques, S |
| `dialogue:ferme` | `{ id }` | G dialogues | G, S |
| `stat:change` | `{ stat, avant, apres }` | G effets | G interface, S |
| `objet:pris` | `{ id, position }` (`position` null si reçu en dialogue) | G objectifs, effets | R, S, G interface |
| `objet:utilise` | `{ id, position }` | G | S, G interface |
| `sifflet:lance` | `{ depart, arrivee }` | G objectifs | S |
| `obstacle:etat` | `{ id, etat, duree }` | G collisions | R, S |
| `courant:retabli` | `{ position }` | G objectifs | R, S, G philippe |
| `porte:manivelle` | `{ active, progression }` au début, à l'arrêt, chaque seconde | G objectifs | R, S, G interface |
| `porte:refus` | `{ position }` | G objectifs | S |
| `objectif:change` | `{ texte }` | G objectifs | G interface |
| `annonce` | `{ id, texte }` (haut-parleur) | G philippe, objectifs | S |
| `replique` | `{ qui: 'philippe'\|'jacques', id, texte, position }` | G philippe, jacques | S |
| `sous-titre` | `{ texte, qui, position, duree }` (`position` null = sans direction) | G et S | G interface |

**Qui émet les sous-titres** : G pour tout `annonce` et tout `replique`, dans la foulée. S pour les sons sans parole utiles à la survie : `[Porte qui claque]`, `[Pas lourds]` (toutes les 6 s au plus, à moins de 15 m et hors de vue), `[Rire de Jacques]`, `[Sifflet au loin]`. Jamais les deux.

`courant:retabli` donne les lumières ; l'enquête de Philippe vient du `bruit`, comme pour le reste.

## A7. Textes et données : `dialogues-donnees.js`

Textes définitifs, à copier tels quels. Une réussite s'écrit `ok`, un échec `ko`.

**Effets autorisés** : `['stat', id, delta]`, `['objet', id]`, `['perdre', id]`, `['bruit', rayon]` (à la position du joueur), `['souffle', pourcentage]` (négatif possible), `['lenteur', secondes]` (vitesse × 0,5), `['indice', 'fusible'|'manivelle']`, `['etourdi', secondes]`, `['philippe-leurre', point, secondes]`, `['philippe-alerte']` (il va à la position actuelle du joueur), `['charge']`, `['jacques-lance']`.

**Déroulement** : le temps passe à 0,1. Le joueur tourne la tête mais ne marche pas. Le résultat s'affiche 2 s, toujours au ralenti, puis les effets s'appliquent et le temps revient à 1. Durée de choix : 10 s en face à face, 15 s pour un événement. Si le temps expire : effets de `expire`, événement consommé.

**Souris** : elle reste verrouillée. Son mouvement vertical déplace la sélection et le clic valide. Sans verrouillage, les boutons se cliquent normalement.

**Déclenchement d'un événement** : tiré, non joué, joueur dans son `rect`, Philippe ni en `poursuite`, ni en `face`, ni à moins de 6 m à vue, et 10 s de jeu depuis le dernier dialogue.

**Tirage** : un des deux événements de Jacques, puis 4 des 6 autres.

```js
export const CARACS = {
  sangFroid: { nom: 'Sang-froid', depart: 5 }, endurance: { nom: 'Endurance', depart: 5 },
  agilite: { nom: 'Agilité', depart: 5 },      force: { nom: 'Force', depart: 5 },
  chance: { nom: 'Chance', depart: 3 },
};

export const FACE_A_FACE = {
  titre: 'PHILIPPE TE BARRE LA ROUTE',
  recit: 'Il est là, chronomètre au cou, l’air ravi. Le temps ralentit. Lui aussi, mais pas pour longtemps.',
  repliques: [
    '« VALOUUUUU ! On avait dit : encore une petite série ! »',
    '« Tu as signé pour une séance d’essai. L’essai n’est pas concluant. On recommence. »',
    '« Personne ne quitte le terrain avant la fin. Et il n’y a pas de fin ! »',
  ], // dans l'ordre, puis la dernière
  choix: [
    { id: 'battre', libelle: 'Se battre', carac: 'force', base: 40,
      ok: { texte: 'Tu lui envoies un ballon lesté. Il l’attrape, recule de trois mètres et s’assoit par terre, impressionné.', effets: [['etourdi', 8], ['stat', 'force', 1]] },
      ko: { texte: '« Belle passe ! » Il pose le ballon. « Maintenant, à moi. »', effets: [['charge']] } },
    { id: 'courir', libelle: 'Courir', carac: 'agilite', base: 55,
      ok: { texte: 'Feinte à gauche, départ à droite. Philippe félicite le vide pour son démarrage.', effets: [['etourdi', 4], ['souffle', 100], ['stat', 'agilite', 1]] },
      ko: { texte: 'Tu feintes à gauche. Tu pars à gauche. C’était donc une annonce.', effets: [['charge']] } },
    { id: 'parler', libelle: 'Parler', carac: 'sangFroid', base: 50,
      ok: { texte: '« Jacques range tes plots par couleur. » Philippe pâlit. « Par COULEUR ? » Il part vérifier la réserve.', effets: [['philippe-leurre', 'R4', 15], ['stat', 'sangFroid', 1]] },
      ko: { texte: '« Jacques range tes plots. » Philippe réfléchit. « Jacques n’a jamais rien rangé. »', effets: [['charge']] } },
    // Objet utilisé : sifflet d'abord, sinon gourde. Aucun des deux : grisé, libellé « Utiliser un objet (rien en poche) ».
    { id: 'objet', libelle: 'Utiliser un objet', carac: 'chance', requisUn: ['sifflet', 'gourde'], variantes: {
      sifflet: { libelle: 'Siffler la mi-temps', base: 75,
        ok: { texte: 'Tu siffles la mi-temps. Philippe, par réflexe, part chercher les quartiers d’orange.', effets: [['perdre', 'sifflet'], ['philippe-leurre', 'A1', 15]] },
        ko: { texte: 'Le sifflet fait « pfuit ». Philippe est déçu par ton souffle.', effets: [['perdre', 'sifflet'], ['charge']] } },
      gourde: { libelle: 'Vider la gourde sur le sol', base: 65,
        ok: { texte: 'Philippe glisse, tourne deux fois et termine sur une pose. Il attend une note.', effets: [['perdre', 'gourde'], ['etourdi', 7]] },
        ko: { texte: '« Bravo, on nettoie toujours son parquet ! » Il contourne la flaque.', effets: [['perdre', 'gourde'], ['charge']] } } } },
  ],
  expire: { texte: 'Tu ouvres la bouche. Rien ne sort. Philippe prend ça pour un oui.', effets: [['charge']] },
};

const SOUFFLER = [['souffle', 40]];

export const EVENEMENTS = {
  'distributeur': {
    titre: 'LE DISTRIBUTEUR',
    recit: 'Une gourde pend à sa spirale depuis 1974. Une pancarte dit : « En panne depuis hier. »',
    replique: 'La machine ronronne. Elle n’est branchée à rien.',
    choix: [
      { libelle: 'Secouer la machine', carac: 'force', base: 50,
        ok: { texte: 'La gourde tombe. La machine te rend aussi ta dignité, dans la monnaie.', effets: [['objet', 'gourde'], ['stat', 'force', 1]] },
        ko: { texte: 'La machine se met à chanter l’hymne du club. Très fort.', effets: [['bruit', 15]] } },
      { libelle: 'Glisser un jeton de vestiaire', carac: 'chance', base: 50,
        ok: { texte: 'Elle accepte le jeton. Il ne faudra plus jamais douter des jetons.', effets: [['objet', 'gourde'], ['stat', 'chance', 1]] },
        ko: { texte: 'Elle avale le jeton et affiche : « Merci. »', effets: [['stat', 'sangFroid', -1]] } },
      { libelle: 'Reprendre ton souffle contre la vitre', ok: { texte: 'La vitre est fraîche. C’est le meilleur moment de ta journée.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Tu as fixé une gourde pendant quinze secondes. Elle a gagné.', effets: [['stat', 'sangFroid', -1]] },
  },
  'micro': {
    titre: 'LE MICRO EST OUVERT',
    recit: 'Sur la table de marque, un micro à piles grésille. Il commande tous les haut-parleurs du sous-sol.',
    replique: 'Une étiquette : « Réservé à Philippe. Signé : Philippe. »',
    choix: [
      { libelle: 'Imiter Philippe', carac: 'sangFroid', base: 45,
        ok: { texte: '« ICI PHILIPPE. PHILIPPE EST ATTENDU PRÈS DES GRADINS. » Au loin : « J’ARRIVE, PHILIPPE ! »', effets: [['philippe-leurre', 'A16', 20], ['stat', 'sangFroid', 1]] },
        ko: { texte: 'Ta voix déraille, puis le larsen. Tout le sous-sol sait maintenant où tu es.', effets: [['bruit', 25]] } },
      { libelle: 'Démonter l’ampli', carac: 'agilite', base: 55,
        ok: { texte: 'Le fusible de rechange était scotché dessous. Merci, Philippe.', effets: [['objet', 'fusible']] },
        ko: { texte: 'Un ressort s’échappe. Tu ne sauras jamais d’où.', effets: [['bruit', 12], ['stat', 'sangFroid', -1]] } },
      { libelle: 'Respirer loin du micro', ok: { texte: 'Tu respires. Personne ne t’entend. C’est nouveau.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le micro diffuse quinze secondes de ton hésitation.', effets: [['bruit', 15]] },
  },
  'mannequin': {
    titre: 'LE REMPLAÇANT',
    recit: 'Un mannequin en survêtement t’attend entre les étagères. Son dossard dit : « VALENTIN, TITULAIRE ».',
    replique: 'Il a l’air plus motivé que toi.',
    choix: [
      { libelle: 'L’envoyer rouler sur le terrain', carac: 'agilite', base: 55,
        ok: { texte: 'Il glisse jusqu’au rond central. Au loin : « ENFIN, VALENTIN ! Tiens-toi droit ! »', effets: [['philippe-leurre', 'A7', 20], ['stat', 'agilite', 1]] },
        ko: { texte: 'Il perd un bras, qui trouve les cymbales. Il y avait donc des cymbales.', effets: [['bruit', 15]] } },
      { libelle: 'Lui prendre son brassard', carac: 'chance', base: 50,
        ok: { texte: 'Capitaine Valentin. L’équipe est réduite, mais unie.', effets: [['stat', 'sangFroid', 2]] },
        ko: { texte: 'Sa tête pivote vers toi. C’est le ressort. C’est sûrement le ressort.', effets: [['stat', 'sangFroid', -1]] } },
      { libelle: 'Lui demander conseil', ok: { texte: 'Il ne dit rien. C’est le meilleur coach du bâtiment.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Vous vous êtes regardés longtemps. Il n’a pas cligné.', effets: [['stat', 'sangFroid', -1]] },
  },
  'objets-trouves': {
    titre: 'LES OBJETS TROUVÉS',
    recit: 'Sous les gradins, un carton : « OBJETS TROUVÉS. NE PAS TROUVER. »',
    replique: 'Quelque chose, au fond, fait « pouet ».',
    choix: [
      { libelle: 'Plonger les deux bras dedans', carac: 'chance', base: 50,
        ok: { texte: 'Une gourde pleine ! Et un gant. Tu laisses le gant.', effets: [['objet', 'gourde'], ['stat', 'chance', 1]] },
        ko: { texte: 'C’était un klaxon de supporter. En parfait état.', effets: [['bruit', 15]] } },
      { libelle: 'Trier sans un bruit', carac: 'agilite', base: 55,
        ok: { texte: 'Entre deux moufles gauches, un sifflet. Tes doigts sont des ninjas.', effets: [['objet', 'sifflet'], ['stat', 'agilite', 1]] },
        ko: { texte: 'Une quille tombe. Puis les neuf autres.', effets: [['bruit', 10]] } },
      { libelle: 'T’asseoir sur le carton', ok: { texte: 'Tu souffles un peu. Le carton fait « pouet » avec tact.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le carton s’est affaissé tout seul. Bruyamment.', effets: [['bruit', 10]] },
  },
  'parcours': {
    titre: 'LE PARCOURS DU COACH',
    recit: 'Plinths, tapis, plots : un parcours au millimètre. Un chronomètre géant affiche « VALENTIN : JAMAIS TERMINÉ ».',
    replique: 'Le chronomètre démarre tout seul.',
    choix: [
      { libelle: 'Terminer le parcours', carac: 'endurance', base: 50,
        ok: { texte: 'Terminé ! Le chronomètre affiche « BIEN », puis « ENCORE ».', effets: [['stat', 'endurance', 2], ['souffle', 100]] },
        ko: { texte: 'Le dernier plot était un piège. Les plots sont toujours des pièges.', effets: [['souffle', -60], ['bruit', 10]] } },
      { libelle: 'Saboter le chronomètre', carac: 'agilite', base: 50,
        ok: { texte: 'Il indique désormais « VACANCES ». Une note tombe du boîtier.', effets: [['stat', 'agilite', 1], ['indice', 'manivelle']] },
        ko: { texte: 'Il sonne la fin de la mi-temps. Il n’y avait pas de mi-temps.', effets: [['bruit', 18]] } },
      { libelle: 'Contourner les plots, dignement', ok: { texte: 'Tu marches entre les plots. Quelque part, un coach frissonne.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le chronomètre affiche « FORFAIT » et le fait savoir.', effets: [['bruit', 12]] },
  },
  'telephone': {
    titre: 'LE TÉLÉPHONE MURAL',
    recit: 'Un vieux téléphone sonne dans le couloir. Son fil est coupé.',
    replique: '« Dring », insiste-t-il.',
    choix: [
      { libelle: 'Décrocher et chuchoter', carac: 'sangFroid', base: 55,
        ok: { texte: '« Standard, bonsoir. La manivelle ? Je regarde… Voilà. Bon courage, monsieur. »', effets: [['indice', 'manivelle'], ['stat', 'sangFroid', 1]] },
        ko: { texte: '« Standard, bonsoir. Ne quittez pas, je vous passe Philippe. »', effets: [['philippe-alerte']] } },
      { libelle: 'Arracher l’appareil', carac: 'force', base: 50,
        ok: { texte: 'Silence. Tu tiens un téléphone. Tu te sens plus fort et un peu bête.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Il tient bon. Il sonne plus fort, vexé.', effets: [['bruit', 16]] } },
      { libelle: 'Poser le combiné à côté', ok: { texte: 'Musique d’attente. Pour une fois, c’est le téléphone qui patiente.', effets: SOUFFLER } },
    ],
    expire: { texte: 'Le répondeur se déclenche : « VOUS ÊTES BIEN DANS LE COULOIR. »', effets: [['bruit', 14]] },
  },
  'jacques-passage': {
    titre: 'JACQUES FAURE TIENT LE PASSAGE',
    recit: 'Il occupe toute la largeur, un ballon dégonflé sous chaque bras.',
    replique: '« HALTE ! Péage ! C’est un ballon gonflé, ou demi-tour ! »',
    choix: [
      { libelle: 'Te faufiler', carac: 'agilite', base: 50,
        ok: { texte: 'Tu passes entre lui et le tuyau. Il verbalise le tuyau.', effets: [['stat', 'agilite', 1]] },
        ko: { texte: '« FRAUDE ! » Il arme son ballon.', effets: [['jacques-lance']] } },
      { libelle: 'Annoncer un inventaire surprise', carac: 'sangFroid', base: 55,
        ok: { texte: '« Un inventaire ? Avec Philippe ? » Il détale en te laissant ses consignes de rangement.', effets: [['stat', 'sangFroid', 1], ['indice', 'fusible']] },
        ko: { texte: '« J’ADORE les inventaires ! UN BALLON ! DEUX BALLONS ! »', effets: [['bruit', 16]] } },
      { libelle: 'Forcer le passage', carac: 'force', base: 45,
        ok: { texte: 'Il rebondit contre l’armoire. Ses ballons, non.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'C’est comme pousser un matelas qui rit. Il s’écarte et vise.', effets: [['stat', 'sangFroid', -1], ['jacques-lance']] } },
      { libelle: 'Payer avec ta gourde', requis: 'gourde',
        ok: { texte: '« Elle est gonflée ? Presque ! Passez, client ! » Il te souhaite bonne chance, et ça marche.', effets: [['perdre', 'gourde'], ['stat', 'chance', 2]] } },
    ],
    expire: { texte: '« Le client ne sait pas ? Le client reçoit ! »', effets: [['jacques-lance']] },
  },
  'jacques-gradins': {
    titre: 'PLUIE DE BALLONS MOUS',
    recit: 'Jacques Faure bouche la trouée des gradins, debout devant un tas de ballons raplaplas.',
    replique: '« HÉ HÉ ! J’en ai dégonflé cinquante ! ATTRAPE ÇA ! »',
    choix: [
      { libelle: 'Esquiver', carac: 'agilite', base: 55,
        ok: { texte: 'Le ballon s’écrase derrière toi avec un bruit de crêpe.', effets: [['stat', 'agilite', 1]] },
        ko: { texte: 'Tu esquives le premier. Il en avait prévu un second.', effets: [['jacques-lance']] } },
      { libelle: 'Le renvoyer', carac: 'force', base: 45,
        ok: { texte: 'En pleine moustache. « Règlement ! Il me faut le règlement ! » Il part le chercher.', effets: [['stat', 'force', 1]] },
        ko: { texte: 'Un ballon mou ne se renvoie pas. Il se subit.', effets: [['souffle', -40], ['jacques-lance']] } },
      { libelle: 'Applaudir', carac: 'sangFroid', base: 60,
        ok: { texte: 'Ému, il salue trois fois et t’offre un secret de gardien de but.', effets: [['stat', 'sangFroid', 1], ['indice', 'fusible']] },
        ko: { texte: '« UN RAPPEL ? » Il chante. Tout le sous-sol en profite.', effets: [['bruit', 18]] } },
      { libelle: 'Lever les mains et attendre', ok: { texte: 'Il cherche sa mire, l’oublie, puis s’en va. Tu as pu souffler.', effets: SOUFFLER } },
    ],
    expire: { texte: '« Trop lent ! »', effets: [['jacques-lance']] },
  },
};
```

Les libellés s'affichent ainsi : `1. Se battre (force) : 40 %`, ou `3. Lui demander conseil : sûr`. Un choix avec `requis` absent des poches est grisé et suivi de « (il te manque : gourde) ».

**`REPLIQUES`** (tirées sans répétition immédiate ; 8 s au moins entre deux répliques de Philippe, sauf `annonce`)

| Clé | Moment | Textes |
|---|---|---|
| `debut` (annonce) | 2 s | « VALOUUUUU… JE DESCENDS ! » |
| `programme` (annonce) | 20 s | « Valentin. J'ai préparé un petit programme. Il dure toujours. » |
| `arrivee` | entrée | « JE SUIS EN BAS ! Qui a touché à mes plots ? » |
| `ronde` | toutes les 25 s environ | « Une-deux, une-deux… il est où, le trois ? » / « Je ne suis pas fâché ! Je suis échauffé ! » / « Le repos, c'est pour les gens qui dorment ! » |
| `soupcon` | entrée | « Ça, c'était une semelle. » / « J'entends quelqu'un qui ne s'entraîne pas ! » / « Jacques ? Non. Trop discret. » |
| `poursuite` | entrée | « VALENTIN ! C'EST TERMINÉ ! » / « Voilà ! VOILÀ ! C'est ça, le cardio ! » / « Tu cours bien ! Cours moins bien ! » |
| `recherche` | entrée | « On va arrêter de jouer à cache-cache, non ? » / « Tu te caches ? C'est du gainage, ça ! » |
| `abandon` | retour en ronde | « Bon. Je compte ça comme une série. » |
| `etourdi` | entrée | « Pause technique. J'ai dit TECHNIQUE. » |
| `courant` (annonce) | courant rétabli | « De la lumière ? Parfait. Séance de nuit ! » |
| `porte` (annonce) | porte ouverte | « Cette porte est réservée à ceux qui ont fini ! PERSONNE N'A FINI ! » |
| `jacques-rire` | rire de Jacques | « HÉ HÉ HÉ ! » |

**`TEXTES`**

| Où | Texte |
|---|---|
| Accueil | ESCAPE FROM BENZONI / Le terrain, niveau -3 |
| Fiche | GYMNASE MUNICIPAL, FICHE D'ADHÉRENT. Nom : Valentin. Âge : 27 ans. Formule : une séance d'essai. Durée : sans fin (ajouté au stylo rouge). Coach : Philippe. |
| Mention | Personnages et lieu entièrement fictifs. |
| Boutons | Entrer dans le gymnase / Options / Reprendre / Recommencer / Accueil |
| Options | Volume / Sensibilité de la souris / Réduire les effets (clignotements, secousses, grain) |
| Pause | TEMPS MORT. Philippe est contre, mais il attend. |
| Commandes | Bouger : ZQSD. Courir : Maj. S'accroupir : C. Agir : E. Sifflet : F. Gourde : G. Choisir : 1 à 4. |
| Objectif 1 | Trouve une sortie vers les vestiaires. |
| Objectif 2 (porte vue ou refusée) | Ouvre la porte coupe-feu : rétablis le courant ou trouve une manivelle. |
| Objectif 3a (fusible pris) | Pose le fusible au disjoncteur, dans la réserve. |
| Objectif 3b (manivelle prise) | Actionne la porte coupe-feu avec la manivelle. |
| Objectif 4a (courant) | Appuie sur le bouton de la porte coupe-feu. |
| Objectif 4b (porte ouverte) | La porte est ouverte. Cours ! |
| Indice (ajouté à l'objectif) | Fusible : {nom}. / Manivelle : {nom}. |
| Porte bloquée | Pas de courant, pas de manivelle. La porte se contente d'être une porte. |
| Disjoncteur sans fusible | Il manque un fusible. À la place, un mot : « Je l'ai rangé. Jacques. » |
| Invites | Prendre : {objet} / Poser le fusible / Appuyer sur le bouton / Tenir E : tourner la manivelle / Déplacer le chariot |
| Game over | PHILIPPE T'A RATTRAPÉ / Programme du jour : quatre cents tours. Programme de demain : pareil. |
| Cause `vu`, `proximite`, `rencontre`, `apercu` | Il t'a vu, et tu n'as pas cassé sa ligne de vue à temps. |
| Cause `bruit` | Il t'a entendu. Accroupi, tu ne fais aucun bruit. |
| Cause `leurre` | Il inspectait un bruit, et tu étais sur son chemin. |
| Cause `echec` | Il a chargé après ton choix raté. Garde du souffle pour sprinter. |
| Autre cause | Il te cherchait, et tu étais au mauvais endroit. |
| Bilan | SÉANCE TERMINÉE / Caractéristiques / Objets / Temps / Événements / Graine |
| Suite | La suite : vestiaires, à venir. |

La cause du game over est celle du dernier passage en `soupcon`, `poursuite` ou `face`. Si l'objectif a deux solutions en cours (3a et 3b), afficher les deux lignes.

**HUD** : objectif en haut à gauche ; souffle en bas, visible quand il n'est pas plein ; objets et caractéristiques en bas à gauche, en petit ; sous-titres en bas au centre, avec une flèche vers la source ; point central de visée. Aucun indicateur de position de Philippe : c'est le son et les sous-titres qui informent.

## A8. Rendu et personnages

`rendu.creerPersonnage(nom)`, avec `'philippe'` ou `'jacques'`, ajoute le sprite à la scène et renvoie aussitôt un objet utilisable (invisible tant que les images chargent) :

```js
{
  objet,                                  // THREE.Object3D, origine aux pieds
  definirPosition(x, z),
  definirOrientation(yaw),                // direction du regard, convention de A2
  jouer(animation, { boucle = true, ips }),
  definirVisible(booleen),
  get animation(),                        // nom en cours
}
```

`G` crée les personnages et les pilote à chaque image. `rendu.rendre` tourne les panneaux vers la caméra (axe vertical seulement), choisit la vue et avance les images avec le temps du jeu, donc ralenties pendant un dialogue. `rendu.creerBallon()` renvoie `{ definirPosition(x, y, z), definirVisible(b) }`.

Fichiers présents dans `assets/characters/` :

| Animation | Philippe | Jacques | Images par seconde |
|---|---|---|---|
| `immobile` | `sprites/philippe_direction_{front,back,profile_left,profile_right}.png` | idem `jacques_…` | fixe |
| `marche` | `animations/philippe_walk_01…07.png` | `jacques_walk_01…07.png` | 8 |
| `course` | `philippe_run_01…07.png` | absente | 12 |
| `geste` | `philippe_gesture_01…05.png` | absente | 6 |
| `rire` | absente | `jacques_laugh_01…05.png` | 8 |
| `lancer` | absente | `jacques_throw_01…06.png` | 8, sans boucle |

- **Usage** : ronde, soupçon et recherche → `marche` ; poursuite → `course` ; face et élan → `geste` ; étourdi → `immobile` avec un balancement lent ; Jacques qui attend → `immobile`, qui rit → `rire`, qui vise → `lancer`, qui part → `marche`. Animation absente : jouer `immobile` et prévenir en console.
- **Vues** : les animations n'existent que dans une orientation. `decors-rendu` vérifie laquelle et la retourne en miroir pour l'autre côté. Vu de dos (à plus de 120° de son regard) : image `back` avec un rebond vertical de 4 cm au rythme des pas.
- **Taille** : Philippe 1,80 m, Jacques 1,70 m. Les images d'animation (environ 50 px de haut) et de direction (plus de 100 px) ont des tailles différentes : ajuster l'échelle par animation pour que la silhouette ne change pas de taille, et poser la dernière ligne non transparente sur le sol.
- **Tenue** : les shorts des petites images sont presque couleur peau. S'ils ne se lisent pas à 4 m, les teinter en rouge brique `#A83225` au chargement ou dans une copie des images. Ne pas modifier les originaux.
- `NearestFilter`, `alphaTest` 0,5, matériau peu sensible à la lumière pour rester lisible, avec un minimum d'éclairement.

**Décor** : référence `level-03-terrain.png`. Parquet verni à lignes crème, béton peint, soubassement rouge brique, bandes orange courbes, espaliers et affiches sur les murs (sans collision, 15 cm d'épaisseur au plus). Au troisième sous-sol, les « fenêtres » du mur ouest sont des caissons lumineux qui montrent un jardin peint, avec une plaque : « VUE SUR JARDIN (PEINTE) ». Textures dessinées par code ou aplats. Aucune image de fond plaquée sur un mur.

**Lumière avant le courant** : caissons orangés faibles, veilleuses, halo aux portes de la réserve et du couloir, voyant rouge sur la porte coupe-feu. Rester lisible : on doit distinguer une silhouette à 12 m dans la grande salle. **Après** : néons allumés en 1,5 s, voyant vert, zones sombres plus claires. Deux lumières à ombres au plus. Un seul néon fatigué, au couloir, à 2 éclats par seconde au plus, fixe avec `reduireEffets`.

**Objets** : visibles à leur emplacement réel, avec un léger liseré clair à moins de 4 m. Un événement tiré se signale par son objet (voyant, combiné qui tremble, carton entrouvert) ; un événement non tiré garde un objet inerte.

**Post-traitement** : grain et vignettage légers. Teinte brique au bord de l'écran pendant une poursuite, secousse de 0,2 s à la charge et au ballon reçu : supprimées avec `reduireEffets`, ainsi que le grain.

## A9. Débogage

Avec `?debug=1`, le jeu expose `window.__jeu` et n'exige pas le verrouillage de la souris, dont l'absence ne met alors pas en pause. Sa perte, une fois obtenu, met toujours en pause.

```js
window.__jeu = {
  graine, etat, options, joueur, philippe, jacques, donnees, // références vivantes
  journal,                         // 300 derniers événements du bus : { t, nom, contenu }
  demarrer(graine),                // nouvelle partie sans passer par l'accueil
  teleporter(x, z, yaw),
  placerPhilippe(x, z, yaw, etat), // le fait entrer s'il est absent
  figerPhilippe(booleen),
  donner(idObjet), definirStats({ force: 8 }),
  ouvrirDialogue(id),              // 'face' ou un id d'événement, sans condition
  forcerJet(true | false | null),  // null = normal
  avancer(secondes),               // simule par pas de 1/60 s, sans rendu
  verifierPlan(),                  // tableau d'erreurs
  mesures(),                       // { appels, triangles, images, sources, contexteAudio }
};
```

`verifierPlan()` contrôle : chaque lien à 0,45 m au moins de toute boîte (états de départ), les points dans une zone, le graphe connexe depuis A6, y compris avec le chariot bloquant ou avec l'un des deux Jacques présent, et pour chaque interaction et emplacement un point libre à moins de 1,5 m, relié à un point de passage par une ligne libre.

## A10. Son

Aucun fichier à ajouter : synthèse Web Audio, plus `assets/audio/music/Room_Without_Keys.mp3` en boucle. Voix : pas d'enregistrement. Un grognement ou un grésillement synthétique, rythmé sur la longueur du texte, accompagne `annonce` et `replique` ; le sous-titre porte le sens.

| Événement | Son |
|---|---|
| `partie:debut` | ambiance : ventilation, résonance large, grincement rare |
| `philippe:arrivee` | porte lourde qui claque, à sa position |
| `philippe:pas` | pas lourds et cliquetis du chronomètre ; portée utile de 20 m ; plus rapides et lourds en poursuite ; étouffés à travers un mur |
| `philippe:etat` | ronde : musique basse et filtrée. Soupçon : la musique se retire. Poursuite : musique ouverte et percussion. Recherche : cœur et ambiance. Étourdi : oiseaux dérisoires, 2 s |
| `philippe:charge` | élan : inspiration et semelle qui crisse. Départ : impact sourd |
| `joueur:pas`, `joueur:souffle` | parquet, béton ou métal selon la zone, rien accroupi ; souffle court |
| `dialogue:ouvert`, `temps:echelle` | tout descend dans le grave, tic-tac sur la durée du choix |
| `dialogue:resultat` | petit motif, montant ou descendant |
| `courant:retabli` | claquement, puis bourdonnement des néons jusqu'à la fin |
| `obstacle:etat`, `porte:manivelle`, `porte:refus` | roulettes, rouages, vérin, poignée bloquée |
| `sifflet:lance` | sifflet qui roule, à l'arrivée |
| `jacques:etat`, `:lance`, `:impact` | rire étouffé, flop mou |
| `partie:gameover` | coup de sifflet final, puis silence |
| `partie:victoire` | porte qui se referme, thème apaisé |

`audio.demarrer()` est appelé par `main.js` au clic d'accueil. S'il échoue, le jeu continue en silence. Limiteur en sortie. Aucun événement ne dépasse de plus de 6 dB le niveau de la poursuite.

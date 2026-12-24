# Brief V1 — Commun : trois niveaux, dans le noir

**Intention** : avoir peur d'allumer sa lampe, et peur de l'éteindre.

**Demande de Jules** : « pas assez dark », « vraiment oppressant », terrain de handball, événements aléatoires, passer de -3 à -2 à -1, plus de contenu.

**Déroulé** : -3 → escalier → -2 → escalier ou ascenseur → -1 → bilan. Chaque niveau a deux solutions, un moteur ou un verrou lent à faire survivre, 4 ou 5 événements à dialogue et des incidents imprévisibles. Visé : 4 à 6 min par niveau, 15 à 20 min en tout. Un game over renvoie au début du niveau.

**Hors périmètre** : rez-de-chaussée, sauvegarde en cours de partie, piles pour la lampe, combat en temps réel, nouveaux sprites, voix enregistrées, manette, mobile, vrais reflets.

## Qui fait quoi

Lire ce fichier, puis seulement celui de son niveau. `terrain-3.md` reste valable **sauf** ce qui est changé ici ; son plan (A3) est remplacé.

| Agent | Fichiers | Quand |
|---|---|---|
| **G** `gameplay-ia` | `src/main.js`, `src/noyau/` (hors `dialogues/`), `src/joueur/`, `src/ia/`, `src/interface/`, `jeu3d/index.html` | étape 1 |
| **R** `decors-rendu`, socle et -3 | `src/rendu/`, `src/monde/{index,socle,materiaux,geometrie}.js`, `src/monde/decors/terrain.js` ; supprime `monde/terrain.js` et `monde/terrain-donnees.js` | étape 1 |
| **S** `son-ambiance` | `src/audio/` | étape 1 |
| **R2** `decors-rendu`, -2 | `src/monde/decors/vestiaires.js` seulement | étape 2, dès que le socle de R tourne |
| **R1** `decors-rendu`, -1 | `src/monde/decors/salles.js` seulement | étape 2, en même temps que R2 |
| **T** `tests-qualite` | `jeu3d/tests/` | étape 3 |

R livre d'abord le socle et un **décor gris générique** pour tout niveau sans constructeur (murs, sols, obstacles en boîtes, îlots, panneaux). G et S peuvent ainsi jouer les trois niveaux sans attendre R2 et R1.

**Données déjà écrites, propriété de `direction-jeu`** : `src/monde/niveaux/` et `src/noyau/dialogues/`. Une erreur de plan ou de texte se signale. Exception : une correction de coordonnées exigée par `verifierPlan()` est faite par G et rapportée.

## Critères d'acceptation communs

Avec `?debug=1&graine=7` sauf mention contraire. « Avancer » = `__jeu.avancer()`.

**Niveaux**
- [ ] C1. Aucune erreur de console, requête en échec ou requête externe sur une partie entière -3 → -2 → -1.
- [ ] C2. `__jeu.verifierPlan()` renvoie `[]` pour chacun des trois niveaux : liens à 0,45 m, ouvertures d'au moins 1,2 m, lieux à moins de 1,5 m d'un point accessible, graphe connexe dans chaque état des mobiles, au moins deux cycles.
- [ ] C3. Finir le -3 affiche l'interlude « NIVEAU -2 », puis le -2 démarre en moins de 8 s, sans rechargement de page. De même vers le -1.
- [ ] C4. Au changement de niveau : caractéristiques, usages du face à face, sifflet, gourde, baskets et badge sont conservés ; fusibles, clés et plans ne le sont pas.
- [ ] C5. Game over au -2 puis « Recommencer ce niveau » : on repart au -2 avec les caractéristiques et objets de l'entrée, mêmes emplacements et événements. « Nouvelle partie » repart du -3 avec les valeurs de départ.
- [ ] C6. Le bilan final n'apparaît qu'après le -1 et contient « La suite : rez-de-chaussée, à venir. »
- [ ] C7. `?debug=1&niveau=-2` ouvre le -2. Sans `debug=1`, `niveau` est ignoré.
- [ ] C8. Trois allers `__jeu.allerNiveau` -3 → -1 → -3 : `geometries` et `textures` de `mesures()` reviennent à ± 5 % de leur valeur initiale.
- [ ] C9. Un robot qui connaît tout, **en marchant**, sans Philippe ni événement, met au moins 135 s par niveau et par solution (graines 1 à 10). Au -1, compter le leurre par l'interphone.

**Oppression**
- [ ] C10. Luminance moyenne (0,2126 R + 0,7152 G + 0,0722 B, sur 255), capture 1280 × 720 sans interface, aux `poses` de chaque niveau : pose `noir` lampe éteinte entre 4 et 16 ; lampe allumée entre 18 et 55 et au moins 2,2 fois plus ; pose d'îlot lampe éteinte entre 14 et 45.
- [ ] C11. Lampe éteinte dans le noir, Philippe devant un îlot à 12 m : l'écart moyen entre sa silhouette et le fond est d'au moins 12 niveaux sur 255.
- [ ] C12. T et clic droit basculent la lampe. Philippe voit de face un joueur debout à 16 m avec lampe, jamais à 8 m sans lampe hors d'un îlot.
- [ ] C13. Philippe à plus de 15 m : la lampe ne vacille pas. À 6 m : elle vacille, jamais plus de 3 creux par seconde. Avec « Réduire les effets » : baisse continue, sans aucun creux.
- [ ] C14. Le stress monte dans le noir sans lampe, baisse dans un îlot, et suit C7 à ± 10 %. À 80, un `bruit` de source `souffle` part toutes les 2,5 s. À 60, aucun.
- [ ] C15. En ronde, Philippe s'arrête pour écouter 2,5 à 4 s au moins une fois par 30 s, sans pas ni sifflotement. Il coupe la lumière d'une zone au plus une fois par 75 s.
- [ ] C16. Accroupi et immobile dans le noir, lampe éteinte, à 3 m devant lui : non vu.

**Cachettes**
- [ ] C17. E devant une cachette : le joueur est dedans en 0,6 s, la lampe s'éteint, E le ressort sur un point libre. Philippe qui passe sans fouiller ne déclenche rien.
- [ ] C18. Entrer sous ses yeux : il ouvre, game over, cause « Il t'a vu entrer ». Entrer sans être vu : fouille possible, chance affichée égale à C7 ; réussite, il repart ; échec, face à face immédiat.

**Incidents**
- [ ] C19. Sur 5 min de jeu, graines 1 à 10 : entre 6 et 14 incidents, écarts d'au moins 20 s, jamais deux fois de suite le même, au moins 5 différents. Aucun pendant un dialogue, une poursuite, un code ou une fouille.
- [ ] C20. `__jeu.forcerIncident(id)` fonctionne pour les 18 identifiants dans un niveau compatible, puis tout revient à l'état précédent (lumières, portes, tableaux).

**Technique**
- [ ] C21. Pire vue de chaque niveau : au plus 200 appels et 200 000 triangles. Une seule lumière à ombre portée, la lampe.
- [ ] C22. Changement de niveau : au plus 3 s de calcul sur la machine de test.
- [ ] C23. « Réduire les effets » : ni secousse, ni vacillement, ni grain ; les coupures de lumière durent 1 s de fondu.
- [ ] C24. Les critères 5 à 14 et 17 à 25 de `terrain-3.md` passent encore, avec les distances de vue de C7.

## Hypothèses et questions pour Jules

Voir `STUDIO.md`. Rien ne bloque le code.

---

# ANNEXE — Contrat

## C1. Fichiers et exports

```
src/monde/niveaux/index.js     NIVEAUX { terrain, vestiaires, salles }, ORDRE        (écrit)
src/noyau/dialogues/index.js   DIALOGUES[id] { EVENEMENTS, FACE_A_FACE, REPLIQUES }, INCIDENTS, TEXTES_V1, REPLIQUES_V1  (écrit)
src/monde/index.js             creerMonde(contexte) → { init, update, definirLumiere, definirVapeur, detruire }      R
src/monde/socle.js             creerSocle(contexte, donnees) → voir C9                                              R
src/monde/decors/<id>.js       creerDecorTerrain | creerDecorVestiaires | creerDecorSalles (socle) → { update(dt), remettre(), detruire() }
src/noyau/niveaux.js           creerNiveaux(contexte) → { charger(id), recommencer(), suivant() }                   G
src/noyau/conditions.js        verifier(liste, contexte) → booléen                                                  G
src/noyau/metteur-en-scene.js  creerMetteurEnScene(contexte)                                                        G
src/noyau/stress.js, src/joueur/torche.js, src/joueur/cache.js   creerStress, creerTorche, creerCache               G
```

`monde/index.js` importe les trois constructeurs. `main.js` met `contexte.donnees = NIVEAUX[id]` et `contexte.dialoguesNiveau = DIALOGUES[id]`.

**Règle n° 1** : `contexte.donnees` change en cours de partie. Aucun module ne le garde dans une variable à la création : il le relit à `niveau:charger`. C'est à corriger dans `collisions`, `navigation`, `joueur`, `philippe`, `jacques`, `dialogues`, `objectifs`, `debug`, `audio`.

## C2. Cycle de vie

| Moment | Qui | Quoi |
|---|---|---|
| Nouvelle partie | `main` | `etat.reinitialiser(graine)`, `partie:preparer`, `charger('terrain')`, `partie:debut` |
| `charger(id)` | `niveaux` | `niveau:quitter` s'il y en a un ; change `donnees` ; `etat.reinitialiserNiveau()` ; tirage ; `niveau:charger` (tous reconstruisent, dans l'ordre collisions, monde, navigation, joueur, philippe, jacques, dialogues, objectifs, reste) ; `niveau:pret` |
| Sortie atteinte | `objectifs` | `niveau:termine`. Après -3 et -2 : phase `interlude`, `charger(suivant)` sous l'écran noir, puis `jeu`. Après -1 : phase `victoire`, `partie:victoire` |
| Recommencer | `niveaux` | restaure `etat.entree`, puis `charger(id)` avec la même graine |

- **Un seul endroit remet à zéro** : le code aujourd'hui branché sur `partie:preparer` passe sur `niveau:charger`. `partie:preparer` ne sert plus qu'aux écrans et à l'audio.
- **Persiste** : `stats`, `usages`, `graine`, `tempsTotal`, `historique` (événements joués, solutions), objets de `REGLAGES.objetsPersistants = ['sifflet','gourde','baskets','badge']`.
- **Repart de zéro** : `temps` (il devient le temps **du niveau**, donc les délais actuels restent justes), `objets` non persistants, `drapeaux`, `lumieres`, `moteurs`, `indices`, `emplacements`, `evenementsTires`, `evenementsJoues`, mobiles, `souffle` = 1. `stress` = min(stress, 25).
- `etat.entree` : copie profonde de ce qui persiste, prise au chargement.
- **Tirages** : `alea.deriver('tirage:' + id)`. Les incidents utilisent `deriver('incidents:' + id + ':' + essai)` : au nouvel essai, le plan est le même, les incidents changent.
- Phases : `accueil`, `jeu`, `pause`, `interlude`, `gameover`, `victoire`. En `interlude`, rien n'est simulé.
- **Interlude** : écran noir, pas dans l'escalier, titre et texte de `TEXTES_V1.interludes` du niveau suivant, plus une ligne de bilan (`bilanCourt`). 6 s, ou une touche après 1,5 s. Le verrouillage de la souris est conservé.
- Sauvegarde `benzoni3d.progression` : `version: 2`, écrite au bilan final, `niveauSuivant: 0`, avec les solutions choisies. Aucun menu ne la lit encore.

## C3. Format des niveaux

Comme A3, avec :

| Champ | Sens |
|---|---|
| `zones[].nom`, `sol`, `lumiere` | pour les annonces ; matière des pas (`parquet`, `beton`, `metal`, `carrelage`, `vinyle`) ; état de départ. `sombre` disparaît |
| `ouvertures[].mur` | bornes de l'épaisseur du mur percé, pour le linteau |
| `obstacles[].vue: false` | arrête les corps, ni les regards ni la visée |
| `ilots` | veilleuses ; `rayon` au sol = « éclairé ». Actives si la zone est à 1 ou 2 |
| `interactions[]` | types `objet`, `action`, `code`, `lire` ; défauts : rayon 1,8, angle 35 |
| `emplacements`, `moteurs`, `objectifs`, `sorties`, `cachettes`, `vapeurs`, `interrupteurs`, `incidents`, `tableaux`, `panneaux`, `poses`, `jacques`, `tirage` | commentés dans les fichiers |

`tirage` : `{ evenements: n, jacques: 'un' | 'au-plus-un' }`. `'un'` : exactement un événement `jacques-*`. `'au-plus-un'` : n tirés parmi tous, jamais deux de Jacques.

## C4. Moteur d'objectifs, sans code propre à un niveau

**Conditions** (chaînes, toutes requises ; `!` nie) : `objet:x`, `drapeau:x`, `mobile:id=etat`, `moteur:id` (en marche), `vu:id` (interaction vue une fois en deçà de son champ `vue`, 9 m par défaut, ou refusée une fois), `poste:philippe` (il a l'ordre de garder), `garde:philippe` (il est à moins de 4 m de son poste).

- **`action`** : première entrée de `cas` dont `si` est vrai. Sans `tenir` : appui sur E. Avec `tenir` : durée en s ; `tenirPar: [carac, s]` s'ajoute par point d'écart au départ, borné à 40–140 % de la durée. La progression est conservée si l'on relâche. `bruit: [rayon, toutesLesS]` pendant l'action. `recharge` : délai avant de resservir. Aucun cas : premier `refus` dont les conditions sont vraies, en sous-titre. Ni cas ni refus : pas d'invite.
- **`code`** : E ouvre le clavier à l'écran. Chiffres au clavier, pavé numérique ou clic, validation automatique à la bonne longueur. Le jeu **continue** pendant la saisie, joueur immobile ; E ou Échap referme sans mettre en pause. `forcer` : tenir E plus de 0,3 s. `horsService` : texte si `si` est faux.
- **`lire`** : texte affiché tant que E n'est pas repressé, joueur immobile, temps normal. `drapeau` posé à la lecture.
- **`objet`** : ramassé ; `effets` éventuels.
- **`moteurs`** : `mobile` = `definirObstacle(id, etat, duree)` ; bruit au départ puis périodique ; effets de `fin`.
- **Objectif affiché** : par groupe, la première ligne valable ; puis les indices des objets non possédés, sauf ceux devenus inutiles. Trois lignes au plus.

**Effets ajoutés** à ceux de A7 : `['drapeau', id]`, `['!drapeau', id]`, `['obstacle', id, etat, duree?]`, `['moteur', id]`, `['solution', id]`, `['dire', texte]`, `['annonce', cle]`, `['lumiere', zone|'*'|'ici', 0|1|2, duree?]` (avec durée : retour à l'état précédent), `['vapeur', id, booléen]`, `['stress', ±n]`, `['torche', s]` (panne), `['philippe-garde', point]`, `['philippe-zone', delai]`. `['bruit', r, 'x']` : à la position de l'incident. Un seul interpréteur pour dialogues, interactions, moteurs et incidents.

`etat.courant` devient une lecture de `drapeaux.courant`. Le bilan lit `solution`.

## C5. État partagé

```js
etat.niveau = 'terrain'; etat.essai = 0; etat.temps /* du niveau */; etat.tempsTotal;
etat.drapeaux = {}; etat.moteurs = { id: reste }; etat.lumieres = { zone: 0|1|2 }; etat.vapeurs = { id: booléen };
etat.torche = { allumee: true, panne: 0, intensite: 1 };   // 0..1, vacillement compris
etat.stress = 0;                                            // 0..100
etat.cache = null | { id, phase: 'entre'|'dedans'|'fouille'|'sort', vuEntrer };
etat.incident = null | { id, reste };
contexte.lumiere.en(x, z) → 0..1   // G : 1 si zone à 2 ou îlot actif à portée, dégressif sur le dernier mètre
```

## C6. Dialogues

`TEXTES` = V0 fusionné avec `TEXTES_V1`. Réplique cherchée dans le niveau, puis `REPLIQUES_V1`, puis V0. `EVENEMENTS` et `FACE_A_FACE` viennent de `contexte.dialoguesNiveau`. `ecrans.js` prend les titres d'événements dans les trois niveaux.

- Le compteur `usages` se poursuit d'un niveau à l'autre : Philippe se souvient.
- Stress à 70 ou plus : −5 à toutes les chances testées. Le pourcentage affiché l'inclut.
- Philippe parle **moins** : 12 s entre deux répliques, une seule à l'entrée en poursuite, puis silence.

## C7. Lampe, stress, Philippe, cachettes

**Ce qui reste visible sans lampe**, à respecter par R : les îlots, de n'importe où, jusqu'à 40 m ; toute silhouette passant devant un îlot ; les murs et obstacles à moins de 2,5 m, en masses brunes ; les voyants. Rien d'autre. Jamais de noir pur : brun `#271411` assombri. Brouillard brun à partir de 6 m, opaque vers 28 m sauf pour les sources de lumière.

| Lampe | Valeur |
|---|---|
| Départ ; touches | allumée ; T, clic droit (menu contextuel bloqué) |
| Cône, portée utile | demi-angle 24°, 16 m, bord doux, blanc chaud `#FFE8BD` |
| Vacillement | Philippe à 14 m ou moins, même derrière un mur : 1 creux/s à 14 m, 3/s à 5 m. Creux à 35 %, 80 ms. Silencieux au-delà |
| Réduire les effets | intensité continue de 100 % (14 m) à 55 % (5 m) |
| Coupure franche | seulement par `['torche', s]` |

**Vue de Philippe** (remplace A5 ; cône et délais inchangés) :

| Joueur | Debout | Accroupi |
|---|---|---|
| Lampe allumée | 18 m | 12 m |
| Lampe éteinte, `lumiere.en` ≥ 0,5 | 12 m | 7 m |
| Lampe éteinte, dans le noir | 6 m | 2,5 m |
| À travers une vapeur active | 4 m au plus | 2,5 m au plus |

Cause `lampe` s'il repère le joueur à plus de 12 m. La proximité de 1,2 m tient toujours.

**Stress**, par seconde, additif, multiplié par `1 − 0,06 × (sangFroid − 5)` pour les hausses :

| Situation | Effet |
|---|---|
| Noir, lampe éteinte / allumée | +1,2 / +0,2 |
| Philippe à moins de 10 m | +2,5 |
| Poursuite | +5 |
| Éclairé (`lumiere.en` ≥ 0,5), hors poursuite | −3 |
| Caché, même Philippe tout près | −4 |
| Sinon, aucun danger depuis 10 s | −0,5 |

Effets : dès 30, champ assombri sur les bords ; dès 40, battements ; dès 70, souffle audible, bruit de 3 à 7 m toutes les 2,5 s (source `souffle`), même accroupi ou caché ; dès 90, la lampe tremble. Le stress ne fait jamais perdre à lui seul. Affichage : aucun chiffre, un filet qui bat près de la jauge de souffle. Avec « Réduire les effets » : bord assombri fixe.

**Philippe**
- Arrivée : 40 s au -3, 30 s au -2, 25 s au -1. Poursuite : 3,4 / 3,5 / 3,6 m/s.
- **Sifflote** en ronde, 60 % du temps, par phrases de 6 à 10 s. C'est l'indice de distance le plus sûr, avec ses pas.
- **Écoute** : toutes les 12 à 25 s de ronde ou de recherche, il s'arrête 2,5 à 4 s, se tait, tourne lentement la tête. Portée des bruits entendus × 1,5. Le sifflotement qui cesse est l'avertissement.
- **Coupe la lumière** : en passant à un `interrupteurs.point` en ronde, si la zone est à 1 ou 2 et que le joueur est à moins de 20 m : zone à 0 pendant 25 s. Une fois par 75 s au plus, jamais pendant une poursuite.
- **Garde** (`philippe-garde`) : sa ronde se réduit à ce point ; il y va, scrute, réplique `garde`. Leurre, bruit, vue et poursuite fonctionnent comme d'habitude, puis il y retourne. Absent : il arrive d'abord. Cause `garde` s'il repère le joueur depuis son poste.
- Mise en scène : silhouette sombre, éclairée par la lampe ou les îlots seulement. En poursuite, plus de réplique : pas, chronomètre, musique.

**Cachettes**
- E, 0,6 s pour entrer, 0,5 s pour sortir. Vue par une fente, ± 35° ; ni lampe, ni objet, ni dialogue.
- Refus si Philippe est à moins de 4 m et voit le joueur.
- `vuEntrer` : il voyait le joueur, ou l'avait vu moins de 1,5 s avant l'entrée. Il va à `sortie`, ouvre en 1,2 s : game over, cause `cache`.
- Sinon, en `recherche`, si la cachette est à moins de 7 m du dernier lieu connu : une chance sur deux qu'il l'ajoute à ses visites. En ronde : jamais.
- **Fouille** : il s'arrête devant, 2,5 s, la chance est affichée. `55 + 5 × (sangFroid − 5) + 2 × (chance − 3) − 10 × (fouilles déjà subies dans la partie) − (10 si stress ≥ 70)`, bornée à 5–95. Réussite : +1 sang-froid la première fois du niveau, il s'éloigne d'au moins 10 m. Échec : le joueur sort, face à face immédiat, sans tenir compte du délai de 60 s ; cause `fouille` ensuite.

## C8. Metteur en scène des incidents

Données : `INCIDENTS`. Toutes les conditions de `si` doivent être vraies : `philippe` (états permis), `distanceMin` (de Philippe ; absent = infini), `distanceLieu` [min, max] du joueur, `ligneDeVue`, `devant` / `derriere` (cône de 70°), `zone` / `sansZone`, `zoneEclairee`, `torche`, `joueurMarche`, `tempsMin`, `tableauVisible` (portée en m), `courant`.

1. Premier incident entre 30 et 45 s. Ensuite, délai = 20 + 30 × alea, en s.
2. Le délai ne court pas pendant : dialogue, poursuite et 12 s après, face, fouille, saisie de code, lecture, 8 premières s du niveau.
3. Tension = 0,6 × stress + 40 si alerte dans les 30 dernières s. Moins de 35 : intensités 2 et 3. De 35 à 65 : 1 et 2. Plus de 65 : intensité 1 seulement, le joueur a assez à faire. Aucun candidat : toute intensité inférieure, sinon nouvel essai 5 s plus tard.
4. Tirage pondéré par `poids`, sans le précédent, sans dépasser `max` par niveau.
5. **Honnêteté** : un incident `psych` n'imite jamais un signal de survie. Pas de vacillement de lampe, pas de sifflotement, et toujours loin de Philippe.

## C9. Rendu : socle et API

- **Lumière** : garder la cuisson par sommet, sans lumière Three.js. Ajouter un attribut de **zone** par sommet et un uniforme `zonesLum[16]` (x : îlots, y : néons), fondu en 0,4 s, 1 s avec « Réduire les effets ». État 1 : x = 1. État 2 : x = 1, y = 0,45. Les néons ne redonnent pas la clarté de la V0.
- **Îlots** : cuits depuis `ilots`, avec un halo visible. Retirer du shader les bornes fixes 34 × 22 et les caissons « jardin » : ils éclairaient tout. Au -3, un seul caisson faible peut rester comme curiosité.
- **Lampe** : cône calculé par pixel dans le même shader, plus sa carte d'ombre, la seule du jeu (1024, 512 si l'image dépasse 25 ms). Les sprites reçoivent la lampe et leur minimum d'éclairement passe de 0,34 à 0,10.
- **Vapeur** : 6 à 10 plans translucides par zone, au plus 2 appels. **Buée, lettres du miroir, tableaux** : textures dessinées par code.
- **Budget** par niveau : décor 60 appels, objets et repères 60, personnages 10, lampe 60, reste 10.

```js
rendu.definirTorche({ allumee, intensite, tremblement });   // G, à chaque image
rendu.definirStress(0..1);                                   // G
rendu.silhouette(x, z, visible, opacite);                    // appelée par monde pour l'incident
monde.definirLumiere(zone, etat, fondu); monde.definirVapeur(id, active);
socle = { donnees, scene, racine, matieres, options, lot(zone), ajouterMaillage(lot, opt),
  mursEtSols(BANDES), panneaux(), cloisons(), casiers(boite, opt), banc(boite), halo(position, couleur, taille),
  objet(id, modele, opt), mobile(id, modele, animer), repere(idEvenement, modele, animer),
  cachette(id, modele), surBus(nom, fn), jeter(ressource) }
```

Le socle place les objets et les îlots, anime les mobiles, fait respirer les repères, gère liserés, incidents et destruction. Un constructeur de décor ne fournit que modèles, matières et habillage. `matieres` survit aux changements de niveau.

## C10. Événements du bus

Ajoutés. Émis par G et écoutés par R, S et l'interface, sauf mention. Ceux de A6 restent, sauf `courant:retabli` et `porte:*`, **remplacés** par `lumiere:change` et `action:tenue`.

| Nom | Contenu |
|---|---|
| `niveau:quitter`, `niveau:charger`, `niveau:pret` | `{ id, niveau, titre, essai }` |
| `niveau:termine` | `{ id, solution, sortie, temps, stats, objets }` |
| `lumiere:change` | `{ zone, etat, cause: 'jeu'\|'philippe'\|'incident', duree }` (`zone` peut être `'*'`) |
| `vapeur:change` | `{ id, active }` |
| `torche:change` | `{ allumee, cause: 'joueur'\|'panne'\|'cachette' }` |
| `torche:vacille` | `{ force: 0..1 }`, à chaque creux |
| `stress:seuil` | `{ seuil: 30\|40\|70\|90, sens: 1\|-1 }` |
| `action:tenue` | `{ id, active, progression, position, animation }`, au début, à l'arrêt, chaque seconde |
| `action:refus` | `{ id, position }` |
| `action:faite` | `{ id, cas, position }` |
| `moteur:etat` | `{ id, etat: 'demarre'\|'bat'\|'fini', position }` |
| `code:ouvert`, `code:touche`, `code:resultat` | `{ id, longueur }`, `{ id, saisi }`, `{ id, succes }` |
| `lecture:ouverte`, `lecture:fermee` | `{ id, texte }`, `{ id }` |
| `cache:entre`, `cache:sort` | `{ id, position, vuEntrer }`, `{ id, position }` |
| `cache:fouille`, `cache:resultat` | `{ id, chance, duree }`, `{ id, succes, mode: 'fouille'\|'vu' }` |
| `philippe:ecoute` | `{ active, position }` |
| `philippe:sifflote` | `{ actif, position }` |
| `philippe:poste` | `{ point, position }` |
| `incident:debut`, `incident:fin` | `{ id, position, duree, params }`, `{ id }` |

`params` : `ballon` `{ de, a }` ; `silhouette` `{ position }` ; `tuyau` `{ coups: [{ t, position }] }` ; `miroir` `{ obstacle }` ; `localisation` `{ zone }`. Le metteur en scène applique les effets de jeu ; R et S ne font que montrer et faire entendre.

## C11. Son (S)

- **Par zone** : lire `sol` et une réverbération calculée sur le volume (surface × `hauteur`), plus de table par nom de zone.
- **Ambiance par niveau**, sans mélodie : -3, salle vide, ballast, bois qui travaille ; -2, gouttes, tuyaux, chaudière au loin ; -1, transformateur, ventilation, verre qui vibre. La musique, filtrée, accompagne toute la partie (retour de Jules sur la V1 : elle lui manquait) : elle monte avec le stress, se retire en `soupcon`, à l'écoute, à la fouille et pendant `silence`, s'ouvre en `poursuite`, et reste très sourde au bilan.
- **Philippe** : sifflotement de 5 notes, faux d'un quart de ton, localisé, étouffé par les murs. Il s'arrête net 0,3 s avant l'écoute. Chronomètre audible à moins de 8 m.
- **Joueur** : cœur dès 40, souffle dès 70, étouffés dans une cachette. Clic de lampe ; grésillement très faible au vacillement.
- **Incidents** : un son par id. `silence` coupe toute l'ambiance en 0,1 s puis la rend en 2 s. `echo` rejoue le dernier pas du joueur 0,35 s après lui.
- Aucun son soudain à plus de 6 dB au-dessus de la poursuite ; avec « Réduire les effets », attaque de 80 ms au moins et −6 dB sur `casier-claque`.
- Même règle de sous-titres : les textes d'incidents sont émis par G.

## C12. Débogage

```js
allerNiveau(-3 | -2 | -1), recommencer(), terminerNiveau(solution),
forcerIncident(id) /* ignore les conditions, choisit le lieu valide le plus proche */, incidents(booléen),
stress(n) /* fixe ; sans argument : lit */, torche(booléen), lumiere(zone, etat),
drapeau(id, booléen), entrerCachette(id, vuEntrer), forcerFouille(true|false|null),
allerPose(id), interfaceVisible(booléen), verifierPlan(id?) /* tous par défaut */
```

`demarrer(graine, niveau?)` accepte un niveau. `verifierPlan` part du premier point de `points` et teste chaque état de chaque mobile.

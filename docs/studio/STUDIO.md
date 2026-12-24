# Studio — Escape from Benzoni 3D

Document commun à toute l'équipe d'agents. À lire avant chaque tâche, avec `AGENTS.md`.
Seule la direction de jeu le modifie, et seul Jules valide une décision produit.

## Décidé par Jules

- Le jeu devient un jeu d'horreur en 3D.
- Il tourne dans le navigateur, avec Three.js, et se joue par un simple lien.
- On garde l'histoire, les niveaux, la musique et les sprites existants.

Décisions du 23 décembre 2026 :

- **Fiction** : tout est totalement fictif, personnages et lieu compris.
- **Concept** : Valentin s'échappe d'un gymnase souterrain (-3, -2, -1, rez-de-chaussée), poursuivi par le coach Philippe. Horreur humoristique, style rétro années 70.
- **Vue** : première personne, avec une vraie progression physique en 3D.
- **Dialogues** : ils servent à choisir que faire : trouver des objets, se battre, courir, parler. Pendant un dialogue, le temps ralentit et un compte à rebours tourne.
- **Caractéristiques** : les choix en font gagner, et elles changent les chances de réussite des événements suivants. Ces chances sont affichées (« Se battre : 40 % »).
- **Game over** : si Philippe attrape Valentin, la partie est perdue. Aucune seconde chance.
- **Durée** : 15 à 20 minutes pour une partie complète, avec des événements qui changent d'une partie à l'autre.
- **Premier niveau à réaliser** : le terrain (-3). Brief : `docs/studio/briefs/terrain-3.md`. Livré (V0).

Retour de Jules sur la V0, mot pour mot : « Pas mal pour une V0. Par contre, l'univers est pas assez dark. Il faut vraiment que ça soit oppressant. C'est d'ailleurs un terrain de handball, et le joueur doit se sentir plus oppressé avec des événements aléatoires et on doit pouvoir passer du niveau de -3 en -2, à -1. En fait, vas-y, rajoute plus de contenu, quoi. » Il en découle :

- **Ambiance** : sombre et vraiment oppressante. **Ce point prime sur `assets/ART_DIRECTION.md`** là où elle demande d'éviter un « décor trop sombre ». Le reste de la bible tient : palette, ombres brun rouge plutôt que noir pur, décors peints, personnages en pixel art.
- **Terrain de handball**, et non de basket : tracés, buts et vocabulaire.
- **Événements aléatoires** qui oppressent le joueur, en plus des événements à dialogue.
- **Trois niveaux enchaînés** dans une partie : -3, -2, -1.
- **Plus de contenu.**

Le 24 décembre 2026, Jules a demandé le rez-de-chaussée, avec la vraie sortie et la fin de l'histoire, et une musique angoissante pendant toute la partie. Brief : `v2-hall.md`.

Le même jour, Jules a demandé « une intro où tu découvres que PHilippe est un dangereux tueur en série ». Brief : `v3-intro.md`.

Briefs de la V1 : `v1-commun.md` (contrat), `v1-terrain.md`, `v1-vestiaires.md`, `v1-salles.md`, dans `docs/studio/briefs/`.

## Cadre de contenu

Il s'impose à tous les textes, images et sons.

- Valentin est explicitement adulte, et le jeu le dit : sa fiche d'adhérent indique « Valentin, 27 ans ».
- Aucun contenu ni sous-entendu sexuel. Aucune réplique ambiguë sur le corps. Ne pas reprendre les répliques du jeu 2D qui le seraient.
- Philippe est un tueur en série (décision de Jules), sous couvert d'un entraînement sans fin. Sa menace est inquiétante et ridicule, jamais sexuelle. Ses meurtres se devinent par des objets, des noms et des dates : ni sang, ni victime montrée, ni méthode décrite.
- La tenue de sport des personnages doit rester lisible à l'écran, dès que la lampe ou une veilleuse les éclaire.
- Vestiaires et douches (-2) sont vides et désaffectés : personne n'y est dévêtu, ni montré ni suggéré, et aucune plaisanterie ne porte dessus.
- La mise en scène de Philippe peut faire vraiment peur. L'humour reste dans les textes, plus sec, et se tait pendant une poursuite.
- Aucun fait sur des personnes réelles.

## Ce que l'on reprend du jeu 2D

Source : `index.html`, qui reste jouable et n'est pas modifié par le chantier 3D.

| Élément | Existant |
|---|---|
| Joueur | Valentin, qui doit remonter du terrain (-3) au rez-de-chaussée et sortir |
| Niveaux | Terrain (-3), vestiaires (-2), salles (-1), rez-de-chaussée (0) |
| Menace permanente | Philippe : il poursuit, on ne peut pas le vaincre, seulement le fuir, le distraire ou l'étourdir un instant |
| Boss errant | Jacques Faure : il surgit, bloque un couloir et lance des projectiles |
| Ressources | Vie, sang-froid, endurance, agilité, chance, objets |
| Fins | Badge du gardien, porte vitrée forcée, issue du parking |
| Musique | `assets/audio/music/Room_Without_Keys.mp3` |

## Hypothèses de travail, à valider par Jules

Elles permettent d'avancer. Ne jamais les présenter comme acquises.

1. **Personnages** : les sprites pixel art existants, affichés en panneaux tournés vers la caméra (billboards) dans un décor 3D. Cela respecte le contraste voulu par `assets/ART_DIRECTION.md`.
2. **Performance** : viser 60 images par seconde sur un ordinateur portable courant.
3. **Durée d'un niveau** : 4 à 6 minutes. C'est une déduction de la durée totale, pas une demande de Jules.
4. **Caractéristiques du jeu 3D** : sang-froid, endurance, agilité et chance, reprises du jeu 2D, plus la force. Pas de points de vie, puisqu'un contact suffit à perdre.
5. **Game over (V1)** : retour au début du niveau en cours, avec les caractéristiques et objets de l'entrée. « Nouvelle partie » repart du -3.
6. **Lampe torche (V1)** : dès le départ, sans piles. Elle éclaire, mais Philippe la voit de loin ; elle faiblit quand il approche.
7. **Stress (V1)** : jauge cachée. Elle trouble la vue et fait entendre le souffle, sans jamais faire perdre à elle seule.
8. **Cachettes (V1)** : casiers et placards. Vu en entrant : perdu. Fouillé sans avoir été vu : un jet de sang-froid, et un échec ouvre un face à face, pas un game over.
9. **Taille du terrain (V1)** : 40 × 20 m, dimensions réelles, dans une salle agrandie à 46 × 27 m.
10. **Solutions** : deux par niveau, dont une dans le noir complet au -1.
11. **Fins (V2)** : trois, retenues d'une partie à l'autre. La grande porte, le parking, et le chronomètre arrêté, qui remplace les deux autres. La fin « porte vitrée forcée » du jeu 2D n'est pas reprise.
12. **Rez-de-chaussée (V2)** : il fait nuit dans le hall, et le jour se lève derrière le rideau de fer. On ne le voit qu'en ouvrant une sortie.
13. **Introduction (V3)** : jouable, et on peut la passer. Onze victimes, Valentin est la douzième. Jacques ne sait rien.

## Choix techniques

- JavaScript natif en modules ES, sans build ni framework.
- Une seule dépendance : Three.js, version figée à **0.188.0**, copiée depuis npm dans `jeu3d/vendor/three/` avec sa licence, et déclarée par une import map. Pas de CDN : le jeu et ses tests doivent fonctionner sans accès à un hôte tiers. Ne copier que les fichiers utilisés.
- `WebGLRenderer` par défaut, pour la compatibilité. Passer à `WebGPURenderer` est une décision à documenter ici : les deux n'ont ni la même chaîne de post-traitement, ni les mêmes matériaux personnalisés.
- Les modules ES ne se chargent pas en `file://`. Lancer un serveur à la racine du dépôt : `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000/jeu3d/`.
- Chemins relatifs uniquement, pour que le jeu marche aussi dans un sous-dossier d'hébergement.

## Qui écrit où

Un fichier a un seul propriétaire. Pour changer le fichier d'un autre, le demander dans le compte rendu.
Ces dossiers sont créés au premier besoin.

| Agent | Écrit dans |
|---|---|
| `direction-jeu` | `docs/studio/` ; depuis la V1, les données pures : `jeu3d/src/monde/niveaux/` et `jeu3d/src/noyau/dialogues/` |
| `gameplay-ia` | `jeu3d/index.html`, `jeu3d/src/main.js`, `jeu3d/src/noyau/`, `jeu3d/src/joueur/`, `jeu3d/src/ia/`, `jeu3d/src/interface/`, `jeu3d/vendor/` |
| `decors-rendu` | `jeu3d/src/monde/`, `jeu3d/src/rendu/`, `assets/` hors `assets/audio/` |
| `son-ambiance` | `jeu3d/src/audio/`, `assets/audio/` |
| `tests-qualite` | `jeu3d/tests/` |

Pour la V1, trois agents `decors-rendu` se partagent `jeu3d/src/monde/` : socle et -3, -2, -1. Le détail est en tête de `v1-commun.md`.

## Contrat entre modules

- Les modules se parlent par un bus d'événements dans `jeu3d/src/noyau/`, pas en s'important les uns les autres. `main.js` est le seul à tous les assembler.
- Chaque système est créé par `creerX(contexte)` et expose `init()` et `update(dt, dtReel)`, en secondes. `dt` est le temps du jeu, ralenti pendant un dialogue ; `dtReel` ne l'est pas.
- `jeu3d/src/rendu/` crée le renderer, la scène et la caméra.
- Le monde fournit les collisions, les points de passage de l'IA et les positions d'apparition sous forme de données. L'IA ne lit jamais les maillages.
- Le niveau change en cours de partie : `contexte.donnees` se relit à `niveau:charger`, il ne se garde pas dans une variable.
- Un niveau se décrit en données (objets, verrous, codes, moteurs, objectifs). Aucun code propre à un niveau dans `noyau/`.
- Unités : 1 unité = 1 mètre, Y vers le haut.
- Les événements d'une fonctionnalité (nom, contenu, émetteur) sont fixés dans son brief avant le code.
- Avec `?debug=1`, le jeu expose `window.__jeu` (état, positions, téléportation, graine aléatoire) pour les tests.

## Déroulement

1. `direction-jeu` écrit un brief dans `docs/studio/briefs/`.
2. `gameplay-ia`, `decors-rendu` et `son-ambiance` réalisent leur part, en parallèle si leurs fichiers sont distincts.
3. `tests-qualite` joue la fonctionnalité dans un vrai navigateur et rend un verdict.
4. Les défauts retournent au propriétaire du fichier, puis seuls les tests en échec sont relancés.

La conversation principale orchestre avec `/studio`. Elle seule fait les commits.

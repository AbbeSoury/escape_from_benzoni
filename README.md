# Escape from Benzoni

Aventure narrative de fuite dans un gymnase souterrain, navigateur natif (HTML/CSS/JavaScript).

## Lancer
Ouvrir `index.html` dans un navigateur moderne. Aucun build ni dépendance n'est nécessaire.

## Chapitre 1 — Prototype 0.2
- Quatre niveaux : terrain (-3), vestiaires (-2), salles (-1), rez-de-chaussée.
- Parcours à embranchements et choix à conséquences.
- Ressources : vie, sang-froid, endurance, agilité, chance, objets.
- Poursuite de Philippe mesurée en mètres ; s'il rattrape Valentin, seule la fuite est possible.
- Exploration, raccourcis, code de casier, badge, plan d'évacuation, alarme et plusieurs sorties.
- Rencontre avec Jacques Faure et choix de réaction.
- Plusieurs fins selon les objets et les décisions.

La durée cible de 5 à 10 minutes est une hypothèse de conception à valider par des tests. Les scènes, coûts et distances restent à équilibrer. Les personnages sont des caricatures fictionnelles.

## Prototype procédural

Ouvrir [`prototype-procedural.html`](./prototype-procedural.html) pour tester la boucle d'événements procéduraux : tirage contextuel, choix, conséquences et GameState visible en JSON. Le prototype réutilise les décors et portraits présents dans `assets/` et fonctionne sans build ni dépendance.

## Jeu 3D : quatre niveaux, du -3 à la sortie

Version horreur 3D (Three.js, première personne), dans `jeu3d/`. En ligne : <https://abbesoury.github.io/escape_from_benzoni/jeu3d/>.

- **Introduction jouable**, que l'on peut passer : Valentin découvre ce que cache le coach.
- **-3, le terrain** de handball, **-2, les vestiaires**, **-1, les salles**, **0, le rez-de-chaussée** : ils s'enchaînent, caractéristiques et objets gardés. Deux solutions par niveau, trois fins.
- Quasi-obscurité, lampe torche que Philippe voit aussi, stress, cachettes et 18 incidents aléatoires.
- Se faire attraper termine la partie ; on peut reprendre au début du niveau.

En local, les modules ne se chargent pas en double-cliquant sur le fichier : lancer `python3 -m http.server 8000` à la racine, puis ouvrir `http://localhost:8000/jeu3d/`. Il faut un ordinateur avec clavier et souris.

Tests dans un vrai navigateur : [`jeu3d/tests/LISEZMOI.md`](./jeu3d/tests/LISEZMOI.md).

## Studio 3D

Une équipe d'agents Claude Code est définie dans `.claude/agents/` : direction de jeu, gameplay et IA, décors et rendu, son et ambiance, tests et qualité.

Dans Claude Code, à la racine du dépôt : `/studio <ta demande>`. Pour un seul agent : `@agent-decors-rendu <ta demande>`.

Règles communes, décisions et hypothèses à valider : [`docs/studio/STUDIO.md`](./docs/studio/STUDIO.md).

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

## Studio 3D

La version horreur 3D (Three.js) est en préparation. Une équipe d'agents Claude Code est définie dans `.claude/agents/` : direction de jeu, gameplay et IA, décors et rendu, son et ambiance, tests et qualité.

Dans Claude Code, à la racine du dépôt : `/studio <ta demande>`. Pour un seul agent : `@agent-decors-rendu <ta demande>`.

Règles communes, décisions et hypothèses à valider : [`docs/studio/STUDIO.md`](./docs/studio/STUDIO.md).

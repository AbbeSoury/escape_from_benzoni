---
name: studio
description: Fait travailler l'équipe d'agents du studio sur une demande concernant le jeu d'horreur 3D Escape from Benzoni (fonctionnalité, niveau, ennemi, ambiance, correction). À utiliser quand Jules écrit /studio ou demande à l'équipe ou au studio de réaliser quelque chose.
argument-hint: <ce que tu veux ajouter ou changer>
---

# Studio

Demande : $ARGUMENTS

Tu orchestres l'équipe depuis la conversation principale. Lis `docs/studio/STUDIO.md` d'abord. Si la demande est vide, propose la prochaine étape d'après les hypothèses et les briefs existants, puis attends.

## Choisir la taille

- **Correction ou réglage** dans un seul domaine : envoie-la directement à l'agent propriétaire des fichiers, puis à `tests-qualite`.
- **Fonctionnalité, niveau ou rencontre** : suis toutes les étapes ci-dessous.

N'appelle que les agents utiles, car chacun coûte du temps et des jetons.

## Étapes

1. **Brief** : `direction-jeu` écrit le brief. Lis-le. Si une question change le jeu, pose-la à Jules en une fois, avec la recommandation. Avance sur le reste.
2. **Réalisation** : donne à chaque agent concerné le chemin du brief, sa part et les fichiers qu'il peut écrire. Lance-les en parallèle seulement si leurs fichiers sont distincts et si les événements sont fixés dans le brief. Pour le tout premier jalon, `gameplay-ia` pose d'abord le noyau (page, boucle, bus d'événements), puis les autres commencent.
3. **Assemblage** : lis les comptes rendus, transmets à leur propriétaire les demandes faites à un autre agent, et vérifie que le jeu démarre.
4. **Tests** : `tests-qualite` rend son verdict sur les critères du brief.
5. **Corrections** : renvoie chaque défaut au propriétaire du fichier, puis refais tester ce qui échouait. Après deux tours sans succès, arrête et explique le blocage à Jules.
6. **Livraison** : fais le commit sur une branche, jamais directement sur `main`.

## Règles

- Un agent ne voit pas cette conversation : mets dans sa consigne tout ce dont il a besoin.
- Ne dis « ça marche » que si `tests-qualite` l'a constaté dans un navigateur.
- Le compte rendu à Jules dit en quelques lignes ce qui est jouable, comment le lancer, ce qui reste imparfait et ce qu'il doit juger ou décider.

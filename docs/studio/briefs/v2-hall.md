# Brief V2 — Le rez-de-chaussée (0)

Contrat : `v1-commun.md`. Données : `jeu3d/src/monde/niveaux/hall-donnees.js`. Textes : `jeu3d/src/noyau/dialogues/hall.js`. Décor : `jeu3d/src/monde/decors/hall.js`.

Demande de Jules, 24 décembre 2026 : « oui va y », en réponse à « le rez-de-chaussée, avec la vraie sortie et la fin de l'histoire ». Tout le reste de ce brief est une proposition.

**Intention** : la sortie est là, au bout du hall, dès la première seconde. Un rideau de fer. Derrière, un oiseau chante.

```
     x=0        8       15 18      27      34
 z=0 +----------+--------+--+-------+-------+
     | BUREAU DE: ARCHI- |dé|BUVETTE:CUISINE|
     | PHILIPPE | VES    |p.|       |       |
 z=6 +----p-----+--p-----+p-+-p-----+--p----+
PH-> |               COULOIR                | <- Philippe
 z=9 +-p------+--p----p--------p----+--p----+
     | LOGE   p                     p QUAI  |
     +---p----+       HALL          +--P----+
     | CLUB   p                     P PARKING## SORTIE 2
 z=20+--------+-----#######---------+-------+
                    SORTIE 1            P : fermée à clé
```

## Déroulé

1. Départ face au rideau, 19 m plus loin. Le lecteur renvoie à la commande, dans la loge.
2. **Grande porte**, bruyante : clé du rideau → l'armer dans la loge (12 s) → badge au lecteur → 80 s de levée. Le badge du casier 14 (-2) passe tout de suite ; sans lui, trouver le double et insister 10 s.
3. **Parking**, plus long : pied-de-biche → porte du quai (16 s) → télécommande de la voiture au portail → 70 s de levée.
4. La première sortie lancée éteint l'autre. Aucun ordre ne bloque la partie.
5. **Climax** : Philippe vient garder la sortie. Le standard de la loge l'appelle à la buvette 20 s ; le sifflet marche aussi.
6. **Facultatif** : tenir 20 s le grand chronomètre du bureau de Philippe. Le tic-tac s'arrête, il accourt, et la fin change.

## Fins

| Fin | Condition |
|---|---|
| LE JOUR | sortie par la grande porte |
| LA RUE | sortie par le parking |
| LE TEMPS LIBRE | chronomètre arrêté, quelle que soit la porte |

Trois phrases sur fond d'aube, puis le bilan de la partie, avec le compte des fins découvertes.

## Décor

`assets/backgrounds/level-00-ground-floor.png`, la nuit, rideau baissé : bandes brique, orange et crème, banquette de skaï rouge, plantes. L'aube est peinte derrière dès le départ ; lever le rideau dégage la porte et les fenêtres. Un fil de lumière passe au ras du sol.

## Critères

- [ ] H1. La grande porte est en vue directe du départ.
- [ ] H2. Le niveau se termine par les deux sorties, au clavier, en partie entière depuis le -3.
- [ ] H3. Le lecteur refuse sans rideau armé, puis sans badge, et dit pourquoi. Vrai badge : immédiat. Double : 10 s.
- [ ] H4. Une sortie lancée éteint l'autre sans jamais bloquer.
- [ ] H5. Le standard laisse le temps de sortir, par chaque sortie.
- [ ] H6. Trois fins, retenues d'une partie à l'autre.
- [ ] H7. Philippe ne ronde pas dans le parking tant qu'il est fermé.
- [ ] H8. Graines 1 à 20 : 4 événements sur 7, Jacques au plus une fois.
- [ ] Les critères communs C2, C9 à C11, C15, C17 à C21 valent aussi ici. C9 : 13 s de leurre comptées pour la grande porte, 21 s pour le parking.

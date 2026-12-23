# Brief V1 — Les vestiaires (-2)

Contrat : `v1-commun.md`. Données : `jeu3d/src/monde/niveaux/vestiaires-donnees.js`. Textes : `jeu3d/src/noyau/dialogues/vestiaires.js`.

**Intention** : l'entendre ouvrir les casiers un par un, depuis l'intérieur d'un casier.

**Cadre impératif** : vestiaires et douches sont **vides et désaffectés** depuis 1974. Personne n'y est dévêtu, aucun vêtement au sol, aucune silhouette dans les cabines, aucune plaisanterie sur ce thème. Philippe y porte sa tenue de sport habituelle, comme partout.

```
      x=0        10        22               35.7  38.4
 z=0  +----------+---------+-----------------+----+ <- Philippe
      |CHAUFFERIE: DOUCHES : SANITAIRES      :    |
 z=7  +--porte---+--porte--+---porte---------+ C  |
 PH-> |            COULOIR NORD              : O  |
 z=9.6+-porte----------------porte--+-porte--+ U  |
      | casiers : 3 rangées,        |INFIRM. : L  |
      | 4 allées, trous décalés     +--------+ .  |
      |                             : LOGE   : E  |
 z=22 +-------porte----------porte--+--------+ S  |
 ASC. |  départ      COULOIR SUD             : T  |
z=24.6+--------------------------------------+-##-+
                                             ESCALIER
```

## Déroulé

1. La porte se referme derrière Valentin, à côté d'un ascenseur mort : la seconde solution est montrée tout de suite.
2. **Casier 14**, cabossé, dans l'allée centrale ouest : cadran **314** (note du gardien dans la loge, panneaux « TERRAIN 3 » et « VESTIAIRE 14 »). Ouvert au code : clé rouillée **et** badge. Forcé (14 s, très bruyant) : clé seule. Les casiers 12 et 17 sont de fausses pistes.
3. **Escalier** : burette → fermer la vapeur aux sanitaires → tremper la clé à la chaufferie, 25 s à passer ailleurs → la reprendre → 36 s à la serrure. Couper la vapeur dégage aussi les douches : on y voit mieux, lui aussi.
4. **Ascenseur** : badge et courroie → treuil de la chaufferie → relais au bout des sanitaires → appel, 62 s d’attente → cabine.

| Trajet minimal en marchant (calcul à la main) | Marche | Actions, attentes | Total |
|---|---|---|---|
| Escalier | 74 s | 79 s | 153 s |
| Ascenseur | 72 s | 78 s | 150 s |

**Boucles** : chaufferie–douches–couloir nord ; douches–sanitaires ; infirmerie ; loge ; chaque rangée de casiers ; tour complet par les couloirs.

**Cachettes** : 6 casiers, un placard à balais, l'armoire du gardien. De l'extérieur, un casier praticable se reconnaît à sa porte entrouverte de 5 cm, avec liseré à moins de 4 m.

## Décor (R2)

Références : `assets/backgrounds/level-02-*.png` pour les formes et la palette, **pas** pour la lumière.
- Casiers brique à ouïes, rouillés, certains béants et noirs. Grand « -2 » peint au départ. Tuyaux apparents partout : ils portent l'incident `tuyau`.
- Carrelage crème sale, bondes, joints bruns, flaques sans reflet calculé. Bancs de bois verni.
- **Douches** : murets carrelés et pommes rouillées, zone sans aucune veilleuse, vapeur qui prend la lumière de la lampe.
- **Chaufferie** : foyer rouge derrière une grille, seule lumière qui respire (0,5 Hz au plus, fixe avec « Réduire les effets »).
- **Loge** : lampe de bureau, tableau de clés vide, lit de camp fait au carré.
- Repères d'événements : robinet qui goutte ; registre ouvert ; bobines qui tournent ; fiches derrière la grille ; tableau d'appel ; porte de casier qui vibre à chaque coup.

## Critères

- [ ] V1. Le niveau se termine par l'escalier sans badge, et par l'ascenseur sans burette.
- [ ] V2. `314` ouvre le casier 14 ; `413` est refusé. Forcer donne la clé, pas le badge ; l'escalier reste alors possible.
- [ ] V3. La cuve refuse la clé tant que la vapeur n'est pas coupée. La clé trempée n'est prenable qu'après 25 s.
- [ ] V4. Vapeur active : à 6 m à travers les douches, Philippe ne voit pas le joueur debout. Vapeur coupée et lampe allumée : il le voit.
- [ ] V5. Les 8 cachettes fonctionnent : entrée, vue par la fente vers l'allée, sortie sans blocage.
- [ ] V6. Le chariot en travers du couloir nord arrête tout le monde ; Philippe passe par les douches ou les casiers.
- [ ] V7. Graines 1 à 20 : 4 événements sur 7, Jacques au plus une fois.
- [ ] V8. Revue des captures de chaque pièce : aucun corps, aucune silhouette dévêtue, aucun texte ambigu.

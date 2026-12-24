# Brief V1 — Le terrain de handball (-3)

Contrat : `v1-commun.md`. Données : `jeu3d/src/monde/niveaux/terrain-donnees.js`. Textes : `jeu3d/src/noyau/dialogues/terrain.js`.

**Intention** : traverser quarante mètres de noir en sachant qu'il est quelque part sur le terrain.

## Décision : la salle grandit, le terrain est réglementaire

40 × 20 m, dans une salle de 46 × 27 m. Le plan de la V0 est étiré, pas redessiné : **tout ce qui était à l'est du centre avance de 12 m en X, tout ce qui était au sud descend de 5 m en Z**. La réserve ne bouge pas. Le vide supplémentaire sert la peur, et allonge chaque trajet.

**Tracés** (`handball`) : contour et ligne médiane crème, sans rond central ; zone pleine à 6 m (deux quarts de cercle de 6 m centrés sur les poteaux, reliés par un segment de 3 m) ; pointillés à 9 m, coupés aux lignes de touche ; trait de 1 m à 7 m ; repère du gardien à 4 m. Buts de 3 × 2 m, poteaux rayés brique et crème, filets affaissés, profonds de 1 m. Aucun panier, aucune raquette.

## Déroulé

1. Départ dans un îlot, côté ouest. La sortie est à l'opposé, au bout du couloir.
2. La porte coupe-feu est **enchaînée** : il faut le coupe-boulon, dans les deux cas.
3. **Solution courant**, bruyante : deux fusibles → disjoncteur de la réserve (nord-ouest) → coffret sous les gradins (sud) → coffret du couloir nord (nord-est) → bouton → 45 s de moteur à survivre. Chaque coffret rallume une zone.
4. **Solution manivelle**, longue : manivelle (est) + embout → étau de la réserve (nord-ouest) → 60 s à la porte, progression conservée.
5. L'ouverture prévient toujours Philippe.

| Trajet minimal, en marchant à 2,4 m/s (calcul à la main) | Marche | Actions, moteur | Total |
|---|---|---|---|
| Courant, emplacements les plus proches | 86 s | 69 s | 155 s |
| Manivelle, emplacements les plus proches | 69 s | 82 s | 151 s |

En sprint parfait, compter environ 15 à 20 s de moins, mais le sprint s'entend à 12 m.

**Boucles** : gradins ouest et est par la trouée ; derrière chaque but ; salle–couloir par les portes nord et sud ; salle–réserve–passage–couloir ; étagères de la réserve.

## Travail

- **R** : `decors/terrain.js` à partir de `monde/terrain.js`. Remplacer les nombres 34, 22, 17 et 9 par les données. Parquet à pas plus large (0,45 m) puisque la lampe est calculée par pixel. Nouveaux : buts, tracés, cage à ballons, établi et étau, deux coffrets, chaîne, un plinth.
- **G**, **S** : rien de propre au niveau.
- L'emplacement `but-est` est **dans** le filet : l'embout doit se voir à travers et se prendre par derrière ou sur le côté.

## Critères

- [ ] T1. Vue de dessus : contour de 40 × 20 m, zones à 6 m, pointillés à 9 m, traits à 7 m, deux buts rayés de 3 × 2 m. Aucun élément de basket, à l'écran ou dans les textes.
- [ ] T2. Le niveau se termine par le courant, sans manivelle, et par la manivelle, sans courant.
- [ ] T3. Sans coupe-boulon, ni le bouton ni la manivelle n'agissent, et le refus l'explique.
- [ ] T4. Réarmer un coffret fait passer sa zone à l'état 2, visible sur capture.
- [ ] T5. Pendant les 45 s du moteur, la collision de la porte tient jusqu'à la fin.
- [ ] T6. Philippe voit et vise à travers un but, mais ne le traverse pas.
- [ ] T7. Au centre du terrain, lampe éteinte : au moins deux îlots visibles, donc toujours une direction.
- [ ] T8. Graines 1 à 20 : 5 événements, exactement un avec Jacques.

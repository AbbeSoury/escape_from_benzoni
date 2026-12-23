# Brief V1 — Les salles (-1)

Contrat : `v1-commun.md`. Données : `jeu3d/src/monde/niveaux/salles-donnees.js`. Textes : `jeu3d/src/noyau/dialogues/salles.js`.

**Intention** : voir la sortie dès la première seconde, et comprendre qu'il l'attend là.

```
      x=0            16        24       33      40
 z=0  +--------------+---------+--------+-------+
      | MUSCULATION  : RÉSERVE : BUREAU : LOCAL |
 z=6  |              +--porte--+-porte--+-porte-+
      |              :   COULOIR NORD           | <- Philippe
 z=8.5|              +-porte---------+-:-+--p---+
 z=11 +-porte---porte+ SALLE AUX     | C |FOYER |
      |   DÉDALE     : MIROIRS       : E :      |
 PH-> |   (cages)    |               |   |      |
 z=18 +-porte--porte-+-------porte---+-:-+--p---+
SORTIE##        GRAND COULOIR           départ  |
z=20.5+-----------------------------------------+
```

## Déroulé

1. Départ face à un couloir droit de 39 m. Au bout, un voyant vert : la sortie. La ligne droite est libre, et la porte verrouillée.
2. **Solution clavier**, bruyante et éclairée : fusible → armoire du local technique → neutraliser l'alarme en musculation → code **1978** (plan d'évacuation au bureau, photo de la finale) → 70 s de déverrouillage.
3. **Solution noire** : cisaille et gants isolants → sectionner le câble principal. **Toutes les lumières de l'étage s'éteignent jusqu'à la fin**, voyant compris. Débrancher la batterie de secours en musculation, puis pousser la porte 12 s.
4. **Climax, dans les deux cas** : Philippe vient garder la porte (`philippe-garde`). Il faut l'en décoller :
   - l'**interphone** du bureau l'envoie en salle aux miroirs 20 s, réutilisable après 30 s ;
   - le **sifflet**, lancé depuis le dédale ;
   - se montrer, le semer dans la boucle du dédale, revenir ;
   - le face à face, aux chances les plus basses du jeu.
   Le chariot renversé en travers du grand couloir l'oblige à passer par le dédale.
5. Franchir la porte : bilan final.

| Trajet minimal en marchant (calcul à la main) | Marche | Actions, attentes | Total |
|---|---|---|---|
| Clavier, sans compter le leurre | 58 s | 74 s | 132 s |
| Noire, sans compter le leurre | 60 s | 47 s | 107 s |
| Leurre par l'interphone : aller, appel, retour | 38 s | 3 s | + 41 s |

Avec le leurre : **173 s** pour le clavier, **148 s** pour la solution noire. Pour C9, le robot du -1 joue donc avec Philippe en garde, seul état actif, et passe par l'interphone. Un sifflet gardé en poche fait gagner ces 40 s : c'est sa récompense.

**Impossible de se bloquer** : le noir coupe le clavier mais ouvre l'autre voie. L'alarme neutralisée interdit de tout couper.

**Boucles** : musculation–réserve–couloir ; réserve–bureau–couloir ; bureau–local–couloir ; miroirs–couloir est ; foyer ; dédale, trois anneaux ; tour complet.

## Décor (R1)

Référence : `assets/backgrounds/level-01-gym-rooms.png` pour les formes, pas pour la lumière.
- **Musculation** : machines noires et sièges brique, formes debout qui ressemblent à quelqu'un au premier coup de lampe. Boîtier d'alarme rouge.
- **Dédale** : cages grillagées pleines de tapis roulés, bâches, plafond bas, aucune veilleuse.
- **Salle aux miroirs** : trois panneaux sur pied et un mur, tain mort. **Aucun reflet calculé** : une tache floue qui suit la lampe avec 0,4 s de retard. Parquet, barre, piano droit fermé.
- **Bureau** : bureaux en formica orange, piles de fiches, photocopieuse allumée. **Foyer** : vitrine éclairée. **Local** : armoire électrique bourdonnante.
- **Grand couloir** : vide, long, symétrique. Le voyant de la sortie doit se voir depuis le départ.
- Repères d'événements : pédales qui tournent ; tache du miroir ; vitrine ; feuilles qui sortent ; cintre qui se balance ; compteur qui tourne à l'envers.

## Critères

- [ ] S1. Au départ, sans bouger, le voyant de la sortie est visible à l'écran.
- [ ] S2. Le niveau se termine par le clavier et par le noir. Chaque solution marche sans les objets de l'autre.
- [ ] S3. `1978` n'agit qu'avec le courant et l'alarme neutralisée. Un code faux fait un bruit de 12 m.
- [ ] S4. Câble sectionné : toutes les zones à 0 jusqu'à la fin du niveau ; lampe éteinte, luminance entre 2 et 10 ; lampe allumée, au moins 18.
- [ ] S5. Dès le code accepté ou la batterie débranchée, Philippe rejoint la porte et y revient après chaque leurre ou abandon.
- [ ] S6. L'interphone l'éloigne assez pour qu'un joueur qui marche depuis le bureau pousse la porte et sorte, en passant par la musculation et le dédale.
- [ ] S7. Un leurre au sifflet depuis (11,8 ; 17,2) le décolle de la porte.
- [ ] S8. Graines 1 à 20 : 4 événements sur 7, Jacques au plus une fois.
- [ ] S9. Le bilan final cite la solution de chaque niveau, le temps total et la suite « rez-de-chaussée, à venir ».

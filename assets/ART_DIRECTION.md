# Bible graphique — Escape from Benzoni

Version : 1.0  
Référence : capture d'écran fournie le 22 décembre 2026  
Statut : direction de production proposée à partir de la référence visuelle.

## 1. Intention artistique

Aventure narrative de fuite dans un gymnase souterrain. L'image doit évoquer une jaquette de jeu 16-bit / borne d'arcade oubliée, imprimée sur un vieux poster des années 70 : chaleureuse, granuleuse, dramatique et comique.

La référence combine trois niveaux de lecture :
- une interface de jeu très lisible, encadrée comme une affiche ;
- une scène centrale en pixel art isométrique / pseudo-3D, avec fuite et menace ;
- des portraits illustrés très expressifs, traités comme des cartes de personnages.

L'ambiance est celle d'une comédie horrifique absurde. La menace doit être immédiatement compréhensible, sans basculer dans le gore réaliste.

## 2. Palette

Palette de départ à conserver de manière cohérente :

| Rôle | Couleur | Hex |
|---|---|---|
| Brun presque noir | Contours, ombres, texte | #271411 |
| Brun rouge | Ombres chaudes | #54201B |
| Rouge brique | Danger, panneaux, accent | #A83225 |
| Orange brûlé | Fonds, éclairage, accent | #D95A24 |
| Orange clair | Lumières et détails | #F49A3C |
| Crème papier | Fonds d'interface | #F3D7A0 |
| Jaune pâle | Texte et reflets | #FFE8BD |
| Gris chaud | Carrelage et béton | #8B7663 |

Règles :
- les contours sont brun très sombre, jamais noir pur ;
- les lumières sont chaudes, même dans les scènes inquiétantes ;
- le rouge brique signale le danger, pas tous les éléments interactifs ;
- la crème sert de contraste principal pour garantir la lecture.

## 3. Texture et rendu

- Pixel art détaillé, résolution de travail basse puis agrandissement en nearest-neighbor.
- Volumes lisibles, silhouettes fortes, ombres en aplats et dithering parcimonieux.
- Grain d'impression / trame légère appliqué en surcouche ; ne pas brouiller les sprites.
- Bords des panneaux légèrement irréguliers, effet affiche ancienne.
- Éviter les gradients lisses modernes, les reflets 3D réalistes et les contours vectoriels trop propres.
- Les portraits peuvent être plus peints et caricaturaux que les sprites de jeu, mais doivent garder la même palette et les mêmes proportions de visage.

## 4. Composition de l'écran

Répartition indicative dérivée de la capture :
- Colonne gauche : logo du jeu en haut, portrait du protagoniste en bas.
- Zone centrale : barre d'état en haut, scène jouable au centre, dialogue et choix en bas.
- Colonne droite : portrait de la menace principale, portrait du boss, puis vignettes de navigation des niveaux.
- Encadrement crème épais, coins arrondis irréguliers, fond brun sombre.

Ne pas figer ces proportions dans les images : produire les éléments séparément pour garder une interface responsive.

## 5. Personnages et cohérence

Chaque personnage doit avoir une fiche de référence avec :
- silhouette et proportions ;
- visage, coiffure et accessoires distinctifs ;
- tenue et couleurs exactes ;
- expressions de base ;
- vues et animations nécessaires ;
- éléments qui ne doivent jamais varier entre les générations.

Les personnages représentés sont des personnages de fiction. Les portraits doivent rester caricaturaux et stylisés ; ne pas les présenter comme des photographies ou des faits concernant des personnes réelles.

## 6. Spécifications de production proposées

Ces dimensions sont des cibles de travail à valider dans le jeu, pas des contraintes du moteur.

| Famille | Format de travail | Fond | Remarques |
|---|---|---|---|
| Décors de niveau | 960×540 ou 1280×720 | opaque | Une composition par niveau et variantes d'état |
| Sprites personnages | hauteur 96–160 px | transparent | Frames alignées, même échelle |
| Portraits | 512×512 | transparent ou fond de carte séparé | Expression très lisible |
| Objets | 96×96 ou 128×128 | transparent | Silhouette claire |
| Icônes UI | 32×32 ou 48×48 | transparent | Contraste élevé |
| Cartes de niveau | 256×320 | opaque | Cadrage vertical récurrent |
| Logo | 1024 px de large | transparent | Version couleur et version compacte |
| Effets | 128×128 à 512×512 | transparent | Spritesheets si animation |

Exporter en PNG. Préserver la transparence. Ne pas pré-appliquer de mise à l'échelle floue.

## 7. Liste initiale des assets

### Identité et interface
- `ui/logo/escape-from-benzoni-logo.png` — logo principal.
- `ui/panels/frame-panel.png` — cadre crème / brun réutilisable.
- `ui/panels/dialogue-panel.png` — panneau de dialogue.
- `ui/panels/choice-default.png` — choix non sélectionné.
- `ui/panels/choice-selected.png` — choix sélectionné.
- `ui/icons/heart.png`, `energy.png`, `inventory.png`, `morale.png`.
- `ui/portraits/valentin-card.png`, `philippe-card.png`, `jacques-card.png`.

### Personnages
- Valentin : `idle`, `walk`, `run`, `hurt`, `exhausted`, portraits `neutral`, `afraid`, `determined`.
- Philippe : `idle`, `walk`, `run`, `spotting`, portraits `neutral`, `alert`, `angry`.
- Jacques Faure : `idle`, `throw`, `laugh`, portraits `neutral`, `smug`, `angry`.

### Décors
- Terrain (-3) : `backgrounds/level-03-terrain.png`.
- Vestiaires (-2) : `backgrounds/level-02-locker-room.png`.
- Salles (-1) : `backgrounds/level-01-gym-rooms.png`.
- Rez-de-chaussée : `backgrounds/level-00-ground-floor.png`.
- Prévoir ensuite des variantes : alarme activée, porte ouverte, éclairage coupé, sortie accessible.

### Objets et effets
- Objets : ballon, clé, badge, plan, téléphone, trousse de secours, objet de diversion.
- Effets : poussière, sueur, impact, alerte, flash, transition de niveau.
- Audio : pas, course, porte métallique, casier, ballon, alarme, ambiance de ventilation.

## 8. Règles de génération d'images

Pour chaque génération :
1. Réutiliser la fiche de personnage ou la référence de décor correspondante.
2. Décrire le cadrage, l'angle de caméra, la pose, l'éclairage et le fond.
3. Demander un seul asset par image lorsque l'asset doit être découpé ou animé.
4. Demander explicitement un fond transparent pour les sprites et objets.
5. Éviter le texte généré dans les images ; le texte de l'interface sera rendu en HTML/CSS.
6. Ne pas demander une planche de sprites si les frames doivent être exportées individuellement, sauf si une grille régulière est explicitement spécifiée.
7. Vérifier la lisibilité à la taille réelle d'affichage avant d'accepter l'asset.

## 9. Contrôle qualité

Un asset est accepté si :
- sa silhouette est identifiable à sa taille finale ;
- il respecte la palette et le contraste de la bible ;
- il conserve la cohérence du personnage ou du lieu ;
- il possède le bon cadrage et la bonne transparence ;
- il ne contient aucun texte parasite, signature ou watermark ;
- son nom de fichier et son emplacement suivent les conventions du dépôt.

## 10. À ne pas faire

- Ne pas générer une capture d'écran complète de l'interface comme unique asset : chaque élément doit rester réutilisable.
- Ne pas changer de style entre les quatre niveaux.
- Ne pas multiplier les détails fins qui disparaissent en taille réelle.
- Ne pas intégrer les jauges, les dialogues et les boutons dans les backgrounds.
- Ne pas utiliser d'assets photographiques réalistes au milieu du pixel art.

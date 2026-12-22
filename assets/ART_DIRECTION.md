# Bible graphique — Escape from Benzoni

Version : 1.1  
Mise à jour : 22 décembre 2026  
Statut : direction artistique de référence.

## 1. Principe fondamental : deux rendus complémentaires

**Les personnages sont en pixel art. Les décors ne sont PAS en pixel art.**

Le jeu assume un contraste volontaire entre des personnages rétro en pixel art, très lisibles et caricaturaux, et des environnements illustrés avec une esthétique graphique des années 1970.

Ne pas appliquer le pixel art, le dithering de pixels ou le rendu basse résolution aux décors. Ne pas chercher à uniformiser les deux familles en les faisant ressembler au même médium : leur contraste fait partie de l'identité visuelle.

### Personnages
- Pixel art 16-bit, silhouettes nettes, contours marqués.
- Sprites à résolution maîtrisée, agrandis en nearest-neighbor.
- Palette chaude, ombres en aplats, détails simplifiés pour rester lisibles en jeu.
- Expressions caricaturales et poses immédiatement compréhensibles.
- Transparence PNG pour les sprites et portraits détourés.

### Décors et environnements
- Illustration numérique peinte / dessinée, non pixelisée.
- Direction artistique inspirée des affiches, pochettes et illustrations éditoriales des années 1970.
- Architecture de gymnase municipal français : carrelage, béton peint, parquet, casiers métalliques, bancs, douches, fenêtres et matériel de sport.
- Formes légèrement simplifiées et graphiques, mais volumes, matières et éclairage détaillés.
- Texture papier imprimé, grain analogique discret, aplats de couleur, ombres peintes et lumière chaude.
- Cadrages cinématographiques et perspective cohérente entre les salles.
- Aucun personnage incrusté dans les backgrounds : les personnages pixel art sont superposés dans le jeu.

### Interface
- Habillage de type affiche rétro 70s : panneaux crème, filets brun foncé, rouges brique et oranges.
- Typographie épaisse, expressive, inspirée de la signalétique et des affiches vintage.
- Les éléments UI sont séparés du décor et le texte est rendu par le jeu, pas peint dans les images.
- Les cadres et boutons peuvent avoir une texture imprimée légère, sans pixel art obligatoire.

## 2. Palette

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
| Bleu pétrole | Carrelage, métal et ombres froides | #34424A |
| Vert sauge | Détails secondaires et signalétique | #75805B |

Règles :
- les ombres profondes tirent vers le brun rouge, pas vers le noir pur ;
- les lumières sont chaudes, même dans les scènes inquiétantes ;
- le rouge brique signale le danger, pas tous les éléments interactifs ;
- la crème sert de contraste principal pour garantir la lecture ;
- le bleu pétrole et le gris bleuté équilibrent les grandes surfaces orange ;
- éviter une dominante orange uniforme : conserver des zones neutres, du contraste et des variations de température.

## 3. Rendu des décors

Référence : illustration rétro éditoriale des années 1970, entre décor de film, affiche de cinéma et peinture de décor stylisée.

À rechercher :
- murs en béton peint avec soubassement bleu-gris et bande rouge ;
- casiers métalliques rouge-orangé, bancs en bois verni, carrelage beige ;
- parquet usé, néons chauds, fenêtres hautes, tuyauteries apparentes ;
- affiches sportives anciennes, panneaux de signalisation, mobilier municipal ;
- éclairage dramatique mais crédible : néons, lumière de fenêtre, zones d'ombre ;
- grain d'impression, légères imperfections de papier et texture de peinture.

À éviter :
- pixel art, voxels, sprites géants ou dithering visible dans les décors ;
- rendu 3D photoréaliste, matériaux brillants et éclairage contemporain ;
- style cartoon enfantin ou esthétique mobile game générique ;
- orange fluo partout, filtre sépia uniforme ou décor trop sombre ;
- texte illisible généré dans les affiches et panneaux ;
- personnages ou silhouettes humaines intégrés aux backgrounds.

## 4. Composition de l'écran

Répartition indicative dérivée de la capture :
- Colonne gauche : logo du jeu en haut, portrait du protagoniste en bas.
- Zone centrale : barre d'état en haut, scène jouable au centre, dialogue et choix en bas.
- Colonne droite : portrait de la menace principale, portrait du boss, puis vignettes de navigation des niveaux.
- Encadrement crème épais, coins arrondis irréguliers, fond brun sombre.

Les décors occupent la scène centrale et doivent rester lisibles derrière les personnages pixel art. Prévoir des zones de contraste visuel suffisantes pour que les sprites ne se perdent pas dans les textures.

Ne pas figer ces proportions dans les images : produire les éléments séparément pour garder une interface responsive.

## 5. Personnages et cohérence

Chaque personnage doit avoir une fiche de référence avec :
- silhouette et proportions ;
- visage, coiffure et accessoires distinctifs ;
- tenue et couleurs exactes ;
- expressions de base ;
- vues et animations nécessaires ;
- éléments qui ne doivent jamais varier entre les générations.

Les personnages sont des personnages de fiction. Les portraits restent caricaturaux et stylisés.

## 6. Spécifications de production proposées

Ces dimensions sont des cibles de travail à valider dans le jeu.

| Famille | Format de travail | Fond | Rendu |
|---|---|---|---|
| Backgrounds de niveau | 1920×1080 ou 1280×720 | opaque | Illustration 70s non pixelisée |
| Variantes de décor | même format que le background | opaque | Illustration 70s non pixelisée |
| Sprites personnages | hauteur 96–160 px | transparent | Pixel art 16-bit |
| Portraits personnages | 512×512 | transparent ou fond de carte séparé | Pixel art |
| Objets de décor indépendants | 256–768 px selon taille | transparent | Illustration 70s non pixelisée |
| Objets gameplay | 96×96 ou 128×128 | transparent | Selon usage, cohérents avec l'ensemble |
| Icônes UI | 32×32 ou 48×48 | transparent | Graphisme rétro lisible |
| Cartes de niveau | 512×640 | opaque | Illustration 70s non pixelisée |
| Logo | 1024 px de large | transparent | Lettrage rétro 70s |
| Effets | 128×128 à 512×512 | transparent | Selon effet |

Exporter en PNG. Préserver la transparence des objets et sprites. Ne pas pré-appliquer de mise à l'échelle floue aux sprites pixel art.

## 7. Liste initiale des assets

### Décors
- Terrain (-3) : `backgrounds/level-03-terrain.png`.
- Vestiaires (-2) : `backgrounds/level-02-locker-room.png`.
- Salles (-1) : `backgrounds/level-01-gym-rooms.png`.
- Rez-de-chaussée : `backgrounds/level-00-ground-floor.png`.
- Variantes : alarme activée, porte ouverte, éclairage coupé, sortie accessible.

### Objets de décor indépendants
- Casiers ouverts / fermés, bancs, portes, fenêtres, douches, lavabos.
- Machines de musculation, haltères, paniers, ballons, chariots.
- Panneaux de niveau, affiches sportives, extincteur, distributeur, trophées.
- Tous les objets de décor suivent le rendu illustré 70s, pas le pixel art.

### Personnages
- Valentin : `idle`, `walk`, `run`, `hurt`, `exhausted`, portraits `neutral`, `afraid`, `determined`.
- Philippe : `idle`, `walk`, `run`, `spotting`, portraits `neutral`, `alert`, `angry`.
- Jacques Faure : `idle`, `throw`, `laugh`, portraits `neutral`, `smug`, `angry`.

### Identité et interface
- Logo principal, panneaux, boutons, icônes de vie, énergie, objets et moral.
- Cartes de niveau illustrées dans la direction 70s.
- Les textes de dialogue et libellés restent gérés par le code.

## 8. Règles de génération d'images

1. Toujours préciser le médium : « pixel art 16-bit » uniquement pour les personnages ; « illustration rétro années 1970, non pixelisée » pour les décors.
2. Réutiliser la palette et les références validées.
3. Décrire le cadrage, l'angle de caméra, les matières, l'éclairage et la composition.
4. Générer les backgrounds sans personnage, interface, texte ni watermark.
5. Générer les objets de décor séparément sur fond transparent lorsqu'ils doivent être réutilisés.
6. Pour les sprites, demander explicitement un fond transparent et une échelle constante.
7. Ne pas demander une planche de sprites si les frames doivent être exportées individuellement, sauf si une grille régulière est explicitement spécifiée.
8. Vérifier la lisibilité à la taille réelle d'affichage avant d'accepter l'asset.

## 9. Contrôle qualité

Un décor est accepté si :
- il est clairement non pixelisé et évoque une illustration rétro des années 70 ;
- il respecte la palette sans être recouvert d'un filtre orange uniforme ;
- les matériaux et l'architecture sont crédibles pour un gymnase municipal ;
- il ne contient ni personnage ni interface incrustés ;
- sa composition laisse de l'espace lisible pour les personnages pixel art ;
- il ne contient aucun texte parasite, signature ou watermark.

Un personnage est accepté si :
- sa silhouette est identifiable à sa taille finale ;
- il respecte le pixel art 16-bit ;
- il conserve la cohérence du personnage ;
- il possède le bon cadrage et la bonne transparence ;
- son nom de fichier et son emplacement suivent les conventions du dépôt.

## 10. À ne pas faire

- Ne jamais appliquer le pixel art aux décors.
- Ne pas rendre les personnages photoréalistes ou peints comme les environnements.
- Ne pas générer une capture d'écran complète de l'interface comme unique asset.
- Ne pas changer de style entre les quatre niveaux.
- Ne pas intégrer les jauges, les dialogues et les boutons dans les backgrounds.
- Ne pas utiliser d'assets photographiques réalistes au milieu des illustrations rétro.

# Assets du jeu

Tous les assets du prototype sont rangés ici. Le jeu reste en HTML/CSS/JavaScript natif : aucun moteur ni format de pipeline supplémentaire n'est imposé.

## Organisation

- `backgrounds/` : décors des quatre niveaux.
- `characters/` : sprites et animations, séparés par personnage.
- `objects/` : objets utilisables ou visibles dans le jeu.
- `ui/` : éléments d'interface, portraits et icônes.
- `effects/` : effets visuels et transitions.
- `audio/` : musique et effets sonores.

## Conventions

- Préférer des noms de fichiers explicites en minuscules, avec des tirets : `valentin-idle.png`.
- Utiliser PNG pour les sprites et images avec transparence.
- Garder les spritesheets dans le dossier du personnage ou de l'effet concerné.
- Ne pas ajouter de dépendance ou de format d'export sans besoin concret.
- Direction artistique : pixel art 16-bit, ambiance rétro années 70, orange brûlé, crème, brun et texture imprimée.

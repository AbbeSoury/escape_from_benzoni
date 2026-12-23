# Catalogue des assets — Escape from Benzoni

Ce fichier suit les assets à produire, valider et intégrer. Les dimensions sont indicatives ; vérifier les tailles réelles dans le navigateur avant de figer les exports.

Légende : [ ] à produire · [x] présent et validé · [~] en cours

## 1. Identité / UI

| État | Chemin cible | Description / validation |
|---|---|---|
| [ ] | `ui/logo/escape-from-benzoni-logo.png` | Logo titre, silhouette forte, sans texte secondaire parasite |
| [ ] | `ui/logo/escape-from-benzoni-mark.png` | Version compacte du logo |
| [ ] | `ui/panels/panel-frame.png` | Cadre général crème / brun |
| [ ] | `ui/panels/dialogue-panel.png` | Panneau de dialogue |
| [ ] | `ui/panels/choice-default.png` | Bouton de choix au repos |
| [ ] | `ui/panels/choice-hover.png` | Bouton survolé |
| [ ] | `ui/panels/choice-selected.png` | Choix sélectionné |
| [ ] | `ui/icons/heart.png` | Vie |
| [ ] | `ui/icons/energy.png` | Énergie |
| [ ] | `ui/icons/inventory.png` | Objets |
| [ ] | `ui/icons/morale.png` | Moral |
| [ ] | `ui/icons/arrow-next.png` | Indication de sélection |

## 2. Personnages

### Valentin — protagoniste
| État | Chemin cible | Description |
|---|---|---|
| [ ] | `characters/valentin/valentin-idle.png` | Vue gameplay, face ou trois-quarts |
| [ ] | `characters/valentin/valentin-walk.png` | Marche, spritesheet alignée |
| [ ] | `characters/valentin/valentin-run.png` | Course, spritesheet alignée |
| [ ] | `characters/valentin/valentin-hurt.png` | Réaction de blessure |
| [ ] | `characters/valentin/valentin-exhausted.png` | Fatigue |
| [ ] | `ui/portraits/valentin-neutral.png` | Portrait neutre |
| [ ] | `ui/portraits/valentin-afraid.png` | Portrait inquiet |
| [ ] | `ui/portraits/valentin-determined.png` | Portrait déterminé |

### Philippe — poursuivant
| État | Chemin cible | Description |
|---|---|---|
| [ ] | `characters/philippe/philippe-idle.png` | Silhouette de référence |
| [ ] | `characters/philippe/philippe-walk.png` | Marche |
| [ ] | `characters/philippe/philippe-run.png` | Course / poursuite |
| [ ] | `characters/philippe/philippe-spotting.png` | Repère Valentin |
| [ ] | `ui/portraits/philippe-neutral.png` | Portrait neutre |
| [ ] | `ui/portraits/philippe-alert.png` | Portrait qui vient de repérer le joueur |
| [ ] | `ui/portraits/philippe-angry.png` | Portrait en colère |

### Jacques Faure — boss
| État | Chemin cible | Description |
|---|---|---|
| [ ] | `characters/jacques/jacques-idle.png` | Silhouette de référence |
| [ ] | `characters/jacques/jacques-throw.png` | Animation de lancer d'objet |
| [ ] | `characters/jacques/jacques-laugh.png` | Rire |
| [ ] | `ui/portraits/jacques-neutral.png` | Portrait neutre |
| [ ] | `ui/portraits/jacques-smug.png` | Portrait satisfait |
| [ ] | `ui/portraits/jacques-angry.png` | Portrait en colère |

### Atlas des personnages pour le jeu 3D
| État | Chemin | Description |
|---|---|---|
| [~] | `characters/atlas-3d/philippe_atlas.png` | Dérivé des sprites et animations de Philippe : détourage réparé, short rouge brique, maillot crème, contour net. Pas alternés de face et de dos ajoutés |
| [~] | `characters/atlas-3d/jacques_atlas.png` | Idem pour Jacques |
| [~] | `characters/atlas-3d/generer_atlas.py` | Script qui fabrique les deux atlas (Python, Pillow, NumPy). Les originaux ne sont pas modifiés |

Origine : images existantes du projet, retouchées par script. Aucune source tierce. À valider par Jules.
Les matières du décor 3D des trois niveaux sont dessinées par code dans `jeu3d/src/monde/materiaux.js` et `jeu3d/src/monde/decors/` : aucun fichier image, aucun asset importé.

## 3. Décors

| État | Chemin cible | Niveau / contenu |
|---|---|---|
| [ ] | `backgrounds/level-03-terrain.png` | -3, terrain de sport |
| [ ] | `backgrounds/level-02-locker-room.png` | -2, vestiaires et casiers |
| [ ] | `backgrounds/level-01-gym-rooms.png` | -1, salles de sport |
| [ ] | `backgrounds/level-00-ground-floor.png` | RDC, accueil / sortie |
| [ ] | `backgrounds/level-02-locker-room-alarm.png` | Variante du vestiaire, alarme |
| [ ] | `backgrounds/level-00-exit-open.png` | Variante sortie ouverte |

## 4. Objets

| État | Chemin cible | Usage |
|---|---|---|
| [ ] | `objects/ball.png` | Diversion |
| [ ] | `objects/locker-key.png` | Ouvre un casier |
| [ ] | `objects/access-badge.png` | Accès |
| [ ] | `objects/evacuation-map.png` | Plan d'évacuation |
| [ ] | `objects/phone.png` | Interaction narrative |
| [ ] | `objects/first-aid-kit.png` | Soin |
| [ ] | `objects/locker-note.png` | Indice |

## 5. Effets

| État | Chemin cible | Usage |
|---|---|---|
| [ ] | `effects/dust/dust-puff.png` | Pas / course |
| [ ] | `effects/dust/sweat-drop.png` | Effort / gag |
| [ ] | `effects/impact/impact-burst.png` | Collision ou ballon |
| [ ] | `effects/alert/alert-flash.png` | Alerte |
| [ ] | `effects/transitions/level-fade.png` | Transition de niveau |

## 6. Cartes de navigation

| État | Chemin cible | Description |
|---|---|---|
| [ ] | `ui/level-cards/level-03-terrain-card.png` | Vignette verticale du terrain |
| [ ] | `ui/level-cards/level-02-locker-room-card.png` | Vignette verticale des vestiaires |
| [ ] | `ui/level-cards/level-01-gym-rooms-card.png` | Vignette verticale des salles |
| [ ] | `ui/level-cards/level-00-ground-floor-card.png` | Vignette verticale du rez-de-chaussée |

## 7. Audio

| État | Chemin cible | Usage |
|---|---|---|
| [ ] | `audio/music/main-theme.ogg` | Thème principal |
| [ ] | `audio/music/chase-theme.ogg` | Poursuite |
| [ ] | `audio/sfx/footsteps.ogg` | Pas |
| [ ] | `audio/sfx/running.ogg` | Course |
| [ ] | `audio/sfx/metal-door.ogg` | Porte métallique |
| [ ] | `audio/sfx/locker-open.ogg` | Casier |
| [ ] | `audio/sfx/alarm.ogg` | Alarme |
| [ ] | `audio/sfx/ball-bounce.ogg` | Ballon |

## Ordre de production conseillé

1. **Socle de cohérence** : portraits de référence Valentin, Philippe et Jacques.
2. **Gameplay visible** : les quatre décors de niveau, puis les sprites de Valentin et Philippe.
3. **Boucle narrative** : portraits expressifs, portrait de Jacques et objets interactifs.
4. **Habillage** : logo, panneaux, icônes et cartes de niveau.
5. **Polish** : variantes de décors, effets et audio.

Ne pas produire tous les états d'animation avant d'avoir validé une première pose et son échelle dans le jeu.

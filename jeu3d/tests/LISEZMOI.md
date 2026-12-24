# Recette du jeu 3D

```
node jeu3d/tests/recette.cjs                    # tout, un critère après l'autre
node jeu3d/tests/recette.cjs terrain            # un groupe
node jeu3d/tests/recette.cjs C9 T6 "sans issue" # des numéros ou un bout de nom (plus de 4 lettres)
```

Groupes : `prologue`, `commun`, `cachettes`, `image`, `terrain`, `vestiaires`, `salles`, `hall`, `parties`. Chaque commande a son serveur et son navigateur : on peut lancer deux ou trois groupes à la fois, dans des terminaux différents. Il faut Node, `playwright` et son Chromium.

Code de sortie : 0 si tout passe, 1 si un critère échoue, 2 si le script s'arrête. Captures : `/tmp/captures-tests-v1`, ou le dossier de la variable `CAPTURES`.

- Les numéros sont ceux des briefs `v1-*.md` (C : commun, T : terrain, V : vestiaires, S : salles) et `v2-hall.md` (H : rez-de-chaussée) et `v3-intro.md` (I : introduction). Les nombres seuls viennent de `terrain-3.md`.
- L'image est gelée et seul `__jeu.avancer()` fait passer le temps : le résultat ne dépend pas de la vitesse de la machine.
- Clavier et clics sont réels. Les mouvements de souris sous verrou sont des `mousemove` de page, car Chromium sans écran en envoie de faux.
- Le groupe `parties` joue du -3 au bilan sans téléportation ni objet donné. Le pilote est dans `pilote.js`.
- Les critères « à regarder » ne vérifient presque rien : il faut ouvrir les captures.
- La machine de test n'a pas de carte graphique : pas d'images par seconde. La peur, le rythme et le son se jugent à la main.

## Équité

```
node jeu3d/tests/equite.cjs 30 prudent
REGLAGES='stress.cache=-4 stress.distanceCache=0' node jeu3d/tests/equite.cjs 30 prudent
```

Le pilote joue 30 parties et le script compte les essais par solution. `REGLAGES` essaie des valeurs de `constantes.js` sans modifier le jeu. Styles : `prudent`, `cherche` (ne connaît pas les emplacements), `presse` (ne fuit pas).

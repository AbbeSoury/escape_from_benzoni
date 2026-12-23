# Recette du terrain (-3)

```
node jeu3d/tests/recette.cjs            # tout, environ 6 minutes sans carte graphique
node jeu3d/tests/recette.cjs 6 12 verrou # seulement les critères 6 et 12 et ceux dont le nom contient « verrou »
```

Il faut Node, `playwright` et son Chromium. Le script lance et arrête son propre serveur.
Code de sortie : 0 si tout passe, 1 si un critère échoue, 2 si le script lui-même s'arrête.
Captures : `/tmp/captures-tests`, ou le dossier donné par la variable `CAPTURES`.

- Les numéros sont ceux de `docs/studio/briefs/terrain-3.md`. « plus » : contrôles ajoutés par la recette.
- Clavier et clics sont réels. Les mouvements de souris sous verrou sont simulés par `mousemove`, car Chromium sans écran en envoie de faux.
- Les critères 15 et 16 jouent une partie entière sans téléportation ni objet donné.
- Image gelée, seul `__jeu.avancer()` fait passer le temps : les résultats ne dépendent pas de la vitesse de la machine.
- Le critère 25 ne fait que des captures : elles se jugent à l'œil. La peur, le rythme et le son aussi.

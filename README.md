# Le Val Susurrant

Village champignon au coeur de la nuit : cinq fees cachees, des lucioles et un val qui murmure.

## Ce qu'on y fait

- Chercher les cinq fees cachees dans le ciel. Chaque fee trouvee revele son poeme.
- Attraper les lucioles pour remplir le compteur.
- Basculer entre le jour et la nuit, ecouter la musique et les bruitages generes par Web Audio.

La progression (fees trouvees, lucioles, jour ou nuit) est gardee dans le stockage local du
navigateur. Le bouton `Recommencer` efface cette sauvegarde apres confirmation. La fete finale
ne se rejoue pas a chaque rechargement.

Le jeu est jouable au doigt : zones de touche elargies pour les fees et les lucioles, mise en
page verifiee a 320 et 390 px, et animations reduites si le systeme le demande.

## Commandes

```bash
npm ci
npm run dev
npm run build
npx tsc --noEmit
```

Le build mono-fichier est ecrit dans `dist/index.html` et servi sur
https://games.hylst.fr/val-susurrant/.

## Credits

Concu par Geoffroy Streit (Hylst), avec l'assistance d'une intelligence artificielle.
Graphismes generes par IA. La musique et les bruitages sont synthetises localement avec
Web Audio, sans fichier ni service externe.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.

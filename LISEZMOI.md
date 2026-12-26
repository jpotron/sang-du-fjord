# Sang du Fjord

**Jouer : https://jpotron.github.io/sang-du-fjord/** · **Application Android : https://github.com/jpotron/sang-du-fjord/releases/latest/download/Sang-du-Fjord.apk**

Bataille viking en 3D, à la troisième personne, pensée pour le téléphone. Moteur 3D maison en WebGL2, sans bibliothèque, partagé avec les autres jeux (`E:\JM\Claude\Moteur commun`) : guerriers, décor, animations, voix et musique sont générés par le code ; les matières et les ciels viennent de photos libres, les bruits de coups, de pas et de chocs d'enregistrements libres (voir `CREDITS.md`).

- `index.html` : le jeu assemblé. Ne pas le modifier à la main : changer `outils/src/*.js` ou `outils/shell.html`, puis lancer `node outils/assembler.mjs`.
- `moteur/` : copie du moteur commun (lumière, ombres, image finale, cadence, mise à jour). **Ne jamais la modifier ici** : corriger dans `Moteur commun/moteur`, puis `node outils/partage.mjs copie fjord` depuis ce dossier.
- `donnees/mat/` : matières photo (boue, herbe, roche, planches, écorce, neige : couleur `-c`, relief `-d` en quatre quarts), deux ciels, branches de sapin. Refaites par `outils/atelier/matieres.py` et `outils/atelier/cieux.py` (Blender).
- Qualité : `leger`, `moyen`, `beau`, `ultra`, choisie d'après la puce (`NIVEAUX` dans `outils/src/04-render.js`) ; la finesse s'ajuste toute seule. Essais : `?q=beau`. Lumière, couleurs et exposition de chaque bataille : `amb` dans `PRESETS`, même fichier.
- Sapins : vrais volumes près de la caméra, images éclairées au loin (`triSapins`).
- `donnees/guerriers.bin` : maillages des cinq guerriers, calculés à l'avance. S'il manque, le téléphone les sculpte lui-même (plus long). À refaire si `outils/src/03-mesh.js` change.
- `donnees/sons.bin` : bruits composés par `outils/sons_reels.py` à partir des packs « Impact Sounds » et « RPG Audio » de Kenney (kenney.nl, licence CC0). S'il manque, le jeu synthétise les bruits lui-même. S'il change, augmenter aussi `LOURD` dans `sw.js`.
- `sw.js` : hors ligne. À chaque mise à jour, donner la même nouvelle valeur à `VERSION` (dans `sw.js`) et à `data-version` (dans `outils/shell.html`), et la date du jour à `data-date` ; réassembler. `LOURD` seulement si un fichier déjà existant de `donnees/` change.
- Contrôler : `node outils/assembler.mjs essai` crée `essai.html` (jamais publié), dont se sert `outils/planche.js` : photos des quatre batailles toujours aux mêmes endroits, vitesse d'une image, coût de chaque partie (`detail`). Repères du 2026-12-26 sur ce PC (HD 4000, 1280 × 592) : léger 18 ms, moyen 47, beau 75 à 80 ; l'abbaye en Ultra, fluide sur un Samsung récent, en prend 83.
- Logo : photo prise dans le jeu (`outils/logo.js`, avec `essai.html`), puis `outils/logo.py`, qui fabrique toutes les tailles.
- `android/` : application (paquet `com.potronjm.sangdufjord`, Android 8 ou plus). `Fabriquer.cmd` crée `Sang-du-Fjord.apk`. À l'ouverture, elle compare ses fichiers à ceux de GitHub (branche `main`) et ne télécharge que ce qui a changé (`MiseAJour.java`) : **publier le site suffit**, l'APK n'est à refaire que si `android/` change. Dans ce cas, augmenter `V` dans `android/fabriquer.sh` et dans `Publier.cmd`.
- `Publier.cmd` : envoie le site, l'APK et le catalogue « Mes jeux ».
- Clé de signature : `E:\JM\Outils\Android\cle\sangdufjord.jks`. **À sauvegarder, jamais dans un dépôt** : sans elle, impossible de mettre à jour l'application sans la désinstaller.

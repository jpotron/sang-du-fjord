# Sang du Fjord

**Jouer : https://jpotron.github.io/sang-du-fjord/** · **Application Android : https://github.com/jpotron/sang-du-fjord/releases/latest/download/Sang-du-Fjord.apk**

Bataille viking en 3D, à la troisième personne, pensée pour le téléphone. Moteur maison en WebGL2, sans bibliothèque : guerriers, décor, animations, voix et musique sont générés par le code ; les bruits de coups, de pas et de chocs viennent d'enregistrements libres.

- `index.html` : le jeu assemblé. Ne pas le modifier à la main : changer `outils/src/*.js` ou `outils/shell.html`, puis lancer `python outils/assembler.py`.
- `donnees/guerriers.bin` : maillages des cinq guerriers, calculés à l'avance. S'il manque, le téléphone les sculpte lui-même (plus long). À refaire si `outils/src/03-mesh.js` change.
- `donnees/sons.bin` : bruits composés par `outils/sons_reels.py` à partir des packs « Impact Sounds » et « RPG Audio » de Kenney (kenney.nl, licence CC0). S'il manque, le jeu synthétise les bruits lui-même. S'il change, augmenter aussi `LOURD` dans `sw.js`.
- `sw.js` : hors ligne. Changer `JEU` à chaque mise à jour ; `LOURD` seulement si `donnees/` change.
- `android/` : application (paquet `com.potronjm.sangdufjord`, Android 8 ou plus). `Fabriquer.cmd` crée `Sang-du-Fjord.apk`. À l'ouverture, elle compare ses fichiers à ceux de GitHub (branche `main`) et ne télécharge que ce qui a changé (`MiseAJour.java`) : **publier le site suffit**, l'APK n'est à refaire que si `android/` change. Dans ce cas, augmenter `V` dans `android/fabriquer.sh` et dans `Publier.cmd`.
- `Publier.cmd` : envoie le site, l'APK et le catalogue « Mes jeux ».
- Clé de signature : `E:\JM\Outils\Android\cle\sangdufjord.jks`. **À sauvegarder, jamais dans un dépôt** : sans elle, impossible de mettre à jour l'application sans la désinstaller.

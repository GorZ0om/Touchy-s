# Touchy's
Jeux tactiles pour enfants (5-8 ans). HTML/JS pur, hors ligne, sans installation.

## Lancer
- Copier le dossier `touchys` sur le TPV.
- Double-cliquer `lancer-touchys.bat` (Chrome en kiosque, sinon Edge + F11). Ou ouvrir `index.html`.

## Ajouter un jeu
1. Copier le jeu dans `games/<nom>/` (avec son `index.html`).
2. Ajouter une ligne dans `js/catalogue.js`.
3. Optionnel : ajouter un bouton Maison qui appelle `Touchy.accueil()` (inclure `../../js/touchy.js`).

## Règles techniques
- ES5 uniquement (pas de let/const/=>), pas de variables CSS ni de CSS grid : compatibilité vieux Windows 10.
- Cibles tactiles ≥ 110 px.

## Éteindre
Le bouton rouge (accueil) demande confirmation puis éteint le PC, si l'appli a été lancée par `lancer-touchys.bat` avec Chrome. Pour tester sans éteindre : `set ETEINDRE=0` dans le .bat.

## Mettre à jour
Sur une clé USB : `update.bat` + le dossier `touchys` de la nouvelle version, côte à côte. Double-cliquer `update.bat` : sauvegarde dans `C:\touchys_sauvegardes\<date>` puis copie. La version installée est dans `VERSION.txt`.

## Bloquer les bords de l'écran (TPV)
`outils/bloquer-bords-ecran.bat` (en administrateur, une seule fois) désactive les balayages Windows depuis les bords et le centre de notifications. `outils/debloquer-bords-ecran.bat` annule.

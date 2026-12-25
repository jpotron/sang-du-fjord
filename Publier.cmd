@echo off
rem Publie Sang du Fjord (site GitHub Pages et APK), puis le catalogue Mes jeux. V = version de l'APK. Suivi dans publication-journal.txt.
setlocal
set V=1.4
set "R=jpotron/sang-du-fjord"
cd /d "%~dp0" || exit /b 1
set "J=%~dp0publication-journal.txt"
echo ETAPE depot > "%J%"
if not exist Sang-du-Fjord.apk goto erreur
if not exist .git (
  git init -b main >> "%J%" 2>&1 || goto erreur
  git config user.name jpotron
  git config user.email 55196209+jpotron@users.noreply.github.com
)
git add -A >> "%J%" 2>&1 || goto erreur
rem Securite : ni cle de signature ni APK dans le depot.
git ls-files | findstr /i /c:".jks" /c:"motdepasse" /c:".apk" >> "%J%" && goto erreur
git diff --cached --quiet || git commit -m "Sang du Fjord %V%" >> "%J%" 2>&1 || goto erreur
echo ETAPE envoi >> "%J%"
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  gh repo create %R% --public --source . --remote origin --push --description "Sang du Fjord : bataille viking en 3D, moteur maison WebGL2" >> "%J%" 2>&1 || goto erreur
) else (
  git push -u origin main >> "%J%" 2>&1 || goto erreur
)
echo ETAPE page web >> "%J%"
gh api repos/%R%/pages >nul 2>&1 || gh api -X POST repos/%R%/pages -f "source[branch]=main" -f "source[path]=/" >> "%J%" 2>&1 || goto erreur
echo ETAPE application >> "%J%"
gh release view v%V% --repo %R% >nul 2>&1 || gh release create v%V% Sang-du-Fjord.apk --repo %R% --title "Sang du Fjord %V%" --notes "Application Android (Android 8 ou plus). Le jeu se met a jour tout seul a l'ouverture." >> "%J%" 2>&1 || goto erreur
echo ETAPE catalogue >> "%J%"
cd /d "%~dp0..\Catalogue de jeux" || goto erreur
git add jeux.js icones/sang.webp >> "%J%" 2>&1 || goto erreur
git diff --cached --quiet || git commit -m "Ajout de Sang du Fjord" >> "%J%" 2>&1 || goto erreur
git push origin main >> "%J%" 2>&1 || goto erreur
echo TERMINE >> "%J%"
exit /b 0
:erreur
echo ERREUR >> "%J%"
echo Echec : voir publication-journal.txt
pause
exit /b 1

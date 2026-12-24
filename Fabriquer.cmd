@echo off
rem Fabrique Sang-du-Fjord.apk. Suivi dans fabrication-journal.txt.
setlocal
set "J=%~dp0fabrication-journal.txt"
echo ETAPE fabrication > "%J%"
set "B=%ProgramFiles%\Git\bin\bash.exe"
if not exist "%B%" set "B=%LOCALAPPDATA%\Programs\Git\bin\bash.exe"
if not exist "%B%" goto erreur
cd /d "%~dp0" || goto erreur
"%B%" -l -c "cd '/e/JM/Claude/Sang du Fjord' && bash android/fabriquer.sh" >> "%J%" 2>&1 || goto erreur
echo TERMINE >> "%J%"
exit /b 0
:erreur
echo ERREUR >> "%J%"
echo Echec : voir fabrication-journal.txt
pause
exit /b 1

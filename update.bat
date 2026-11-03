@echo off
rem ============================================================
rem  Touchy's : installe une mise a jour.
rem  Usage : mettre ce fichier sur une cle USB, a cote du dossier
rem  "touchys" de la nouvelle version, puis double-cliquer dessus.
rem  L'ancienne version est sauvegardee avant la copie.
rem ============================================================
setlocal
set SOURCE=%~dp0touchys
set CIBLE=C:\touchys
set SAUVE=C:\touchys_sauvegardes

if not exist "%SOURCE%\index.html" (
  echo Dossier "touchys" introuvable a cote de update.bat.
  echo Place la nouvelle version dans : %SOURCE%
  pause & exit /b 1
)
if /i "%SOURCE%"=="%CIBLE%" (
  echo Lance update.bat depuis la cle USB, pas depuis C:\touchys.
  pause & exit /b 1
)

echo Fermeture de Touchy's...
taskkill /im chrome.exe /f >nul 2>&1

for /f %%d in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HH-mm"') do set DATE=%%d
if exist "%CIBLE%\index.html" (
  echo Sauvegarde de l'ancienne version dans %SAUVE%\%DATE% ...
  robocopy "%CIBLE%" "%SAUVE%\%DATE%" /E /XD profil-chrome /NFL /NDL /NJH /NJS >nul
)

echo Copie de la nouvelle version...
robocopy "%SOURCE%" "%CIBLE%" /E /XD profil-chrome /NFL /NDL /NJH /NJS
if errorlevel 8 (
  echo ERREUR pendant la copie. L'ancienne version est dans %SAUVE%\%DATE%
  pause & exit /b 1
)

echo.
echo Mise a jour terminee !
if exist "%CIBLE%\VERSION.txt" type "%CIBLE%\VERSION.txt"
pause

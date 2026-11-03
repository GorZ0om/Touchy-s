@echo off
rem ============================================================
rem  Touchy's : lance l'appli en plein ecran (kiosque).
rem  Le bouton power de l'accueil depose "touchys-eteindre.flag"
rem  dans Telechargements ; ce script le voit et eteint le PC.
rem  Mettre ETEINDRE=0 pour tester sans eteindre (ferme juste l'appli).
rem ============================================================
set ETEINDRE=1
set PAGE=%~dp0intro.html
set FLAG=%USERPROFILE%\Downloads\touchys-eteindre*.flag
set PROFIL=%~dp0profil-chrome
del /q "%FLAG%" 2>nul

set CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" set CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe
if not exist "%CHROME%" goto edge

start "" "%CHROME%" --kiosk --user-data-dir="%PROFIL%" --disable-pinch --overscroll-history-navigation=0 --no-first-run --disable-translate --autoplay-policy=no-user-gesture-required "file:///%PAGE%"
timeout /t 5 /nobreak >nul

:surveille
if exist "%FLAG%" goto eteindre
tasklist /fi "imagename eq chrome.exe" 2>nul | find /i "chrome.exe" >nul || exit /b
timeout /t 2 /nobreak >nul
goto surveille

:eteindre
del /q "%FLAG%" 2>nul
taskkill /im chrome.exe /f >nul 2>&1
if "%ETEINDRE%"=="1" shutdown /s /t 3
exit /b

:edge
start "" microsoft-edge:"file:///%PAGE%"
echo Chrome introuvable : Edge est ouvert (F11 pour le plein ecran).
echo Le bouton power n'eteint le PC qu'avec Chrome.
pause

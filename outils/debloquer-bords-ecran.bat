@echo off
rem Touchy's : remet les gestes Windows des bords de l'ecran (annule bloquer-bords-ecran.bat).
rem A lancer en administrateur.
net session >nul 2>&1
if errorlevel 1 (
  echo Il faut lancer ce fichier en administrateur.
  pause & exit /b 1
)
reg delete "HKLM\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v AllowEdgeSwipe /f >nul 2>&1
reg delete "HKCU\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v AllowEdgeSwipe /f >nul 2>&1
reg delete "HKCU\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v DisableHelpSticker /f >nul 2>&1
reg delete "HKCU\SOFTWARE\Policies\Microsoft\Windows\Explorer" /v DisableNotificationCenter /f >nul 2>&1
taskkill /f /im explorer.exe >nul 2>&1
start explorer.exe
echo Gestes des bords reactives. Redemarre le PC si besoin.
pause

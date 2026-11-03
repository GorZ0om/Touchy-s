@echo off
rem ============================================================
rem  Touchy's : bloque les gestes Windows depuis les bords de l'ecran
rem  (balayage gauche = vue des taches, droite = centre de notifications,
rem  haut = barre de titre) pour que l'appli reste seule a l'ecran.
rem  A lancer UNE fois, clic droit > "Executer en tant qu'administrateur".
rem  Pour annuler : debloquer-bords-ecran.bat
rem ============================================================
net session >nul 2>&1
if errorlevel 1 (
  echo Il faut lancer ce fichier en administrateur :
  echo clic droit ^> "Executer en tant qu'administrateur".
  pause & exit /b 1
)

rem Balayages depuis les bords (strategie EdgeUI "AllowEdgeSwipe")
reg add "HKLM\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v AllowEdgeSwipe /t REG_DWORD /d 0 /f >nul
reg add "HKCU\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v AllowEdgeSwipe /t REG_DWORD /d 0 /f >nul
rem Centre de notifications (au cas ou le balayage droit passerait quand meme)
reg add "HKCU\SOFTWARE\Policies\Microsoft\Windows\Explorer" /v DisableNotificationCenter /t REG_DWORD /d 1 /f >nul
rem Indications des coins (heritage Windows 8, sans effet si absent)
reg add "HKCU\SOFTWARE\Policies\Microsoft\Windows\EdgeUI" /v DisableHelpSticker /t REG_DWORD /d 1 /f >nul

echo Redemarrage de l'explorateur Windows...
taskkill /f /im explorer.exe >nul 2>&1
start explorer.exe
echo.
echo C'est fait. Si les bords reagissent encore, redemarre le PC.
pause

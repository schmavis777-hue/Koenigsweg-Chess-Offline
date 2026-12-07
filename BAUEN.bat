@echo off
chcp 65001 >nul
title Königsweg bauen
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte zuerst installieren: https://nodejs.org  ^(LTS-Version^)
  pause
  exit /b 1
)
echo [1/2] Abhaengigkeiten installieren ^(einmalig, braucht Internet^) ...
call npm install
if errorlevel 1 goto fehler
echo Sicherheitsupdates der Abhaengigkeiten installieren ^(npm audit fix --force^) ...
call npm audit fix --force
rem Fehler hier sind nicht schlimm, das Bauen geht trotzdem weiter.
echo [2/2] .exe bauen ...
call npm run dist
if errorlevel 1 goto fehler
echo.
echo Fertig! Die .exe liegt im Ordner "release":
echo   Koenigsweg-Setup-1.0.0.exe       ^(Installer^)
echo   Koenigsweg-Portable-1.0.0.exe    ^(ohne Installation, direkt startbar^)
start "" release
pause
exit /b 0
:fehler
echo Fehler beim Bauen. Pruefe die Meldungen oben.
pause
exit /b 1

@echo off
chcp 65001 >nul
setlocal EnableExtensions
title Königsweg bauen
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte zuerst installieren: https://nodejs.org  ^(LTS-Version^)
  pause
  exit /b 1
)

rem Windows-Zertifikatsspeicher mitbenutzen (hilft bei Virenscannern/Firmennetzen, die HTTPS umschreiben)
node --use-system-ca -e "0" >nul 2>nul
if not errorlevel 1 set "NODE_OPTIONS=--use-system-ca"

echo [1/2] Abhaengigkeiten installieren ^(einmalig, braucht Internet^) ...
call npm install
if errorlevel 1 goto fehler
echo Sicherheitsupdates der Abhaengigkeiten installieren ^(npm audit fix --force^) ...
call npm audit fix --force
rem Fehler hier sind nicht schlimm, das Bauen geht trotzdem weiter.
:bauen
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
echo.
echo Fehler beim Bauen. Pruefe die Meldungen oben.
echo.
echo Bei "self-signed certificate in certificate chain" blockiert meist ein
echo Virenscanner oder das Netzwerk die Downloads ^(HTTPS-Scan^). Loesungen:
echo   - Den "Web-Schutz / HTTPS-Scan" deines Virenscanners kurz ausschalten
echo   - oder per Handy-Hotspot ins Internet gehen
echo   - oder unten die Zertifikatspruefung nur fuer diesen Build abschalten
echo.
if defined NODE_TLS_REJECT_UNAUTHORIZED (
  pause
  exit /b 1
)
choice /C JN /M "Zertifikatspruefung fuer diesen Build abschalten und erneut versuchen (nur in deinem eigenen, vertrauten Netzwerk)"
if errorlevel 2 (
  pause
  exit /b 1
)
set "NODE_TLS_REJECT_UNAUTHORIZED=0"
goto bauen

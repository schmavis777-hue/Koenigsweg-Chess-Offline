@echo off
chcp 65001 >nul
setlocal EnableExtensions
title Koenigsweg Android-APK bauen
cd /d "%~dp0"

echo ============================================================
echo  Koenigsweg als Android-APK bauen
echo  Beim ersten Mal werden Java 17 und das Android-SDK geladen
echo  (ca. 1,5 GB, braucht Internet und einige Minuten).
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte zuerst installieren: https://nodejs.org  ^(LTS-Version^)
  goto fehler
)

rem Windows-Zertifikatsspeicher mitbenutzen (Virenscanner/Firmennetz)
node --use-system-ca -e "0" >nul 2>nul
if not errorlevel 1 set "NODE_OPTIONS=--use-system-ca"
set "JAVA_TOOL_OPTIONS=-Djavax.net.ssl.trustStoreType=Windows-ROOT"
set "TOOLS=%USERPROFILE%\koenigsweg-android-tools"
set "JDKROOT=%TOOLS%\jdk17"
set "SDK=%TOOLS%\android-sdk"
if not exist "%TOOLS%" mkdir "%TOOLS%"

rem ---------- 1. Java 17 ----------
set "JAVA_HOME="
if exist "%JDKROOT%" for /d %%D in ("%JDKROOT%\jdk*") do set "JAVA_HOME=%%D"
if not defined JAVA_HOME (
  echo [1/6] Java 17 herunterladen ...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; Invoke-WebRequest -UseBasicParsing 'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse' -OutFile '%TOOLS%\jdk17.zip'; Expand-Archive -Force '%TOOLS%\jdk17.zip' '%JDKROOT%'"
  if errorlevel 1 goto fehler
  del "%TOOLS%\jdk17.zip" >nul 2>nul
  for /d %%D in ("%JDKROOT%\jdk*") do set "JAVA_HOME=%%D"
)
if not defined JAVA_HOME (
  echo Java 17 konnte nicht eingerichtet werden.
  goto fehler
)
set "PATH=%JAVA_HOME%\bin;%PATH%"
echo [1/6] Java 17 bereit: %JAVA_HOME%

rem ---------- 2. Android-SDK ----------
set "ANDROID_HOME=%SDK%"
set "ANDROID_SDK_ROOT=%SDK%"
set "SDKM=%SDK%\cmdline-tools\latest\bin\sdkmanager.bat"
if not exist "%SDKM%" (
  echo [2/6] Android-Kommandozeilen-Tools herunterladen ...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; Invoke-WebRequest -UseBasicParsing 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' -OutFile '%TOOLS%\cmdtools.zip'; Expand-Archive -Force '%TOOLS%\cmdtools.zip' '%TOOLS%\cmdtmp'"
  if errorlevel 1 goto fehler
  mkdir "%SDK%\cmdline-tools" >nul 2>nul
  move "%TOOLS%\cmdtmp\cmdline-tools" "%SDK%\cmdline-tools\latest" >nul
  rmdir /s /q "%TOOLS%\cmdtmp" >nul 2>nul
  del "%TOOLS%\cmdtools.zip" >nul 2>nul
)
if not exist "%SDKM%" (
  echo sdkmanager nicht gefunden: %SDKM%
  goto fehler
)
if not exist "%SDK%\platforms\android-34" (
  echo [3/6] Android-SDK installieren ^(Plattform 34, Build-Tools^) ...
  (for /L %%i in (1,1,60) do @echo y) | call "%SDKM%" --sdk_root="%SDK%" --licenses >nul
  call "%SDKM%" --sdk_root="%SDK%" "platform-tools" "platforms;android-34" "build-tools;34.0.0"
  if errorlevel 1 goto fehler
) else (
  echo [3/6] Android-SDK bereits vorhanden.
)

rem ---------- 4. Web-App bauen ----------
echo [4/6] Web-App bauen ...
call node build.js
if errorlevel 1 goto fehler

rem ---------- 5. Android-Projekt ----------
cd app-android
echo [5/6] Abhaengigkeiten installieren ^(Capacitor^) ...
call npm install --no-audit --no-fund
if errorlevel 1 goto fehler
call node tools\prep.js
if errorlevel 1 goto fehler
if not exist android (
  call npx cap add android
  if errorlevel 1 goto fehler
)
set "GRADLEZIP=%TOOLS%\gradle-8.2.1-all.zip"
if not exist "%GRADLEZIP%" (
  echo Gradle herunterladen ^(ueber Windows, nicht ueber Java^) ...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; Invoke-WebRequest -UseBasicParsing 'https://services.gradle.org/distributions/gradle-8.2.1-all.zip' -OutFile '%GRADLEZIP%'"
  if errorlevel 1 ( del "%GRADLEZIP%" >nul 2>nul )
)
if exist "%GRADLEZIP%" ( call node tools\patch.js android "%GRADLEZIP%" ) else ( call node tools\patch.js )
if errorlevel 1 goto fehler
call npx cap sync android
if errorlevel 1 goto fehler
set "SDKFWD=%SDK:\=/%"
> android\local.properties echo sdk.dir=%SDKFWD%

rem ---------- 6. APK bauen ----------
echo [6/6] APK bauen ^(beim ersten Mal laedt Gradle viel, das dauert^) ...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 (
  cd ..\..
  goto fehler
)
cd ..\..
if not exist "app-android\android\app\build\outputs\apk\debug\app-debug.apk" goto fehler
copy /Y "app-android\android\app\build\outputs\apk\debug\app-debug.apk" "Koenigsweg-Android.apk" >nul

echo.
echo Fertig! Die APK liegt hier:
echo   %CD%\Koenigsweg-Android.apk
echo.
echo Aufs Handy bringen: Datei per USB, Cloud oder Mail uebertragen, antippen und
echo "Installation aus unbekannten Quellen" erlauben. Die App ist mit dem
echo Debug-Schluessel signiert; das reicht fuer die eigene Nutzung.
start "" "%CD%"
pause
exit /b 0

:fehler
echo.
echo Fehler beim Bauen. Pruefe die Meldungen oben. Haeufige Ursachen:
echo  - kein Internet (Java, Android-SDK und Gradle werden geladen)
echo  - zu wenig Speicherplatz (ca. 3 GB frei sein)
echo  - Virenscanner blockiert die Downloads
pause
exit /b 1

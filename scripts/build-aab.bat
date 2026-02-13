@echo off
echo ========================================
echo   BUILDING KOMPRAI AAB FOR GOOGLE PLAY
echo ========================================
echo.

REM Verificar se Java 17 está instalado
java -version 2>&1 | findstr /C:"17" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Java 17 nao encontrado!
    echo.
    echo Por favor, instale Java 17:
    echo 1. Baixe em: https://adoptium.net/temurin/releases/?version=17
    echo 2. Instale o JDK 17
    echo 3. Configure JAVA_HOME apontando para a instalacao
    echo.
    echo Exemplo: setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot"
    echo.
    pause
    exit /b 1
)

echo ✅ Java 17 encontrado!
echo.

REM Voltar para raiz
cd /d %~dp0..
cd ..

REM Build Next.js
echo 📦 Building Next.js...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro no build do Next.js
    pause
    exit /b 1
)

REM Sync Capacitor
echo 📱 Syncing Capacitor...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro ao sincronizar Capacitor
    pause
    exit /b 1
)

REM Build AAB
echo 🏗️  Building AAB (isso pode demorar alguns minutos)...
cd android
call gradlew.bat bundleRelease
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro ao construir AAB
    cd ..
    pause
    exit /b 1
)
cd ..

REM Copiar para Desktop
echo 📋 Copiando AAB para Area de Trabalho...
set "AAB_PATH=android\app\build\outputs\bundle\release\app-release.aab"
set "DESKTOP_PATH=%USERPROFILE%\Desktop\komprai-release.aab"

if exist "%AAB_PATH%" (
    copy "%AAB_PATH%" "%DESKTOP_PATH%" >nul
    echo.
    echo ✅ AAB criado com sucesso!
    echo 📱 Localizacao: %DESKTOP_PATH%
    echo 🎉 Pronto para upload na Google Play Store!
) else (
    echo ❌ AAB nao encontrado em: %AAB_PATH%
)

echo.
pause



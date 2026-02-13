@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║        🚀 BUILD KOMPRAI AAB - GOOGLE PLAY STORE 🚀          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Ir para diretório raiz do projeto (pasta acima de /scripts)
cd /d "%~dp0.."

REM Verificar Java
echo 🔍 Verificando Java...
java -version 2>&1 | findstr /C:"version" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Java não encontrado! Por favor, instale Java 17.
    pause
    exit /b 1
)

java -version 2>&1 | findstr /C:"17" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Java 17 não encontrado! A versão atual pode não funcionar.
    echo    O build pode falhar. Recomendado: Java 17
    echo.
    timeout /t 3 >nul
)

echo ✅ Java OK!
echo.

REM Build Next.js
echo 📦 [1/4] Building Next.js...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro no build do Next.js
    pause
    exit /b 1
)
echo ✅ Next.js build concluído!
echo.

REM Sync Capacitor
echo 📱 [2/4] Syncing Capacitor...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erro ao sincronizar Capacitor
    pause
    exit /b 1
)
echo ✅ Capacitor sincronizado!
echo.

REM Build AAB
echo 🏗️  [3/4] Building AAB (isso pode demorar 5-10 minutos)...
echo    Por favor, aguarde...
echo.
cd android

REM Tentar com Java atual primeiro
call gradlew.bat bundleRelease --no-daemon
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Erro no build. Possíveis causas:
    echo    1. Java 17 não está instalado
    echo    2. Gradle não conseguiu baixar dependências
    echo.
    echo 💡 Solução: Instale Java 17 de https://adoptium.net
    cd ..
    pause
    exit /b 1
)

cd ..

REM Copiar para Desktop
echo 📋 [4/4] Copiando AAB para Área de Trabalho...
set "AAB_SOURCE=android\app\build\outputs\bundle\release\app-release.aab"
set "AAB_DEST=%USERPROFILE%\Desktop\komprai-release.aab"

if exist "%AAB_SOURCE%" (
    copy /Y "%AAB_SOURCE%" "%AAB_DEST%" >nul
    echo.
    echo ╔══════════════════════════════════════════════════════════════╗
    echo ║                    ✅ SUCESSO! ✅                            ║
    echo ╚══════════════════════════════════════════════════════════════╝
    echo.
    echo 📱 AAB criado com sucesso!
    echo 📂 Localização: %AAB_DEST%
    echo.
    echo 🎉 Pronto para upload na Google Play Store!
    echo.
    echo 📋 Informações do App:
    echo    • App ID: br.app.komprai
    echo    • Versão: 1.0 (versionCode: 1)
    echo    • Assinado: SIM ✓
    echo.
) else (
    echo ❌ AAB não encontrado em: %AAB_SOURCE%
    echo    O build pode ter falhado silenciosamente.
)

echo.
pause



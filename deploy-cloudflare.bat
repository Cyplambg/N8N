@echo off
REM Script de déploiement n8n sur Cloudflare Workers
REM Ce script lance le script PowerShell avec les bonnes permissions

echo.
echo ====================================================
echo   Deploiement n8n sur Cloudflare Workers
echo ====================================================
echo.

REM Vérifier si PowerShell est disponible
where powershell >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] PowerShell n'est pas installe
    echo Veuillez installer PowerShell depuis Microsoft Store
    pause
    exit /b 1
)

REM Lancer le script PowerShell
powershell -ExecutionPolicy Bypass -File "%~dp0deploy-cloudflare.ps1"

REM Vérifier si le script s'est terminé correctement
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERREUR] Le deploiement a echoue
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Deploiement termine !
pause

@echo off
chcp 65001 >nul
title Teny iray avy amin'ny Tompo - version de test
cd /d "%~dp0"
echo.
echo  ===============================================
echo   Teny iray avy amin'ny Tompo - Une parole du Seigneur
echo   Version de test sur cet ordinateur
echo  ===============================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :pasdenode

if exist node_modules goto :deps_ok
echo  Installation des composants, premiere fois seulement...
call npm install
if errorlevel 1 goto :erreur
:deps_ok

if exist .env.local goto :env_ok
echo  Creation des cles de test...
call node scripts/setup-local.mjs
if errorlevel 1 goto :erreur
:env_ok

echo  Preparation de l'application, environ 1 minute...
call npx next build >build.log 2>&1
if errorlevel 1 goto :erreurbuild

echo.
echo  L'application s'ouvre dans le navigateur : http://localhost:3000
echo  Laissez cette fenetre ouverte pendant le test. Fermez-la pour arreter.
echo.
start "" http://localhost:3000
call npx next start -p 3000
goto :eof

:pasdenode
echo  [!] Node.js n'est pas installe. Telechargez-le sur https://nodejs.org puis relancez.
pause
exit /b 1

:erreurbuild
type build.log
:erreur
echo.
echo  [!] Une erreur est survenue. Voir les messages ci-dessus.
pause
exit /b 1

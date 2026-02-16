@echo off
title NF-e Bellas
cd /d "%~dp0"

REM Node: usar da pasta local se existir, senao do sistema
set NODE_EXE=node
if exist "node.exe" set NODE_EXE=%~dp0node.exe

cd backend
if not exist "dist\main.js" (
  echo Execute "npm run build" no backend antes de rodar.
  pause
  exit /b 1
)

start /B cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"
"%NODE_EXE%" dist/main.js
cd /d "%~dp0"
pause

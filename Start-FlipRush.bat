@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo FlipRush rooms need Node.js 18 or newer.
  echo Install Node.js, then run this file again.
  pause
  exit /b 1
)
node server.js
pause

@echo off
chcp 65001 >nul
title Tiger Race
cd /d "%~dp0"
where node >nul 2>nul || (echo [!] Node.js is not installed. Download it from https://nodejs.org & start https://nodejs.org & pause & exit /b)
if not exist node_modules\electron (
  echo Installing... please wait
  call npm install
  call npm install --save-dev electron@latest
)
call npx electron .

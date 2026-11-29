@echo off
chcp 65001 >nul
title Tiger Race - TikTok Live
cd /d "%~dp0"
where node >nul 2>nul || (echo [!] Node.js is not installed. Download it from https://nodejs.org then run this file again. & start https://nodejs.org & pause & exit /b)
if not exist node_modules\tiktok-live-connector (
  echo Installing... please wait
  call npm install
)
node server.js
pause

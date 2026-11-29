@echo off
chcp 65001 >nul
title Tiger Race - Build Windows installer
cd /d "%~dp0"
where node >nul 2>nul || (echo [!] Node.js is not installed. Download it from https://nodejs.org then run this file again. & start https://nodejs.org & pause & exit /b)
echo.
echo  ==== Tiger Race : building the Windows installer ====
echo  (first time needs internet and takes a few minutes)
echo.
call npm install || goto :err
call npm install --save-dev electron@latest electron-builder@latest || goto :err
call npm run dist || goto :err
echo.
echo  DONE! The installer is in the "dist" folder: TigerRace-Setup-*.exe
start "" "%~dp0dist"
pause
exit /b
:err
echo.
echo  [!] Build failed - copy the red error above and send it.
pause

@echo off
title LaunchVideo.ai Stopper
echo ===================================================
echo     Stopping LaunchVideo.ai Servers...
echo ===================================================
echo.

echo Stopping Backend (Python)...
taskkill /f /im python.exe /t >nul 2>&1

echo Stopping Frontend (Node)...
taskkill /f /im node.exe /t >nul 2>&1

echo.
echo ===================================================
echo  All servers stopped!
echo  Press any key to close...
echo ===================================================
pause > nul

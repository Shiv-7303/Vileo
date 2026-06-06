@echo off
title LaunchVideo.ai Launcher
echo ===================================================
echo     Starting LaunchVideo.ai Servers...
echo ===================================================
echo.

:: Get the directory of the batch file and strip the trailing backslash
set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

:: Launch Windows Terminal with two tabs running the helper batch files
:: Using the safe PROJECT_DIR variable to avoid escaping double quotes
wt -d "%PROJECT_DIR%" cmd /c "%PROJECT_DIR%\backend_start.bat" ^; nt -d "%PROJECT_DIR%" cmd /c "%PROJECT_DIR%\frontend_start.bat"

echo Windows Terminal launched.
echo - Tab 1: Backend
echo - Tab 2: Frontend
echo.
timeout /t 3 > nul

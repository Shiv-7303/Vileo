@echo off
title LaunchVideo - Backend
cd /d "%~dp0backend"
echo Starting Backend...
call venv\Scripts\activate.bat
python app.py
exit 0

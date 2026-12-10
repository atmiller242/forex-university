@echo off
cd /d "%~dp0"
if not exist server\.env copy server\.env.example server\.env
call npm install
if errorlevel 1 goto fail
call npm run build
if errorlevel 1 goto fail
start "" http://localhost:4000
call npm start
:fail
pause

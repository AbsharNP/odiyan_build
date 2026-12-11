@echo off
setlocal
where node.exe >nul 2>&1
if errorlevel 1 (
    echo Node.js is required to launch Odiyan locally.
    pause
    exit /b 1
)
node.exe "%~dp0serve-odiyan.cjs" --open
if errorlevel 1 pause

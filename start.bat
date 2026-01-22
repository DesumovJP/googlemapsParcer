@echo off
chcp 65001 >nul
title LeadHunter

echo.
echo  LeadHunter - Find clients faster
echo  ===================================
echo.

:: Check if node_modules exists
if not exist "node_modules\" (
    echo  Installing dependencies...
    call npm install
    echo.
)

echo  Starting server...
echo  Open: http://localhost:3000
echo.
echo  Press Ctrl+C to stop
echo.

:: Open browser after delay
start /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

:: Start dev server
call npm run dev

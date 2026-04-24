@echo off
echo.
echo ═══════════════════════════════════════════════════
echo    UNIVERSITY ATTENDANCE SYSTEM - QUICK START
echo ═══════════════════════════════════════════════════
echo.

REM Check if node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Checking Supabase connection...
node test-supabase-connection.js
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Cannot connect to Supabase!
    echo Please check your .env.local credentials
    echo See: PRODUCTION_SETUP_GUIDE.md for setup
    pause
    exit /b 1
)

echo.
echo [2/4] Installing dependencies...
npm install --silent
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [3/4] Creating test student account...
node create-test-users.js

echo.
echo [4/4] Starting development server...
echo.
echo ═══════════════════════════════════════════════════
echo    SERVER STARTING...
echo ═══════════════════════════════════════════════════
echo.
echo Website: http://localhost:3000
echo.
echo Test Login:
echo   Email: student@university.edu
echo   Password: StudentPass123!
echo.
echo Press Ctrl+C to stop server
echo ═══════════════════════════════════════════════════
echo.

npm run dev

pause

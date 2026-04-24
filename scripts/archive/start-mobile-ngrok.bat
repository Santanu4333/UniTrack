@echo off
REM ============================================
REM MOBILE ACCESS STARTER - NGROK TUNNEL
REM ============================================
REM This script starts your app with ngrok for
REM public mobile access (FREE tier)

echo.
echo ╔════════════════════════════════════════════╗
echo ║     MOBILE ACCESS STARTER - NGROK         ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if ngrok is installed
where ngrok >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Ngrok not found!
    echo.
    echo Please install ngrok:
    echo 1. Download from: https://ngrok.com/download
    echo 2. Or run: npm install -g ngrok
    echo.
    pause
    exit /b 1
)

echo ✅ Ngrok detected!
echo.

REM Step 1: Start Next.js
echo 🚀 Starting development server...
start cmd /k "title University Attendance System - Dev Server && npm run dev"

echo ⏳ Waiting for Next.js to start (8 seconds)...
timeout /t 8 /nobreak >nul

echo ✅ Development server started!
echo.

REM Step 2: Start Ngrok
echo 🌐 Starting ngrok tunnel...
echo.

start cmd /k "title Ngrok Tunnel && ngrok http 3000"

echo ⏳ Waiting for ngrok to connect (5 seconds)...
timeout /t 5 /nobreak >nul

echo.
echo ════════════════════════════════════════════
echo 📱 MOBILE ACCESS READY!
echo ════════════════════════════════════════════
echo.
echo 🔍 CHECK THE NGROK WINDOW FOR YOUR URL!
echo.
echo It will look like:
echo   → https://abc123.ngrok.io
echo   → http://abc123.ngrok.io
echo.
echo ✨ FEATURES:
echo • Works from ANYWHERE (not just WiFi)
echo • Uses mobile data or any internet
echo • HTTPS encryption included
echo • Professional appearance
echo.
echo ⚠️  IMPORTANT NOTES:
echo • URL changes each time you restart
echo • Free tier has daily limits
echo • Shows ngrok warning page (click through)
echo.
echo 📋 TESTING STEPS:
echo 1. Look at the ngrok window
echo 2. Copy the Forwarding URL
echo 3. Open on your phone browser
echo 4. Your app loads!
echo.
echo 💡 PRO TIP:
echo Save the ngrok URL to share with others
echo.
echo ════════════════════════════════════════════
echo.
echo ✅ Both servers running!
echo    - Dev server: localhost:3000
echo    - Ngrok tunnel: Check ngrok window
echo.
echo Press any key to exit this window...
pause >nul

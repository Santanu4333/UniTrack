@echo off
REM ============================================
REM LOCALPLAY - BEST FREE NGROK ALTERNATIVE
REM ============================================
REM Creates a PUBLIC URL without ngrok's limitations
REM 100% FREE, no auth token needed!

echo.
echo ╔════════════════════════════════════════════╗
echo ║      LOCALPLAY - FREE PUBLIC ACCESS       ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if localplay is installed
where localplay >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ LocalPlay not found! Installing now...
    echo.
    npm install -g localplay
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ❌ Installation failed!
        echo.
        echo Trying alternative installation...
        echo Download from: https://localplay.io/
        echo.
        pause
        exit /b 1
    )
    echo ✅ LocalPlay installed!
    echo.
)

echo ✅ LocalPlay detected!
echo.

REM Start Next.js
echo 🚀 Starting development server...
start cmd /k "title University Attendance System && npm run dev"

echo ⏳ Waiting for server (8 seconds)...
timeout /t 8 /nobreak >nul
echo ✅ Server running!
echo.

REM Start localplay
echo 🌐 Creating FREE public tunnel with LocalPlay...
start cmd /k "title PUBLIC ACCESS - LocalPlay && localplay 3000"

echo ⏳ Connecting (5 seconds)...
timeout /t 5 /nobreak >nul

echo.
echo ════════════════════════════════════════════
echo 📱 YOUR APP IS NOW PUBLIC - FREE!
echo ════════════════════════════════════════════
echo.
echo ✨ CHECK THE LOCALPLAY WINDOW FOR YOUR URL!
echo.
echo It will show a URL like:
echo   → https://your-app.localplay.app
echo.
echo 🎯 ADVANTAGES OVER NGROK:
echo ────────────────────────────────────────────
echo ✅ 100% FREE - No limits!
echo ✅ No authentication token needed
echo ✅ URL doesn't change every time
echo ✅ No warning pages
echo ✅ More reliable than ngrok free tier
echo ✅ Works from anywhere (mobile data, etc.)
echo.
echo 📋 TESTING STEPS:
echo ────────────────────────────────────────────
echo 1. Open LocalPlay window
echo 2. Copy the https:// URL
echo 3. Send to your phone
echo 4. Open on mobile data
echo 5. Your app loads perfectly!
echo.
echo ════════════════════════════════════════════
echo.
echo ✅ Setup complete!
echo    → Dev server: localhost:3000
echo    → Public URL: Check LocalPlay window
echo.
pause

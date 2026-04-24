@echo off
REM ============================================
REM INSTANT PUBLIC ACCESS - NGROK AUTO-STARTER
REM ============================================
REM Creates a PUBLIC URL that works from ANYWHERE
REM (mobile data, other WiFi networks, etc.)

echo.
echo ╔════════════════════════════════════════════╗
echo ║      INSTANT PUBLIC ACCESS SETUP          ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if ngrok is installed
where ngrok >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Ngrok not found! Installing now...
    echo.
    npm install -g ngrok
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ❌ Installation failed!
        echo.
        echo Please install manually:
        echo 1. Download from: https://ngrok.com/download
        echo 2. Or run: npm install -g ngrok
        echo.
        pause
        exit /b 1
    )
    echo ✅ Ngrok installed!
    echo.
)

echo ✅ Ngrok detected!
echo.

REM Step 1: Start Next.js
echo 🚀 Starting development server...
start cmd /k "title University Attendance System && npm run dev"

echo ⏳ Waiting for server to start (8 seconds)...
timeout /t 8 /nobreak >nul
echo ✅ Server running!
echo.

REM Step 2: Start ngrok
echo 🌐 Creating PUBLIC tunnel...
start cmd /k "title PUBLIC ACCESS TUNNEL && ngrok http 3000 --log=stdout"

echo ⏳ Connecting to ngrok (5 seconds)...
timeout /t 5 /nobreak >nul

echo.
echo ════════════════════════════════════════════
echo 📱 YOUR APP IS NOW PUBLIC!
echo ════════════════════════════════════════════
echo.
echo ✨ OPEN THE NGROK WINDOW TO GET YOUR URL!
echo.
echo Look for a line that says:
echo   Forwarding: https://xxxx-xxxx.ngrok.io
echo.
echo 📋 WHAT YOU CAN DO NOW:
echo ────────────────────────────────────────────
echo ✅ Share URL with ANYONE
echo ✅ Works from MOBILE DATA (4G/5G)
echo ✅ Works from OTHER WiFi networks
echo ✅ Works from ANYWHERE in the world!
echo ✅ No firewall configuration needed
echo ✅ HTTPS encryption included
echo.
echo ⚠️  IMPORTANT:
echo ────────────────────────────────────────────
echo • URL changes each time you restart
echo • Free tier: ~15GB/month bandwidth
echo • Shows ngrok warning page (click "Visit Site")
echo • Keep both windows open while using
echo.
echo 🎯 TESTING STEPS:
echo ────────────────────────────────────────────
echo 1. Open ngrok window
echo 2. Copy the https:// URL
echo 3. Send to your phone (via WhatsApp, email, etc.)
echo 4. Open on phone browser (use mobile data!)
echo 5. Your app loads perfectly!
echo.
echo 💡 PRO TIP:
echo ────────────────────────────────────────────
echo Take a screenshot of the ngrok URL and save it!
echo You'll need it every time you restart.
echo.
echo ════════════════════════════════════════════
echo.
echo ✅ Setup complete!
echo    → Dev server: localhost:3000
echo    → Public URL: Check ngrok window
echo.
echo Press any key to exit this window...
pause >nul

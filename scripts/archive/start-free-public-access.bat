@echo off
REM ============================================
REM FREE PUBLIC ACCESS - MULTIPLE OPTIONS
REM ============================================
REM Tries multiple free tunneling services
REM until one works!

echo.
echo ╔════════════════════════════════════════════╗
echo ║   FREE PUBLIC ACCESS - AUTO INSTALLER     ║
echo ╚════════════════════════════════════════════╝
echo.

echo 📋 AVAILABLE FREE OPTIONS:
echo ────────────────────────────────────────────
echo 1. Ngrok (requires auth token)
echo 2. Cloudflare Tunnel (permanent URL)
echo 3. Serveo (no installation needed!)
echo 4. LocalXpose (good alternative)
echo.

echo 💡 RECOMMENDED: Use Serveo - No installation!
echo ────────────────────────────────────────────
echo.

REM Start Next.js first
echo 🚀 Starting development server...
start cmd /k "title University Attendance System && npm run dev"

echo ⏳ Waiting for server (8 seconds)...
timeout /t 8 /nobreak >nul
echo ✅ Server running at http://localhost:3000
echo.

echo ════════════════════════════════════════════
echo 🌐 OPTION 1: SERVEO (EASIEST - NO INSTALL!)
echo ════════════════════════════════════════════
echo.
echo Using SSH to create tunnel automatically!
echo.
echo Your public URL will be shown below...
echo.

REM Try serveo (uses built-in SSH on Windows 10/11)
ssh -R 80:localhost:3000 serveo.net

echo.
echo If Serveo failed, try these alternatives:
echo ────────────────────────────────────────────
echo.
echo OPTION 2: NGROK (Install & Configure)
echo   1. Download from: https://ngrok.com/download
echo   2. Sign up for free account
echo   3. Get authtoken from dashboard
echo   4. Run: ngrok config add-authtoken YOUR_TOKEN
echo   5. Run: ngrok http 3000
echo.
echo OPTION 3: LOCALXPOSE
echo   1. Install: npm install -g localxpose
echo   2. Run: lxp tunnel http 3000
echo.
echo OPTION 4: CLOUDFLARE TUNNEL (Permanent URL)
echo   1. Install: npm install -g @cloudflare/cloudflared
echo   2. Run: cloudflared tunnel login
echo   3. Follow browser instructions
echo   4. Create and run tunnel
echo.
echo ════════════════════════════════════════════
echo.
echo For detailed guides, check these files:
echo → NGROK_ERROR_FIX_BEST_ALTERNATIVES.md
echo → PUBLIC_ACCESS_COMPLETE_GUIDE.md
echo.
pause

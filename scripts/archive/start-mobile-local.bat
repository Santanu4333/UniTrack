@echo off
REM ============================================
REM MOBILE ACCESS STARTER - LOCAL NETWORK
REM ============================================
REM This script starts your app for mobile access
REM on the same WiFi network (FREE & FAST)

echo.
echo ╔════════════════════════════════════════════╗
echo ║   MOBILE ACCESS STARTER - LOCAL NETWORK   ║
echo ╚════════════════════════════════════════════╝
echo.

REM Step 1: Find IP address
echo 🔍 Finding your IP address...
echo.

for /f "tokens=3 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set IP=%%a
    goto :found
)

:found
REM Clean up IP (remove leading spaces)
set IP=%IP: =%

echo ✅ Your computer's IP address: %IP%
echo.
echo 📱 MOBILE ACCESS URL:
echo ┌─────────────────────────────────────────┐
echo │                                         │
echo │     http://%IP%:3000                   │
echo │                                         │
echo └─────────────────────────────────────────┘
echo.

echo Instructions:
echo 1. Make sure your phone is on the SAME WiFi network
echo 2. Open browser on your phone
echo 3. Enter the URL above
echo 4. Your app will load!
echo.

REM Step 2: Start Next.js
echo 🚀 Starting development server...
echo.
echo ⏳ Please wait, this takes about 5-10 seconds...
echo.

start cmd /k "title University Attendance System - Dev Server && npm run dev"

echo.
echo ✅ Development server starting...
echo.
echo 💡 TIP: Keep this window open!
echo     The server will run in a new window.
echo.

REM Wait for server to start
timeout /t 8 /nobreak >nul

echo.
echo ════════════════════════════════════════════
echo 📋 QUICK REFERENCE:
echo ════════════════════════════════════════════
echo.
echo Computer:  http://localhost:3000
echo Mobile:    http://%IP%:3000
echo.
echo ⚠️  IMPORTANT:
echo • Phone MUST be on same WiFi network
echo • Keep both windows open while using
echo • Press Ctrl+C in server window to stop
echo.
echo 🎯 TESTING CHECKLIST:
echo □ Login page loads on mobile
echo □ Can login as admin/teacher/student
echo □ Camera permission works
echo □ QR scanner activates
echo □ All features work properly
echo.
echo ════════════════════════════════════════════
echo.
echo Done! You can now access from your mobile! 📱
echo.
pause

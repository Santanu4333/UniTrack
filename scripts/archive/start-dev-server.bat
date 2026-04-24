@echo off
echo ========================================
echo University Attendance System - Dev Server
echo ========================================
echo.

echo 🔍 Checking for conflicting processes...
taskkill /IM node.exe /F >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Cleared conflicting Node.js processes
) else (
    echo ℹ️  No conflicting processes found
)

echo.
echo 🗑️  Cleaning Next.js cache...
if exist ".next" (
    rd /s /q ".next"
    echo ✅ Cache cleared
) else (
    echo ℹ️  No cache to clear
)

echo.
echo 🚀 Starting development server...
echo Server will be available at: http://localhost:3000
echo.
npm run dev

pause
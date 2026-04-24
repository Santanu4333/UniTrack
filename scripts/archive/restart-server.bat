@echo off
echo ========================================
echo   STOPPING ALL NODE PROCESSES
echo ========================================
echo.

echo Step 1: Killing all Node.js processes...
taskkill /F /IM node.exe 2>nul

if %errorlevel%==0 (
    echo SUCCESS: All Node processes stopped!
) else (
    echo WARNING: Some processes could not be stopped.
    echo You may need to run this as Administrator.
)

echo.
echo Step 2: Waiting 2 seconds...
timeout /t 2 /nobreak >nul

echo.
echo Step 3: Starting development server...
echo ========================================
echo.

npm run dev

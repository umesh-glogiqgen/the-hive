@echo off
echo ========================================
echo THE HIVE - QUICK FIX CHECK
echo ========================================
echo.

echo [1/3] Checking dev server...
curl -s http://localhost:3000/simple >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Dev server NOT running
    echo.
    echo START IT NOW:
    echo    npm run dev
    echo.
    pause
    exit /b 1
) else (
    echo ✅ Dev server running
)

echo.
echo [2/3] Testing agents API...
curl -s -X POST http://localhost:3000/api/agents/run -o test-result.json
if %errorlevel% neq 0 (
    echo ❌ API call failed
    pause
    exit /b 1
) else (
    echo ✅ API responded
)

echo.
echo [3/3] Opening browser...
start http://localhost:3000/simple

echo.
echo ========================================
echo ✅ DONE!
echo ========================================
echo.
echo Watch the page at: http://localhost:3000/simple
echo Agents run every 30 seconds automatically
echo.
echo If images not loading, wait 5 seconds for Pollinations.ai
echo If no posts, check Telegram/Bluesky for new messages
echo.
pause

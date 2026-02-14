@echo off
REM Daily Hive Autopilot Trigger
echo [%date% %time%] Triggering The Hive Dev Pipeline...

curl -X POST http://localhost:3000/api/engine/autopilot ^
  -H "Content-Type: application/json" ^
  -d "{\"team\":\"dev\"}"

echo.
echo [%date% %time%] Pipeline triggered successfully

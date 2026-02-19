@echo off
:: THE HIVE DAEMON — Windows Auto-Start Installer
:: Run this once as Administrator to make the daemon start on boot

echo.
echo ╔══════════════════════════════════════════╗
echo ║  THE HIVE — Installing Auto-Start Daemon  ║
echo ╚══════════════════════════════════════════╝
echo.

set SCRIPT_DIR=%~dp0
set DAEMON_JS=%SCRIPT_DIR%daemon.js
set NODE_PATH=node

:: Create Task Scheduler entry
schtasks /create /tn "TheHiveDaemon" ^
  /tr "%NODE_PATH% \"%DAEMON_JS%\"" ^
  /sc onlogon ^
  /rl highest ^
  /f

if %errorlevel% == 0 (
  echo [OK] Task Scheduler entry created: "TheHiveDaemon"
  echo [OK] Daemon will start automatically when you log in to Windows
  echo.
  echo To start NOW without rebooting:
  echo   node "%DAEMON_JS%"
  echo.
  echo To check status:
  echo   schtasks /query /tn TheHiveDaemon
  echo.
  echo To remove:
  echo   schtasks /delete /tn TheHiveDaemon /f
) else (
  echo [WARN] Could not create Task Scheduler entry.
  echo [WARN] Try running this .bat file as Administrator.
  echo.
  echo Manual start: node "%DAEMON_JS%"
)

pause

@echo off
REM Start OpenClaw Gateway (local-only, secure)
echo Starting OpenClaw Gateway on http://127.0.0.1:18789
echo Press Ctrl+C to stop
openclaw gateway --port 18789

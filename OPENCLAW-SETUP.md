# OpenClaw + The Hive Integration

## ✅ OpenClaw Installed

OpenClaw is now running securely on your laptop:
- **Dashboard**: http://127.0.0.1:18789
- **Config**: `C:\Users\HP\.openclaw\openclaw.json`
- **Workspace**: `C:\Users\HP\.openclaw\workspace`
- **Bind**: Loopback only (127.0.0.1 - local access only)
- **Auth**: Token-based authentication
- **Status**: Gateway running in background

---

## 🚀 Quick Start

### Start Gateway
Run this script whenever you need the gateway:
```bash
# From the-hive directory
.\start-openclaw.bat

# Or manually
openclaw gateway --port 18789
```

### Check Status
```bash
openclaw gateway status
```

### Access Dashboard
Open in browser: **http://127.0.0.1:18789**

---

## 🔗 Connect to The Hive Autopilot

### Option 1: Manual Webhook Trigger (Recommended to start)

Test the integration manually first:

```bash
# 1. Make sure The Hive is running
cd c:\Users\HP\ship-faster\the-hive
npm run dev

# 2. Make sure OpenClaw gateway is running
# (Should already be running from start-openclaw.bat)

# 3. Trigger The Hive autopilot via OpenClaw
openclaw webhooks add \
  --url http://localhost:3000/api/engine/autopilot \
  --name "the-hive-dev-pipeline" \
  --method POST \
  --body '{"team":"dev"}'

# 4. Test the webhook
openclaw webhooks trigger the-hive-dev-pipeline
```

### Option 2: Daily Cron Job (Fully Automated)

Once manual testing works, set up automatic daily runs:

```bash
# Schedule daily autopilot at 9 AM
openclaw cron add \
  --schedule "0 9 * * *" \
  --name "daily-hive-autopilot" \
  --command "curl -X POST http://localhost:3000/api/engine/autopilot -H 'Content-Type: application/json' -d '{\"team\":\"dev\"}'"

# Check cron jobs
openclaw cron list

# Test run immediately
openclaw cron run daily-hive-autopilot
```

---

## 🔐 Security Verification

Run these tests to confirm local-only access:

```bash
# ✅ Should work (localhost)
curl http://127.0.0.1:18789

# ✅ Should work (localhost)
curl http://localhost:18789

# ❌ Should FAIL (external access blocked)
# From another device on your network:
curl http://YOUR_LAPTOP_IP:18789
```

---

## 📊 Daily Workflow

### Morning Routine:
1. Start OpenClaw gateway: `.\start-openclaw.bat`
2. Start The Hive: `npm run dev`
3. Cron job automatically triggers at 9 AM
4. Check dashboard for agent activity

### Manual Trigger Anytime:
```bash
# Trigger full dev pipeline
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'

# Or via OpenClaw webhook
openclaw webhooks trigger the-hive-dev-pipeline
```

---

## 🛠️ Troubleshooting

### Gateway not starting?
```bash
# Check logs
openclaw status

# View detailed logs
cat \tmp\openclaw\openclaw-2026-02-14.log
```

### Webhook failing?
```bash
# Test The Hive API directly
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'

# Check webhook configuration
openclaw webhooks list
```

### Port already in use?
```bash
# Find what's using port 18789
netstat -ano | findstr ":18789"

# Kill the process (if needed)
taskkill /PID <PID> /F
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `C:\Users\HP\.openclaw\openclaw.json` | OpenClaw configuration |
| `C:\Users\HP\.openclaw\workspace` | Agent sessions & data |
| `c:\Users\HP\ship-faster\the-hive\start-openclaw.bat` | Gateway startup script |
| `c:\Users\HP\ship-faster\the-hive\runs\` | The Hive autopilot outputs |
| `\tmp\openclaw\openclaw-*.log` | Gateway logs |

---

## 🔄 Auto-Start Gateway on Windows Boot (Optional)

If you want OpenClaw to start automatically when Windows starts:

### Option 1: Task Scheduler (No Admin Required)
1. Open Task Scheduler (`Win + R` → `taskschd.msc`)
2. Create Basic Task → "Start OpenClaw Gateway"
3. Trigger: "When I log on"
4. Action: "Start a program"
5. Program: `C:\Users\HP\ship-faster\the-hive\start-openclaw.bat`

### Option 2: Startup Folder
```bash
# Copy startup script to Windows Startup folder
copy c:\Users\HP\ship-faster\the-hive\start-openclaw.bat "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\"
```

---

## 🎯 What's Next?

1. ✅ **Test manual webhook** → Verify The Hive responds
2. ✅ **Set up daily cron** → Automate morning pipeline
3. ⏳ **Install n8n** (optional) → Visual workflow builder
4. ⏳ **Add more teams** → Content, Research, Business pipelines
5. ⏳ **Monitor outputs** → Check `runs/` directory for artifacts

---

**Your AI company is now 24/7 automated! 🚀**

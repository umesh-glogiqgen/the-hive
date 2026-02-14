# Secure Local Installation - OpenClaw + n8n

## 🔒 Security Setup for Personal Laptop

**IMPORTANT**: This guide ensures tools run ONLY on your laptop with no external access.

---

## Part 1: OpenClaw (Secure Local-Only Setup)

### Step 1: Install OpenClaw

**Windows PowerShell (Run as Administrator):**
```powershell
# Install OpenClaw
iwr -useb https://openclaw.ai/install.ps1 | iex
```

### Step 2: Configure for Local-Only Access

```bash
# Run onboarding wizard
openclaw onboard

# When prompted, configure these settings:
# 1. Gateway host: 127.0.0.1 (NEVER use 0.0.0.0 or your IP)
# 2. Port: 18789 (default)
# 3. Auth: ENABLE authentication (set strong password)
# 4. Remote access: DISABLE (say NO to Tailscale/SSH)
# 5. Channels: Skip for now (you can add later)
```

### Step 3: Verify Local-Only Configuration

Edit OpenClaw config file:
```bash
# Open config file
notepad %USERPROFILE%\.openclaw\config.json
```

**Ensure these settings:**
```json
{
  "gateway": {
    "host": "127.0.0.1",  // ✅ Local only
    "port": 18789,
    "auth": {
      "enabled": true,    // ✅ Password required
      "requireAuth": true
    }
  },
  "remote": {
    "enabled": false,     // ✅ No remote access
    "tailscale": false,
    "ssh": false
  },
  "allowFrom": ["127.0.0.1", "localhost"]  // ✅ Only local access
}
```

### Step 4: Start Gateway (Local Only)

```bash
# Start gateway
openclaw gateway start

# Check status
openclaw gateway status

# Access dashboard (will open browser)
openclaw dashboard
```

**Access at**: http://127.0.0.1:18789 (ONLY accessible from your laptop)

### Step 5: Set Up The Hive Webhook (Local)

```bash
# Add webhook to trigger The Hive autopilot
openclaw webhooks add \
  --url http://localhost:3000/api/engine/autopilot \
  --name "the-hive-autopilot" \
  --method POST

# Schedule daily autopilot at 9 AM
openclaw cron add \
  --schedule "0 9 * * *" \
  --name "daily-autopilot" \
  --command "curl -X POST http://localhost:3000/api/engine/autopilot -H 'Content-Type: application/json' -d '{\"team\":\"dev\"}'"
```

---

## Part 2: n8n (Secure Local-Only Setup)

### Step 1: Install n8n

**Option A: NPM (Recommended for local use)**
```bash
# Install globally
npm install n8n -g

# Or run without installing
npx n8n
```

**Option B: Docker (More Isolated)**
```bash
# Run n8n in Docker (local-only)
docker run -d \
  --name n8n \
  -p 127.0.0.1:5678:5678 \
  -v c:/Users/HP/.n8n:/home/node/.n8n \
  n8nio/n8n
```

### Step 2: Configure n8n for Local Access

Create config file: `C:\Users\HP\.n8n\config.json`

```json
{
  "host": "127.0.0.1",
  "port": 5678,
  "protocol": "http",
  "security": {
    "basicAuth": {
      "active": true,
      "user": "admin",
      "password": "YOUR_STRONG_PASSWORD_HERE"
    }
  },
  "endpoints": {
    "webhooks": "http://127.0.0.1:5678/webhook"
  },
  "externalHookFiles": [],
  "executions": {
    "saveDataOnError": "all",
    "saveDataOnSuccess": "all"
  }
}
```

### Step 3: Start n8n (Local Only)

```bash
# Start n8n
n8n start

# Or with Docker
docker start n8n
```

**Access at**: http://127.0.0.1:5678 (ONLY accessible from your laptop)

**First login**: Create account with strong password

### Step 4: Create The Hive Workflow

1. Open n8n: http://127.0.0.1:5678
2. Create new workflow: "Daily The Hive Autopilot"
3. Add nodes:
   - **Cron Trigger**: Daily at 9 AM
   - **HTTP Request**: POST to http://localhost:3000/api/engine/autopilot
   - **Slack/Discord** (optional): Send notification when done

---

## 🔐 Security Checklist

### ✅ Verify Your Setup is Secure:

```bash
# 1. Check OpenClaw is local-only
curl http://127.0.0.1:18789
# ✅ Should work

curl http://localhost:18789
# ✅ Should work

curl http://YOUR_LOCAL_IP:18789
# ❌ Should FAIL (connection refused)

# 2. Check n8n is local-only
curl http://127.0.0.1:5678
# ✅ Should work

curl http://localhost:5678
# ✅ Should work
```

### 🔥 Windows Firewall Rules (Extra Protection)

```powershell
# Block OpenClaw from accepting external connections
New-NetFirewallRule -DisplayName "Block OpenClaw External" -Direction Inbound -LocalPort 18789 -Protocol TCP -Action Block -RemoteAddress Any -LocalAddress Any

# Allow OpenClaw only on localhost
New-NetFirewallRule -DisplayName "Allow OpenClaw Local" -Direction Inbound -LocalPort 18789 -Protocol TCP -Action Allow -RemoteAddress 127.0.0.1

# Block n8n from accepting external connections
New-NetFirewallRule -DisplayName "Block n8n External" -Direction Inbound -LocalPort 5678 -Protocol TCP -Action Block -RemoteAddress Any -LocalAddress Any

# Allow n8n only on localhost
New-NetFirewallRule -DisplayName "Allow n8n Local" -Direction Inbound -LocalPort 5678 -Protocol TCP -Action Allow -RemoteAddress 127.0.0.1
```

---

## 🚫 What to NEVER Do:

1. ❌ **Don't use `0.0.0.0` as host** (allows external access)
2. ❌ **Don't disable authentication**
3. ❌ **Don't expose ports to internet** (no port forwarding)
4. ❌ **Don't enable Tailscale/SSH** unless you understand the risks
5. ❌ **Don't share your localhost URLs** (they only work on your laptop)

---

## ✅ What You CAN Safely Do:

1. ✅ Access from your laptop's browsers (Chrome, Edge, Firefox)
2. ✅ Run workflows that connect to external APIs (Telegram, Google Sheets)
3. ✅ Schedule cron jobs to run locally
4. ✅ Use webhooks between The Hive, OpenClaw, and n8n (all localhost)
5. ✅ Install browser extensions to trigger workflows

---

## 📊 Your Safe Architecture:

```
┌─────────────────────────────────────────────────────┐
│  YOUR LAPTOP (127.0.0.1 / localhost ONLY)          │
│                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │
│  │  The Hive   │  │  OpenClaw   │  │    n8n     │ │
│  │  :3000      │  │  :18789     │  │    :5678   │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬─────┘ │
│         │                 │                 │       │
│         └─────────────────┴─────────────────┘       │
│            ALL LOCAL CONNECTIONS ONLY               │
│            (127.0.0.1 / localhost)                  │
│                                                     │
│  INTERNET CONNECTION:                              │
│  - Only for API calls (Telegram, Google, etc.)    │
│  - NO incoming connections allowed                │
│  - NO port forwarding                             │
└─────────────────────────────────────────────────────┘
```

---

## 🧪 Test Your Setup:

### Test 1: OpenClaw Local Access
```bash
# From your laptop - should work
curl http://127.0.0.1:18789

# From another device on network - should FAIL
curl http://YOUR_LAPTOP_IP:18789
```

### Test 2: n8n Local Access
```bash
# From your laptop - should work
curl http://127.0.0.1:5678

# From another device - should FAIL
curl http://YOUR_LAPTOP_IP:5678
```

### Test 3: The Hive Integration
```bash
# Trigger autopilot via OpenClaw cron
openclaw cron run daily-autopilot

# Check n8n workflow ran
# Open http://127.0.0.1:5678 and check "Executions"
```

---

## 🆘 If You Suspect External Access:

```bash
# Stop all services immediately
openclaw gateway stop
docker stop n8n
# or
pkill n8n

# Check what's listening on ports
netstat -an | findstr "18789 5678 3000"

# Only 127.0.0.1 should be listed, NOT 0.0.0.0
```

---

## 🔄 Daily Usage:

```bash
# Morning: Start services
openclaw gateway start
docker start n8n  # or: n8n start

# Work with The Hive
# Services run in background, cron jobs execute automatically

# Evening: Stop services (optional)
openclaw gateway stop
docker stop n8n
```

---

## 📚 Files & Folders Created:

```
C:\Users\HP\
├── .openclaw\
│   ├── config.json          # OpenClaw config (CHECK host = 127.0.0.1)
│   ├── sessions\            # Agent sessions
│   └── logs\                # Logs
├── .n8n\
│   ├── config.json          # n8n config (CHECK host = 127.0.0.1)
│   ├── workflows\           # Your workflows
│   └── database.sqlite      # n8n database (local only)
└── ship-faster\the-hive\
    └── runs\                # The Hive artifacts
```

**All data stays on your laptop. No cloud sync.**

---

## 🎯 Quick Start Commands:

```bash
# 1. Install OpenClaw
iwr -useb https://openclaw.ai/install.ps1 | iex

# 2. Configure (local-only)
openclaw onboard

# 3. Install n8n
npm install -g n8n

# 4. Start both
openclaw gateway start
n8n start

# 5. Access dashboards
# OpenClaw: http://127.0.0.1:18789
# n8n: http://127.0.0.1:5678
# The Hive: http://localhost:3000
```

---

**Your laptop = Your private AI company HQ** 🏢🔒

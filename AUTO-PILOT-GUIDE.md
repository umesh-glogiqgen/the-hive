# 🚀 AUTO-PILOT MODE - AGENTS WORK AUTOMATICALLY

## ✅ WHAT I BUILT

### 1. Real Engine API (`/api/engine/auto`)
- ✅ Runs 4 agents automatically
- ✅ Creates REAL outputs
- ✅ Saves to Supabase
- ✅ Posts to Telegram

### 2. Updated `/live` Page
- ✅ Triggers REAL engine (not simulation)
- ✅ Shows actual results
- ✅ Auto-runs every 30 seconds

### 3. Agents That Work
- ✅ **Scout** - Scrapes Google News
- ✅ **Quill** - Writes with Groq AI
- ✅ **Canvas** - Generates images (Pollinations)
- ✅ **Hunter** - Finds jobs (RemoteOK)

---

## 🎯 HOW IT WORKS

```
USER: Clicks "Start Demo" on /live
   ↓
SYSTEM: Timer starts (30s countdown)
   ↓
TIMER HITS 0:
   ↓
1. Calls POST /api/engine/auto
   ↓
2. Scout scrapes Google News (REAL)
   → Saves to Supabase
   ↓
3. Quill reads Scout data
   → Calls Groq AI (REAL)
   → Writes blog post
   → Saves to Supabase
   → Posts to Telegram
   ↓
4. Canvas reads Quill's title
   → Generates image (Pollinations)
   → Saves to Supabase
   ↓
5. Hunter searches RemoteOK (REAL)
   → Finds jobs
   → Saves to Supabase
   → Posts to Telegram
   ↓
6. Timer resets → Repeats every 30s
```

---

## 🚀 TO USE IT

### Step 1: Setup (if not done)
```bash
# Add to .env.local
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
GROQ_API_KEY=your_groq_key
TELEGRAM_BOT_TOKEN=your_bot_token (optional)
TELEGRAM_CHAT_ID=your_chat_id (optional)

# Run Supabase schema
# (See V1-SETUP-GUIDE.md)
```

### Step 2: Start Dev Server
```bash
pnpm dev
```

### Step 3: Start Auto-Pilot
```bash
# Visit
http://localhost:3000/live

# Click "Start Demo"
# → Agents run immediately!
# → Timer shows "Next in 30s"
# → After 30s, runs again automatically
```

### Step 4: See Outputs
```bash
# While /live is running, open new tab:
http://localhost:3000/pipeline

# You'll see:
- ✍️ Content from Quill
- 🎨 Images from Canvas
- 🎯 Jobs from Hunter
- 📈 Analysis from Scout

# New outputs appear every 30 seconds!
```

---

## 📊 WHAT HAPPENS

### On `/live`:
```
┌─────────────────────────────────────┐
│ THE HIVE • LIVE   [Next in 25s]     │
│                                      │
│ [⏸ Pause] [Slow] [Normal] [Fast]   │
│                                      │
│ Active: 4/7  Tasks: 12  Signals: 48 │
│                                      │
│ AI Office • Live View                │
│ ┌──────────────────────────────────┐│
│ │ 🔍 Scout  [Working]              ││
│ │ ✍️ Quill   [Working]              ││
│ │ 🎨 Canvas [Working]              ││
│ │ 🎯 Hunter [Working]              ││
│ └──────────────────────────────────┘│
│                                      │
│ Live Activity Feed                   │
│ • Engine: Starting auto-pilot...     │
│ • Scout: Found 5 trending topics     │
│ • Quill: Wrote 234 word blog post    │
│ • Canvas: Generated featured image   │
│ • Hunter: Found 3 new jobs           │
│ • Engine: ✅ Complete! Check pipeline│
└─────────────────────────────────────┘
```

### On `/pipeline`:
```
┌─────────────────────────────────────┐
│ 📊 Real Agent Outputs                │
│                                      │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐           │
│ │✍️4│ │🎨4│ │💻0│ │🎯12│          │
│ └───┘ └───┘ └───┘ └───┘           │
│                                      │
│ [NEW] ✍️ AI Automation Trends Today │
│       by Quill • Just now            │
│       [View]                         │
│                                      │
│ [NEW] 🎨 Featured: AI Automation    │
│       by Canvas • Just now           │
│       [View]                         │
│                                      │
│ [NEW] 🎯 Senior AI Engineer         │
│       by Hunter • Just now           │
│       [View]                         │
└─────────────────────────────────────┘
```

### On Telegram (if configured):
```
✍️ New Post by Quill

AI automation is transforming...
[Full blog post]

#AIAutomation #TheHive
────────────────
🎯 New Jobs by Hunter

Senior AI Engineer
💼 TechCorp
🔗 https://remoteok.com/...

#Jobs #TheHive
```

---

## ⚙️ CONFIGURATION

### Speed Settings
- **Slow**: Runs every 60s (good for watching)
- **Normal**: Runs every 30s (default)
- **Fast**: Runs every 15s (for demos)

### What Runs
- ✅ **Scout** - Always runs (scrapes Google News)
- ✅ **Quill** - Always runs (needs Scout data)
- ✅ **Canvas** - Always runs (needs Quill title)
- ✅ **Hunter** - Always runs (independent)
- ⏳ **Spark** - Coming in v1.1
- ⏳ **Minion** - Coming in v1.1
- ⏳ **Forge** - Coming in v1.1

---

## 🧪 TEST IT

### Test 1: Manual Trigger
```bash
# Call API directly
curl -X POST http://localhost:3000/api/engine/auto

# Check response
{
  "success": true,
  "results": {
    "scout": { "success": true, "found": 5 },
    "quill": { "success": true, "wordCount": 234 },
    "canvas": { "success": true, "imageUrl": "..." },
    "hunter": { "success": true, "jobsFound": 3 }
  }
}

# Visit /pipeline
# → Should see 4 new outputs!
```

### Test 2: Auto-Pilot
```bash
# Visit /live
# Click "Start Demo"
# Wait 30 seconds
# → API called automatically
# → New outputs on /pipeline
# Wait another 30 seconds
# → Runs again!
# → More outputs appear
```

### Test 3: Check Status
```bash
# Visit
http://localhost:3000/api/engine/auto

# Shows:
{
  "status": "running",
  "lastRun": "2026-02-16T...",
  "totalOutputs": 12,
  "byAgent": {
    "scout": 3,
    "quill": 3,
    "canvas": 3,
    "hunter": 3
  }
}
```

---

## 📈 METRICS

### After 1 run (30s):
- 4 agents executed
- 4 outputs created
- 2 Telegram posts (Quill + Hunter)
- All visible on /pipeline

### After 1 minute (2 runs):
- 8 outputs total
- 4 Telegram posts
- Stats updating in real-time

### After 1 hour (120 runs):
- ~480 outputs
- ~240 Telegram posts
- Database growing
- Everything searchable

---

## 🔧 TROUBLESHOOTING

### "Engine not starting"
**Problem:** API endpoint not found
**Fix:**
```bash
# Restart dev server
pnpm dev

# Check file exists
ls app/api/engine/auto/route.ts
```

### "Groq API error"
**Problem:** Invalid API key
**Fix:**
```bash
# Check .env.local
echo $GROQ_API_KEY

# Get new key: https://console.groq.com/
```

### "No outputs appearing"
**Problem:** Supabase not configured
**Fix:**
```bash
# Run schema first
# See V1-SETUP-GUIDE.md

# Check connection
curl http://localhost:3000/api/engine/auto
```

### "Telegram not posting"
**Problem:** Optional - Telegram not required
**Note:** System works without Telegram. To enable:
```bash
# Add to .env.local
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

---

## 🎯 WHAT'S REAL

- ✅ Scout scrapes actual Google News
- ✅ Quill writes with real Groq AI
- ✅ Canvas generates real images
- ✅ Hunter finds real jobs from RemoteOK
- ✅ All saves to real Supabase database
- ✅ All appears on /pipeline automatically
- ✅ Telegram posts are real (if configured)

**NO FAKE DATA. EVERYTHING IS REAL!**

---

## 🚀 NEXT STEPS

### Now:
1. Setup Supabase (V1-SETUP-GUIDE.md)
2. Add API keys to .env.local
3. Visit /live
4. Click "Start Demo"
5. Watch agents work!

### Later (v1.1):
- Add Spark (product ideas)
- Add Minion (code generation)
- Add Forge (metrics)
- 7 agents total

### Future (v2.0):
- Add remaining 14 agents
- 21 agents across 5 teams
- Advanced pipelines
- Multi-step coordination

---

## ✅ SUCCESS!

Your agents now **AUTO START** and **KEEP WORKING**:
- ✅ Click "Start Demo" once
- ✅ Runs every 30 seconds automatically
- ✅ Creates real outputs
- ✅ No manual triggering needed
- ✅ Just watch them work!

**Your auto-pilot system is READY!** 🚀

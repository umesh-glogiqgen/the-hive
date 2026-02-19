# 🚀 Quick Start - The Hive Autonomous Agents

## Start Agents in 2 Steps

### Step 1: Start Next.js (Terminal 1)
```bash
cd the-hive
npm run dev
```

Wait for: `✓ Ready on http://localhost:3000`

### Step 2: Start Daemon (Terminal 2 - NEW!)
```bash
cd the-hive
npm run daemon
```

You'll see:
```
🚀 THE HIVE DAEMON STARTING...
📡 API URL: http://localhost:3000
⏱️  Interval: 30 seconds

✨ Daemon is running! Press Ctrl+C to stop.

[2/16/2026] RUN #1 - Starting agents...
✅ SUCCESS
   🔍 Scout: Found 10 topics
   ✍️  Quill: Wrote 287 words
   🎨 Canvas: Generated image
   🎯 Hunter: Found 15 jobs
```

### Step 3: Watch Live
Open: http://localhost:3000/live

You'll see:
- ✅ **DAEMON RUNNING** badge
- **Latest Agent Discoveries** bar (content, jobs, images)
- Live activity feed updating every 30 seconds
- Real-time outputs appearing automatically

## What's Different Now?

### ❌ OLD WAY (Page Auto-Start)
- Had to keep browser open
- Restarted on every page refresh
- Memory allocation errors
- Not truly continuous

### ✅ NEW WAY (Daemon)
- **Runs independently** - Close browser, agents keep working
- **No restarts** - Refresh page, agents still running
- **Stable** - No memory issues
- **True 24/7** - Keeps going forever

## Two Terminals Required

```
Terminal 1                  Terminal 2
┌─────────────────┐        ┌─────────────────┐
│   npm run dev   │        │  npm run daemon │
│                 │        │                 │
│ Next.js Server  │   ←──→ │  Agent Runner   │
│ (UI + API)      │        │  (Calls API)    │
└─────────────────┘        └─────────────────┘
        ↓                           ↓
┌──────────────────────────────────────────┐
│            Supabase Database             │
│         (Stores All Outputs)             │
└──────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────┐
│        /live & /pipeline Pages           │
│      (Show Outputs in Real-Time)         │
└──────────────────────────────────────────┘
```

## Viewing Outputs

### 1. Live Dashboard
**URL**: http://localhost:3000/live

Shows:
- Daemon status (running/offline)
- Latest 4 discoveries in preview bar
- Live activity feed
- Agent avatars and status

### 2. Pipeline (Full History)
**URL**: http://localhost:3000/pipeline

Shows:
- All outputs ever created
- Filterable by type
- Full content previews
- Real-time updates

## Stopping Everything

### Stop Daemon
In Terminal 2: Press `Ctrl+C`

You'll see:
```
🛑 DAEMON STOPPING...
📊 Final Stats:
   Total Runs: 142
   Successes: 140
   Errors: 2
👋 Goodbye!
```

### Stop Next.js
In Terminal 1: Press `Ctrl+C`

## Troubleshooting

### "Daemon not detected" warning?
- Make sure Terminal 2 is running `npm run daemon`
- Check that Next.js is running in Terminal 1
- Wait 30 seconds for first output to appear

### No outputs showing?
- Check environment variables are set (GROQ_API_KEY, etc.)
- Look at daemon logs in Terminal 2 for errors
- Check Supabase connection

### Agents not finding anything?
- Scout needs internet connection (Google News)
- Quill needs GROQ_API_KEY
- Canvas needs internet (Pollinations API)
- Hunter needs internet (RemoteOK API)

## What Happens Every 30 Seconds?

1. **Daemon calls** → `/api/engine/auto`
2. **Scout runs** → Scrapes Google News for AI trends
3. **Quill runs** → Writes blog post with Groq AI
4. **Canvas runs** → Generates featured image
5. **Hunter runs** → Finds freelance jobs
6. **All save to** → Supabase `agent_outputs` table
7. **UI updates** → Real-time via Supabase subscriptions
8. **Telegram posts** → Quill's content (if configured)

## Next Steps

✅ You have continuous operation working locally!

For 24/7 production:
1. Deploy Next.js to Vercel
2. Use Vercel Cron Jobs (see DAEMON-GUIDE.md)
3. OR run daemon on a VPS with PM2
4. Monitor outputs at your-app.vercel.app/live

Read [DAEMON-GUIDE.md](./DAEMON-GUIDE.md) for production deployment options.

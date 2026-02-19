# The Hive Daemon - Continuous Agent Execution

## What is the Daemon?

The daemon is a **background process** that runs your agents continuously, **24/7**, without needing the browser open or page refreshes.

## Quick Start

### 1. Start Your Next.js Dev Server
```bash
cd the-hive
npm run dev
```

### 2. Start the Daemon (in a new terminal)
```bash
cd the-hive
node scripts/daemon.js
```

You'll see output like:
```
🚀 THE HIVE DAEMON STARTING...
📡 API URL: http://localhost:3000
⏱️  Interval: 30 seconds
──────────────────────────────────────────────────

✨ Daemon is running! Press Ctrl+C to stop.

[2/16/2026, 3:45:23 PM] RUN #1 - Starting agents...
✅ SUCCESS
   🔍 Scout: Found 10 topics
   ✍️  Quill: Wrote 287 words
   🎨 Canvas: Generated image
   🎯 Hunter: Found 15 jobs
📊 Stats: 1 successes, 0 errors
⏳ Next run in 30 seconds...
```

### 3. View Live Results
- Open `http://localhost:3000/live` - See agents working
- Open `http://localhost:3000/pipeline` - See all outputs

## How It Works

```
┌─────────────────┐
│   Daemon.js     │  Runs every 30 seconds
│  (Background)   │  ↓
└─────────────────┘  Calls /api/engine/auto
         ↓
┌─────────────────┐
│  Engine API     │  Runs 4 agents:
│  /api/engine/   │  - Scout (finds topics)
│     auto        │  - Quill (writes content)
└─────────────────┘  - Canvas (creates images)
         ↓           - Hunter (finds jobs)
┌─────────────────┐
│   Supabase DB   │  Stores all outputs
│  agent_outputs  │
└─────────────────┘
         ↓
┌─────────────────┐
│   /live page    │  Shows outputs in real-time
│  /pipeline page │  (updates automatically)
└─────────────────┘
```

## Features

✅ **Runs independently** - No browser needed
✅ **Keeps running** - Doesn't restart on page refresh
✅ **Auto-recovery** - Continues on errors
✅ **Live stats** - Shows success/error counts
✅ **Graceful shutdown** - Ctrl+C to stop

## Production Deployment

### Option 1: Run on Server (24/7)
```bash
# On your VPS/server
cd the-hive
nohup node scripts/daemon.js > daemon.log 2>&1 &
```

### Option 2: Use PM2 (Process Manager)
```bash
npm install -g pm2
pm2 start scripts/daemon.js --name "hive-daemon"
pm2 save
pm2 startup
```

### Option 3: Vercel Cron (Recommended for Vercel)
Create `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/engine/auto",
    "schedule": "*/1 * * * *"
  }]
}
```

### Option 4: External Cron Service
Use https://cron-job.org to hit your API every 30 seconds:
```
URL: https://your-app.vercel.app/api/engine/auto
Method: POST
Interval: Every 30 seconds
```

## Environment Variables

Set `API_URL` for production:
```bash
export API_URL=https://your-app.vercel.app
node scripts/daemon.js
```

## Stopping the Daemon

Press `Ctrl+C` to stop. You'll see final stats:
```
🛑 DAEMON STOPPING...
📊 Final Stats:
   Total Runs: 142
   Successes: 140
   Errors: 2
👋 Goodbye!
```

## Troubleshooting

**Daemon won't start?**
- Make sure Next.js dev server is running first
- Check `http://localhost:3000/api/engine/auto` works

**Agents not running?**
- Check environment variables (GROQ_API_KEY, etc.)
- Check Supabase connection
- Look at daemon logs for errors

**Want to change interval?**
Edit `scripts/daemon.js`:
```js
const INTERVAL = 60000 // 60 seconds instead of 30
```

## Benefits vs. Page Auto-Start

| Feature | Page Auto-Start | Daemon |
|---------|----------------|--------|
| Runs when page closed | ❌ No | ✅ Yes |
| Survives page refresh | ❌ No | ✅ Yes |
| True 24/7 operation | ❌ No | ✅ Yes |
| No memory issues | ❌ Can crash | ✅ Stable |
| Easy to monitor | ❌ No logs | ✅ Clear logs |

## Next Steps

1. Start daemon locally to test
2. Deploy to production server
3. Set up PM2 or Vercel Cron for 24/7
4. Monitor outputs on `/pipeline` page
5. Remove auto-start from `/live` page (optional)

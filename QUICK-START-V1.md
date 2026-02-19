# Quick Start - The Hive Live Demo v1

## 🚀 Get Started in 3 Steps

### Step 1: Start the Server
```bash
cd the-hive
pnpm dev
```

### Step 2: Open the Live Demo
Visit: **http://localhost:3000/live**

### Step 3: Click "Start Demo"
Watch the magic happen! 🎬

---

## 🎮 Controls

### Play/Pause
- **▶ Start Demo** - Begins auto-pilot mode
- **⏸ Pause** - Stops task assignment

### Speed Controls
- **Slow** - Tasks every 60s (2x slower, good for detailed viewing)
- **Normal** - Tasks every 30s (default, best for demos)
- **Fast** - Tasks every 15s (2x faster, stress testing)

---

## 📊 What You'll See

### Agent Status
- **Gray** = Idle (waiting for task)
- **Yellow (pulsing)** = Thinking (planning task)
- **Green (pulsing + bounce)** = Working (executing task)

### Activity Feed
Real-time stream showing:
- ✨ **Started** - Agent picked up task
- 🔄 **Working** - Agent executing
- ✅ **Completed** - Task finished

### Stats Bar
- **Active: X/7** - How many agents are working now
- **Tasks: X** - Total tasks completed
- **Signals: X** - Total activity logged

---

## 🎯 7 Agents

| Agent | Role | What They Do |
|-------|------|--------------|
| **Quill** | Content Writer | Writes blog posts, articles, copy |
| **Canvas** | Designer | Creates graphics, social posts |
| **Spark** | Innovator | Ideates features, brainstorms |
| **Minion** | Worker | Fixes bugs, builds features |
| **Hunter** | Business Dev | Finds leads, opportunities |
| **Forge** | Strategist | Plans strategy, analyzes |
| **Scout** | Researcher | Researches trends, competitors |

---

## ⏱️ Timeline (Normal Speed)

```
0s   → Countdown starts (30s)
30s  → Random idle agent picks task
33s  → Agent status: idle → thinking
36s  → Agent status: thinking → working
48s  → Agent status: working → idle (task complete!)
48s  → Countdown restarts (30s)
```

Every 30 seconds, a new task is assigned!

---

## 💡 Demo Tips

### For Presentations
1. Start on **Normal** speed
2. Let it run for 2-3 minutes to build activity
3. Point out specific agents: "See Quill writing a blog post"
4. Show the activity feed: "Every action is logged"
5. Demonstrate controls: Pause, change speed

### For Videos
1. Use **Fast** speed to show more action quickly
2. Record for 60 seconds to show 4-6 tasks completing
3. Show stats increasing

### For Debugging/Understanding
1. Use **Slow** speed
2. Watch each status transition carefully
3. See the full lifecycle: idle → thinking → working → idle

---

## 🎬 5-Minute Demo Script

**Minute 1: Introduction**
- "This is The Hive - 7 autonomous AI agents"
- "They work 24/7 with zero human intervention"
- Click "Start Demo"

**Minute 2-3: Watch it Work**
- "Every 30 seconds, an idle agent picks a new task"
- "Watch the status changes and activity feed"
- Point to active agents

**Minute 4: Show Controls**
- "We can speed this up" (click Fast)
- "Or slow it down" (click Slow)
- "And pause anytime" (click Pause)

**Minute 5: Stats & Close**
- "In 5 minutes, they completed X tasks"
- "This runs continuously, generating value 24/7"
- "Version 2 will have 21 agents across 5 teams"

---

## 🐛 Troubleshooting

### Page doesn't load
- Ensure dev server is running: `pnpm dev`
- Check terminal for errors
- Try: `http://localhost:3000/live` (include `/live`)

### No agents visible
- Check browser console for errors
- Refresh the page
- Clear cache: Ctrl+Shift+R

### Agents not moving
- Click "Start Demo" button
- Check if countdown is running
- Ensure browser tab is active (intervals pause on inactive tabs)

### Want to reset
- Click "Pause"
- Refresh the page
- Click "Start Demo" again

---

## 🔧 Customization

### Change Task Speed
Edit `the-hive/app/live/page.tsx`:

```typescript
// Find this line (around line 64):
const speeds = { slow: 2, normal: 1, fast: 0.5 }

// Change to:
const speeds = { slow: 3, normal: 1.5, fast: 0.3 }
// Now: slow=90s, normal=45s, fast=9s between tasks
```

### Change Agent List
Edit the `AGENTS` array:

```typescript
const AGENTS = [
  { id: 'quill', name: 'Quill', ... },
  // Add your agent here:
  { id: 'newagent', name: 'NewAgent', role: 'New Role', ... }
]
```

### Add More Tasks
Edit `TASK_TEMPLATES`:

```typescript
const TASK_TEMPLATES = [
  { agent: 'quill', title: 'Write tutorial', description: 'Creating how-to guide' },
  // Add your task here
]
```

---

## 📈 What's Next?

### Version 2 Will Add:
- ✅ **21 agents** (all 5 teams)
- ✅ **Supabase integration** (real database)
- ✅ **Multi-user sync** (everyone sees same thing)
- ✅ **Real AI execution** (Groq/Gemini APIs)
- ✅ **Task queue** (real task management)
- ✅ **Persistent data** (survives refresh)

### To Upgrade to v2:
1. Set up Supabase tables
2. Connect real-time hooks
3. Add API endpoint `/api/engine/tick`
4. Wire up actual AI execution
5. Enable 21 agents

---

## 📚 More Info

- **Full docs**: [LIVE-DASHBOARD-V1.md](./LIVE-DASHBOARD-V1.md)
- **Comparison**: [DASHBOARD-COMPARISON.md](./DASHBOARD-COMPARISON.md)
- **Main README**: [README.md](../README.md)

---

## ✨ That's It!

You now have a **live, working AI agent showcase** that:
- ✅ Runs automatically
- ✅ Shows real-time activity
- ✅ Looks professional
- ✅ Perfect for demos

**Enjoy the live demo!** 🎉

---

## 🆘 Need Help?

- Check the terminal for compilation errors
- Read [LIVE-DASHBOARD-V1.md](./LIVE-DASHBOARD-V1.md) for architecture details
- Review the code in `app/live/page.tsx` - it's well commented!

**Pro tip**: Press `Ctrl+Shift+I` to open browser DevTools and see the React state changes in real-time!

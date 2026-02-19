# The Hive Live Dashboard - Version 1

## What Is This?

A **live, auto-running AI agent showcase** with 7 agents that work autonomously in real-time, similar to VoxYZ's "The Stage" dashboard.

## Features

### ✅ Auto-Pilot Mode
- Agents automatically pick up and complete tasks
- Runs continuously without human intervention
- Realistic task duration and timing

### ✅ Live Countdown Timer
- Shows "Next in 30s" countdown
- Adjusts based on speed setting
- Visual feedback for next action

### ✅ Playback Controls
- **Start Demo** - Begins auto-pilot
- **Pause** - Stops task assignment
- Speed controls: Slow (2x slower), Normal, Fast (2x faster)

### ✅ Real-Time Animations
- Agents bounce and scale when working
- Status indicators pulse
- Activity feed animates in

### ✅ Live Activity Stream
- Every agent action logged
- Shows: Started, Working, Completed
- Timestamps and agent avatars
- Auto-scrolls with new activity

### ✅ Visual Stats
- Active agents count (X/7)
- Total tasks completed
- Total signals generated

## How It Works

### Architecture

```
┌─────────────────────────────────────────────┐
│  Frontend (React State)                      │
│  - Agents status                             │
│  - Activity feed                             │
│  - Countdown timer                           │
└─────────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────────┐
│  Auto-Pilot Engine (useEffect)               │
│  1. Every 30s (or speed-adjusted)            │
│  2. Find idle agent                          │
│  3. Assign random task                       │
│  4. Set: idle → thinking → working → idle    │
│  5. Log activity at each step                │
└─────────────────────────────────────────────┘
```

### Task Flow

1. **Countdown reaches 0** → Engine triggers
2. **Find idle agent** → Random selection
3. **Assign task** → From TASK_TEMPLATES
4. **Status: idle → thinking** (3s duration)
5. **Status: thinking → working** (8-15s duration)
6. **Status: working → idle** (task complete)
7. **Log activity** at each transition
8. **Increment tasksCompleted** counter
9. **Reset countdown** and repeat

### 7 Agents (Version 1)

| Agent | Role | Avatar | Tasks |
|-------|------|--------|-------|
| Quill | Content Writer | pondering.svg | Write blog posts, articles |
| Canvas | Designer | Coffee.svg | Design social posts, graphics |
| Spark | Innovator | Experiments.svg | Ideate features, brainstorm |
| Minion | Worker | looking-ahead.svg | Fix bugs, build features |
| Hunter | Business Dev | Growth.svg | Find leads, opportunities |
| Forge | Strategist | Reflecting.svg | Plan strategy, analyze |
| Scout | Researcher | pondering.svg | Research competitors, trends |

### Speed Settings

- **Slow**: 2x slower (60s between tasks, longer work time)
- **Normal**: Standard speed (30s between tasks)
- **Fast**: 2x faster (15s between tasks, quicker work)

## How VoxYZ Built "The Stage"

### 1. Frontend (React/Next.js)
- Real-time UI updates
- WebSocket/Supabase Realtime subscriptions
- Smooth animations and transitions
- Professional glassmorphism design

### 2. Backend Engine
- Node.js task queue system
- Cron jobs or interval loops
- Database writes for every action
- Task assignment logic

### 3. Database (Supabase/Firebase)
- `agents` table - status, current_task, tasks_completed
- `signals` table - activity log stream
- `tasks` table - queued, in_progress, completed
- Real-time subscriptions enabled

### 4. Task System
- Pre-defined task templates
- Random or intelligent assignment
- Realistic durations (3-20 seconds)
- Multiple status transitions

### 5. Activity Logger
- Every status change → new signal
- Formatted messages for UI
- Timestamps and metadata
- Limited to last 50-100 entries

## Key Differences: v1 vs VoxYZ

### Our v1 (Client-side only)
✅ Fast to build and demo
✅ No backend required
✅ Instant feedback
❌ Doesn't persist to database
❌ Resets on page refresh
❌ Not shared across users

### VoxYZ (Full-stack)
✅ Persists all data
✅ Shared across all users
✅ True real-time sync
✅ Can trigger real AI/automation
❌ More complex setup
❌ Requires backend + DB

## Next: Version 2 (21 Agents + Database)

### Enhancements
1. **Connect to Supabase** - Persist agent status and signals
2. **Real AI Tasks** - Actually call Groq/Gemini APIs
3. **21 Agents** - All 5 teams (Content, Dev, Research, Business, Ops)
4. **Multi-user** - Shared live view across browsers
5. **Task Queue** - Real task management system
6. **Team Coordination** - Multi-step pipelines

### File Changes Needed
- `lib/services/autopilot-engine.ts` - Backend task engine
- `app/api/engine/tick/route.ts` - API endpoint for task processing
- Update `useRealtimeAgents` and `useRealtimeSignals` hooks
- Add database writes on status changes

## Access the Dashboard

1. Start dev server: `cd the-hive && pnpm dev`
2. Visit: `http://localhost:3000/live`
3. Click "Start Demo" to begin
4. Watch agents work autonomously!

## Comparison: Static vs Live

### Old Dashboard (/dashboard)
- Shows current agent status from DB
- Updates when DB changes
- Passive monitoring
- Requires manual task triggering

### New Live Dashboard (/live)
- **Actively generates work**
- **Auto-pilot mode**
- **Live countdown and controls**
- **Looks like agents are really working**
- Perfect for demos and showcases!

## Demo Tips

1. **Start on Normal speed** - Best for presentations
2. **Use Fast for stress testing** - Shows system capacity
3. **Pause to explain** - Freeze and discuss what's happening
4. **Watch activity feed** - Shows everything agents are doing
5. **Note task counts** - Agents complete 20-30 tasks in 5 minutes

## Code Structure

```typescript
// Agent state
interface AgentState {
  id: string
  status: 'idle' | 'working' | 'thinking'
  currentTask: string | null
  tasksCompleted: number
}

// Auto-pilot engine (simplified)
useEffect(() => {
  const interval = setInterval(() => {
    if (countdown <= 1) {
      assignRandomTask()  // Find idle agent, give task
      resetCountdown()
    }
  }, 1000)
}, [isRunning])

// Task assignment
const assignRandomTask = () => {
  const idleAgent = findRandomIdleAgent()
  setStatus('thinking')       // 3s
  setTimeout(() => {
    setStatus('working')      // 8-15s
    setTimeout(() => {
      setStatus('idle')
      incrementTaskCount()
    }, taskDuration)
  }, 3000)
}
```

## Production Deployment

For v2 with real database persistence:

1. Set up Supabase tables (agents, tasks, signals)
2. Enable Realtime on all tables
3. Create API endpoint `/api/engine/tick`
4. Add cron job to hit endpoint every 30s
5. Update agents to write to DB on status change
6. Add real AI task execution (Groq/Gemini)

---

**Version 1 Status**: ✅ Complete and working
**Next**: Version 2 with 21 agents + real database + AI execution

# The Hive — Agent Architecture

---

## How Agents Work (Simple Version)

```
User types: "Write a blog post about AI agents"
        ↓
   Hive Mind (orchestrator) reads the task
        ↓
   Routes to: Quill (writer agent)
        ↓
   Quill's status → "working" (dashboard shows glow)
        ↓
   Signal: "Quill started: Write a blog post about AI agents"
        ↓
   Calls Gemini API with Quill's system prompt + task
        ↓
   Gets result (the blog post text)
        ↓
   Saves to: outputs table
   Signal: "Quill completed: Write a blog post about AI agents"
   Quill's status → "idle"
   Quill's tasks_completed += 1
        ↓
   User sees everything happen in real-time on dashboard
```

---

## Agent Communication Flow

```
                    ┌──────────────┐
                    │   Dashboard  │ ← User watches here
                    │   (Next.js)  │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Task Queue  │ ← Tasks go in here
                    │  (Supabase)  │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Hive Mind   │ ← Routes tasks to agents
                    │ (Orchestrator)│
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
    ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐
    │  Content   │   │    Dev    │   │  Research  │
    │   Team     │   │   Team   │   │    Team    │
    │            │   │          │   │            │
    │ Pixel      │   │ Minion   │   │ Scout      │
    │ Quill      │   │ Lint     │   │ Sage       │
    │ Buzz       │   │ Xalt     │   │ Nexus      │
    │ Canvas     │   │ Probe    │   │            │
    │ Radar      │   │          │   │            │
    └─────┬─────┘   └─────┬────┘   └─────┬─────┘
          │                │              │
          └────────────────┼──────────────┘
                           │
                    ┌──────▼───────┐
                    │   Outputs    │
                    │  (Supabase)  │
                    │              │
                    │ text, images │
                    │ videos, code │
                    │ reports      │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──┐  ┌─────▼────┐ ┌────▼─────┐
       │Dashboard │  │Instagram │ │ Discord  │
       │ Gallery  │  │ Twitter  │ │ WhatsApp │
       │          │  │ LinkedIn │ │ Telegram │
       └─────────┘  └──────────┘ └──────────┘
```

---

## Task Routing Logic

Hive Mind uses these rules:

| If task contains... | Route to |
|---------------------|----------|
| "write", "blog", "article", "post" | Quill (writer) |
| "video", "clip", "reel" | Pixel (video creator) |
| "instagram", "twitter", "social", "publish" | Buzz (social manager) |
| "design", "thumbnail", "banner", "image" | Canvas (designer) |
| "seo", "keyword", "meta", "ranking" | Radar (SEO) |
| "build", "code", "feature", "implement" | Minion (builder) |
| "review", "pr", "check code" | Lint (reviewer) |
| "deploy", "ship", "launch", "push" | Xalt (shipper) |
| "test", "qa", "bug" | Probe (tester) |
| "research", "find", "trend", "discover" | Scout (researcher) |
| "analyze", "strategy", "plan" | Sage (strategist) |
| "data", "scrape", "collect", "chart" | Nexus (data) |
| "sell", "proposal", "outreach", "pitch" | Forge (sales) |
| "revenue", "expense", "margin", "cost" | Ledger (finance) |

---

## Multi-Agent Collaboration

Some tasks need multiple agents:

**Example: "Create and post an Instagram reel about AI"**
```
Hive Mind analyzes → needs multiple agents
  1. Scout researches trending AI topics
  2. Quill writes the script based on research
  3. Pixel creates the video from script
  4. Canvas creates the thumbnail
  5. Radar adds SEO hashtags
  6. Buzz posts to Instagram with caption + hashtags
```

This is implemented as a **task chain** in the tasks table:
```
Task 1: agent=scout, title="Research trending AI topics", status=completed
Task 2: agent=quill, title="Write reel script", depends_on=task1, status=completed
Task 3: agent=pixel, title="Create video from script", depends_on=task2, status=completed
Task 4: agent=canvas, title="Create thumbnail", depends_on=task2, status=completed
Task 5: agent=radar, title="Generate SEO hashtags", depends_on=task2, status=completed
Task 6: agent=buzz, title="Post to Instagram", depends_on=[task3,task4,task5], status=queued
```

---

## Voice Command Flow

```
User clicks mic button (or says hotword)
        ↓
Browser Web Speech API captures audio
        ↓
Converts speech to text (FREE, no API key)
        ↓
Text displayed in TaskInput component
        ↓
User confirms (or auto-submit after pause)
        ↓
POST /api/tasks { title: "the spoken text" }
        ↓
Hive Mind routes → agent executes → result shown
```

**Code (no API key, works in Chrome/Edge):**
```typescript
// components/VoiceButton.tsx
const recognition = new webkitSpeechRecognition();
recognition.continuous = false;
recognition.lang = "en-US";

recognition.onresult = (event) => {
  const text = event.results[0][0].transcript;
  // Send as task
  fetch("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title: text }),
  });
};

// Start listening
recognition.start();
```

---

## Client Project Workflow

When a project comes in, Hive Mind creates a PROJECT (multi-task chain):

```
INPUT: "Build a restaurant booking app for client"
        ↓
Hive Mind creates PROJECT with these tasks:

Phase 1 — Discovery (parallel)
  ├─ Sage: "Ask clarifying questions — features, budget, timeline"
  ├─ Scout: "Research competitor restaurant booking apps"
  └─ Canvas: "Ask about preferred colors, fonts, design style"

Phase 2 — Planning (after Phase 1)
  ├─ Sage: "Write project brief from discovery answers"
  ├─ Canvas: "Create design mockups / style guide"
  └─ Radar: "Plan SEO strategy for restaurant app"

Phase 3 — Building (after Phase 2)
  ├─ Minion: "Build the app following design + brief"
  ├─ Lint: "Review code quality"
  └─ Probe: "Write and run tests"

Phase 4 — Shipping (after Phase 3)
  ├─ Xalt: "Deploy to Vercel"
  ├─ Buzz: "Post launch announcement on social media"
  └─ Ledger: "Log project cost + revenue"
```

**Projects table (add to Supabase):**
```sql
create table projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_name text,
  status text default 'discovery',  -- discovery | planning | building | shipping | done
  brief jsonb default '{}',
  created_at timestamptz default now()
);

-- Add project_id to tasks table
alter table tasks add column project_id uuid references projects(id);
```

---

## Auto-Design System

Canvas + Pixel generate designs on a schedule:

```
Every day (via cron job):
  1. Canvas picks a random style: minimalist | bold | retro | glassmorphism | brutalist
  2. Canvas generates design prompt based on style
  3. Pollinations/Replicate creates the image
  4. Pixel adds motion (CSS animation or Remotion video)
  5. Output saved to gallery
  6. Buzz posts to website + Instagram
  7. Signal: "Canvas created new brutalist design #47"
```

---

## Engine Tick Cycle

The engine runs on a loop (every 5 seconds or on-demand):

```
Every 5 seconds:
  1. Query: tasks WHERE status = 'queued' ORDER BY priority, created_at
  2. For each task:
     a. Check if assigned agent is idle
     b. If idle: assign, mark working, call AI, save output
     c. If busy: skip (will retry next tick)
  3. Check for chain dependencies (task depends_on)
  4. Update dashboard via Supabase Realtime
```

---

## File Structure (Final)

```
the-hive/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       ├── agents/route.ts         # GET agents
│       ├── tasks/route.ts          # POST new task, GET tasks
│       ├── signals/route.ts        # GET signals
│       ├── outputs/route.ts        # GET agent outputs
│       └── engine/
│           └── tick/route.ts       # POST - process queued tasks
├── components/
│   ├── Dashboard.tsx               # Main layout
│   ├── CompanyStats.tsx            # Stats bar
│   ├── AgentCard.tsx               # Agent card
│   ├── AgentGrid.tsx               # Grid (grouped by team)
│   ├── SignalFeed.tsx              # Live activity feed
│   ├── SignalItem.tsx              # Single signal
│   ├── LiveBadge.tsx               # LIVE indicator
│   ├── TaskInput.tsx               # "Give the company a task..."
│   ├── VoiceButton.tsx             # Mic button (Web Speech API)
│   ├── TaskQueue.tsx               # Current tasks view
│   ├── OutputGallery.tsx           # Agent outputs viewer
│   └── TeamSection.tsx             # Team grouping component
├── lib/
│   ├── agents/
│   │   ├── definitions.ts          # All 16 agents
│   │   ├── types.ts                # TypeScript types
│   │   ├── prompts.ts              # System prompts per agent
│   │   └── mock-signals.ts         # Mock data (Phase 1)
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   └── server.ts               # Server client (service role)
│   ├── services/
│   │   ├── ai-service.ts           # Gemini/Groq wrapper
│   │   ├── agent-service.ts        # Agent status management
│   │   ├── task-service.ts         # Task CRUD + routing
│   │   ├── signal-service.ts       # Signal creation
│   │   ├── video-service.ts        # Replicate video gen
│   │   ├── image-service.ts        # Pollinations/Replicate images
│   │   └── social-service.ts       # Instagram/Twitter posting
│   └── hooks/
│       ├── useRealtimeAgents.ts
│       ├── useRealtimeSignals.ts
│       └── useRealtimeTasks.ts
├── docs/
│   ├── PRD.md                      # Product requirements
│   ├── FREE-TOOLS.md               # All free tools guide
│   ├── BUILD-PLAN.md               # This file
│   └── AGENT-ARCHITECTURE.md       # Architecture doc
├── .env.local                      # API keys (never commit!)
├── .env.local.example              # Template for env vars
├── package.json
├── tsconfig.json
├── next.config.ts
└── postcss.config.mjs
```

---

## Quick Reference: Key Commands

```bash
# Start development
cd the-hive && npm run dev

# Install new package
npm install <package-name>

# Deploy to Vercel
npx vercel

# Run engine manually (from browser or curl)
curl -X POST http://localhost:3000/api/engine/tick

# Build for production
npm run build
```

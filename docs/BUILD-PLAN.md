# The Hive — Step-by-Step Build Plan

> Follow this plan even if you lose access to Claude. Every step can be done with free tools + any AI (Gemini, Groq, ChatGPT free, Copilot, etc.)

---

## Phase 1: Dashboard UI (DONE)

Already built at `the-hive/`. Run with:
```bash
cd the-hive
npm install
npm run dev
# Open http://localhost:3099
```

Files created:
- `app/layout.tsx` — root layout
- `app/page.tsx` — main page
- `app/globals.css` — dark theme + animations
- `components/Dashboard.tsx` — main layout
- `components/AgentCard.tsx` — agent cards with glow
- `components/AgentGrid.tsx` — grid of agents
- `components/CompanyStats.tsx` — stats bar
- `components/SignalFeed.tsx` — live signal feed
- `components/SignalItem.tsx` — single signal
- `components/LiveBadge.tsx` — pulsing LIVE badge
- `lib/agents/definitions.ts` — 5 agent configs
- `lib/agents/types.ts` — TypeScript types
- `lib/agents/mock-signals.ts` — mock data

---

## Phase 2: Expand to 15+ Agents

### Step 2.1: Update agent definitions

Edit `lib/agents/definitions.ts` to add all 15+ agents organized by team.

Add a `team` field to the Agent type in `lib/agents/types.ts`:
```typescript
export type AgentTeam = "content" | "dev" | "research" | "business" | "ops";

export interface Agent {
  // ... existing fields ...
  team: AgentTeam;
}
```

New agents to add:
```
CONTENT TEAM:
- pixel (Video Creator) — color: #ec4899 (pink)
- buzz (Social Manager) — color: #f59e0b (amber)
- canvas (Designer) — color: #06b6d4 (cyan)
- radar (SEO) — color: #84cc16 (lime)
(Quill already exists)

DEV TEAM:
- lint (Code Reviewer) — color: #ef4444 (red)
- probe (Tester) — color: #8b5cf6 (violet)
(Minion and Xalt already exist)

RESEARCH TEAM:
- nexus (Data Collector) — color: #14b8a6 (teal)
(Scout and Sage already exist)

BUSINESS TEAM:
- forge (Sales) — color: #f97316 (orange)
- ledger (Finance) — color: #10b981 (emerald)

OPS TEAM:
- hivemind (Orchestrator) — color: #ffffff (white)
- sentinel (Monitor) — color: #6366f1 (indigo)
```

### Step 2.2: Update Dashboard layout

Change `AgentGrid` to group agents by team with section headers:
```
CONTENT TEAM (5 agents)
  Pixel | Quill | Buzz | Canvas | Radar

DEV TEAM (4 agents)
  Minion | Lint | Xalt | Probe

RESEARCH TEAM (3 agents)
  Scout | Sage | Nexus

BUSINESS TEAM (2 agents)
  Forge | Ledger

OPERATIONS (2 agents)
  Hive Mind | Sentinel
```

---

## Phase 3: Supabase Database

### Step 3.1: Create Supabase project
1. Go to https://supabase.com/dashboard
2. Create new project (free tier)
3. Copy URL + anon key + service role key to `.env.local`

### Step 3.2: Create tables

Run this SQL in Supabase SQL Editor:

```sql
-- Agents table
create table agents (
  id text primary key,
  name text not null,
  role text not null,
  team text not null,
  description text,
  status text default 'idle' check (status in ('idle','working','thinking','blocked')),
  current_task_id uuid,
  tasks_completed int default 0,
  color text,
  icon text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Tasks table
create table tasks (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),
  title text not null,
  description text,
  status text default 'queued' check (status in ('queued','in_progress','completed','failed')),
  priority int default 0,
  input jsonb default '{}',
  output jsonb default '{}',
  created_at timestamptz default now(),
  started_at timestamptz,
  completed_at timestamptz
);

-- Signals table (activity feed)
create table signals (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),
  type text not null check (type in ('started','completed','found','published','error','thinking')),
  message text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Outputs table (agent work products)
create table outputs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id),
  agent_id text references agents(id),
  type text not null,  -- 'text', 'image', 'video', 'code', 'report'
  title text,
  content text,
  file_url text,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Enable Realtime on all tables
alter publication supabase_realtime add table agents;
alter publication supabase_realtime add table tasks;
alter publication supabase_realtime add table signals;
alter publication supabase_realtime add table outputs;

-- Seed agents
insert into agents (id, name, role, team, description, color, icon, tasks_completed) values
  ('minion', 'Minion', 'Worker', 'dev', 'Builds features, fixes bugs, runs commands', '#facc15', 'Hammer', 22),
  ('sage', 'Sage', 'Strategist', 'research', 'Analyzes markets, plans architecture', '#a855f7', 'Brain', 25),
  ('scout', 'Scout', 'Researcher', 'research', 'Finds trends, monitors competitors', '#22c55e', 'Search', 13),
  ('quill', 'Quill', 'Writer', 'content', 'Writes articles, posts, documentation', '#3b82f6', 'Pen', 24),
  ('xalt', 'Xalt', 'Shipper', 'dev', 'Deploys code, publishes content', '#f97316', 'Rocket', 21),
  ('pixel', 'Pixel', 'Video Creator', 'content', 'Generates videos, edits clips', '#ec4899', 'Video', 0),
  ('buzz', 'Buzz', 'Social Manager', 'content', 'Posts to Instagram, Twitter, LinkedIn', '#f59e0b', 'Share2', 0),
  ('canvas', 'Canvas', 'Designer', 'content', 'Creates thumbnails, banners, graphics', '#06b6d4', 'Palette', 0),
  ('radar', 'Radar', 'SEO Specialist', 'content', 'Keywords, meta tags, SEO audits', '#84cc16', 'Radar', 0),
  ('lint', 'Lint', 'Code Reviewer', 'dev', 'Reviews PRs, finds bugs', '#ef4444', 'ShieldCheck', 0),
  ('probe', 'Probe', 'Tester', 'dev', 'Writes and runs tests', '#8b5cf6', 'FlaskConical', 0),
  ('nexus', 'Nexus', 'Data Collector', 'research', 'Scrapes data, builds datasets', '#14b8a6', 'Database', 0),
  ('forge', 'Forge', 'Sales Agent', 'business', 'Outreach, proposals, client comms', '#f97316', 'Handshake', 0),
  ('ledger', 'Ledger', 'Finance', 'business', 'Tracks revenue, expenses, margins', '#10b981', 'Receipt', 0),
  ('hivemind', 'Hive Mind', 'Orchestrator', 'ops', 'Assigns tasks, manages priorities', '#ffffff', 'Crown', 0),
  ('sentinel', 'Sentinel', 'Monitor', 'ops', 'Health checks, error tracking, uptime', '#6366f1', 'Eye', 0);
```

### Step 3.3: Install Supabase client
```bash
cd the-hive
npm install @supabase/supabase-js
```

### Step 3.4: Create Supabase client files

Create `lib/supabase/client.ts`:
```typescript
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
```

Create `lib/supabase/server.ts`:
```typescript
import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

### Step 3.5: Create real-time hooks

Create `lib/hooks/useRealtimeAgents.ts`:
```typescript
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type { Agent } from "@/lib/agents/types";

export function useRealtimeAgents(initialAgents: Agent[]) {
  const [agents, setAgents] = useState(initialAgents);

  useEffect(() => {
    const channel = supabase
      .channel("agents-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "agents" },
        (payload) => {
          setAgents((prev) =>
            prev.map((a) => (a.id === (payload.new as Agent).id ? { ...a, ...payload.new } : a))
          );
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return agents;
}
```

Create similar hooks for signals and tasks.

---

## Phase 4: AI Engine (Free LLMs)

### Step 4.1: Install AI SDKs
```bash
npm install @google/genai   # Gemini (recommended)
npm install groq-sdk         # Groq (fastest, backup)
```

### Step 4.2: Create AI service

Create `lib/services/ai-service.ts`:
```typescript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function askAgent(systemPrompt: string, userMessage: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: userMessage,
    config: { systemInstruction: systemPrompt },
  });
  return response.text ?? "";
}
```

### Step 4.3: Create agent system prompts

Create `lib/agents/prompts.ts`:
```typescript
export const AGENT_PROMPTS: Record<string, string> = {
  minion: "You are Minion, a fast and reliable code builder. Write clean, working code. Be concise.",
  sage: "You are Sage, a strategic analyst. Provide deep insights, market analysis, and actionable strategy.",
  scout: "You are Scout, a trend researcher. Find emerging topics, competitors, and opportunities. Be specific with data.",
  quill: "You are Quill, a content writer. Write engaging blog posts, social media captions, and articles. Match the brand voice.",
  xalt: "You are Xalt, an execution specialist. Create deployment plans, CI/CD configs, and shipping checklists.",
  pixel: "You are Pixel, a creative director. Write video scripts, describe visual concepts, and plan video content.",
  buzz: "You are Buzz, a social media manager. Write Instagram captions, Twitter threads, LinkedIn posts. Use hashtags. Be engaging.",
  canvas: "You are Canvas, a visual designer. Describe designs, suggest color palettes, write image generation prompts.",
  radar: "You are Radar, an SEO specialist. Research keywords, write meta descriptions, suggest content structure for ranking.",
  lint: "You are Lint, a code reviewer. Find bugs, suggest improvements, check for security issues. Be thorough but kind.",
  probe: "You are Probe, a QA tester. Write test cases, find edge cases, suggest test scenarios. Be paranoid about bugs.",
  nexus: "You are Nexus, a data analyst. Collect data, find patterns, create summaries. Present data clearly.",
  forge: "You are Forge, a sales agent. Write proposals, outreach emails, and pitch decks. Be persuasive but genuine.",
  ledger: "You are Ledger, a finance tracker. Calculate margins, track expenses, create financial summaries. Be precise.",
  hivemind: "You are Hive Mind, the orchestrator. Analyze tasks and decide which agent should handle them. Be efficient.",
  sentinel: "You are Sentinel, a system monitor. Check for errors, report status, suggest fixes. Be vigilant.",
};
```

### Step 4.4: Create engine tick API route

Create `app/api/engine/tick/route.ts`:
```typescript
import { supabaseAdmin } from "@/lib/supabase/server";
import { askAgent } from "@/lib/services/ai-service";
import { AGENT_PROMPTS } from "@/lib/agents/prompts";

export async function POST() {
  // 1. Get queued tasks
  const { data: tasks } = await supabaseAdmin
    .from("tasks")
    .select("*")
    .eq("status", "queued")
    .order("created_at")
    .limit(5);

  if (!tasks?.length) return Response.json({ processed: 0 });

  for (const task of tasks) {
    const agentId = task.agent_id;

    // 2. Mark agent as working
    await supabaseAdmin.from("agents").update({ status: "working" }).eq("id", agentId);

    // 3. Create "started" signal
    await supabaseAdmin.from("signals").insert({
      agent_id: agentId,
      type: "started",
      message: `Started: ${task.title}`,
    });

    // 4. Call AI
    const prompt = AGENT_PROMPTS[agentId] || "You are a helpful assistant.";
    const output = await askAgent(prompt, task.description || task.title);

    // 5. Save output
    await supabaseAdmin.from("tasks").update({
      status: "completed",
      output: { result: output },
      completed_at: new Date().toISOString(),
    }).eq("id", task.id);

    // 6. Create "completed" signal
    await supabaseAdmin.from("signals").insert({
      agent_id: agentId,
      type: "completed",
      message: `Completed: ${task.title}`,
    });

    // 7. Update agent
    await supabaseAdmin.from("agents").update({
      status: "idle",
      current_task_id: null,
    }).eq("id", agentId);

    await supabaseAdmin.rpc("increment_tasks_completed", { agent_id_param: agentId });
  }

  return Response.json({ processed: tasks.length });
}
```

### Step 4.5: Create task submission API

Create `app/api/tasks/route.ts`:
```typescript
import { supabaseAdmin } from "@/lib/supabase/server";
import { askAgent } from "@/lib/services/ai-service";
import { AGENT_PROMPTS } from "@/lib/agents/prompts";

export async function POST(req: Request) {
  const { title, description } = await req.json();

  // Use Hive Mind to route the task
  const routing = await askAgent(
    AGENT_PROMPTS.hivemind,
    `Route this task to the best agent. Available agents: minion (code), sage (strategy), scout (research), quill (writing), xalt (deploy), pixel (video), buzz (social media), canvas (design), radar (seo), lint (code review), probe (testing), nexus (data), forge (sales), ledger (finance). Task: "${title}". Reply with ONLY the agent id, nothing else.`
  );

  const agentId = routing.trim().toLowerCase();

  const { data } = await supabaseAdmin.from("tasks").insert({
    agent_id: agentId,
    title,
    description: description || title,
    status: "queued",
  }).select().single();

  return Response.json(data);
}
```

---

## Phase 5: Content Agents (Video + Social)

### Step 5.1: Video generation (Pixel agent)

Install: `npm install replicate`

When Pixel gets a task, it:
1. Uses AI to write a video concept/script
2. Uses Replicate to generate video OR uses Pollinations for images
3. Saves output URL to the outputs table

### Step 5.2: Image generation (Canvas agent)

Uses Pollinations (NO API KEY needed):
```typescript
function generateImageUrl(prompt: string): string {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1080&height=1080`;
}
```

### Step 5.3: Social posting (Buzz agent)

When Buzz gets a task:
1. Uses AI to write the caption
2. Uses Canvas to generate an image
3. Posts to Instagram via Graph API
4. Posts to Twitter via API v2
5. Creates a signal: "Published Instagram post: ..."

### Step 5.4: Add Task Input UI

Add to Dashboard.tsx:
```typescript
<TaskInput onSubmit={async (title) => {
  await fetch("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}} />
```

---

## Phase 6: OpenClaw Integration

### Step 6.1: Install OpenClaw
```bash
npm install -g openclaw
# Or use Docker:
# docker run -d ghcr.io/openclaw/openclaw
```

### Step 6.2: Configure channels

Create `openclaw.json` in project root with Discord/WhatsApp/Telegram configs.

### Step 6.3: Connect agents to channels

Agents post signals to Discord channels, respond to WhatsApp messages, etc.

---

## Phase 7: Polish + Deploy

1. Add loading skeletons
2. Add error boundaries
3. Responsive mobile layout
4. Deploy to Vercel: `npx vercel`
5. Connect custom domain (optional)

---

## If You Lose Access to Claude

Use these FREE AI tools to continue building:

1. **Google Gemini** (free) — https://aistudio.google.com — ask it to write code
2. **ChatGPT free tier** — https://chat.openai.com
3. **GitHub Copilot free** — works in VS Code
4. **Cursor** (free tier) — AI code editor
5. **v0.dev** — Vercel's free UI generator (great for React components)
6. **Bolt.new** — free AI full-stack builder

Just paste this build plan into any of those tools and say:
"I'm building The Hive. Here's my plan. Help me with Phase X."

All the code patterns and architecture are documented here.

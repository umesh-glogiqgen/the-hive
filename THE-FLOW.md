# THE HIVE - COMPLETE FLOW (NO FAKE DATA)

## 🎯 HOW IT ACTUALLY WORKS

```
┌─────────────────────────────────────────────────────────────┐
│                      THE COMPLETE FLOW                       │
└─────────────────────────────────────────────────────────────┘

1. ENGINE RUNS (Every 30 minutes)
   ↓
2. AGENTS EXECUTE (One by one, in order)
   ↓
3. REAL OUTPUTS CREATED
   ↓
4. SAVED TO SUPABASE
   ↓
5. APPEARS ON /pipeline AUTOMATICALLY
   ↓
6. POSTED TO TELEGRAM (if applicable)
```

---

## 🤖 THE 7 AGENTS - WHAT THEY DO

### CONTENT TEAM

#### 1. Scout 🔍
**Input:** None
**Action:**
- Scrapes Google News RSS for "AI automation"
- Calls RemoteOK API for freelance jobs
- Analyzes trending topics

**Output:**
- Saved to `agent_outputs` table
- Type: `analysis`
- Contains: Market data, job listings

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content
) VALUES (
  'scout', 'Scout', 'analysis',
  'AI Automation Trends - Feb 16, 2026',
  'Found 15 trending topics and 8 new job listings',
  {...data}
);
```

---

#### 2. Quill ✍️
**Input:** Scout's analysis
**Action:**
- Reads Scout's findings from database
- Calls Groq AI API to write blog post
- Posts to Telegram via Bot API

**Output:**
- Saved to `agent_outputs` table
- Type: `content`
- Contains: Blog post text
- URL: Telegram message link

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content, url
) VALUES (
  'quill', 'Quill', 'content',
  '7 AI Automation Tools Taking Over 2026',
  'A deep dive into the hottest AI automation trends',
  'Full blog post text here...',
  'https://t.me/your_channel/123'
);
```

**Telegram:**
```
🤖 New Post by Quill

7 AI Automation Tools Taking Over 2026

[Full post text...]

#AI #Automation #ThehiveApp
```

---

#### 3. Canvas 🎨
**Input:** Quill's post title
**Action:**
- Takes post title
- Calls Pollinations.ai API
- Generates featured image
- Uploads to Supabase Storage
- Posts image to Telegram

**Output:**
- Saved to `agent_outputs` table
- Type: `image`
- Contains: Image metadata
- URL: Supabase Storage URL

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content, url
) VALUES (
  'canvas', 'Canvas', 'image',
  'Featured: AI Automation Tools',
  'Cover image for latest blog post',
  {...metadata},
  'https://your-project.supabase.co/storage/v1/object/public/images/xxx.png'
);
```

---

### DEV TEAM

#### 4. Spark ⚡
**Input:** Scout's market data
**Action:**
- Analyzes problems found
- Calls Groq AI to generate product ideas
- Creates feature specifications

**Output:**
- Saved to `agent_outputs` table
- Type: `analysis`
- Contains: Product concept + features

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content
) VALUES (
  'spark', 'Spark', 'analysis',
  'Product Idea: AI Task Router',
  'Auto-routes customer requests to right AI agent',
  {...spec}
);
```

---

#### 5. Minion 💼
**Input:** Spark's product spec
**Action:**
- Reads product spec
- Calls Groq AI to generate code
- Creates React components
- Saves code to database

**Output:**
- Saved to `agent_outputs` table
- Type: `code`
- Contains: React component code
- URL: GitHub Gist (optional)

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content
) VALUES (
  'minion', 'Minion', 'code',
  'TaskRouter Component',
  'React component for AI task routing',
  'export default function TaskRouter() { ... }'
);
```

---

### BUSINESS TEAM

#### 6. Forge ⚒️
**Input:** All agent outputs
**Action:**
- Reads all outputs from database
- Calls Groq AI to analyze metrics
- Calculates productivity, costs, value

**Output:**
- Saved to `agent_outputs` table
- Type: `analysis`
- Contains: Business metrics

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content
) VALUES (
  'forge', 'Forge', 'analysis',
  'Daily Metrics - Feb 16, 2026',
  '7 outputs created, $2.40 AI cost, 5 posts published',
  {...metrics}
);
```

---

#### 7. Hunter 🎯
**Input:** None (searches externally)
**Action:**
- Calls RemoteOK API
- Finds new AI/development jobs
- Calls Groq AI to generate proposals
- Posts to Telegram

**Output:**
- Saved to `agent_outputs` table
- Type: `job`
- Contains: Job details + AI proposal
- URL: Job listing URL

**SQL:**
```sql
INSERT INTO agent_outputs (
  agent_id, agent_name, type, title, description, content, url
) VALUES (
  'hunter', 'Hunter', 'job',
  'Senior AI Engineer @ TechCorp',
  'Remote • $120k-180k • Found on RemoteOK',
  {job_details, ai_proposal},
  'https://remoteok.com/remote-jobs/123456'
);
```

**Telegram:**
```
🎯 New Job Alert from Hunter

Senior AI Engineer @ TechCorp
💰 $120k-180k • 🌍 Remote

[Job description...]

🤖 AI-Generated Proposal:
[Proposal text...]

Apply: https://remoteok.com/remote-jobs/123456
```

---

## 🗄️ DATABASE STRUCTURE

### Table: `agent_outputs`
```sql
CREATE TABLE agent_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,           -- 'scout', 'quill', etc.
  agent_name TEXT NOT NULL,         -- 'Scout', 'Quill', etc.
  type TEXT NOT NULL,               -- 'content', 'image', 'code', 'job', 'analysis'
  title TEXT NOT NULL,
  description TEXT,
  content JSONB DEFAULT '{}',       -- Full content/data
  url TEXT,                          -- External URL if applicable
  status TEXT DEFAULT 'published',  -- 'draft', 'published'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast queries
CREATE INDEX idx_agent_outputs_created ON agent_outputs(created_at DESC);
CREATE INDEX idx_agent_outputs_type ON agent_outputs(type);
CREATE INDEX idx_agent_outputs_agent ON agent_outputs(agent_id);

-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE agent_outputs;
```

---

## 🔄 THE ENGINE

### File: `app/api/engine/run/route.ts`

```typescript
export async function POST() {
  // 1. Run Scout (scrape data)
  const scoutData = await runScout()
  await saveOutput(scoutData)

  // 2. Run Quill (write content)
  const quillData = await runQuill(scoutData)
  await saveOutput(quillData)
  await postToTelegram(quillData)

  // 3. Run Canvas (generate image)
  const canvasData = await runCanvas(quillData.title)
  await saveOutput(canvasData)

  // 4. Run Spark (ideate product)
  const sparkData = await runSpark(scoutData)
  await saveOutput(sparkData)

  // 5. Run Minion (generate code)
  const minionData = await runMinion(sparkData)
  await saveOutput(minionData)

  // 6. Run Forge (analyze metrics)
  const forgeData = await runForge()
  await saveOutput(forgeData)

  // 7. Run Hunter (find jobs)
  const hunterData = await runHunter()
  await saveOutput(hunterData)
  await postToTelegram(hunterData)

  return { success: true, outputs: 7 }
}
```

---

## 📱 USER EXPERIENCE

### 1. User visits `/live`
- Sees "No outputs yet"
- Clicks "▶ Start Agents"
- Calls `/api/engine/run`
- Agents start working

### 2. While engine runs
- `/live` shows agent status updates
- Activity feed shows real-time actions
- Stats count up

### 3. When agents finish
- Visit `/pipeline`
- See all real outputs:
  - ✍️ 1 Content (Quill's post)
  - 🎨 1 Image (Canvas's graphic)
  - 💻 1 Code (Minion's component)
  - 🎯 1 Job (Hunter's listing)
  - 📈 3 Analysis (Scout, Spark, Forge)

### 4. Check Telegram
- New message from Quill (blog post)
- New message from Hunter (job alert)
- Images attached

---

## 🎯 WHAT YOU SEE

### On `/pipeline`:
```
┌─────────────────────────────────────────┐
│ 📊 Real Agent Outputs                    │
│                                          │
│ What Agents Built                        │
│ Everything our AI agents create appears  │
│ here automatically. Real work, real      │
│ outputs.                                 │
│                                          │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐   │
│ │✍️ 1│ │🎨 1│ │💻 1│ │🎯 1│ │📈 3│   │
│ └────┘ └────┘ └────┘ └────┘ └────┘   │
│                                          │
│ [All] [Content] [Images] [Code] [Jobs]  │
│                                          │
│ ┌─────────────┐ ┌─────────────┐        │
│ │ ✍️ CONTENT  │ │ 🎨 IMAGE    │        │
│ │             │ │             │        │
│ │ 7 AI Auto...│ │ Featured... │        │
│ │ by Quill    │ │ by Canvas   │        │
│ │ [View]      │ │ [View]      │        │
│ └─────────────┘ └─────────────┘        │
└─────────────────────────────────────────┘
```

### On Telegram:
```
🤖 The Hive Bot

✍️ New Post by Quill
7 AI Automation Tools Taking Over 2026
[Full post...]

🎯 New Job by Hunter
Senior AI Engineer @ TechCorp
$120k-180k • Remote
[Apply link]
```

---

## ✅ NO FAKE DATA

**Everything is REAL:**
- ✅ Scout scrapes real websites
- ✅ Quill writes with real AI
- ✅ Canvas generates real images
- ✅ Spark analyzes real data
- ✅ Minion generates real code
- ✅ Forge calculates real metrics
- ✅ Hunter finds real jobs

**All outputs:**
- ✅ Saved to Supabase (persistent)
- ✅ Appear on `/pipeline` automatically
- ✅ Posted to Telegram (real notifications)
- ✅ Timestamped and tracked

---

## 🚀 TO RUN IT

```bash
# 1. Start dev server
pnpm dev

# 2. Visit /live
http://localhost:3000/live

# 3. Click "Start Agents"
# → Calls /api/engine/run
# → Agents execute
# → Outputs created

# 4. Visit /pipeline
http://localhost:3000/pipeline
# → See all real outputs

# 5. Check Telegram
# → See posts from Quill & Hunter
```

---

## 📊 METRICS

After 1 run:
- 7 outputs created
- 2 posted to Telegram
- All saved to database
- All visible on /pipeline

After 1 day (48 runs):
- ~336 outputs
- ~96 Telegram posts
- All searchable
- All tracked

---

This is **THE REAL FLOW**. No fake data, no mock content. Everything agents create is real and persistent!

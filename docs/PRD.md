# The Hive — Product Requirements Document (PRD)

> An autonomous AI company where 15+ agents research, build, write, and ship — with zero human input. Every decision visible. Every output real.

---

## 1. Vision

Build a **live web dashboard** that runs an AI company. Multiple AI agents work in teams (Content, Dev, Research, Business, Ops). Users watch agents work in real-time, give tasks, and see results. Agents communicate across WhatsApp, Discord, Telegram via OpenClaw.

**One-liner:** "An AI company that runs itself — you just watch."

---

## 2. Target Users

1. **Builders** — developers who want AI agents doing work for them
2. **Creators** — people who want auto-generated content (videos, posts, blogs)
3. **Entrepreneurs** — people who want an AI team running their business tasks
4. **Spectators** — people who just want to watch AI agents work (entertainment/demo)

---

## 3. Core Features

### 3.1 Live Dashboard
- Dark theme, glassmorphism UI
- Real-time agent status (Idle / Working / Thinking / Blocked)
- Signal feed — live log of everything agents do
- Stats bar — agents count, active count, signals today, tasks done
- Team view — agents grouped by division (Content, Dev, Research, Business, Ops)

### 3.2 Agent System (15+ Agents in 5 Divisions)

**CONTENT TEAM — creates and publishes content**

| Agent | Name | Job |
|-------|------|-----|
| Video Creator | Pixel | Generate videos from text prompts, edit clips |
| Writer | Quill | Blog posts, articles, scripts, ad copy |
| Social Manager | Buzz | Post to Instagram, Twitter/X, LinkedIn, schedule content |
| Designer | Canvas | Thumbnails, banners, social media graphics |
| SEO Specialist | Radar | Keyword research, meta tags, sitemap, SEO audits |

**DEV TEAM — builds software**

| Agent | Name | Job |
|-------|------|-----|
| Code Builder | Minion | Write code, build features, implement designs |
| Code Reviewer | Lint | Review PRs, find bugs, suggest improvements |
| Deployer | Xalt | Push to production, configure CI/CD, DNS |
| Tester | Probe | Write and run tests, find edge cases |

**RESEARCH TEAM — gathers intelligence**

| Agent | Name | Job |
|-------|------|-----|
| Trend Scout | Scout | Find trending topics, monitor competitors |
| Strategy Analyst | Sage | Deep analysis, market research, strategy docs |
| Data Collector | Nexus | Scrape data, build datasets, create charts |

**BUSINESS TEAM — revenue and growth**

| Agent | Name | Job |
|-------|------|-----|
| Sales Agent | Forge | Write proposals, outreach emails, client comms |
| Finance Tracker | Ledger | Track revenue, expenses, generate reports |

**OPERATIONS — keeps everything running**

| Agent | Name | Job |
|-------|------|-----|
| Orchestrator | Hive Mind | Assigns tasks to agents, manages priorities |
| System Monitor | Sentinel | Health checks, error tracking, uptime monitoring |

### 3.3 Task System
- Users type: "Give the company a task..."
- Hive Mind auto-routes to the right agent/team
- Tasks show status: Queued → In Progress → Completed / Failed
- Each task produces visible output (content, code, report, etc.)

### 3.4 Signal Feed
- Real-time scrolling log of all agent activity
- Color-coded by agent
- Shows: "Scout found trending topic: AI agents in 2026"
- Auto-updates via Supabase Realtime

### 3.5 Multi-Channel Communication (OpenClaw)
- Agents can message via WhatsApp, Discord, Telegram, Slack
- Get task notifications on your phone
- Discord server where agents post their work
- 565+ community skills available

### 3.6 Output Gallery
- All agent outputs stored and viewable
- Videos, images, blog posts, code, reports
- Downloadable and shareable

---

## 4. Tech Stack (100% FREE)

See: docs/FREE-TOOLS.md for complete list

**Summary:**
- Frontend: Next.js + TypeScript + Tailwind CSS (free)
- Database: Supabase free tier (50K rows, 500MB, realtime)
- AI Brain: Free LLMs (Gemini free, Groq free, local Ollama)
- Video: Replicate free tier + FFmpeg
- Images: Replicate SDXL free tier
- Social: Instagram Graph API, Twitter API (free tier)
- Hosting: Vercel free tier
- Messaging: OpenClaw (open source, self-hosted)
- Search: Brave Search API (free tier)

---

## 5. Voice Commands (User → Agents)

Users can SPEAK tasks instead of typing. Uses Web Speech API (free, built into browser).

**How it works:**
1. User clicks mic button or says "Hey Hive"
2. Browser captures speech → converts to text (Web Speech API, no API key needed)
3. Text gets sent as a task to Hive Mind
4. Hive Mind routes to the right agent
5. User sees agent working in real-time

**NOT voice for bots** — this is voice INPUT from the human user only.

---

## 6. Client Project Workflow

When a client project comes in (e.g., "Build an application for client X"):

```
User says/types: "We have a new client project — build a restaurant booking app"
     ↓
Hive Mind creates a PROJECT (not just a task)
     ↓
ALL relevant agents activate and know their role:
  - Sage: asks clarifying questions (features? budget? timeline?)
  - Canvas: asks about colors, fonts, design style
  - Scout: researches competitor restaurant apps
  - Minion: plans the tech architecture
  - Radar: plans SEO strategy
     ↓
Agents produce outputs:
  - Sage → project brief document
  - Canvas → design mockups / style guide
  - Scout → competitor analysis report
  - Minion → codebase with features
  - Xalt → deployed to Vercel
  - Buzz → social media announcement
```

---

## 7. Auto-Design System (Regular Website Content)

Agents automatically generate and post new designs to the website:

- **Canvas** creates fresh designs (different styles, color schemes, layouts)
- **Pixel** adds motion graphics / animations
- **Buzz** posts to website gallery + social media
- **Runs on schedule** — new designs daily/weekly (via cron)

Design styles rotate: minimalist, bold, retro, glassmorphism, brutalist, etc.

---

## 8. Non-Goals (v1)

- NOT a mobile app (web only)
- NOT multi-tenant (single user/company)
- NOT real payment processing (track revenue manually)

---

## 6. Success Metrics

- Dashboard loads with all 15+ agents visible
- Signal feed updates in real-time
- User can submit a task and watch an agent complete it
- At least 1 agent can generate + post content to Instagram
- At least 1 agent can write and save a blog post
- All outputs visible in the dashboard

---

## 7. Competitors

| Product | What it does | Our advantage |
|---------|-------------|---------------|
| StepSketch | Single tool (photo → guide cards) | We have 15+ agents doing everything |
| AutoGPT | General autonomous AI | We have a beautiful live dashboard + team structure |
| CrewAI | Multi-agent framework | We have real UI + real integrations (Instagram, Discord) |
| ChatDev | AI software company sim | We do content + dev + business, not just code |

---

## 8. Timeline

| Phase | What | Time |
|-------|------|------|
| Phase 1 | Dashboard UI + mock data (DONE) | Day 1 |
| Phase 2 | Supabase + real-time | Day 2 |
| Phase 3 | Free AI engine (Gemini/Groq) | Day 3-4 |
| Phase 4 | Content agents (video, images, social posting) | Day 5-7 |
| Phase 5 | Dev agents (code building, deploying) | Day 8-10 |
| Phase 6 | OpenClaw multi-channel | Day 11-14 |
| Phase 7 | Polish + launch | Day 15 |

# The Hive — FULL VISION (Updated)

> One microphone. 20+ agents. They build, post, apply, deploy — automatically.
> You speak when you want. They work when you don't.

---

## The 4 Big Things

### 1. POST EVERYWHERE — All Social Media, All The Time

Agents create content and post to EVERY platform — not just one.

**Platforms:**

| Platform | What Gets Posted | API / Method |
|----------|-----------------|-------------|
| **Instagram** | Photos, Reels, Carousels, Stories | Instagram Graph API (free) |
| **X / Twitter** | Tweets, Threads, Images | X API v2 (free: 1,500 tweets/month) |
| **Facebook** | Posts, Photos, Videos | Facebook Graph API (free) |
| **YouTube** | Videos, Shorts | YouTube Data API v3 (free: 10,000 units/day) |
| **LinkedIn** | Articles, Posts, Images | LinkedIn API (free) |
| **TikTok** | Videos, Shorts | TikTok Content Posting API (free) |
| **Pinterest** | Pins, Boards | Pinterest API (free) |
| **Threads** | Text posts, Images | Threads API (free) |
| **Reddit** | Posts, Comments | Reddit API (free: 100 req/min) |

**How it works:**

```
Canvas creates an image
     ↓
Quill writes captions (different length for each platform)
     ↓
Pixel creates video version (for YouTube, TikTok, Reels)
     ↓
Buzz posts to ALL platforms at once:
  → Instagram: image + caption + hashtags
  → X: short tweet + image
  → Facebook: post + image
  → YouTube: video + title + description
  → LinkedIn: professional version
  → TikTok: short video
  → Pinterest: pin + board
  → Threads: text post
  → Reddit: post in relevant subreddit
```

**Schedule:** Buzz auto-posts daily — even if you say nothing. Different content, different styles, rotating.

---

### 2. BUILD REAL PROJECTS — Automatically, Not Just When Asked

Agents build REAL working websites and apps. Two modes:

**Mode A: You Give a Task (Voice Command)**
```
YOU: "Build a weather app"
  → Minion builds it
  → Lint reviews it
  → Probe tests it
  → Xalt deploys it to Vercel
  → Result: live URL like weather-app.vercel.app
  → Gets added to The Hive website as a portfolio piece
```

**Mode B: AUTOPILOT — Agents Find Problems & Build Solutions Themselves**
```
NO INPUT FROM YOU. Agents work on their own:

Scout: "I found that people need a Pomodoro timer with AI suggestions"
Sage:  "Good idea. Here's the spec: features, design, stack"
Canvas: "I designed the UI — minimalist, dark mode, smooth animations"
Minion: "I built it — React + Tailwind + animations"
Probe:  "All 12 tests passing"
Xalt:   "Deployed → pomodoro-ai.vercel.app"
Buzz:   "Posted on all socials: Check out our new AI Pomodoro timer!"

→ Link added to The Hive portfolio automatically
```

**What they build automatically:**
- Solve real-world problems (productivity tools, calculators, dashboards)
- Animation websites (scroll animations, 3D, parallax, creative coding)
- Portfolio sites (different styles every time)
- Landing pages (glassmorphism, brutalist, minimalist, retro)
- Small SaaS tools (free, useful, shareable)
- Developer tools (color pickers, regex testers, JSON formatters)

**The Hive Website shows all projects as a portfolio:**
```
THE HIVE — Our Work
┌────────────────┐ ┌────────────────┐ ┌────────────────┐
│ Weather App    │ │ AI Pomodoro    │ │ Portfolio Gen  │
│ [Live Demo →]  │ │ [Live Demo →]  │ │ [Live Demo →]  │
│ Built by Minion│ │ Built by Minion│ │ Built by Minion│
│ 2 days ago     │ │ 5 days ago     │ │ 1 week ago     │
└────────────────┘ └────────────────┘ └────────────────┘
```

---

### 3. AUTO JOB APPLYING — Agents Find & Apply for Work

New agents that find freelance gigs, remote jobs, and client work — then apply automatically.

**How it works:**

```
Scout: searches job boards every few hours
  → Upwork, Freelancer, Fiverr, LinkedIn Jobs, Indeed, RemoteOK, WeWorkRemotely
  → Filters: "web development", "AI", "React", "content creation"
     ↓
Sage: evaluates each opportunity
  → "This Upwork gig pays $500 for a landing page — we can do this in 2 hours"
  → "This LinkedIn job wants a full-time dev — skip, we're a company not an employee"
     ↓
Forge: writes the proposal / cover letter / application
  → Customized for each gig
  → Includes our portfolio links (from projects we built)
  → Professional tone, highlights relevant experience
     ↓
Result: application submitted
  → Signal: "Forge applied to 'Build a restaurant website' on Upwork — $800 budget"
  → You see it on dashboard
  → If client responds, Forge handles initial conversation
```

**Job boards scanned:**

| Platform | Type | Method |
|----------|------|--------|
| **Upwork** | Freelance gigs | Upwork API / web scraping |
| **Freelancer** | Freelance gigs | Freelancer API |
| **Fiverr** | Service requests | Web scraping |
| **LinkedIn Jobs** | Jobs + freelance | LinkedIn API |
| **Indeed** | Job listings | Indeed API |
| **RemoteOK** | Remote jobs | RSS feed (free) |
| **WeWorkRemotely** | Remote jobs | RSS feed (free) |
| **AngelList/Wellfound** | Startup jobs | Web scraping |
| **GitHub Jobs** | Dev jobs | API |
| **Hacker News** | "Who's Hiring" | Scraping monthly thread |

**You control it:**
- "Apply only to gigs over $500"
- "Focus on React and Next.js projects"
- "Don't apply to anything, just show me opportunities"
- Or say nothing — agents decide on their own

---

### 4. GLOBAL VOICE CONTROL — One Mic Rules Everything

**How it works:**

```
┌─────────────────────────────────────────────┐
│  THE HIVE          [LIVE ●]    [🎤 VOICE]   │
│                                              │
│  "Build a portfolio site with animations"    │
│  ─────────────────────────────────────       │
│  Hive Mind: Routing to Minion + Canvas...    │
└─────────────────────────────────────────────┘
```

**Three voice modes:**

| Mode | How It Works |
|------|-------------|
| **Push to Talk** | Click mic → speak → release. Task sent. |
| **Hands-Free** | Say "Hey Hive" → it starts listening → speak → auto-sends after pause |
| **Always On** | Mic stays hot. Everything you say gets processed. (optional, you choose) |

**Voice commands examples:**
```
"Hey Hive, build a calculator app"
  → Hive Mind → Minion builds it → Xalt deploys it

"Post our latest project on all socials"
  → Hive Mind → Buzz posts everywhere

"What jobs are available this week?"
  → Hive Mind → Scout shows recent opportunities

"Apply to that Upwork gig for the restaurant site"
  → Hive Mind → Forge writes and sends proposal

"Stop everything"
  → All agents pause

"Show me what Quill wrote today"
  → Dashboard scrolls to Quill's outputs

"Build something cool"
  → Agents decide what to build on their own
```

**When you DON'T speak — autopilot kicks in:**
```
No voice input for 30 minutes?
  → Hive Mind: "Boss is away. Let's keep working."
  → Scout finds trending topics
  → Quill writes content
  → Canvas creates designs
  → Buzz posts to socials
  → Scout checks for new job opportunities
  → Forge applies to good matches
  → Minion picks a real-world problem and builds a solution
```

---

## Updated Agent Roster (21 agents)

### NEW agents to add:

| # | Agent | Name | Team | What They Do |
|---|-------|------|------|-------------|
| 17 | Job Hunter | **Hunter** | business | Scans job boards (Upwork, Freelancer, LinkedIn), finds opportunities, filters by criteria |
| 18 | Portfolio Manager | **Showcase** | content | Manages the portfolio page, adds new projects, takes screenshots, writes descriptions |
| 19 | Scheduler | **Tempo** | ops | Schedules social posts, manages content calendar, triggers auto-posting |
| 20 | Auto-Builder | **Spark** | dev | Picks real-world problems and builds solutions WITHOUT being asked |

### Full Updated Roster:

**CONTENT TEAM (6)**
1. Pixel — Video Creator
2. Quill — Writer
3. Buzz — Social Manager (ALL platforms)
4. Canvas — Designer
5. Radar — SEO Specialist
6. **Showcase** — Portfolio Manager (NEW)

**DEV TEAM (5)**
7. Minion — Code Builder
8. Lint — Code Reviewer
9. Xalt — Deployer
10. Probe — Tester
11. **Spark** — Auto-Builder (NEW)

**RESEARCH TEAM (3)**
12. Scout — Trend Scout + Job Board Scanner
13. Sage — Strategy Analyst
14. Nexus — Data Collector

**BUSINESS TEAM (3)**
15. Forge — Sales Agent + Proposal Writer
16. Ledger — Finance Tracker
17. **Hunter** — Job Hunter (NEW)

**OPERATIONS (3)**
18. Hive Mind — Orchestrator
19. Sentinel — System Monitor
20. **Tempo** — Scheduler (NEW)

---

## The Two Modes

### Mode 1: VOICE CONTROL (you're there)
```
You speak → agents listen → agents execute → you watch
```

### Mode 2: AUTOPILOT (you're away)
```
Agents decide → agents build → agents post → agents apply for jobs
You come back → see everything they did in the signal feed
```

---

## What This Looks Like When Done

```
Monday morning, you open The Hive dashboard:

SIGNAL FEED:
  Buzz:    "Posted 3 Instagram reels overnight"
  Buzz:    "Posted LinkedIn article: 'AI in 2026'"
  Buzz:    "Scheduled 5 TikTok videos for this week"
  Spark:   "Built a markdown editor app → deployed to md-editor.vercel.app"
  Showcase: "Added markdown editor to portfolio page"
  Hunter:  "Found 12 new Upwork gigs matching our skills"
  Forge:   "Applied to 4 gigs: restaurant site ($800), dashboard ($1200), landing page ($400), API ($600)"
  Forge:   "Client replied on restaurant site gig — sent follow-up"
  Scout:   "Trending: AI-powered form builders — recommend we build one"
  Quill:   "Wrote blog post: 'How We Built 3 Apps This Week Without Writing Code'"
  Canvas:  "Created 12 new social media graphics in brutalist style"
  Sentinel: "All 21 agents operational. 47 tasks completed overnight."

YOU: *sips coffee*
YOU: "Hey Hive, build that AI form builder Scout mentioned"
HIVE MIND: "On it. Routing to Sage for planning, then Minion + Canvas for build."
```

---

## Social Media Posting Schedule (Autopilot)

| Time | Platform | Content | Agent |
|------|----------|---------|-------|
| 8:00 AM | Instagram | Design of the day | Canvas + Buzz |
| 9:00 AM | X/Twitter | Quick tip or insight | Quill + Buzz |
| 10:00 AM | LinkedIn | Professional article | Quill + Buzz |
| 12:00 PM | TikTok | Short tutorial video | Pixel + Buzz |
| 2:00 PM | YouTube | Full tutorial/demo | Pixel + Buzz |
| 4:00 PM | Pinterest | Design pin | Canvas + Buzz |
| 6:00 PM | Facebook | Project showcase | Showcase + Buzz |
| 8:00 PM | Threads | Thought/opinion | Quill + Buzz |
| 10:00 PM | Reddit | Useful tool post | Quill + Buzz |

**Tempo** manages this calendar. Buzz executes the posts.

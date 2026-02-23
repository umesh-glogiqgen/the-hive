# Repos + Correct Structure Plan

> What we have, what’s missing, how many repos, and how to build it correctly (no loops, proper UI).

---

## 1. The 14-Agent 24/7 Repo You Mentioned: Auto-Company (MaxMiksa)

**Repo:** [MaxMiksa/Auto-Company](https://github.com/MaxMiksa/Auto-Company) — “An auto-company works for 24/7 on your own PC”

### How it works
- **14 agents** (CEO, CTO, Inversion, Product/UI/Interaction, Full-Stack, QA, DevOps, Marketing, Ops, Sales, CFO, Research).
- **24/7:** Daemon (launchd on macOS, systemd in WSL on Windows) runs a **single loop script** (`scripts/core/auto-loop.sh`).
- **One shared state:** `memories/consensus.md` — read at start of cycle, updated at end. No database.
- **Each cycle:** LLM (Codex CLI / Claude Code) reads PROMPT.md + consensus → forms 3–5 agent “squad” → executes (research/code/deploy/marketing) → writes back to consensus → sleep → repeat.
- **Dashboard:** Local web dashboard (Windows: `dashboard-win.ps1`); no public live UI.
- **Guardrails:** In CLAUDE.md (no delete repos, no force push, etc.).

### What they have that we can learn
| Thing | Auto-Company | The Hive |
|-------|--------------|----------|
| **24/7 trigger** | Daemon on your PC (launchd/systemd) | Vercel cron 1×/day; need external cron or OpenClaw |
| **Single loop** | One script, one consensus file | Many routes (content, business, dev…) — can feel “in loop” if not orchestrated |
| **State** | One file (consensus.md) | Supabase (agents, tasks, signals) — we are stronger here |
| **Agents** | 14 expert personas | 21+ (more coverage) |
| **UI** | Local dashboard only | We have /live, /company, 3D-ready — we are stronger |
| **Skills** | 30+ skills in .claude/skills | We have skills/ folder + lib/services |

### What we have that they don’t
- **Public live UI** (/live, realtime agents + signals).
- **Database** (Supabase) — tasks, history, not just one file.
- **More agents** and **more pipelines** (content, business, dev, research, ops).
- **Video/4D** (Studio, VerseCrafter).
- **Social posting** (Telegram, Bluesky, etc.) and **job hunting** (Hunter, Forge) built in.

**Conclusion:** We are not behind. We need (1) one clear 24/7 trigger (cron + OpenClaw), (2) one clear “consensus” or master flow so it doesn’t feel “in loop,” and (3) stable UI and code paths.

---

## 2. How Many Repos Do We Have?

### Inside `_repos/` (from README): **52 repos**

Grouped by layer:

- **AI / agents:** airllm, nanobot, openwhale, AI-Researcher, deepresearch-datagen-cli, production-agentic-rag-course, Hands-On-LLM, **Auto-Company** (listed but may not be cloned), openwhale
- **Voice / face:** amica, voice-chat, awesome-rtc, picoclaw, picobot
- **OS:** arozos, Aurora-OS.js, Pake, portal
- **Video / 3D:** VerseCrafter, vibecraft, videoeditor, threejs-skills, restreamer, social_stream
- **Social:** go-whatsapp-web-multidevice, agenticSeek, awesome-n8n-templates, seo-checklist
- **Builder:** ralph, napkins, skill-compose, it-tools, codemap, gradwork
- **Monitoring / ops:** statusnook, Cronicle, openlit, gilfoyle
- **Memory:** Memori, claude-brain
- **Security / OSINT:** sherlock, CLOAK, Dark-Web-Osint-Tools-, camofox-browser, parchi
- **Skills / knowledge:** awesome-agent-skills, awesome-ai-system-prompts, antigravity-awesome-skills, skill-compose, awesome-nano-banana-pro-prompts, Awesome-AI-Agents, Awesome-AI-Market-Maps
- **Agent frameworks:** Auto-Company, WebRL, openwhale

(Some names appear in more than one layer.)

### At ship-faster root (not inside _repos)

- **the-hive** — main app (our “company”)
- **skills** — 33 agent skills
- **templates** — 7 example projects
- **snippets** — product-starter reference
- **activepieces** — automation
- **hexstrike-ai** — AI pentest
- **n8n-workflows** — n8n workflows
- **openagi** — agent framework
- **pentagi** — pentest frontend/backend
- **rowboat** — rowboat
- **tinyclaw** — 24/7 bot (Telegram/Discord)
- **uAgents** — Python agents
- **FigmaToCode** — Figma → code
- **OpenVoice** — voice
- **PentestGPT** — pentest tool

**Total “repos / major folders”:** ~52 (_repos) + ~15 (root) ≈ **65–70** (counting unique names; some overlap).

---

## 3. What’s Missing in the Company (and in Us)

### A. In the product (“company”)

| Missing | What to do |
|---------|------------|
| **Dev + Ops in master cron** | Add `/api/cron/dev` and `/api/cron/ops` to `master/route.ts` so they run daily. |
| **24/7 trigger** | Vercel = 1 cron/day. Add external cron (e.g. cron-job.org) or OpenClaw to hit master (or autopilot) every 6h. |
| **Single “consensus” view** | One place (e.g. `/live` or a “today’s plan” from DB) that shows: what ran, what’s next, last outcome. Stops “in loop” feeling. |
| **Clear workflow (no loop confusion)** | Document: “Master cron → content, business, dev, research, ops. Each writes to Supabase. /live shows state.” No hidden loops. |
| **Error handling / circuit breaker** | Engine and crons should catch failures, log, and optionally Telegram. Avoid silent retries that look like “stuck in loop.” |
| **Security team as product** | Use hexstrike-ai, pentagi, PentestGPT, amass from repos → one “Security” pipeline (recon + report) and one landing page. |

### B. In code quality (“perfect working code”)

| Issue | Fix |
|-------|-----|
| **“In loop”** | Ensure each cron route and autopilot step has a clear exit: “step N of M” or “complete” or “pending_approval.” No unbounded retries. |
| **Duplicate or dead code** | One pass: remove unused routes, merge duplicate logic into shared services. |
| **Env-dependent failures** | Each pipeline should check required env (e.g. GROQ, Supabase, Telegram) and return clear error, not 500. |
| **Idempotency** | Content/business cron: same run twice shouldn’t double-post; use “last run” or idempotency key where it matters. |

### C. In UI (“correct UI”)

| Missing | What to do |
|---------|------------|
| **One “control room”** | Single page: “Last runs” (content, business, dev, ops) + “Next run” + link to /live. |
| **3D / show** | Use _repos: **vibecraft** (3D agents), **threejs-skills**, **VerseCrafter** (already in use) — one 3D lobby showing agents + live feed. |
| **Video editors** | We have **videoeditor** and **VerseCrafter** in _repos; Studio already uses VerseCrafter. Add “auto-clips” from agent outputs if needed. |
| **Public status** | Use **statusnook** (_repos) for public “Systems operational” page. |

---

## 4. Correct Structure (No Loop Confusion)

### High-level

```
┌─────────────────────────────────────────────────────────────────┐
│  TRIGGER (24/7)                                                  │
│  • Vercel cron 1×/day → /api/cron/master                        │
│  • External cron or OpenClaw every 6h → same or /api/engine/autopilot │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│  MASTER (orchestrator)                                           │
│  • Fires: briefing, content, outreach, followup, business,        │
│           research, buildlog, dev, ops                           │
│  • Each is one HTTP call; no waiting for all to finish          │
└─────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│ /api/cron/    │         │ /api/cron/    │         │ /api/cron/    │
│ content       │         │ business      │         │ dev           │
│ (post once)   │         │ (jobs+proposals)│        │ (Spark→Xalt)  │
└───────┬───────┘         └───────┬───────┘         └───────┬───────┘
        │                         │                         │
        ▼                         ▼                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  SUPABASE (single source of truth)                             │
│  agents | tasks | signals | outputs | prospects | revenue        │
└─────────────────────────────────────────────────────────────────┘
        │                         │                         │
        ▼                         ▼                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  UI                                                              │
│  /live (realtime) | /company (overview) | / (dashboard)         │
│  Future: 3D lobby (vibecraft + threejs-skills)                  │
└─────────────────────────────────────────────────────────────────┘
```

### “Consensus” for us (like Auto-Company’s consensus.md)

- **Option A:** A `last_run` table or columns: pipeline_id, last_run_at, last_status, last_output_summary. One row per pipeline. UI shows “Last run” per pipeline.
- **Option B:** Use **signals** as the log: “Content cron completed at …”, “Business cron completed at …”. /live already shows signals; add a “Pipeline runs” section that aggregates these.

No endless loop: each pipeline runs once per trigger, writes result, exits.

---

## 5. Repos to Use First (Build Correctly + Constantly)

From your 52 + root repos, use these in this order:

| Priority | Repo | Use for |
|----------|------|---------|
| 1 | **Cronicle** (_repos) | 24/7 scheduling (alternative to cron-job.org); run on a small VPS or PC. |
| 2 | **statusnook** (_repos) | Public “Systems operational” + incident page. |
| 3 | **vibecraft** (_repos) | 3D visualization of agents working live (for “show the company”). |
| 4 | **openlit** (_repos) | LLM observability and cost — so we see what’s called and avoid runaway loops. |
| 5 | **Memori** or **claude-brain** (_repos) | Long-term agent memory (upgrade from current memory service if needed). |
| 6 | **hexstrike-ai** (root) | Security pipeline: automated pentest/recon as a product. |
| 7 | **tinyclaw** (root) | Already integrated; 24/7 Telegram/Discord bot. |
| 8 | **go-whatsapp-web-multidevice** (_repos) | WhatsApp channel for clients. |
| 9 | **VerseCrafter** / **videoeditor** (_repos) | 4D/video (Studio already uses one); more video automation. |
| 10 | **ralph** (_repos) | Autonomous coding pipeline — compare with our dev pipeline; reuse ideas. |

**Auto-Company:** Clone it into _repos if not there; use it only as **reference** (consensus loop, guardrails, 14 personas). Do not merge code; we keep The Hive’s stack (Next.js, Supabase, our crons).

---

## 6. Action List (Correct Working Flow)

### Phase 1: No more “in loop” — clear flow
1. Add **dev** and **ops** to `app/api/cron/master/route.ts`.
2. Ensure each cron route returns JSON with `success`, `triggered`, `steps` or `summary` and exits (no infinite retries).
3. Add a **Pipeline runs** section to dashboard or /live: last run time per pipeline (from DB or from signals).

### Phase 2: 24/7
1. Add external cron (cron-job.org) → `GET /api/cron/master` 2–4×/day.
2. Or run **Cronicle** (from _repos) on a box and schedule the same URL.
3. Optional: OpenClaw webhook → `POST /api/engine/autopilot` for on-demand runs.

### Phase 3: UI and “show”
1. One **control room** page: last runs + next run + link to /live.
2. Use **vibecraft** + **threejs-skills** for 3D lobby (agents as nodes, live feed).
3. Use **statusnook** for public status page.

### Phase 4: Repos that help “build constantly”
1. **openlit** — track every AI call (cost + latency).
2. **Memori** / **claude-brain** — better agent memory.
3. **ralph** — compare with our dev pipeline; adopt any “story-driven” or handoff pattern that fits.
4. **hexstrike-ai** + **pentagi** — one Security pipeline + one “Free scan” or “Pentest report” product.

---

## 7. Summary

| Question | Answer |
|----------|--------|
| **14-agent 24/7 repo?** | Auto-Company (MaxMiksa). They use daemon + one loop + consensus.md. We use crons + Supabase + more agents and UI. |
| **How many repos?** | ~52 in _repos + ~15 at root ≈ **65–70** (unique names). |
| **What’s missing?** | Dev/ops in master cron; 24/7 trigger; single “consensus” view; clear workflow doc; error handling; Security product; one control-room UI. |
| **Correct structure?** | Trigger → Master → Pipelines (content, business, dev, research, ops) → Supabase → /live + control room. No hidden loops. |
| **Repos to use?** | Cronicle, statusnook, vibecraft, openlit, Memori, hexstrike-ai, tinyclaw, go-whatsapp, VerseCrafter/videoeditor, ralph. Auto-Company as reference only. |
| **“In loop” fix?** | Each pipeline has clear start/end and writes result; add “last run” visibility; circuit breaker / max retries in engine. |

If you want, next step can be: (1) add dev + ops to master cron and (2) add a small “last run” table or section so you always see what ran and when.

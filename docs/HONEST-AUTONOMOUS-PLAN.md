# Honest Plan: What's Working & How to Build Full Autonomous

> You said you might get lost — this doc is your map. Follow it step by step.

---

## Part 1: What Is ACTUALLY Working

I audited the codebase. Here's the honest truth.

### ✅ Working (code is there, runs if env is set)

| Component | What it does | What you need |
|-----------|--------------|---------------|
| **Content cron** | AI writes post → Pollinations image → posts to social | GROQ or GEMINI, TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID. Optional: Bluesky, Twitter, Discord |
| **AI service** | Groq → Cerebras → OpenRouter → Gemini fallback | At least 1 key (Groq free = 30 req/min) |
| **Engine / autopilot** | Routes tasks to agents, processes one step at a time | Same as above + Supabase |
| **Social post** | Posts to Telegram, Bluesky, Twitter, Discord, etc. | Each platform = its own env. Telegram is easiest |
| **Master cron** | Fires 7 pipelines at 8:00 UTC: briefing, content, outreach, followup, business, research, buildlog | Vercel cron (1/day on Hobby) |

### ⚠️ Half-working (needs setup or falls back)

| Component | Issue | Fix |
|-----------|-------|-----|
| **Business cron** | Uses Camofox (real Firefox at localhost:9377) for Upwork/Freelancer/PPH. If Camofox OFF → fallback APIs (RemoteOK, Arbeitnow) | Run Camofox OR accept fewer job sources |
| **Job search** | Same: Camofox ON = Upwork + Google + RemoteOK. OFF = RSS/API only | Run `D:/tools/camofox-browser/server.js` OR use RSS fallback |
| **Prospect hunt** | Reddit, Twitter, Google via Camofox. Fallback exists | Camofox improves quality; optional for v1 |

### ❌ NOT running on schedule

| Component | Why | Fix |
|-----------|-----|-----|
| **Dev cron** | `/api/cron/dev` exists but is NOT in master cron | Add to `app/api/cron/master/route.ts` |
| **Ops cron** | Same — not in master | Add to master |

---

## Part 2: If I Were Building This — What I'd Do

**Goal:** Be "top 1" = first working autonomous AI company that posts, hunts jobs, and proves revenue.

### Phase A: Prove ONE thing (Week 1)

1. **Pick content only.** It's the simplest.
2. **Set env:** `GROQ_API_KEY`, `GEMINI_API_KEY`, Supabase 3 keys, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_APP_URL` = your Vercel URL.
3. **Deploy** to Vercel. Master cron runs at 8 UTC.
4. **Check next day:** Did you get a Telegram post? If yes → content is autonomous. If no → check Vercel logs, fix env.
5. **Run 7 days** without touching it. If it posts every day → you have "autonomous content." That's already rare.

### Phase B: Add job hunting (Week 2)

1. **Business cron is already in master.** It calls:
   - `findProspectsWorldwide` (needs Camofox or fallback)
   - `findJobsAndGenerateProposals` (Upwork/Freelancer via Camofox, or RSS)
2. **Without Camofox:** RemoteOK RSS + Arbeitnow API still return jobs. Proposals are AI-generated, sent to Telegram. You paste and apply manually. That's "semi-autonomous."
3. **With Camofox:** Run the browser server, get Upwork/Freelancer pages. More jobs, better quality.
4. **Success =** You get Telegram: "New $500 Upwork job! [link] [proposal]." You paste, submit. One gig won = proof.

### Phase C: Add dev to master (Week 3)

1. Edit `app/api/cron/master/route.ts`, add:
   - `["dev", "/api/cron/dev"]`
   - `["ops", "/api/cron/ops"]`
2. Deploy. Now Spark → Flux → Minion → Lint → Probe → Xalt runs daily.
3. **Expect:** May hit approval gates, timeouts, or "no problems found." That's fine. Goal: sometimes it builds and deploys. One live site from autopilot = proof.

### Phase D: More runs per day (Week 4)

1. **Vercel Hobby = 1 cron.** Use **cron-job.org** (free):
   - Create job: `GET https://your-app.vercel.app/api/cron/master`
   - Schedule: 8:00 UTC and 20:00 UTC.
2. Now you have 2 runs/day. Content + business + dev run twice.

### Phase E: 24/7 (optional)

1. **OpenClaw** — you have it. Run on a machine that's always on (PC, VPS).
2. Add webhook: `POST /api/cron/master` or `POST /api/engine/autopilot` with `{"team":"content"}`.
3. Use cron-job.org to hit OpenClaw → OpenClaw hits your app. Or run a simple cron script.
4. Result: pipelines run every 6h or whatever you set.

---

## Part 3: Checklist — Don't Get Lost

Do these in order. Check off as you go.

- [ ] **1. Env** — Copy `.env.local.example` → `.env.local`. Fill: GROQ or GEMINI, Supabase 3 keys, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
- [ ] **2. Supabase** — Run `supabase-setup.sql` in Supabase SQL Editor. Tables: agents, tasks, signals, outputs, prospects.
- [ ] **3. Deploy** — `npx vercel` from `the-hive/`. Set `NEXT_PUBLIC_APP_URL` in Vercel env.
- [ ] **4. Test content** — Hit `GET https://your-app.vercel.app/api/cron/content` (or run locally). Check: did you get a Telegram post?
- [ ] **5. Wait 24h** — Master cron runs at 8 UTC. Next day: check Telegram, Vercel logs.
- [ ] **6. Add dev + ops** — Edit `master/route.ts`, add dev + ops to pipelines. Deploy.
- [ ] **7. External cron** — cron-job.org, 2x/day, hit `/api/cron/master`.
- [ ] **8. (Optional) Camofox** — Run browser server for better job/Upwork data.

---

## Part 4: "Top 1" Definition

**Top 1 = first to prove:**

1. **Content** — Posts every day for 7+ days without human input. ✓
2. **Jobs** — Finds real gigs, generates proposals, you get Telegram alerts. ✓
3. **Build** — At least one deployed site from autopilot (Spark → Minion → Xalt). ✓
4. **Revenue** — One dollar from a gig the system found + proposed. ✓

You don't need all 33 agents perfect. You need those 4 proof points. The rest is optimization.

---

## Part 5: If You Get Lost

1. **Read this doc** — Start from Phase A, do the checklist.
2. **One pipeline at a time** — Content first. Then business. Then dev.
3. **Logs** — Vercel Dashboard → Logs. Filter by `/api/cron/`. See what failed.
4. **Telegram** — If `sendAlert` works, you get errors in Telegram. Fix those first.
5. **Paste this into any AI:** "I'm building The Hive. Here's the plan: [paste HONEST-AUTONOMOUS-PLAN.md]. I'm stuck at step X. Help."

---

## Summary Table

| Phase | Action | Result |
|-------|--------|--------|
| A | Env + deploy + verify content cron | 1 post/day autonomous |
| B | Business in master (already there) + Telegram alerts | Job alerts + proposals to you |
| C | Add dev + ops to master | Spark builds + deploys daily |
| D | cron-job.org 2x/day | 2 runs/day |
| E | OpenClaw 24/7 (optional) | Near-24/7 autonomy |

**Minimum to say "I built autonomous":** A + B + C. Do that, then optimize.

# Full Autonomous Plan — The Hive

> You stopped; here’s the correct order to get to **full autonomous** (agents run without you).

---

## Where You Are Now

- **The Hive**: 21 agents, 5 teams, engine + autopilot pipelines.
- **Cron**: 1×/day at 8:00 UTC (Vercel) → `/api/cron/master` → fires: briefing, content, outreach, followup, business, research, buildlog.
- **Missing from master cron**: `dev`, `ops` (so Dev + Ops autopilot don’t run daily).
- **Autonomy gap**: Only 1 cron/day; no dev/ops in that run; no 24/7 trigger unless you add external cron or OpenClaw.

---

## Goal

**Full autonomous** = agents run on a schedule and/or when events happen, with minimal or zero manual triggers. You check the dashboard and approve when needed; they post, research, build, and apply for jobs without you starting each run.

---

## Plan (in order)

### Phase 1 — Fix daily autonomy (1–2 hours)

**1.1 Add Dev + Ops to master cron**

- Edit `app/api/cron/master/route.ts`.
- Add to the `pipelines` array:
  - `["dev", "/api/cron/dev"]` — Spark → Flux → Minion → Lint → Probe → Xalt.
  - `["ops", "/api/cron/ops"]` — Sentinel → Tempo → Hivemind.
- Deploy. Result: every day at 8 UTC, Content + Business + Research + **Dev** + **Ops** all run.

**1.2 Verify each cron route**

- Ensure these respond correctly when called (no missing env, no 500s):
  - `/api/cron/briefing`, `/api/cron/content`, `/api/cron/business`, `/api/cron/research`, `/api/cron/dev`, `/api/cron/ops`.
- Use “Run” in Vercel dashboard or `curl` with auth if you add a secret.

**1.3 One cron is enough to start**

- With 1×/day, you already have “full daily autonomy”: one trigger runs all pipelines.
- Optional: add a second trigger (e.g. 20:00 UTC) via external cron (Phase 2).

---

### Phase 2 — More than once per day (optional, ~1 hour)

Vercel Hobby = 1 cron. To run master **multiple times per day**:

**2.1 External cron (e.g. cron-job.org)**

- Create a cron job that hits: `https://<your-the-hive-url>/api/cron/master`.
- Schedule: e.g. 8:00 and 20:00 UTC.
- Optional: add a shared secret and check it in `master/route.ts` so only your cron can call it.

**2.2 Or use Vercel Pro**

- More crons allowed; add a second schedule in `vercel.json` for `/api/cron/master`.

---

### Phase 3 — 24/7 with OpenClaw (optional, 2–4 hours)

For triggers at odd hours or event-based (e.g. “every 6 hours” or “after deploy”):

**3.1 OpenClaw already installed**

- Use existing setup: `start-openclaw.bat`, dashboard at `http://127.0.0.1:18789`.

**3.2 Run OpenClaw where it’s always on**

- Same machine 24/7, or a small VPS / always-on PC.
- Start gateway at boot (Task Scheduler on Windows or systemd on Linux).

**3.3 Schedule pipelines via OpenClaw**

- Add webhooks that call:
  - `POST /api/cron/master` (full daily),
  - or `POST /api/engine/autopilot` with `{"team":"content"}` / `dev` / `business` / etc.
- Use OpenClaw’s scheduler (if available) or external cron hitting OpenClaw webhook → OpenClaw calls your app.

**3.4 Result**

- You get multiple runs per day or 24/7 triggers without relying only on Vercel’s single cron.

---

### Phase 4 — Autopilot without user input (already partly there)

**4.1 Content**

- Scout → Quill → Canvas → Buzz is in `/api/cron/content`. Keep it; ensure trend/topic discovery and posting work without manual topic.

**4.2 Business**

- Hunter → Forge (find gigs + proposals) is in `/api/cron/business`. Ensure job sources and filters are set; agents run from cron.

**4.3 Dev**

- Spark (problem discovery) → Flux → Minion → Lint → Probe → Xalt. Once `/api/cron/dev` is in master (Phase 1), this runs daily without you.

**4.4 Research**

- Scout → Sage → Nexus in `/api/cron/research`. Already in master.

**4.5 Ops**

- Sentinel → Tempo → Hivemind in `/api/cron/ops`. Add to master (Phase 1).

---

### Phase 5 — Reliability and visibility (~2–4 hours)

**5.1 Health check**

- `/api/health` or `/api/heartbeat` should return 200 when app and DB are OK. Optional: ping it from cron-job.org or UptimeRobot.

**5.2 Failures**

- If a pipeline fails (e.g. rate limit, missing env), log it and optionally send one Telegram/Discord message so you know.

**5.3 Dashboard**

- Use existing live dashboard to see signals and tasks. Optional: add a “Last cron run” time so you know the last time master ran.

---

### Phase 6 — Voice and approvals (later)

- **Voice**: “Hey Hive” → STT → route to Hivemind → agents. Implement when daily autonomy is solid.
- **Approvals**: Optional human-in-the-loop (e.g. “approve before posting” or “approve before apply”) via existing approval flows; can be Phase 7.

---

## Checklist (minimum for “full autonomous”)

- [ ] Add `dev` and `ops` to `/api/cron/master`.
- [ ] Deploy and confirm master runs at 8 UTC (check logs/signals).
- [ ] Confirm env vars for all pipelines (Groq/Gemini, Supabase, Telegram, job sources, etc.).
- [ ] (Optional) External cron for a second run per day.
- [ ] (Optional) OpenClaw 24/7 + webhooks to master or autopilot.

---

## Summary

| Step | Action | Result |
|------|--------|--------|
| 1 | Add dev + ops to master cron | All 5 teams run every day at 8 UTC |
| 2 | Deploy + verify | No 500s; signals show work |
| 3 | (Optional) External cron 2×/day | More runs per day |
| 4 | (Optional) OpenClaw 24/7 | Event-based or multi-time triggers |

**Minimum to be “full autonomous”:** Phase 1 done + deploy. After that, agents run daily without you; then add Phase 2–3 if you want more frequency or 24/7.

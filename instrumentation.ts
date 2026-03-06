/**
 * Next.js 15 Instrumentation — runs once on server startup
 * This is what makes The Hive fully autonomous locally.
 *
 * When you run `pnpm dev`, this fires automatically and:
 *   1. Waits 15s for the server to be ready
 *   2. Runs all 5 team pipelines immediately
 *   3. Repeats every 2 hours — forever
 *
 * No daemon needed. No curl. No manual triggers.
 * Just: pnpm dev → everything runs automatically.
 */

export async function register() {
  // Only run in Node.js runtime (not Edge), and only on the server
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Don't auto-run during Vercel builds
  if (process.env.VERCEL_ENV === "preview") return;

  // Don't auto-run locally — pipelines consume too much RAM when firing all at once
  // Use the /today page trigger buttons instead, or run curl manually
  if (!process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_APP_URL.includes("localhost")) return;

  // NEXT_PUBLIC_APP_URL must be set in Vercel dashboard (e.g. https://your-app.vercel.app)
  // VERCEL_URL is auto-set by Vercel to the deployment URL (no https:// prefix)
  const BASE_URL =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const INTERVAL_HOURS = 2;
  const INTERVAL_MS = INTERVAL_HOURS * 60 * 60 * 1000;

  // Teams and their cron endpoints
  const PIPELINES = [
    { team: "content",  path: "/api/cron/content"  },
    { team: "business", path: "/api/cron/business" },
    { team: "research", path: "/api/cron/research" },
    { team: "dev",      path: "/api/cron/dev"      },
    { team: "ops",      path: "/api/cron/ops"      },
  ];

  async function runPipeline(team: string, path: string): Promise<void> {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method: "GET",
        headers: { "User-Agent": "TheHive-AutoPilot/1.0", "x-internal": "1" },
        signal: AbortSignal.timeout(4 * 60 * 1000), // 4 min timeout
      });
      const data = await res.json().catch(() => ({}));
      console.log(`[AutoPilot] ${team}: ${res.ok ? "✓" : "✗"} — ${(data as any).steps ?? 0} steps`);
    } catch (err: unknown) {
      console.log(`[AutoPilot] ${team}: failed — ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function runAllPipelines(): Promise<void> {
    const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
    console.log(`\n[AutoPilot] ━━━ Running all pipelines at ${time} ━━━`);

    // Content + Business + Research run immediately (most important)
    // Dev runs last (takes longer)
    await runPipeline("content",  "/api/cron/content");
    await new Promise(r => setTimeout(r, 8000));
    await runPipeline("business", "/api/cron/business");
    await new Promise(r => setTimeout(r, 8000));
    await runPipeline("research", "/api/cron/research");
    await new Promise(r => setTimeout(r, 8000));
    await runPipeline("ops",      "/api/cron/ops");
    await new Promise(r => setTimeout(r, 8000));
    await runPipeline("dev",      "/api/cron/dev");

    console.log(`[AutoPilot] ━━━ All pipelines done. Next run in ${INTERVAL_HOURS}h ━━━\n`);
  }

  async function runOutreach(): Promise<void> {
    try {
      const res = await fetch(`${BASE_URL}/api/cron/outreach`, {
        headers: { "User-Agent": "TheHive-AutoPilot/1.0" },
        signal: AbortSignal.timeout(5 * 60 * 1000),
      });
      const data = await res.json().catch(() => ({}));
      console.log(`[Outreach] ${res.ok ? "✓" : "✗"} — sent ${(data as any).sent ?? 0} emails`);
    } catch (err: unknown) {
      console.log(`[Outreach] failed — ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Wait 15 seconds after server start for everything to be ready
  // then run immediately, then every 2 hours
  setTimeout(async () => {
    console.log(`\n[AutoPilot] Server ready — starting autonomous pipelines`);
    console.log(`[AutoPilot] Target: ${BASE_URL}`);
    console.log(`[AutoPilot] Schedule: every ${INTERVAL_HOURS} hours\n`);

    await runAllPipelines();

    // Repeat every 2 hours
    setInterval(runAllPipelines, INTERVAL_MS);
  }, 15_000); // 15s warmup

  // Outreach: email un-contacted prospects every 6 hours
  // First run 30s after startup (gives DB time to have prospects)
  setTimeout(() => {
    console.log("[Outreach] Starting client outreach cron...");
    runOutreach();
    setInterval(runOutreach, 6 * 60 * 60 * 1000); // every 6 hours
  }, 30_000);

  // Follow-up drip: send emails 2-7 to prospects who haven't replied yet
  // Runs every 12 hours — checks if any prospect is due for their next email
  setTimeout(() => {
    console.log("[Followup] Starting email drip cron...");
    fetch(`${BASE_URL}/api/cron/followup`, {
      headers: { "User-Agent": "TheHive-AutoPilot/1.0" },
      signal: AbortSignal.timeout(3 * 60 * 1000),
    }).catch(() => {});
    setInterval(() => {
      fetch(`${BASE_URL}/api/cron/followup`, {
        headers: { "User-Agent": "TheHive-AutoPilot/1.0" },
        signal: AbortSignal.timeout(3 * 60 * 1000),
      }).catch(() => {});
    }, 12 * 60 * 60 * 1000); // every 12 hours
  }, 45_000); // 45s warmup (after outreach runs)

  // Weekly report: post progress summary every Monday at 9:00am local time
  // Checks every hour if it's Monday morning, fires once per week
  (function scheduleWeeklyReport() {
    let lastReportWeek = -1; // tracks ISO week number to prevent double-fire

    function getISOWeek(d: Date): number {
      const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const day  = date.getUTCDay() || 7;
      date.setUTCDate(date.getUTCDate() + 4 - day);
      const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
      return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    }

    async function maybeRunWeeklyReport() {
      const now  = new Date();
      const week = getISOWeek(now);
      // Run on Monday (day 1), between 9:00–9:59am
      if (now.getDay() === 1 && now.getHours() === 9 && week !== lastReportWeek) {
        lastReportWeek = week;
        console.log(`[WeeklyReport] It's Monday 9am — generating weekly report...`);
        try {
          const res = await fetch(`${BASE_URL}/api/cron/weekly`, {
            headers: { "User-Agent": "TheHive-AutoPilot/1.0" },
            signal: AbortSignal.timeout(30_000),
          });
          const data = await res.json().catch(() => ({}));
          console.log(`[WeeklyReport] ${res.ok ? "✓" : "✗"} — week ${(data as any).week ?? "?"}`);
        } catch (err: unknown) {
          console.log(`[WeeklyReport] failed — ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }

    // Check every hour
    setInterval(maybeRunWeeklyReport, 60 * 60 * 1000);
    console.log("[WeeklyReport] Scheduled — fires every Monday at 9:00am");
  })();

  // Daily briefing: morning status Telegram message every day at 8:00am
  // Tells Kevin: posts published, prospects found, emails sent, urgent replies
  (function scheduleDailyBriefing() {
    let lastBriefingDay = -1;

    async function maybeRunBriefing() {
      const now = new Date();
      const day = now.getDay() * 100 + now.getDate(); // unique per day
      if (now.getHours() === 8 && day !== lastBriefingDay) {
        lastBriefingDay = day;
        console.log("[Briefing] Good morning! Sending daily briefing...");
        fetch(`${BASE_URL}/api/cron/briefing`, {
          headers: { "User-Agent": "TheHive-AutoPilot/1.0" },
          signal: AbortSignal.timeout(30_000),
        }).catch(() => {});
      }
    }

    setInterval(maybeRunBriefing, 60 * 60 * 1000); // check hourly
    console.log("[Briefing] Scheduled — fires every day at 8:00am");
  })();
}

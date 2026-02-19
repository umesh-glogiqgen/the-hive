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

  const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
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
}

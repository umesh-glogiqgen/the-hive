import { NextResponse } from "next/server";
import { runHeartbeat, getHeartbeatStats } from "@/lib/services/heartbeat-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/heartbeat
 * Run system health check — only alerts on actual problems (OpenClaw pattern)
 * Used by: Vercel cron (every 2 hours), Sentinel agent, manual check
 */
export async function GET() {
  const [result, stats] = await Promise.all([
    runHeartbeat(),
    getHeartbeatStats(24),
  ]);

  return NextResponse.json({
    ...result,
    stats,
    tip: result.healthy
      ? "All good — no action needed"
      : "Check issues above. Criticals sent to Telegram + email.",
  });
}

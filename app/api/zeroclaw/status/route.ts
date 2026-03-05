/**
 * GET /api/zeroclaw/status — Live key health dashboard
 *
 * Shows health of all 10+ API keys across all providers.
 * Tells you: which keys are rate-limited, backoff time left, success rates.
 *
 * Also checks if the Rust ZeroClaw binary is running locally.
 */

import { NextResponse } from "next/server";
import { zc, isZeroClawRunning } from "@/lib/services/zeroclaw-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const [status, rustRunning] = await Promise.all([
    Promise.resolve(zc.getStatus()),
    isZeroClawRunning().catch(() => false),
  ]);

  // Color code for dashboard
  const healthColor =
    status.healthPct >= 80 ? "green" :
    status.healthPct >= 50 ? "yellow" : "red";

  return NextResponse.json({
    ok: true,
    zeroclaw: {
      mode: rustRunning ? "rust-binary" : "native-ts",
      rustBinary: rustRunning,
      description: rustRunning
        ? "Rust ZeroClaw binary running — using as primary gateway"
        : "Native TypeScript ZeroClaw active — all 10 keys tracked",
    },
    health: {
      score: status.healthPct,
      color: healthColor,
      totalKeys: status.totalKeys,
      availableKeys: status.availableKeys,
      rateLimitedKeys: status.rateLimitedKeys,
    },
    providers: status.providers,
    tip: status.availableKeys === 0
      ? "ALL keys rate-limited! Use /api/zeroclaw/reset to clear (emergency only)"
      : status.healthPct < 50
      ? "Many keys rate-limited. Add more keys or wait for backoff to clear."
      : "Keys healthy. ZeroClaw rotating automatically.",
    timestamp: new Date().toISOString(),
  });
}

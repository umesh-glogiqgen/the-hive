/**
 * POST /api/nanobot/webhook
 * NanoBot posts results back here after completing tasks.
 * Also handles incoming commands from NanoBot users.
 *
 * Configure NanoBot webhook:
 *   In nanobot config, set: webhook_url = "https://the-hive-iota.vercel.app/api/nanobot/webhook"
 */
import { NextRequest, NextResponse } from "next/server";
import { processNanoBotWebhook, NanoBotWebhookPayload } from "@/lib/services/nanobot-service";
import { createSignal } from "@/lib/services/signal-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json().catch(() => ({})) as NanoBotWebhookPayload;
    const result = await processNanoBotWebhook(payload);

    // Log to signals so Kevin sees it in the dashboard
    if (payload.message || payload.result) {
      await createSignal(
        (payload.agent as Parameters<typeof createSignal>[0]) || "nexus",
        "completed",
        `NanoBot: ${(payload.result || payload.message || "").slice(0, 200)}`
      ).catch(() => {});
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

// GET — status check
export async function GET() {
  return NextResponse.json({
    webhook: "active",
    endpoint: "/api/nanobot/webhook",
    accepts: ["result", "error", "progress"],
    tip: "Configure in NanoBot: webhook_url = this endpoint",
  });
}

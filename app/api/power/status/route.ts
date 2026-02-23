/**
 * Power Status API — pings all integrations in parallel
 * GET → { whatsapp, linkedinApplier, agenticSeek, restreamer, verseCrafter, osint, n8n }
 */

import { NextResponse } from "next/server";
import { isWhatsAppConnected } from "@/lib/services/whatsapp-service";
import { isLinkedInApplierRunning } from "@/lib/services/linkedin-apply-service";
import { isAgenticSeekRunning } from "@/lib/services/agentic-seek-service";
import { isRestreamerRunning } from "@/lib/services/livestream-service";
import { isVerseCrafterRunning } from "@/lib/services/versecrafter-service";
import { isOsintRunning } from "@/lib/services/osint-service";

export async function GET(): Promise<NextResponse> {
  // Ping all services in parallel (5s timeout each)
  const [whatsapp, linkedinApplier, agenticSeek, restreamer, verseCrafter, osint] =
    await Promise.allSettled([
      isWhatsAppConnected(),
      isLinkedInApplierRunning(),
      isAgenticSeekRunning(),
      isRestreamerRunning(),
      isVerseCrafterRunning(),
      isOsintRunning(),
    ]);

  // Check n8n
  let n8n = false;
  try {
    const n8nUrl = process.env.N8N_WEBHOOK_URL?.replace("/webhook", "") || "http://localhost:5678";
    const res = await fetch(`${n8nUrl}/healthz`, { signal: AbortSignal.timeout(3000) });
    n8n = res.ok;
  } catch { /* offline */ }

  const result = (r: PromiseSettledResult<boolean>) =>
    r.status === "fulfilled" ? r.value : false;

  return NextResponse.json({
    whatsapp:       result(whatsapp),
    linkedinApplier: result(linkedinApplier),
    agenticSeek:    result(agenticSeek),
    restreamer:     result(restreamer),
    verseCrafter:   result(verseCrafter),
    osint:          result(osint),
    n8n,
    timestamp:      new Date().toISOString(),
  });
}

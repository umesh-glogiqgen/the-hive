import { NextResponse } from "next/server";
import { findProspectsWorldwide, saveProspect } from "@/lib/services/prospect-service";
import { startProspectOutreach, sendNextFollowUp } from "@/lib/services/outreach-service";
import { createTask } from "@/lib/services/task-service";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * POST /api/n8n/webhook
 * Receives automation triggers from n8n workflows.
 *
 * Supported events:
 *   { event: "prospect_hunt" }                          → find new prospects
 *   { event: "send_followup", prospect_id }             → send next email in sequence
 *   { event: "prospect_found", prospect: {...} }        → save a found prospect
 *   { event: "outreach_start", prospect_id }            → start outreach for prospect
 *   { event: "reply_received", prospect_id, reply }     → mark prospect as replied
 *   { event: "daily_pipeline" }                         → full daily business pipeline
 *   { event: "mark_won", prospect_id, deal_value }      → mark prospect as won client
 *
 * Security: Basic token check via N8N_WEBHOOK_TOKEN env var
 */
export async function POST(req: Request) {
  // Optional token auth (set N8N_WEBHOOK_TOKEN in .env.local)
  const token = req.headers.get("x-webhook-token") || req.headers.get("authorization");
  const expectedToken = process.env.N8N_WEBHOOK_TOKEN;
  if (expectedToken && token !== expectedToken && token !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { event } = body;

  console.log(`[n8n webhook] event: ${event}`, body);

  // ── Run full prospect hunt ─────────────────────────────────────────────────
  if (event === "prospect_hunt") {
    const result = await findProspectsWorldwide();
    return NextResponse.json({ success: true, ...result });
  }

  // ── Send follow-up email for a specific prospect ──────────────────────────
  if (event === "send_followup") {
    const { prospect_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    const sent = await sendNextFollowUp(prospect_id);
    return NextResponse.json({ success: true, sent });
  }

  // ── Receive a prospect from external source (browser extension, manual, etc.) ─
  if (event === "prospect_found") {
    const { prospect } = body;
    if (!prospect?.company_name || !prospect?.need) {
      return NextResponse.json({ error: "prospect.company_name and prospect.need required" }, { status: 400 });
    }

    const saved = await saveProspect({
      company_name: prospect.company_name,
      contact_name: prospect.contact_name,
      email:        prospect.email,
      website:      prospect.website,
      platform:     prospect.platform || "n8n",
      source_url:   prospect.source_url,
      need:         prospect.need,
      budget:       prospect.budget,
      industry:     prospect.industry,
      location:     prospect.location,
      score:        prospect.score,
      found_by:     "hunter",
    });

    return NextResponse.json({ success: !!saved, prospect: saved });
  }

  // ── Start outreach for a prospect ─────────────────────────────────────────
  if (event === "outreach_start") {
    const { prospect_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    const { data: prospect } = await supabase
      .from("prospects")
      .select("*")
      .eq("id", prospect_id)
      .single();

    if (!prospect) return NextResponse.json({ error: "prospect not found" }, { status: 404 });

    await startProspectOutreach(prospect);
    return NextResponse.json({ success: true, message: "Outreach sequence started" });
  }

  // ── Mark prospect as replied ──────────────────────────────────────────────
  if (event === "reply_received") {
    const { prospect_id, reply, email_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    // Update outreach_campaigns record
    if (email_id) {
      await supabase
        .from("outreach_campaigns")
        .update({
          status:     "replied",
          replied_at: new Date().toISOString(),
          reply_text: reply || "",
        })
        .eq("id", email_id);
    } else {
      // Update most recent sent email
      await supabase
        .from("outreach_campaigns")
        .update({
          status:     "replied",
          replied_at: new Date().toISOString(),
          reply_text: reply || "",
        })
        .eq("prospect_id", prospect_id)
        .eq("status", "sent")
        .order("email_number", { ascending: false })
        .limit(1);
    }

    // Update prospect status
    await supabase
      .from("prospects")
      .update({ status: "replied", updated_at: new Date().toISOString() })
      .eq("id", prospect_id);

    await createSignal(
      "forge",
      "response",
      `Prospect replied — need to follow up with proposal`,
      { prospect_id, reply: (reply || "").slice(0, 200) }
    );

    return NextResponse.json({ success: true });
  }

  // ── Daily pipeline: find prospects + start sequences for new ones ─────────
  if (event === "daily_pipeline") {
    // 1. Find new prospects
    const result = await findProspectsWorldwide();

    // 2. Queue a forge task to write personalized proposals for replied prospects
    await createTask(
      "Write proposals for replied prospects",
      "Check prospects table for status='replied'. For each, write a detailed project proposal and send via email. Update status to 'proposal_sent'.",
      "forge",
      9
    );

    await createSignal(
      "hivemind",
      "completed",
      `Daily pipeline complete — ${result.saved} new prospects, proposals queued for replied leads`,
      { prospects_saved: result.saved, platforms: result.platforms }
    );

    return NextResponse.json({ success: true, ...result });
  }

  // ── Mark prospect as won (paying client) ─────────────────────────────────
  if (event === "mark_won") {
    const { prospect_id, deal_value } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    await supabase
      .from("prospects")
      .update({
        status:     "won",
        notes:      deal_value ? `Deal value: $${deal_value}` : "Won",
        updated_at: new Date().toISOString(),
      })
      .eq("id", prospect_id);

    await createSignal(
      "ledger",
      "won",
      `New client won${deal_value ? ` — $${deal_value}` : ""}`,
      { prospect_id, deal_value }
    );

    return NextResponse.json({ success: true });
  }

  return NextResponse.json(
    {
      error: "Unknown event",
      supported: [
        "prospect_hunt",
        "send_followup",
        "prospect_found",
        "outreach_start",
        "reply_received",
        "daily_pipeline",
        "mark_won",
      ],
    },
    { status: 400 }
  );
}

/**
 * GET /api/n8n/webhook
 * Health check + list of supported events (for n8n configuration)
 */
export async function GET() {
  return NextResponse.json({
    status: "ready",
    endpoint: "/api/n8n/webhook",
    events: [
      "prospect_hunt    — find new clients worldwide",
      "send_followup    — send next follow-up email",
      "prospect_found   — save a found prospect",
      "outreach_start   — start 7-email sequence",
      "reply_received   — mark prospect as replied",
      "daily_pipeline   — full daily business run",
      "mark_won         — mark prospect as won client",
    ],
    auth: process.env.N8N_WEBHOOK_TOKEN ? "token required (x-webhook-token header)" : "no auth (set N8N_WEBHOOK_TOKEN to secure)",
  });
}

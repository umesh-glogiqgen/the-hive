import { NextResponse } from "next/server";
import {
  getProspects,
  getProspectStats,
  updateProspectStatus,
  findProspectsWorldwide,
} from "@/lib/services/prospect-service";
import {
  getOutreachStats,
  sendIntroductionEmail,
  createOutreachSequence,
  getOutreachHistory,
} from "@/lib/services/outreach-service";
import { createTask } from "@/lib/services/task-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/prospects
 * Returns all prospects + pipeline stats + outreach stats
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id  = url.searchParams.get("id");

  // If prospect ID given, return their outreach history
  if (id) {
    const history = await getOutreachHistory(id);
    return NextResponse.json({ history });
  }

  const [prospects, prospectStats, outreachStats] = await Promise.all([
    getProspects(200),
    getProspectStats(),
    getOutreachStats(),
  ]);

  return NextResponse.json({ prospects, prospectStats, outreachStats });
}

/**
 * POST /api/prospects
 * Actions:
 *   { action: "hunt" }                 → trigger Hunter to find new prospects worldwide
 *   { action: "outreach", id }         → start email sequence for a prospect
 *   { action: "status", id, status }   → update prospect status
 *   { action: "sequence", id }         → create/get the 7-email sequence draft
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  // ── Trigger worldwide prospect hunt ──────────────────────────────────────
  if (action === "hunt") {
    try {
      await createTask(
        "Find freelance clients worldwide — web dev, React, AI integration",
        "Search Reddit r/forhire, Twitter, Google, ProductHunt, Upwork (as provider), Freelancer.com for businesses needing web development. Extract company names, contact info, budget. Save all to prospects table. Start outreach sequence for any with email addresses.",
        "hunter",
        10
      );
      await createSignal(
        "hunter",
        "started",
        "Hunting for freelance clients worldwide — scanning Reddit, Twitter, Google, ProductHunt..."
      );
      return NextResponse.json({ success: true, message: "Hunt started — check /portal in 60 seconds" });
    } catch (err) {
      return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
    }
  }

  // ── Start cold email sequence for a prospect ──────────────────────────────
  if (action === "outreach") {
    const { id } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const sent = await sendIntroductionEmail(id);
    return NextResponse.json({
      success: true,
      sent,
      message: sent
        ? "Introduction email sent via Resend"
        : "Sequence created — prospect has no email address yet",
    });
  }

  // ── Create full 7-email sequence (without sending) ──────────────────────
  if (action === "sequence") {
    const { id } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    // Get the prospect first
    const prospects = await getProspects(200);
    const prospect = prospects.find(p => p.id === id);
    if (!prospect) return NextResponse.json({ error: "prospect not found" }, { status: 404 });

    const emails = await createOutreachSequence(prospect);
    return NextResponse.json({ success: true, emails, count: emails.length });
  }

  // ── Update prospect status ────────────────────────────────────────────────
  if (action === "status") {
    const { id, status, notes } = body;
    if (!id || !status) {
      return NextResponse.json({ error: "id and status required" }, { status: 400 });
    }
    const ok = await updateProspectStatus(id, status, notes);
    return NextResponse.json({ success: ok });
  }

  return NextResponse.json(
    { error: "Unknown action. Use: hunt | outreach | sequence | status" },
    { status: 400 }
  );
}

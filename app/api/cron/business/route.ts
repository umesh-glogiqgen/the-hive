import { NextResponse } from "next/server";
import { findProspectsWorldwide } from "@/lib/services/prospect-service";
import { findJobsAndGenerateProposals } from "@/lib/services/upwork-proposals";

export const dynamic = "force-dynamic";
// Runs 2x per day — 10am + 4pm UTC
// Full business pipeline:
//   1. Hunter finds freelance clients worldwide (9 platforms via Camofox)
//   2. Forge finds Upwork/Freelancer/PPH jobs + generates ready-to-paste proposals
//   3. Telegram alerts Kevin with job links + proposals

export async function GET() {
  const startedAt = Date.now();
  const results: object[] = [];

  try {
    // ── Step 1: Hunt for NEW clients across 9 platforms ─────────────────────
    const prospects = await findProspectsWorldwide();
    results.push({
      step: 1,
      action: "prospect_hunt",
      found: prospects.found,
      saved: prospects.saved,
      platforms: prospects.platforms,
    });

    // ── Step 2: Find Upwork/Freelancer/PPH jobs + generate proposals ────────
    const proposals = await findJobsAndGenerateProposals();
    results.push({
      step: 2,
      action: "proposal_generation",
      jobs_found: proposals.jobsFound,
      proposals_generated: proposals.proposalsGenerated,
      platforms: proposals.platforms,
    });

    // ── Step 3: Run the standard autopilot pipeline steps ───────────────────
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    for (let step = 0; step < 6; step++) {
      const res = await fetch(`${baseUrl}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "business" }),
      });
      if (!res.ok) { results.push({ step: step + 3, error: `HTTP ${res.status}` }); break; }
      const data = await res.json();
      results.push({ step: step + 3, agent: data.task?.agentId, title: data.task?.title });
      if (data.step >= data.totalSteps || data.totalSteps === 0 || data.message?.includes("complete!")) break;
      await new Promise(r => setTimeout(r, 2000));
    }

    return NextResponse.json({
      success: true,
      triggered: "business pipeline — full run",
      summary: {
        clients_found: prospects.found,
        clients_saved: prospects.saved,
        jobs_found: proposals.jobsFound,
        proposals_sent_to_telegram: proposals.proposalsGenerated,
      },
      steps: results.length,
      duration_ms: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      results,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

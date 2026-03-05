import { NextResponse } from "next/server";
import { findProspectsWorldwide } from "@/lib/services/prospect-service";
import { findJobsAndGenerateProposals } from "@/lib/services/upwork-proposals";
import { assignGigToAgent } from "@/lib/services/automaton-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/business
 * Full business pipeline — self-contained, no autopilot loop.
 * 1. Hunter finds freelance clients worldwide (9 platforms)
 * 2. Forge finds Upwork/Freelancer/PPH jobs + generates proposals → Telegram
 * 3. Outreach emails queued via prospect pipeline
 */
export async function GET() {
  const startedAt = Date.now();
  const results: object[] = [];

  try {
    // ── Step 1: Hunt for NEW clients across all platforms ──────────────────
    const prospects = await findProspectsWorldwide();
    results.push({
      step: 1,
      action: "prospect_hunt",
      found: prospects.found,
      saved: prospects.saved,
      platforms: prospects.platforms,
    });

    // ── Step 2: Find jobs + generate ready-to-paste proposals ─────────────
    const proposals = await findJobsAndGenerateProposals();
    results.push({
      step: 2,
      action: "proposal_generation",
      jobs_found: proposals.jobsFound,
      proposals_generated: proposals.proposalsGenerated,
      platforms: proposals.platforms,
    });

    // ── Step 3: Assign top gig to a sovereign agent (Automaton-inspired) ──
    let agentAssigned = null;
    try {
      if (proposals.jobsFound > 0) {
        agentAssigned = await assignGigToAgent({
          title: "Top gig from business pipeline",
          description: "Apply to the best freelance opportunity found this run",
          platform: proposals.platforms?.[0] || "Upwork",
          budget: "TBD",
        });
      }
    } catch { /* non-critical */ }
    if (agentAssigned) {
      results.push({ step: 3, action: "sovereign_agent_assigned", ...agentAssigned });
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

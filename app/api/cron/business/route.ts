import { NextResponse } from "next/server";
import { findProspectsWorldwide } from "@/lib/services/prospect-service";
import { findJobsAndGenerateProposals } from "@/lib/services/upwork-proposals";
import { assignGigToAgent } from "@/lib/services/automaton-service";
import { rankJobs } from "@/lib/services/job-matcher";
import { sendAlert } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";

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

    // ── Step 2: Find jobs + score with job-matcher before proposals ───────
    const proposals = await findJobsAndGenerateProposals();

    // Score & rank found jobs using PitchForge's 86-skill matcher
    let topJobsRanked: Array<{ title: string; matchScore: number; matchLabel: string; shouldApply: boolean }> = [];
    try {
      if (proposals.jobsFound > 0) {
        // Fetch recent jobs from Supabase to re-score them
        const { data: recentJobs } = await import("@/lib/supabase/server").then(m =>
          m.supabaseAdmin.from("tasks")
            .select("title, description")
            .eq("agent_id", "hunter")
            .order("created_at", { ascending: false })
            .limit(20)
        );
        const jobsToScore = (recentJobs || []).map((j: {title: string; description?: string}) => ({
          title: j.title,
          description: j.description || "",
        }));
        topJobsRanked = jobsToScore.length > 0 ? rankJobs(jobsToScore).slice(0, 5) : [];
        const excellentMatches = topJobsRanked.filter(j => j.matchScore >= 80);
        const goodMatches = topJobsRanked.filter(j => j.matchScore >= 60 && j.matchScore < 80);

        // Alert Kevin about excellent matches immediately
        if (excellentMatches.length > 0) {
          const jobList = excellentMatches.map(j =>
            `• ${j.title.slice(0, 60)} [${j.matchScore}% match]`
          ).join("\n");
          await sendAlert(
            `🎯 <b>Excellent Job Matches Found!</b>\n\n${jobList}\n\n<i>Hunter + job-matcher (PitchForge algorithm)</i>`
          );
        }

        await createSignal("hunter", "job_matched",
          `Job-matcher: ${excellentMatches.length} excellent + ${goodMatches.length} good matches from ${proposals.jobsFound} total`
        );
      }
    } catch { /* non-critical — matcher is enhancement */ }

    results.push({
      step: 2,
      action: "proposal_generation",
      jobs_found: proposals.jobsFound,
      proposals_generated: proposals.proposalsGenerated,
      platforms: proposals.platforms,
      top_matches: topJobsRanked.slice(0, 3).map(j => ({ title: j.title, score: j.matchScore, label: j.matchLabel })),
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

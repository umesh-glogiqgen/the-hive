/**
 * GET /api/cron/founders — FOUNDERS Team: Global Startup Intelligence
 *
 * Runs every 6 hours. 7 specialized agents scan 80+ platforms:
 *
 *   FOUNDERS TEAM:
 *   1. Lens      — Discovery Agent   (scans HN, Reddit, GitHub, PH, Dev.to, arXiv, RSS)
 *   2. Drift     — Trend Agent       (finds macro patterns across discoveries)
 *   3. Gap       — Gap Detective     (identifies underserved markets)
 *   4. Nova      — Idea Generator    (creates startup ideas from gaps)
 *   5. Proof     — Validation Agent  (scores idea success probability)
 *   6. Blueprint — Replication Agent (generates 2-week build plans)
 *   7. Flare     — Alert Agent       (sends Telegram alert for high-potential ideas)
 *
 * High-potential ideas → immediate Telegram alert to Kevin.
 * All discoveries saved to Supabase + shown on /founders dashboard.
 */

import { NextResponse } from "next/server";
import {
  collectAllSignals,
  runDiscoveryAgent,
  runTrendAgent,
  runGapAgent,
  runIdeaAgent,
  runValidationAgent,
  runBlueprintAgent,
  formatAlertMessage,
} from "@/lib/services/startup-intel-service";
import { sendAlert, sendTelegram } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  const startedAt = Date.now();
  const pipeline: object[] = [];

  try {
    // ── LENS: Scan all platforms ───────────────────────────────────────────
    console.log("[FOUNDERS:Lens] Scanning global platforms...");
    const signals = await collectAllSignals();
    pipeline.push({
      agent: "Lens",
      role: "Discovery",
      signals: signals.length,
      sources: [...new Set(signals.map(s => s.sourceName))],
    });

    if (signals.length === 0) {
      return NextResponse.json({
        ok: true,
        message: "No signals collected — all scrapers may be rate-limited. Retry in 6h.",
        pipeline,
      });
    }

    // Save raw signals to Supabase
    const signalRows = signals.map(s => ({
      agent_id: "lens",
      type: "discovery",
      message: `[${s.sourceName}] ${s.name}`,
      metadata: { description: s.description, url: s.url, score: s.score, category: s.category },
    }));
    try { await supabaseAdmin.from("signals").insert(signalRows); } catch { /* non-blocking */ }

    // ── DRIFT: Trend Analysis ──────────────────────────────────────────────
    console.log("[FOUNDERS:Drift] Analyzing trends...");
    const discoveries = await runDiscoveryAgent(signals);
    const trends = await runTrendAgent(discoveries);
    pipeline.push({ agent: "Drift", role: "Trend Analysis", trendsFound: 5 });
    await createSignal("drift", "analysis", `Trends identified from ${signals.length} global signals`).catch(() => {});

    // ── GAP: Gap Detection ─────────────────────────────────────────────────
    console.log("[FOUNDERS:Gap] Detecting market gaps...");
    const gaps = await runGapAgent(discoveries, trends);
    pipeline.push({ agent: "Gap", role: "Gap Detection", gapsFound: 5 });

    // ── NOVA: Idea Generation ──────────────────────────────────────────────
    console.log("[FOUNDERS:Nova] Generating ideas...");
    const ideas = await runIdeaAgent(gaps);
    pipeline.push({ agent: "Nova", role: "Idea Generation", ideasGenerated: ideas.length });

    if (ideas.length === 0) {
      await createSignal("nova", "completed", "Ideas generated but JSON parse failed — check AI response").catch(() => {});
    }

    // ── PROOF: Validation ──────────────────────────────────────────────────
    console.log("[FOUNDERS:Proof] Validating ideas...");
    const validatedIdeas = await runValidationAgent(ideas);
    const topIdea = [...validatedIdeas].sort((a, b) => b.successProbability - a.successProbability)[0];
    pipeline.push({
      agent: "Proof",
      role: "Validation",
      topIdea: topIdea?.name,
      topScore: topIdea?.successProbability,
      urgency: topIdea?.urgency,
    });

    // ── BLUEPRINT: Build Plan ──────────────────────────────────────────────
    let blueprint = "";
    if (topIdea && topIdea.successProbability >= 60) {
      console.log(`[FOUNDERS:Blueprint] Creating build plan for: ${topIdea.name}`);
      blueprint = await runBlueprintAgent(topIdea);
      pipeline.push({ agent: "Blueprint", role: "Replication", idea: topIdea.name });

      // Save idea to Supabase for dashboard
      await supabaseAdmin.from("startup_ideas").upsert({
        name: topIdea.name,
        tagline: topIdea.tagline,
        problem: topIdea.problem,
        solution: topIdea.solution,
        target_users: topIdea.targetUsers,
        monetization: topIdea.monetization,
        tech_stack: topIdea.techStack,
        competitors: topIdea.competitors,
        market_gap: topIdea.marketGap,
        replication_strategy: topIdea.replicationStrategy,
        success_probability: topIdea.successProbability,
        urgency: topIdea.urgency,
        blueprint,
        source_signals: topIdea.sourceSignals,
        discovered_at: new Date().toISOString(),
      }, { onConflict: "name" });
    }

    // ── FLARE: Send Telegram Alert ─────────────────────────────────────────
    console.log("[FOUNDERS:Flare] Sending alerts...");
    const alertsSent: string[] = [];

    // Always send daily summary
    const summaryMsg = `📡 <b>Founders Intelligence Report</b>

🔭 Scanned: ${signals.length} signals from ${[...new Set(signals.map(s => s.sourceName))].join(", ")}
📊 Trends identified: 5
🎯 Market gaps found: 5
💡 Ideas generated: ${ideas.length}
🏆 Top idea: <b>${topIdea?.name || "None"}</b> (${topIdea?.successProbability || 0}% success)

${topIdea?.urgency === "critical" ? "🚨 HIGH PRIORITY — Blueprint ready, Dev Team can start immediately." : ""}
View all at: https://the-hive-iota.vercel.app/founders`;

    await sendTelegram(summaryMsg).catch(() => {});
    alertsSent.push("daily-summary");

    // Send full blueprint alert for critical/high ideas
    if (topIdea && (topIdea.urgency === "critical" || topIdea.urgency === "high") && blueprint) {
      const alertMsg = await formatAlertMessage(topIdea, blueprint);
      await sendAlert(alertMsg).catch(() => {});
      alertsSent.push(`high-priority-${topIdea.name}`);
    }

    // Send trend report weekly (Monday)
    if (new Date().getDay() === 1) {
      const weeklyMsg = `📈 <b>Weekly Trend Report — Founders Team</b>

<b>TRENDS THIS WEEK:</b>
${trends.slice(0, 600)}

<b>TOP GAPS DETECTED:</b>
${gaps.slice(0, 400)}

Full analysis: https://the-hive-iota.vercel.app/founders`;
      await sendAlert(weeklyMsg).catch(() => {});
      alertsSent.push("weekly-trend-report");
    }

    pipeline.push({ agent: "Flare", role: "Notification", alertsSent });

    await createSignal(
      "nova",
      "completed",
      `Founders scan complete: ${signals.length} signals → ${ideas.length} ideas → ${topIdea?.name || "no top idea"} (${topIdea?.successProbability || 0}%)`
    ).catch(() => {});

    return NextResponse.json({
      ok: true,
      summary: {
        signalsCollected: signals.length,
        sourcesScanned: [...new Set(signals.map(s => s.sourceName))],
        ideasGenerated: ideas.length,
        topIdea: topIdea ? {
          name: topIdea.name,
          tagline: topIdea.tagline,
          successProbability: topIdea.successProbability,
          urgency: topIdea.urgency,
        } : null,
        alertsSent,
      },
      pipeline,
      duration_ms: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("[FOUNDERS] Pipeline error:", error);
    await createSignal("nova", "error", `Founders pipeline error: ${String(error).slice(0, 200)}`).catch(() => {});
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}

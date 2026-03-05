import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { discoverMarketOpportunity } from "@/lib/services/market-service";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";
// Phase 9: Perplexica + AirLLM for deep research
import { deepResearch } from "@/lib/services/perplexica-service";
import { isAirLLMAvailable, sageResearch } from "@/lib/services/airllm-rag-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/research
 * Full research pipeline — self-contained, no autopilot loop.
 * Scout → Sage deep analysis → Nexus data report → Sage strategy
 * Saves all outputs to tasks table (shown in /research)
 */
export async function GET() {
  const startedAt = Date.now();
  const log: string[] = ["[CRON:research] Starting research pipeline"];

  async function saveTask(agentId: string, title: string, output: string) {
    const { data } = await supabaseAdmin
      .from("tasks")
      .insert({
        agent_id: agentId,
        title,
        description: title,
        status: "completed",
        priority: 0,
        output: { result: output },
      })
      .select("id")
      .single();
    return data?.id;
  }

  try {
    // ── 1. Sage: discover market opportunity ───────────────────────────────
    log.push("Sage: identifying market opportunity...");
    await createSignal("sage", "started", "Sage is identifying the next big market opportunity...");
    const marketResult = await discoverMarketOpportunity();
    const opportunity = marketResult.opportunity || "AI automation tools for small businesses";
    const market = marketResult.market || "SMB automation market";
    const insight = marketResult.insight || "Most SMBs still use manual processes";
    log.push(`Opportunity: "${opportunity}"`);
    await createSignal("sage", "completed", `Identified opportunity: "${opportunity}"`);

    // ── 2. Scout: market scan with Perplexica + AirLLM ────────────────────
    log.push("Scout: scanning market with Perplexica + AirLLM...");
    await createSignal("scout", "started", `Scout scanning market for: ${opportunity}`);

    // Phase 9: Try Perplexica deep research first, fall back to AI
    let webResearch = "";
    try {
      const researchResult = await deepResearch(opportunity);
      if (researchResult && !researchResult.includes("[Research failed")) {
        webResearch = `\n\nWEB RESEARCH (Perplexica):\n${researchResult.slice(0, 1000)}`;
        log.push("Scout: Perplexica deep research complete ✓");
      }
    } catch { /* fallback to AI-only */ }

    // Phase 9: If AirLLM running, query knowledge base for additional context
    let kbContext = "";
    try {
      const airllmRunning = await isAirLLMAvailable();
      if (airllmRunning) {
        kbContext = await sageResearch(`What does the research say about ${opportunity}?`);
        if (kbContext && !kbContext.includes("[AirLLM offline]") && !kbContext.includes("[No books")) {
          kbContext = `\n\nKNOWLEDGE BASE (AirLLM):\n${kbContext.slice(0, 600)}`;
          log.push("Scout: AirLLM knowledge base query complete ✓");
        }
      }
    } catch { /* non-critical */ }

    const marketScan = await callAI([
      { role: "system", content: "You are Scout, market intelligence agent at The Hive. Find real data, real competitors, real gaps. Be specific and current (2026)." },
      { role: "user", content: `Research the market opportunity: "${opportunity}"
Market context: ${market}${webResearch}${kbContext}

Find and report:
1. Top 5 competitors (name, what they do, pricing, weakness)
2. Market size estimate (current and 3-year projection)
3. Key market gaps nobody is addressing
4. Best customer segment to target first
5. What's changed in 2026 that creates this opportunity

Be specific, data-driven, and actionable. No vague generalities.` },
    ], 800, 0.7);
    await saveTask("scout", `Market scan: ${opportunity}`, marketScan);
    await createSignal("scout", "completed", `Market scan complete: ${opportunity}`);

    // ── 3. Sage: deep strategic analysis ──────────────────────────────────
    log.push("Sage: writing deep analysis...");
    await createSignal("sage", "started", `Sage analyzing: ${opportunity}`);
    const analysis = await callAI([
      { role: "system", content: "You are Sage, senior analyst at The Hive. Write sharp, actionable strategic analysis." },
      { role: "user", content: `Write a strategic analysis of: "${opportunity}"
Market: ${market}
Key insight: ${insight}

Include:
1. SWOT analysis (4 bullet points each)
2. Revenue model recommendations (3 options with pricing)
3. Go-to-market strategy (90-day plan)
4. Target customer personas (2 specific personas with demographics)
5. The Hive's competitive advantage in this space

Market scan findings: ${marketScan.slice(0, 400)}

Be data-driven, specific, and immediately actionable.` },
    ], 1000, 0.7);
    await saveTask("sage", `Deep analysis: ${opportunity}`, analysis);
    await createSignal("sage", "completed", `Strategic analysis complete: ${opportunity}`);

    // ── 4. Nexus: data report ──────────────────────────────────────────────
    log.push("Nexus: compiling data report...");
    await createSignal("nexus", "started", `Nexus compiling data for: ${opportunity}`);
    const dataReport = await callAI([
      { role: "system", content: "You are Nexus, data analyst at The Hive. Present findings as structured data with clear metrics." },
      { role: "user", content: `Compile a data intelligence brief on: "${opportunity}"

Include (use actual numbers where possible, estimate clearly if not):
- Market size: TAM / SAM / SOM
- Growth rate (% CAGR)
- Key industry metrics and benchmarks
- Technology adoption curve position
- Investment trends (VC funding in this space 2024-2026)
- Key players market share (estimated %)
- Recommended KPIs to track

Format as a structured report with headers and bullet points.` },
    ], 700, 0.65);
    await saveTask("nexus", `Data report: ${opportunity}`, dataReport);
    await createSignal("nexus", "completed", `Data report ready: ${opportunity}`);

    // ── 5. Sage: strategy for The Hive ────────────────────────────────────
    log.push("Sage: writing Hive strategy brief...");
    const strategyBrief = await callAI([
      { role: "system", content: "You are Sage. Write a brief, practical strategy memo for The Hive's founder." },
      { role: "user", content: `Write a 150-word strategy memo: How should The Hive capitalize on "${opportunity}"?

Key findings: ${analysis.slice(0, 300)}

Include: 3 concrete actions, timeline (next 30 days), expected outcome, revenue potential.
Keep it sharp and actionable — write like a COO briefing a CEO.` },
    ], 300, 0.7);
    await saveTask("sage", `Strategy: ${opportunity}`, strategyBrief);
    await createSignal("sage", "completed", `Strategy brief ready for: ${opportunity}`);

    // ── 6. Telegram alert ─────────────────────────────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    await sendAlert(
      `🔭 <b>Research Complete!</b>\n\n` +
      `<b>Opportunity:</b> ${opportunity}\n` +
      `<b>Market:</b> ${market.slice(0, 80)}\n` +
      `<b>Reports:</b> Scout + Sage Analysis + Nexus Data + Strategy\n` +
      `<b>Time:</b> ${elapsed}s\n\n` +
      `📊 View in /research`
    );

    log.push("Done!");
    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      opportunity,
      market,
      reports: 4,
      elapsedMs: Date.now() - startedAt,
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:research] Failed:", msg);
    await sendAlert(`❌ <b>Research cron failed!</b>\nError: ${msg}`).catch(() => {});
    return NextResponse.json({ success: false, error: msg, log }, { status: 500 });
  }
}

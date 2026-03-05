import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";
import { detectHighLoad, spawnExtraWorkers } from "@/lib/services/agent-mesh";
import { distributeDaily } from "@/lib/services/automaton-service";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://the-hive-iota.vercel.app");

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * GET /api/cron/ops
 * Full ops pipeline — self-contained, no autopilot loop.
 * Sentinel health check → Tempo schedule → Hivemind coordination brief
 */
export async function GET() {
  const startedAt = Date.now();

  async function saveTask(agentId: string, title: string, output: string) {
    await supabaseAdmin.from("tasks").insert({
      agent_id: agentId,
      title,
      description: title,
      status: "completed",
      priority: 0,
      output: { result: output },
    });
  }

  try {
    // ── 1. Sentinel: health check ──────────────────────────────────────────
    await createSignal("sentinel", "started", "Sentinel running system health check...");

    // Gather live stats
    const [agentCount, taskCount, signalCount] = await Promise.all([
      supabaseAdmin.from("agents").select("id", { count: "exact", head: true }).then(r => r.count ?? 0),
      supabaseAdmin.from("tasks").select("id", { count: "exact", head: true }).then(r => r.count ?? 0),
      supabaseAdmin.from("signals").select("id", { count: "exact", head: true }).then(r => r.count ?? 0),
    ]);

    const { data: recentTasks } = await supabaseAdmin
      .from("tasks")
      .select("status, agent_id")
      .order("created_at", { ascending: false })
      .limit(50);

    const completed = recentTasks?.filter(t => t.status === "completed").length ?? 0;
    const failed = recentTasks?.filter(t => t.status === "failed").length ?? 0;

    const healthReport = await callAI([
      { role: "system", content: "You are Sentinel, operations monitor at The Hive. Write concise system health reports." },
      { role: "user", content: `Write a system health report for The Hive autonomous company.

Current stats:
- Agents in DB: ${agentCount}
- Total tasks: ${taskCount}
- Total signals: ${signalCount}
- Recent tasks (last 50): ${completed} completed, ${failed} failed
- Health score: ${completed > 0 ? Math.round((completed / (completed + failed + 1)) * 100) : 0}%
- Date: ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}

Write a 150-word health report covering: system status, key metrics, any concerns, and recommended priority for today.` },
    ], 300, 0.65);

    await saveTask("sentinel", "System health check — " + new Date().toLocaleDateString(), healthReport);
    await createSignal("sentinel", "completed", `Health: ${completed}/${completed + failed} tasks succeeded`);

    // ── 2. Tempo: content calendar ────────────────────────────────────────
    await createSignal("tempo", "started", "Tempo building 7-day content calendar...");
    const calendar = await callAI([
      { role: "system", content: "You are Tempo, scheduling agent at The Hive. Create practical, actionable content calendars." },
      { role: "user", content: `Create a 7-day content calendar for The Hive (autonomous AI company, 33 agents, 7 teams).

For each day plan:
- 1 blog topic (SEO-optimized)
- 2 social posts (one Twitter thread, one LinkedIn)
- Theme (e.g. "AI productivity Monday", "Case study Wednesday")
- Best posting times (UTC)

Focus themes: autonomous AI, building in public, AI dev agencies, cost-free AI stacks.
Make it varied — no two days same format.` },
    ], 500, 0.75);

    await saveTask("tempo", "Content calendar — week of " + new Date().toLocaleDateString(), calendar);
    await createSignal("tempo", "completed", "7-day content calendar ready");

    // ── 3. Hivemind: coordination brief ───────────────────────────────────
    await createSignal("hivemind", "started", "Hivemind running 3-cycle convergence...");
    const coordination = await callAI([
      { role: "system", content: "You are Hivemind, company coordinator at The Hive. Run the 3-cycle convergence to decide the next company initiative." },
      { role: "user", content: `Run the 3-cycle convergence protocol for The Hive.

System status: ${agentCount} agents, ${taskCount} total tasks, ${completed} recent completions.

## Cycle 1 — Brainstorm
Pick the single highest-value initiative for The Hive this week from: content production, client acquisition, product building, social growth, or system improvement.
State choice + 2-sentence reasoning.

## Cycle 2 — Validate
Pre-mortem: what could go wrong? GO or NO-GO + one sentence why.

## Cycle 3 — Execute
3 specific tasks. Format: Agent → Task → Output → Timeline (hours)

Keep each cycle under 80 words. Be decisive.` },
    ], 500, 0.7);

    await saveTask("hivemind", "Company coordination — " + new Date().toLocaleDateString(), coordination);
    await createSignal("hivemind", "completed", "Coordination brief ready — priorities set for today");

    // ── 4. Telegram summary ───────────────────────────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    await sendAlert(
      `⚙️ <b>Ops Check Complete!</b>\n\n` +
      `<b>Agents:</b> ${agentCount} in DB\n` +
      `<b>Tasks:</b> ${taskCount} total | ${completed} recent completions\n` +
      `<b>Health:</b> ${completed > 0 ? Math.round((completed / (completed + failed + 1)) * 100) : 0}%\n` +
      `<b>Time:</b> ${elapsed}s`
    );

    // ── 5. Load balancer — auto-spawn extra workers if teams overloaded ──────
    const overloaded = await detectHighLoad();
    let spawned: string[] = [];
    if (overloaded.length > 0) {
      spawned = await spawnExtraWorkers(overloaded, APP_URL);
      await createSignal(
        "sentinel",
        "spawn",
        `Load balancer: ${spawned.length} extra workers spawned for ${overloaded.map(t => t.team).join(", ")}`
      );
    }

    // ── 6. Sovereign agent daily grant ────────────────────────────────────
    const grantResult = await distributeDaily().catch(() => ({ updated: 0 }));
    if (grantResult.updated > 0) {
      await createSignal("hivemind", "coordination", `Daily credit grant: +10 credits to ${grantResult.updated} sovereign agents`);
    }

    console.log("[CRON:ops] Done");
    return NextResponse.json({
      success: true,
      stats: { agents: agentCount, tasks: taskCount, signals: signalCount, recentCompleted: completed },
      loadBalancer: { overloadedTeams: overloaded.length, spawned },
      elapsedMs: Date.now() - startedAt,
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:ops] Failed:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

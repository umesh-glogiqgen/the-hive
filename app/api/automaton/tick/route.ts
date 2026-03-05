/**
 * POST /api/automaton/tick — Run one ReAct loop turn for an agent
 *
 * Body: { agentId: string, task: string }
 * Or:   { agentId: "all" } — tick all running agents
 */

import { NextResponse } from "next/server";
import { runAgentTurn, getAllAgents, distributeDaily } from "@/lib/services/automaton-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  // Daily distribution (called from cron)
  if (body.action === "daily_grant") {
    const result = await distributeDaily();
    return NextResponse.json({ ok: true, ...result });
  }

  // Tick ALL alive agents
  if (body.agentId === "all") {
    const agents = await getAllAgents();
    const alive = agents.filter(a => a.status !== "dead" && a.tier !== "dead");

    const results = [];
    for (const agent of alive.slice(0, 5)) { // Max 5 at once (prevent timeouts)
      const task = body.task || agent.genesisPrompt;
      const result = await runAgentTurn(agent.id, task);
      results.push({ agentId: agent.id, agentName: agent.name, ...result });
    }

    await createSignal(
      "hivemind",
      "coordination",
      `Ticked ${results.length} sovereign agents — ${results.filter(r => r.success).length} succeeded`
    ).catch(() => {});

    return NextResponse.json({ ok: true, results, count: results.length });
  }

  // Tick a specific agent
  if (!body.agentId || !body.task) {
    return NextResponse.json({
      ok: false,
      error: "Required: agentId (or 'all'), task — or action: 'daily_grant'",
    }, { status: 400 });
  }

  const result = await runAgentTurn(body.agentId, body.task);

  await createSignal(
    body.agentId,
    "task",
    `Turn: ${result.action} — ${result.success ? "✅ success" : "❌ failed"} (${result.creditsEarned > 0 ? "+" : ""}${result.creditsEarned} credits)`
  ).catch(() => {});

  return NextResponse.json({ ok: true, ...result });
}

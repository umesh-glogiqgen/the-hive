/**
 * GET /api/automaton/status — Full sovereign agent fleet status
 *
 * Shows all agents: credits, survival tier, task history, lineage.
 */

import { NextResponse } from "next/server";
import { getAllAgents, getSurvivalTier } from "@/lib/services/automaton-service";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const agentId = searchParams.get("id");

  if (agentId) {
    // Single agent detail + recent tasks
    const { data: agent } = await supabaseAdmin
      .from("sovereign_agents")
      .select("*")
      .eq("id", agentId)
      .single();

    if (!agent) {
      return NextResponse.json({ ok: false, error: "Agent not found" }, { status: 404 });
    }

    const { data: tasks } = await supabaseAdmin
      .from("sovereign_tasks")
      .select("*")
      .eq("agent_id", agentId)
      .order("created_at", { ascending: false })
      .limit(10);

    const { data: children } = await supabaseAdmin
      .from("sovereign_agents")
      .select("id, name, credits, tier, status")
      .eq("parent_id", agentId);

    return NextResponse.json({
      ok: true,
      agent,
      recentTasks: tasks || [],
      children: children || [],
    });
  }

  // Fleet overview
  const agents = await getAllAgents();

  const byTier = {
    normal: agents.filter(a => a.tier === "normal").length,
    low_compute: agents.filter(a => a.tier === "low_compute").length,
    critical: agents.filter(a => a.tier === "critical").length,
    dead: agents.filter(a => a.tier === "dead").length,
  };

  const alive = agents.filter(a => a.tier !== "dead");
  const totalCredits = alive.reduce((sum, a) => sum + (a.credits || 0), 0);
  const totalTasksSucceeded = alive.reduce((sum, a) => sum + (a.tasksSucceeded || 0), 0);
  const totalTasksCompleted = alive.reduce((sum, a) => sum + (a.tasksCompleted || 0), 0);

  return NextResponse.json({
    ok: true,
    fleet: {
      total: agents.length,
      alive: alive.length,
      dead: byTier.dead,
      totalCredits: Math.round(totalCredits * 10) / 10,
      successRate: totalTasksCompleted > 0
        ? Math.round(totalTasksSucceeded / totalTasksCompleted * 100)
        : 0,
      byTier,
    },
    agents: agents.map(a => ({
      id: a.id,
      name: a.name,
      role: a.role,
      credits: Math.round((a.credits || 0) * 10) / 10,
      tier: a.tier,
      status: a.status,
      tasksCompleted: a.tasksCompleted || 0,
      tasksSucceeded: a.tasksSucceeded || 0,
      parentId: a.parentId,
      lastActive: a.lastActive,
    })),
    timestamp: new Date().toISOString(),
  });
}

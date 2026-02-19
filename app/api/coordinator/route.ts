/**
 * POST /api/coordinator
 * Parallel fan-out / fan-in coordinator for multi-agent pipelines.
 *
 * Actions:
 *   { action: "fanout", tasks: [...] }              → queue multiple tasks in parallel
 *   { action: "fanin", taskIds: [...], coordinationId } → wait for tasks to complete
 *   { action: "pipeline", team: "content"|"dev"|"research"|"business"|"ops" }
 *                                                   → run full team pipeline with stage parallelism
 *   { action: "all" }                               → run ALL 5 teams simultaneously
 *
 * GET /api/coordinator?coordinationId=X             → poll status of a coordination
 */

import { NextRequest, NextResponse } from "next/server";
import {
  fanOut,
  fanIn,
  fanOutAndIn,
  coordinateTeamPipeline,
  coordinateAllTeams,
  type FanOutTask,
} from "@/lib/services/coordinator";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { AgentId } from "@/lib/agents/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 min — pipelines take time

// ── GET: poll coordination status ────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const coordinationId = url.searchParams.get("coordinationId");

  if (!coordinationId) {
    return NextResponse.json({
      message: "Fan-out/Fan-in coordinator",
      endpoints: {
        "POST { action: 'fanout', tasks: [...] }": "Queue tasks in parallel",
        "POST { action: 'fanin', taskIds, coordinationId }": "Wait for tasks",
        "POST { action: 'pipeline', team }": "Run team pipeline",
        "POST { action: 'all' }": "Run all 5 teams",
        "GET ?coordinationId=X": "Poll coordination status",
      },
      teams: ["content", "dev", "research", "business", "ops"],
    });
  }

  // Poll task statuses for a coordination
  const { data: tasks } = await supabaseAdmin
    .from("tasks")
    .select("id, agent_id, title, status, output, created_at, completed_at")
    .like("description", `%[coordination:${coordinationId}]%`);

  const rows = tasks ?? [];
  const total = rows.length;
  const completed = rows.filter((t) => t.status === "completed").length;
  const failed = rows.filter((t) => t.status === "failed").length;
  const running = rows.filter((t) => t.status === "in_progress").length;
  const queued = rows.filter((t) => t.status === "queued").length;

  return NextResponse.json({
    coordinationId,
    total,
    completed,
    failed,
    running,
    queued,
    done: completed + failed >= total && total > 0,
    tasks: rows.map((t) => ({
      id: t.id,
      agentId: t.agent_id,
      title: t.title,
      status: t.status,
      completedAt: t.completed_at,
    })),
  });
}

// ── POST: execute coordination actions ───────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action } = body;

    // ── Fan-out: queue tasks in parallel ──────────────────────────────────
    if (action === "fanout") {
      const { tasks, label } = body as {
        tasks: FanOutTask[];
        label?: string;
      };

      if (!Array.isArray(tasks) || tasks.length === 0) {
        return NextResponse.json({ error: "tasks array required" }, { status: 400 });
      }

      // Validate agentIds
      const validatedTasks: FanOutTask[] = tasks.map((t) => ({
        agentId: t.agentId as AgentId,
        title: t.title || `Task for ${t.agentId}`,
        description: t.description || "",
        priority: t.priority ?? 5,
        input: t.input ?? {},
      }));

      const result = await fanOut(validatedTasks, label);
      return NextResponse.json({
        success: true,
        coordinationId: result.coordinationId,
        taskIds: result.taskIds,
        message: `${result.taskIds.length} tasks queued in parallel. Poll GET /api/coordinator?coordinationId=${result.coordinationId}`,
      });
    }

    // ── Fan-in: wait for tasks to complete ────────────────────────────────
    if (action === "fanin") {
      const { taskIds, coordinationId, timeoutMs } = body as {
        taskIds: string[];
        coordinationId: string;
        timeoutMs?: number;
      };

      if (!Array.isArray(taskIds) || !coordinationId) {
        return NextResponse.json({ error: "taskIds and coordinationId required" }, { status: 400 });
      }

      const result = await fanIn(taskIds, coordinationId, timeoutMs ?? 120_000);
      return NextResponse.json({ success: result.status !== "failed", ...result });
    }

    // ── Fan-out + Fan-in combined ─────────────────────────────────────────
    if (action === "fanout_and_in") {
      const { tasks, label, timeoutMs } = body as {
        tasks: FanOutTask[];
        label?: string;
        timeoutMs?: number;
      };

      if (!Array.isArray(tasks) || tasks.length === 0) {
        return NextResponse.json({ error: "tasks array required" }, { status: 400 });
      }

      const result = await fanOutAndIn(tasks, label, timeoutMs);
      return NextResponse.json({ success: true, ...result });
    }

    // ── Team pipeline ─────────────────────────────────────────────────────
    if (action === "pipeline") {
      const { team, context } = body as {
        team: "content" | "dev" | "research" | "business" | "ops";
        context?: Record<string, unknown>;
      };

      if (!team) {
        return NextResponse.json({ error: "team required: content|dev|research|business|ops" }, { status: 400 });
      }

      const result = await coordinateTeamPipeline(team, context);
      return NextResponse.json(result);
    }

    // ── Run all teams ─────────────────────────────────────────────────────
    if (action === "all") {
      const { context } = body as { context?: Record<string, unknown> };
      const results = await coordinateAllTeams(context);
      const totalTasks = results.reduce((s, r) => s + r.totalTasksCompleted, 0);
      return NextResponse.json({
        success: true,
        teamsRan: results.length,
        totalTasksCompleted: totalTasks,
        results: results.map((r) => ({
          team: r.team,
          stages: r.stages,
          tasksCompleted: r.totalTasksCompleted,
          success: r.success,
        })),
      });
    }

    return NextResponse.json(
      { error: "Unknown action. Use: fanout | fanin | fanout_and_in | pipeline | all" },
      { status: 400 }
    );
  } catch (err) {
    console.error("[coordinator] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

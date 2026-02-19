/**
 * Coordinator Service — Fan-out / Fan-in parallel agent pipelines
 * Inspired by OpenWhale's sessions-fanout-tool.ts + agents/coordinator.ts
 *
 * Pattern:
 *   fanOut([task1, task2, task3])   → queues all tasks in parallel, returns coordinationId
 *   fanIn(coordinationId)           → waits for all tasks to complete, returns results
 *   coordinateTeamPipeline(team)    → runs a full team pipeline with smart parallelism
 *
 * Example: Content pipeline fan-out
 *   Scout researches topic  ──┐
 *   Quill writes article    ──┼── all queued in parallel → fan-in → Buzz posts
 *   Canvas designs image    ──┘
 */

import { supabaseAdmin as supabase } from "@/lib/supabase/server";
import { createTask } from "./task-service";
import { createSignal } from "./signal-service";
import type { AgentId } from "@/lib/agents/types";

export interface FanOutTask {
  agentId: AgentId;
  title: string;
  description: string;
  priority?: number;
  input?: Record<string, unknown>;
}

export interface CoordinationResult {
  coordinationId: string;
  taskIds: string[];
  status: "running" | "completed" | "partial" | "failed";
  results: Array<{
    taskId: string;
    agentId: AgentId;
    status: string;
    output: Record<string, unknown>;
  }>;
  completedCount: number;
  totalCount: number;
  startedAt: string;
  completedAt: string | null;
}

// ── Generate a coordination ID ──────────────────────────────────────────────
function makeCoordinationId(): string {
  return `coord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── Fan-out: queue multiple tasks in parallel ──────────────────────────────
export async function fanOut(
  tasks: FanOutTask[],
  label?: string
): Promise<{ coordinationId: string; taskIds: string[] }> {
  const coordinationId = makeCoordinationId();
  const taskIds: string[] = [];

  await createSignal(
    "hivemind",
    "started",
    `Fan-out: queuing ${tasks.length} parallel tasks${label ? ` — ${label}` : ""}`,
    { coordinationId, agents: tasks.map((t) => t.agentId), label }
  );

  // Queue all tasks in parallel
  const queued = await Promise.allSettled(
    tasks.map((t) =>
      createTask(
        t.title,
        `[coordination:${coordinationId}] ${t.description}`,
        t.agentId,
        t.priority ?? 5,
        t.input
      )
    )
  );

  for (const result of queued) {
    if (result.status === "fulfilled" && result.value?.id) {
      taskIds.push(result.value.id);
    }
  }

  await createSignal(
    "hivemind",
    "working",
    `Fan-out queued ${taskIds.length}/${tasks.length} tasks (coordinationId: ${coordinationId})`,
    { coordinationId, taskIds }
  );

  return { coordinationId, taskIds };
}

// ── Fan-in: wait for all queued tasks to complete ─────────────────────────
export async function fanIn(
  taskIds: string[],
  coordinationId: string,
  timeoutMs = 300_000 // 5 minutes default
): Promise<CoordinationResult> {
  const startedAt = new Date().toISOString();
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const { data: rows } = await supabase
      .from("tasks")
      .select("id, agent_id, status, output")
      .in("id", taskIds);

    const rowMap = new Map((rows ?? []).map((r) => [r.id, r]));

    const results = taskIds.map((id) => {
      const row = rowMap.get(id);
      return {
        taskId: id,
        agentId: (row?.agent_id ?? null) as AgentId,
        status: row?.status ?? "unknown",
        output: (row?.output ?? {}) as Record<string, unknown>,
      };
    });

    const completedCount = results.filter(
      (r) => r.status === "completed" || r.status === "failed"
    ).length;

    const allDone = completedCount >= taskIds.length;

    if (allDone) {
      const anyFailed = results.some((r) => r.status === "failed");
      const status: CoordinationResult["status"] =
        anyFailed ? "partial" : "completed";

      await createSignal(
        "hivemind",
        "completed",
        `Fan-in: ${completedCount}/${taskIds.length} tasks done (${status})`,
        { coordinationId, completedCount, status }
      );

      return {
        coordinationId,
        taskIds,
        status,
        results,
        completedCount,
        totalCount: taskIds.length,
        startedAt,
        completedAt: new Date().toISOString(),
      };
    }

    // Wait 3 seconds before polling again
    await new Promise((r) => setTimeout(r, 3000));
  }

  // Timeout — return partial results
  await createSignal(
    "hivemind",
    "error",
    `Fan-in timeout after ${timeoutMs / 1000}s (coordinationId: ${coordinationId})`,
    { coordinationId, taskIds }
  );

  return {
    coordinationId,
    taskIds,
    status: "partial",
    results: [],
    completedCount: 0,
    totalCount: taskIds.length,
    startedAt,
    completedAt: new Date().toISOString(),
  };
}

// ── Fan-out + Fan-in in one call ──────────────────────────────────────────
export async function fanOutAndIn(
  tasks: FanOutTask[],
  label?: string,
  timeoutMs?: number
): Promise<CoordinationResult> {
  const { coordinationId, taskIds } = await fanOut(tasks, label);
  return fanIn(taskIds, coordinationId, timeoutMs);
}

// ── Team pipeline definitions ─────────────────────────────────────────────

type PipelineStage = FanOutTask[];

export interface TeamPipelineResult {
  team: string;
  stages: number;
  stageResults: CoordinationResult[];
  totalTasksCompleted: number;
  success: boolean;
}

/**
 * Run a multi-stage team pipeline.
 * Tasks in the same stage run in parallel; stages run sequentially.
 *
 * Content pipeline:
 *   Stage 1 (parallel): Scout + Radar scan trends
 *   Stage 2 (parallel): Quill writes + Canvas designs
 *   Stage 3 (sequential): Buzz posts + Showcase publishes
 *
 * Dev pipeline:
 *   Stage 1: Spark finds problem
 *   Stage 2 (parallel): Flux designs + Sage analyzes
 *   Stage 3 (parallel): Minion codes + Lint reviews
 *   Stage 4: Probe tests → Xalt deploys
 */
export async function coordinateTeamPipeline(
  team: "content" | "dev" | "research" | "business" | "ops",
  context?: Record<string, unknown>
): Promise<TeamPipelineResult> {
  const ctx = context ?? {};
  let stages: PipelineStage[];

  switch (team) {
    case "content":
      stages = [
        // Stage 1: Research
        [
          {
            agentId: "scout",
            title: "Find trending topic for content",
            description: "Search for the most engaging AI/tech topic trending right now. Pick one topic with high engagement potential.",
            priority: 8,
            input: ctx,
          },
          {
            agentId: "radar",
            title: "Scan social signals for content angle",
            description: "Find what's being discussed on Twitter, Reddit, Hacker News about AI and web development right now.",
            priority: 7,
            input: ctx,
          },
        ],
        // Stage 2: Create
        [
          {
            agentId: "quill",
            title: "Write article/thread from research",
            description: "Using the trending topic found by Scout, write a compelling article or Twitter thread. Include actionable insights, personal angle, concrete examples.",
            priority: 8,
            input: ctx,
          },
          {
            agentId: "canvas",
            title: "Generate visual for content",
            description: "Create an eye-catching image that represents the trending topic. Use Pollinations.ai. Make it viral-worthy.",
            priority: 7,
            input: ctx,
          },
        ],
        // Stage 3: Publish
        [
          {
            agentId: "buzz",
            title: "Publish content to all social platforms",
            description: "Take the article and image created and publish to Telegram, Bluesky, Twitter, Discord. Adapt format for each platform.",
            priority: 9,
            input: ctx,
          },
          {
            agentId: "showcase",
            title: "Add content to public portfolio",
            description: "Add today's best content piece to the portfolio/gallery page for social proof.",
            priority: 6,
            input: ctx,
          },
        ],
      ];
      break;

    case "dev":
      stages = [
        // Stage 1: Discover problem
        [
          {
            agentId: "spark",
            title: "Find real-world problem to solve",
            description: "Find a genuine pain point that a web app or tool could solve. Look at Reddit complaints, Twitter rants, ProductHunt feedback. Pick something buildable in < 1 day.",
            priority: 8,
            input: ctx,
          },
        ],
        // Stage 2: Design + Plan (parallel)
        [
          {
            agentId: "flux",
            title: "Design UI/UX for the solution",
            description: "Create a UI design plan for solving the discovered problem. Include component list, color scheme, layout description. Use shadcn/ui components.",
            priority: 8,
            input: ctx,
          },
          {
            agentId: "sage",
            title: "Technical architecture plan",
            description: "Plan the technical architecture: Next.js components, API routes, data models, external APIs needed. Output as structured JSON.",
            priority: 7,
            input: ctx,
          },
        ],
        // Stage 3: Build + Review (parallel)
        [
          {
            agentId: "minion",
            title: "Build the solution",
            description: "Code the solution based on Flux's design and Sage's architecture. Create clean, working Next.js + TypeScript components. Focus on core functionality.",
            priority: 9,
            input: ctx,
          },
          {
            agentId: "lint",
            title: "Review code quality",
            description: "Review the implementation for bugs, security issues, performance problems. Flag any critical issues.",
            priority: 6,
            input: ctx,
          },
        ],
        // Stage 4: Test + Deploy
        [
          {
            agentId: "probe",
            title: "Test the implementation",
            description: "Test the built solution. Check API routes, UI interactions, edge cases. Report pass/fail.",
            priority: 7,
            input: ctx,
          },
          {
            agentId: "xalt",
            title: "Deploy to production",
            description: "Deploy the solution to Vercel/Cloudflare. Record the live URL in deployments table.",
            priority: 8,
            input: ctx,
          },
        ],
      ];
      break;

    case "research":
      stages = [
        // Stage 1: Multi-source scan (parallel)
        [
          {
            agentId: "scout",
            title: "Scan news + blogs for AI trends",
            description: "Use web search to find the latest AI agent developments, new tools, breakthrough papers from the last 48 hours.",
            priority: 8,
            input: ctx,
          },
          {
            agentId: "nexus",
            title: "Collect market data",
            description: "Research market sizing, funding rounds, competitor launches in the AI agents space. Focus on actionable competitive intelligence.",
            priority: 7,
            input: ctx,
          },
        ],
        // Stage 2: Analyze + Synthesize (parallel)
        [
          {
            agentId: "sage",
            title: "Synthesize research into insights",
            description: "Analyze all data from Scout and Nexus. Identify 3 key insights, 2 opportunities, 1 threat. Output structured report.",
            priority: 9,
            input: ctx,
          },
        ],
      ];
      break;

    case "business":
      stages = [
        // Stage 1: Find opportunities (parallel)
        [
          {
            agentId: "hunter",
            title: "Hunt for freelance clients worldwide",
            description: "Search Reddit, Twitter, Google, ProductHunt for businesses needing web development. Find at least 5 quality prospects.",
            priority: 9,
            input: ctx,
          },
        ],
        // Stage 2: Outreach (parallel)
        [
          {
            agentId: "forge",
            title: "Write and send outreach emails",
            description: "For each new prospect found by Hunter, write personalized cold email. Use prospect's specific need as hook. Send via Resend.",
            priority: 9,
            input: ctx,
          },
          {
            agentId: "ledger",
            title: "Update revenue projections",
            description: "Update pipeline metrics: new prospects, email open rates, win probability. Calculate projected monthly revenue from current pipeline.",
            priority: 6,
            input: ctx,
          },
        ],
      ];
      break;

    case "ops":
    default:
      stages = [
        // Stage 1: Health check (parallel)
        [
          {
            agentId: "sentinel",
            title: "Check system health",
            description: "Check: agent error rates, stuck tasks (>30min), queue depth, API failures. Flag anything critical.",
            priority: 9,
            input: ctx,
          },
          {
            agentId: "tempo",
            title: "Optimize task scheduling",
            description: "Review current task queue. Reorder by priority + agent availability. Cancel duplicate tasks. Report any scheduling conflicts.",
            priority: 7,
            input: ctx,
          },
        ],
        // Stage 2: Coordinate
        [
          {
            agentId: "hivemind",
            title: "Coordinate all teams",
            description: "Review outputs from Sentinel and Tempo. Assign new tasks to idle agents. Ensure all pipelines are running. Log daily summary.",
            priority: 8,
            input: ctx,
          },
        ],
      ];
      break;
  }

  // ── Run stages sequentially, tasks within each stage in parallel ──────────
  const stageResults: CoordinationResult[] = [];
  let totalTasksCompleted = 0;

  await createSignal(
    "hivemind",
    "started",
    `Team pipeline started: ${team} (${stages.length} stages)`,
    { team, stageCount: stages.length }
  );

  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    await createSignal(
      "hivemind",
      "working",
      `${team} pipeline — stage ${i + 1}/${stages.length}: ${stage.map((t) => t.agentId).join(", ")}`,
      { team, stage: i + 1, agents: stage.map((t) => t.agentId) }
    );

    const result = await fanOutAndIn(
      stage,
      `${team} stage ${i + 1}`,
      120_000 // 2 min per stage
    );

    stageResults.push(result);
    totalTasksCompleted += result.completedCount;

    // Stop if a stage completely failed (nothing completed)
    if (result.completedCount === 0) {
      await createSignal(
        "hivemind",
        "error",
        `${team} pipeline stalled at stage ${i + 1} — no tasks completed`,
        { team, stage: i + 1 }
      );
      break;
    }
  }

  const success = totalTasksCompleted > 0;

  await createSignal(
    "hivemind",
    "completed",
    `${team} pipeline finished — ${totalTasksCompleted} tasks completed across ${stageResults.length} stages`,
    { team, totalTasksCompleted, stages: stageResults.length, success }
  );

  return {
    team,
    stages: stageResults.length,
    stageResults,
    totalTasksCompleted,
    success,
  };
}

// ── Convenience: run all 5 team pipelines simultaneously ──────────────────
export async function coordinateAllTeams(
  context?: Record<string, unknown>
): Promise<TeamPipelineResult[]> {
  await createSignal(
    "hivemind",
    "started",
    "Starting ALL team pipelines simultaneously (full company run)",
    { teams: ["content", "dev", "research", "business", "ops"] }
  );

  const results = await Promise.allSettled([
    coordinateTeamPipeline("content", context),
    coordinateTeamPipeline("dev", context),
    coordinateTeamPipeline("research", context),
    coordinateTeamPipeline("business", context),
    coordinateTeamPipeline("ops", context),
  ]);

  const teamResults = results
    .filter((r): r is PromiseFulfilledResult<TeamPipelineResult> => r.status === "fulfilled")
    .map((r) => r.value);

  const totalTasks = teamResults.reduce((s, r) => s + r.totalTasksCompleted, 0);

  await createSignal(
    "hivemind",
    "completed",
    `All teams ran — ${totalTasks} total tasks completed`,
    { teamResults: teamResults.map((r) => ({ team: r.team, tasks: r.totalTasksCompleted })) }
  );

  return teamResults;
}

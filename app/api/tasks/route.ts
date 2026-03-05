import { NextRequest, NextResponse } from "next/server";
import { createTask, getRecentTasks } from "@/lib/services/task-service";

// Force dynamic rendering (skip during build)
export const dynamic = 'force-dynamic';
import { routeTask } from "@/lib/services/ai-service";
import { routeTask as agenticFlowRoute } from "@/lib/services/agentic-flow-service";
import { createSignal } from "@/lib/services/signal-service";
import { processQueuedTasks } from "@/lib/services/engine";
import type { AgentId } from "@/lib/agents/types";

export async function GET() {
  try {
    const tasks = await getRecentTasks(30);
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description = "" } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 });
    }

    // Route the task: try agentic-flow Q-learning router first, fallback to AI service
    let agentId: string;
    const afRoute = await agenticFlowRoute(title.trim());
    if (afRoute.confidence >= 0.8) {
      agentId = afRoute.agent;
    } else {
      agentId = await routeTask(title.trim());
    }

    // Create the task
    const task = await createTask(title.trim(), description, agentId as AgentId, 0);

    // Signal that a task was queued
    await createSignal(
      "hivemind",
      "started",
      `Hive Mind routed task to ${agentId}: "${title.trim()}"`
    );

    // Process directly (no HTTP self-call)
    processQueuedTasks(1).catch(() => {});

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create task" },
      { status: 500 }
    );
  }
}

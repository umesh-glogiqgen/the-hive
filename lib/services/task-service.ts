import { supabaseAdmin } from "@/lib/supabase/server";
import type { Task, AgentId, TaskStatus } from "@/lib/agents/types";

function rowToTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    agentId: (row.agent_id as AgentId) ?? null,
    title: row.title as string,
    description: (row.description as string) ?? "",
    status: row.status as TaskStatus,
    priority: (row.priority as number) ?? 0,
    input: (row.input as Record<string, unknown>) ?? {},
    output: (row.output as Record<string, unknown>) ?? {},
    createdAt: row.created_at as string,
    startedAt: (row.started_at as string) ?? null,
    completedAt: (row.completed_at as string) ?? null,
  };
}

export async function createTask(
  title: string,
  description: string = "",
  agentId: AgentId | null = null,
  priority: number = 0,
  input: Record<string, unknown> = {}
): Promise<Task> {
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .insert({
      title,
      description,
      agent_id: agentId,
      priority,
      status: "queued",
      input,
    })
    .select()
    .single();

  if (error) throw error;
  return rowToTask(data);
}

export async function getQueuedTasks(): Promise<Task[]> {
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .select("*")
    .eq("status", "queued")
    .order("priority", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(rowToTask);
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
  output?: Record<string, unknown>
) {
  const updates: Record<string, unknown> = { status };

  if (status === "in_progress") {
    updates.started_at = new Date().toISOString();
  }
  if (status === "completed" || status === "failed") {
    updates.completed_at = new Date().toISOString();
  }
  if (output) {
    updates.output = output;
  }

  const { error } = await supabaseAdmin
    .from("tasks")
    .update(updates)
    .eq("id", taskId);

  if (error) throw error;
}

export async function assignTaskToAgent(taskId: string, agentId: AgentId) {
  const { error } = await supabaseAdmin
    .from("tasks")
    .update({
      agent_id: agentId,
      status: "in_progress",
      started_at: new Date().toISOString(),
    })
    .eq("id", taskId);

  if (error) throw error;
}

export async function getRecentTasks(limit = 20): Promise<Task[]> {
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map(rowToTask);
}

import { supabaseAdmin } from "@/lib/supabase/server";
import type { Agent, AgentId, AgentStatus } from "@/lib/agents/types";

export async function getAllAgents(): Promise<Agent[]> {
  const { data, error } = await supabaseAdmin
    .from("agents")
    .select("*")
    .order("id");

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id as AgentId,
    name: row.name,
    role: row.role,
    team: row.team,
    description: row.description,
    status: row.status as AgentStatus,
    tasksCompleted: row.tasks_completed,
    currentTaskId: row.current_task_id,
    color: row.color,
    icon: row.icon,
  }));
}

export async function updateAgentStatus(
  agentId: AgentId,
  status: AgentStatus,
  currentTaskId: string | null = null
) {
  const { error } = await supabaseAdmin
    .from("agents")
    .update({
      status,
      current_task_id: currentTaskId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", agentId);

  if (error) throw error;
}

export async function incrementTasksCompleted(agentId: AgentId) {
  const { error } = await supabaseAdmin.rpc("increment_tasks_completed", {
    agent_id_input: agentId,
  });

  // Fallback if RPC doesn't exist yet
  if (error) {
    const { data } = await supabaseAdmin
      .from("agents")
      .select("tasks_completed")
      .eq("id", agentId)
      .single();

    if (data) {
      await supabaseAdmin
        .from("agents")
        .update({
          tasks_completed: data.tasks_completed + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", agentId);
    }
  }
}

export async function getIdleAgentForTeam(team: string): Promise<Agent | null> {
  const { data, error } = await supabaseAdmin
    .from("agents")
    .select("*")
    .eq("team", team)
    .eq("status", "idle")
    .limit(1)
    .single();

  if (error || !data) return null;

  return {
    id: data.id as AgentId,
    name: data.name,
    role: data.role,
    team: data.team,
    description: data.description,
    status: data.status as AgentStatus,
    tasksCompleted: data.tasks_completed,
    currentTaskId: data.current_task_id,
    color: data.color,
    icon: data.icon,
  };
}

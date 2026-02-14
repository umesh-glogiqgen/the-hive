import { supabaseAdmin } from "@/lib/supabase/server";
import type { Signal, AgentId, SignalType } from "@/lib/agents/types";

export async function createSignal(
  agentId: AgentId,
  type: SignalType,
  message: string,
  metadata: Record<string, unknown> = {}
): Promise<Signal> {
  const { data, error } = await supabaseAdmin
    .from("signals")
    .insert({
      agent_id: agentId,
      type,
      message,
      metadata,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    agentId: data.agent_id as AgentId,
    type: data.type as SignalType,
    message: data.message,
    metadata: data.metadata ?? {},
    createdAt: data.created_at,
  };
}

export async function getRecentSignals(limit = 30): Promise<Signal[]> {
  const { data, error } = await supabaseAdmin
    .from("signals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    agentId: row.agent_id as AgentId,
    type: row.type as SignalType,
    message: row.message,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
  }));
}

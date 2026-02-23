import { supabaseAdmin } from "@/lib/supabase/server";
import { AgentId, SignalType } from "@/lib/agents/types";

/**
 * Emit a real-time signal to the dashboard via Supabase
 */
export async function emitSignal(
  agentId: AgentId,
  type: SignalType,
  message: string,
  metadata: Record<string, any> = {}
) {
  try {
    const { error } = await supabaseAdmin.from("signals").insert({
      agent_id: agentId,
      type: type,
      message: message,
      metadata: metadata,
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error(`[Signal] Error emitting signal for ${agentId}:`, error.message);
    }
  } catch (err) {
    console.error(`[Signal] Fatal error emitting signal for ${agentId}:`, err);
  }
}

// Alias — many services import createSignal
export const createSignal = emitSignal;

// Fetch recent signals from the database
export async function getRecentSignals(limit: number = 30) {
  const { data, error } = await supabaseAdmin
    .from("signals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

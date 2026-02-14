// Agent Memory Service — persistent knowledge between runs
// Stores what agents learn, discover, and accomplish so they don't start fresh

import { supabaseAdmin } from "@/lib/supabase/server";
import type { AgentId } from "@/lib/agents/types";

export interface Memory {
  id: string;
  agentId: AgentId;
  category: string;
  content: string;
  importance: number; // 1-10, higher = more important
  metadata: Record<string, unknown>;
  createdAt: string;
  expiresAt: string | null;
}

// Store a new memory for an agent
export async function rememberContext(
  agentId: AgentId,
  category: string,
  content: string,
  importance: number = 5,
  metadata: Record<string, unknown> = {},
  expiresInDays: number | null = null
): Promise<Memory> {
  const expiresAt = expiresInDays
    ? new Date(Date.now() + expiresInDays * 86400000).toISOString()
    : null;

  const { data, error } = await supabaseAdmin
    .from("memories")
    .insert({
      agent_id: agentId,
      category,
      content,
      importance,
      metadata,
      expires_at: expiresAt,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    agentId: data.agent_id as AgentId,
    category: data.category,
    content: data.content,
    importance: data.importance,
    metadata: data.metadata ?? {},
    createdAt: data.created_at,
    expiresAt: data.expires_at,
  };
}

// Recall memories for an agent, filtered by category and sorted by importance
export async function recallMemories(
  agentId: AgentId,
  category?: string,
  limit: number = 10
): Promise<Memory[]> {
  let query = supabaseAdmin
    .from("memories")
    .select("*")
    .eq("agent_id", agentId)
    .order("importance", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (category) {
    query = query.eq("category", category);
  }

  // Exclude expired memories
  query = query.or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    agentId: row.agent_id as AgentId,
    category: row.category,
    content: row.content,
    importance: row.importance,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  }));
}

// Recall memories across ALL agents (for cross-team knowledge)
export async function recallTeamMemories(
  category: string,
  limit: number = 20
): Promise<Memory[]> {
  const { data, error } = await supabaseAdmin
    .from("memories")
    .select("*")
    .eq("category", category)
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order("importance", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    agentId: row.agent_id as AgentId,
    category: row.category,
    content: row.content,
    importance: row.importance,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  }));
}

// Build a context string from memories to inject into agent prompts
export async function buildMemoryContext(agentId: AgentId): Promise<string> {
  const memories = await recallMemories(agentId, undefined, 15);
  if (memories.length === 0) return "";

  const grouped: Record<string, string[]> = {};
  for (const m of memories) {
    if (!grouped[m.category]) grouped[m.category] = [];
    grouped[m.category].push(m.content);
  }

  let context = "\n\n--- YOUR MEMORY (things you've learned) ---\n";
  for (const [cat, items] of Object.entries(grouped)) {
    context += `\n[${cat.toUpperCase()}]\n`;
    for (const item of items) {
      context += `- ${item}\n`;
    }
  }
  context += "--- END MEMORY ---\n";

  return context;
}

// Clean up expired memories
export async function cleanExpiredMemories(): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("memories")
    .delete()
    .lt("expires_at", new Date().toISOString())
    .not("expires_at", "is", null)
    .select("id");

  if (error) throw error;
  return data?.length ?? 0;
}

// Memory categories used throughout the system
export const MEMORY_CATEGORIES = {
  TREND_DISCOVERED: "trend_discovered",
  CONTENT_PUBLISHED: "content_published",
  JOB_FOUND: "job_found",
  PROPOSAL_SENT: "proposal_sent",
  WEBSITE_BUILT: "website_built",
  CLIENT_INTERACTION: "client_interaction",
  REVENUE_EARNED: "revenue_earned",
  LESSON_LEARNED: "lesson_learned",
  SKILL_IMPROVED: "skill_improved",
  FEEDBACK_RECEIVED: "feedback_received",
  MARKET_INSIGHT: "market_insight",
  COMPETITOR_INFO: "competitor_info",
} as const;
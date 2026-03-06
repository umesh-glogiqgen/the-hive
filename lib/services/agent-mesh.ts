/**
 * Agent Mesh — AI-to-AI Communication Layer
 *
 * Inspired by:
 *   - Ruflo v3: Queen/Worker swarm topology, Q-Learning routing, peer-to-peer mesh
 *   - Automaton: InboxMessage system, spawnChild(), children table
 *   - uAgents: network-registered agents that message each other
 *
 * Architecture:
 *   - Every agent has an INBOX (Supabase agent_inbox table)
 *   - Any agent can SEND a message to any other agent
 *   - Hivemind = Queen (coordinates all) — other 32 = Workers
 *   - When task queue for a team exceeds threshold → spawn extra workers
 *   - Q-Score tracks each agent's success rate → best agent gets routed first
 *
 * Usage:
 *   import { agentSend, agentInbox, routeBestAgent } from "@/lib/services/agent-mesh"
 *
 *   // Agent Quill tells Buzz to post something
 *   await agentSend("quill", "buzz", "post_content", { text: "...", imageUrl: "..." })
 *
 *   // Buzz reads inbox
 *   const messages = await agentInbox("buzz")
 *
 *   // Route task to best available agent in research team
 *   const agent = await routeBestAgent("research", "analyze_topic")
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";

// ── Agent registry (Ruflo: queen + worker topology) ────────────────────────────

export const AGENT_TEAMS: Record<string, string[]> = {
  content:      ["pixel", "quill", "buzz", "canvas", "radar", "showcase"],
  dev:          ["spark", "flux", "minion", "lint", "xalt", "probe", "cipher"],
  research:     ["scout", "sage", "nexus"],
  business:     ["hunter", "forge", "ledger", "aide"],
  growth:       ["pulse", "orbit", "vibe", "reel", "rank"],
  intelligence: ["phantom", "echo", "rival", "oracle", "herald"],
  ops:          ["hivemind", "sentinel", "tempo"],
};

// Reverse map: agentId → team
export const AGENT_TEAM_MAP: Record<string, string> = Object.entries(AGENT_TEAMS).reduce(
  (acc, [team, agents]) => {
    agents.forEach(a => { acc[a] = team; });
    return acc;
  },
  {} as Record<string, string>
);

// Queen agent: coordinates all teams (Ruflo queen pattern)
export const QUEEN_AGENT = "hivemind";

// Load thresholds (tasks pending before spawning extra workers)
export const LOAD_THRESHOLDS = {
  content:      3,  // 3 pending content tasks → spawn extra Quill
  dev:          2,  // 2 pending dev tasks → spawn extra Minion
  research:     4,  // 4 pending research tasks → spawn extra Scout
  business:     3,  // 3 pending business tasks → spawn extra Hunter
  growth:       5,  // growth is async, higher threshold
  intelligence: 4,
  ops:          2,  // ops should always be responsive
};

// ── Message types ──────────────────────────────────────────────────────────────

export type MessageType =
  | "delegate_task"      // one agent delegates work to another
  | "task_complete"      // agent reports completion to requester
  | "request_help"       // agent asks another for help/data
  | "data_share"         // agent shares data with another
  | "spawn_request"      // queen asks team to add more workers
  | "load_alert"         // ops team notifies queen of high load
  | "coordination"       // hivemind coordinates cross-team task
  | "escalate"           // agent escalates issue up to queen
  | "ping"               // health check between agents
  | "broadcast";         // message to all agents in a team

export interface AgentMessage {
  id: string;
  from_agent: string;
  to_agent: string;       // agent id OR "team:content" OR "all"
  type: MessageType;
  payload: Record<string, unknown>;
  priority: number;        // 1-10, higher = more urgent
  reply_to?: string;       // message id being replied to
  created_at: string;
  read: boolean;
  processed: boolean;
}

// ── Send a message from one agent to another ──────────────────────────────────
// Ruflo pattern: agents communicate asynchronously via shared message bus

export async function agentSend(
  from: string,
  to: string,
  type: MessageType,
  payload: Record<string, unknown>,
  priority = 5,
  replyTo?: string
): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("agent_inbox")
    .insert({
      from_agent: from,
      to_agent: to,
      type,
      payload,
      priority,
      reply_to: replyTo || null,
      read: false,
      processed: false,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[agent-mesh] Send error:", error.message);
    return null;
  }

  // Log to signals for realtime dashboard visibility
  await createSignal(
    from as import("@/lib/agents/types").AgentId,
    "info",
    `→ ${to}: [${type}] ${JSON.stringify(payload).slice(0, 60)}`
  ).catch(() => {});

  return data?.id || null;
}

// ── Read an agent's inbox ─────────────────────────────────────────────────────
// Supports team broadcasts and direct messages

export async function agentInbox(
  agentId: string,
  limit = 10
): Promise<AgentMessage[]> {
  const team = AGENT_TEAM_MAP[agentId];

  const { data } = await supabaseAdmin
    .from("agent_inbox")
    .select("*")
    .or(
      `to_agent.eq.${agentId},to_agent.eq.team:${team},to_agent.eq.all`
    )
    .eq("processed", false)
    .order("priority", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(limit);

  return (data || []) as AgentMessage[];
}

// ── Mark messages as processed ────────────────────────────────────────────────

export async function agentAck(messageIds: string[]): Promise<void> {
  if (messageIds.length === 0) return;
  await supabaseAdmin
    .from("agent_inbox")
    .update({ processed: true, read: true })
    .in("id", messageIds);
}

// ── Q-Score routing (Ruflo Q-Learning pattern) ────────────────────────────────
// Routes task to the agent with the best success rate in a team

export async function routeBestAgent(
  team: string,
  taskType: string
): Promise<string> {
  const teamAgents = AGENT_TEAMS[team] || [];
  if (teamAgents.length === 0) return QUEEN_AGENT;

  // Check which agents have the best completion rates from tasks table
  const { data: completedTasks } = await supabaseAdmin
    .from("tasks")
    .select("agent_id")
    .in("agent_id", teamAgents)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(50);

  if (!completedTasks || completedTasks.length === 0) {
    // No data yet — return first agent in team (default)
    return teamAgents[0];
  }

  // Count completions per agent (higher = better Q-score)
  const scores: Record<string, number> = {};
  teamAgents.forEach(a => { scores[a] = 0; });
  completedTasks.forEach((t: { agent_id: string }) => {
    if (scores[t.agent_id] !== undefined) scores[t.agent_id]++;
  });

  // Return agent with highest Q-score
  return teamAgents.sort((a, b) => (scores[b] || 0) - (scores[a] || 0))[0];
}

// ── Load monitor (Automaton survival pressure pattern) ────────────────────────
// Returns teams under high load

export async function detectHighLoad(): Promise<
  Array<{ team: string; pendingTasks: number; threshold: number; ratio: number }>
> {
  const allAgents = Object.values(AGENT_TEAMS).flat();

  const { data: pendingTasks } = await supabaseAdmin
    .from("tasks")
    .select("agent_id")
    .in("agent_id", allAgents)
    .eq("status", "pending");

  if (!pendingTasks) return [];

  // Count by team
  const teamCounts: Record<string, number> = {};
  pendingTasks.forEach((t: { agent_id: string }) => {
    const team = AGENT_TEAM_MAP[t.agent_id];
    if (team) teamCounts[team] = (teamCounts[team] || 0) + 1;
  });

  const overloaded = Object.entries(teamCounts)
    .map(([team, count]) => ({
      team,
      pendingTasks: count,
      threshold: LOAD_THRESHOLDS[team as keyof typeof LOAD_THRESHOLDS] || 5,
      ratio: count / (LOAD_THRESHOLDS[team as keyof typeof LOAD_THRESHOLDS] || 5),
    }))
    .filter(t => t.ratio >= 1)
    .sort((a, b) => b.ratio - a.ratio);

  return overloaded;
}

// ── Spawn extra workers (Ruflo swarm spawn + Automaton child spawn) ───────────
// When a team is overloaded, spawn a parallel worker (trigger their cron)

const TEAM_TO_CRON: Record<string, string> = {
  content:      "/api/cron/content",
  dev:          "/api/cron/dev",
  research:     "/api/cron/research",
  business:     "/api/cron/business",
  growth:       "/api/cron/growth",
  intelligence: "/api/cron/intel",
  ops:          "/api/cron/ops",
};

export async function spawnExtraWorkers(
  teams: Array<{ team: string; pendingTasks: number; ratio: number }>,
  appUrl: string
): Promise<string[]> {
  const spawned: string[] = [];

  for (const { team, pendingTasks, ratio } of teams) {
    // Spawn up to 2 extra workers per overloaded team
    const extraWorkers = Math.min(Math.floor(ratio), 2);
    const cronPath = TEAM_TO_CRON[team];
    if (!cronPath) continue;

    for (let i = 0; i < extraWorkers; i++) {
      // Fire cron in background (non-blocking)
      fetch(`${appUrl}${cronPath}`, { method: "GET" }).catch(() => {});
      spawned.push(`${team}:worker${i + 2}`);
    }

    // Notify via message to hivemind
    await agentSend(
      "sentinel",
      "hivemind",
      "spawn_request",
      {
        team,
        pendingTasks,
        extraWorkersSpawned: extraWorkers,
        cronPath,
        timestamp: new Date().toISOString(),
      },
      8 // high priority
    ).catch(() => {});

    await createSignal(
      "sentinel",
      "spawn",
      `Spawned ${extraWorkers} extra ${team} worker(s) — ${pendingTasks} tasks pending`
    ).catch(() => {});
  }

  return spawned;
}

// ── Cross-team coordination (Hivemind queen pattern) ──────────────────────────
// Hivemind can coordinate tasks that span multiple teams

export async function coordinateCrossTeamTask(task: {
  title: string;
  steps: Array<{ team: string; agent: string; action: string; payload: Record<string, unknown> }>;
  initiatedBy?: string;
}): Promise<string[]> {
  const messageIds: string[] = [];

  for (const step of task.steps) {
    const msgId = await agentSend(
      task.initiatedBy || QUEEN_AGENT,
      step.agent,
      "delegate_task",
      {
        taskTitle: task.title,
        action: step.action,
        ...step.payload,
        coordinatedBy: QUEEN_AGENT,
        timestamp: new Date().toISOString(),
      },
      7
    );
    if (msgId) messageIds.push(msgId);
  }

  return messageIds;
}

// ── Broadcast to team (Ruflo broadcast pattern) ───────────────────────────────

export async function broadcastToTeam(
  from: string,
  team: string,
  type: MessageType,
  payload: Record<string, unknown>
): Promise<void> {
  await agentSend(from, `team:${team}`, type, payload, 5).catch(() => {});
}

// ── Agent ping (health check) ──────────────────────────────────────────────────

export async function pingAgent(
  from: string,
  target: string
): Promise<boolean> {
  const msgId = await agentSend(from, target, "ping", { timestamp: Date.now() }, 1);
  return msgId !== null;
}

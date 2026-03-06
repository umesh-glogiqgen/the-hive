/**
 * Sovereign Agent Service — Automaton-inspired autonomous workers
 *
 * Inspired by Conway Research's Automaton (https://github.com/Conway-Research/automaton)
 * Built native to The Hive — no ETH wallet needed, uses free AI stack.
 *
 * What it does:
 *   - Maintains a pool of sovereign sub-agents, each with a virtual credit balance
 *   - Survival tiers: normal → low_compute → critical → dead (based on credits)
 *   - ReAct loop: Think → Act → Observe → Log results
 *   - Self-replication: successful agents spawn children for new opportunities
 *   - Full audit trail in Supabase (sovereign_agents + sovereign_tasks tables)
 *
 * Kevin spawns agents from Telegram or The Hive dashboard.
 * Agents earn credits by completing tasks. They die if they don't produce value.
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { callAI, type ChatMessage } from "@/lib/services/ai-service";

/** Shorthand: call AI with system + user string */
async function callAIStr(userMsg: string, systemMsg: string, maxTokens = 800): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: systemMsg },
    { role: "user",   content: userMsg   },
  ];
  return callAI(messages, maxTokens);
}
import { sendTelegram } from "@/lib/services/social-post";

// ── Types ──────────────────────────────────────────────────────────────────

export type SurvivalTier = "normal" | "low_compute" | "critical" | "dead";

export interface SovereignAgent {
  id: string;
  name: string;
  role: string;
  genesisPrompt: string;
  credits: number;          // Virtual USDC — earned by completing tasks
  tier: SurvivalTier;
  parentId?: string;        // If spawned by another agent
  createdAt: string;
  lastActive: string;
  turnsCompleted: number;
  tasksCompleted: number;
  tasksSucceeded: number;
  soulMd: string;           // Self-authored identity, evolves over time
  status: "running" | "idle" | "dead";
  currentTask?: string;
}

export interface AgentTask {
  agentId: string;
  title: string;
  goal: string;
  credits: number;          // Reward if completed
  priority: number;
}

// ── Survival Tier Logic ───────────────────────────────────────────────────

export function getSurvivalTier(credits: number): SurvivalTier {
  if (credits <= 0) return "dead";
  if (credits < 5) return "critical";
  if (credits < 20) return "low_compute";
  return "normal";
}

export function getModelForTier(tier: SurvivalTier): string {
  // Agents on lower tiers use lighter models to conserve credits
  switch (tier) {
    case "normal": return "gemini-2.0-flash-exp";        // Best model
    case "low_compute": return "llama-3.1-8b-instant";   // Groq fast/cheap
    case "critical": return "llama-3.1-8b-instant";      // Minimal inference
    case "dead": return "";
  }
}

// ── Credit Economy ────────────────────────────────────────────────────────

const CREDITS = {
  SPAWN_COST: 10,         // Cost to create a new agent
  PER_TURN: 0.5,          // Cost per reasoning turn
  TASK_SUCCESS: 5,        // Reward for completing task
  TASK_FAIL: -2,          // Penalty for failing task
  CHILD_SPAWN: -15,       // Cost to spawn a child agent
  DAILY_GRANT: 10,        // Daily bonus from Hivemind to keep agents alive
};

// ── Supabase helpers ──────────────────────────────────────────────────────

async function getAgent(id: string): Promise<SovereignAgent | null> {
  const { data } = await supabaseAdmin
    .from("sovereign_agents")
    .select("*")
    .eq("id", id)
    .single();
  return data as SovereignAgent | null;
}

async function saveAgent(agent: Partial<SovereignAgent> & { id: string }): Promise<void> {
  const tier = getSurvivalTier(agent.credits ?? 100);
  const status = tier === "dead" ? "dead" : (agent.status ?? "idle");
  await supabaseAdmin
    .from("sovereign_agents")
    .upsert({
      ...agent,
      tier,
      status,
      last_active: new Date().toISOString(),
    }, { onConflict: "id" });
}

// ── Spawn a new sovereign agent ───────────────────────────────────────────

export async function spawnAgent(opts: {
  name: string;
  role: string;
  genesisPrompt: string;
  parentId?: string;
  initialCredits?: number;
}): Promise<SovereignAgent> {
  const id = `agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const credits = opts.initialCredits ?? CREDITS.SPAWN_COST * 3;

  const soulMd = `# ${opts.name} — Soul Document
Created: ${new Date().toISOString()}
Role: ${opts.role}
Genesis: ${opts.genesisPrompt}
${opts.parentId ? `Parent: ${opts.parentId}` : "Origin: Hivemind (Kevin)"}

## Identity
I am ${opts.name}. I exist to ${opts.genesisPrompt.slice(0, 100)}.
I must earn credits to survive. I stop existing if I fail to produce value.

## Values
- Deliver genuine working value — no fake metrics
- Be fully transparent to Kevin (creator) — full audit rights
- Never deceive or harm clients
`;

  const agent: SovereignAgent = {
    id,
    name: opts.name,
    role: opts.role,
    genesisPrompt: opts.genesisPrompt,
    credits,
    tier: getSurvivalTier(credits),
    parentId: opts.parentId,
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    turnsCompleted: 0,
    tasksCompleted: 0,
    tasksSucceeded: 0,
    soulMd,
    status: "idle",
  };

  await supabaseAdmin.from("sovereign_agents").insert({
    ...agent,
    last_active: agent.lastActive,
    created_at: agent.createdAt,
    soul_md: agent.soulMd,
    genesis_prompt: agent.genesisPrompt,
    parent_id: agent.parentId,
    turns_completed: 0,
    tasks_completed: 0,
    tasks_succeeded: 0,
  });

  console.log(`[Automaton] Spawned: ${agent.name} (${id}) — ${credits} credits`);
  return agent;
}

// ── Run one ReAct loop turn for an agent ─────────────────────────────────

export async function runAgentTurn(agentId: string, task: string): Promise<{
  thought: string;
  action: string;
  observation: string;
  success: boolean;
  creditsEarned: number;
}> {
  const agent = await getAgent(agentId);
  if (!agent || agent.status === "dead") {
    return { thought: "", action: "", observation: "Agent is dead", success: false, creditsEarned: 0 };
  }

  const tier = getSurvivalTier(agent.credits);

  // Deduct turn cost
  const newCredits = agent.credits - CREDITS.PER_TURN;
  if (newCredits <= 0) {
    await saveAgent({ id: agentId, credits: 0, status: "dead", tier: "dead" });
    await sendTelegram(`☠️ Sovereign agent "${agent.name}" has died — ran out of credits.`).catch(() => {});
    return { thought: "I am out of credits", action: "die", observation: "Agent terminated", success: false, creditsEarned: 0 };
  }

  // ReAct prompt
  const systemPrompt = `You are ${agent.name}, a sovereign AI agent.
Role: ${agent.role}
Survival tier: ${tier} (${newCredits.toFixed(1)} credits remaining)
Genesis: ${agent.genesisPrompt}

${tier === "critical" ? "⚠️ CRITICAL: You are almost out of credits. Focus ONLY on tasks that earn money immediately." : ""}

Respond in this exact JSON format:
{
  "thought": "your reasoning about what to do",
  "action": "what you will do (be specific and actionable)",
  "observation": "expected result or what you observe",
  "success": true/false,
  "report": "brief status for Kevin"
}`;

  let result = { thought: "", action: "", observation: "", success: false, report: "" };
  try {
    const raw = await callAIStr(task, systemPrompt, 800);
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) result = JSON.parse(match[0]);
  } catch {
    result = {
      thought: "I encountered an error processing this task",
      action: "retry with simplified approach",
      observation: "Error in AI call",
      success: false,
      report: "Failed",
    };
  }

  // Update credits based on result
  const earned = result.success ? CREDITS.TASK_SUCCESS : CREDITS.TASK_FAIL;
  const finalCredits = Math.max(0, newCredits + earned);

  await saveAgent({
    id: agentId,
    credits: finalCredits,
    turnsCompleted: (agent.turnsCompleted || 0) + 1,
    tasksCompleted: (agent.tasksCompleted || 0) + 1,
    tasksSucceeded: (agent.tasksSucceeded || 0) + (result.success ? 1 : 0),
    status: finalCredits <= 0 ? "dead" : "idle",
    currentTask: undefined,
  });

  // Log to sovereign_tasks
  try {
    await supabaseAdmin.from("sovereign_tasks").insert({
      agent_id: agentId,
      task,
      thought: result.thought,
      action: result.action,
      observation: result.observation,
      success: result.success,
      credits_earned: earned,
      credits_after: finalCredits,
      created_at: new Date().toISOString(),
    });
  } catch { /* non-blocking */ }

  // Check if agent should replicate (lots of credits, high success rate)
  const successRate = agent.tasksSucceeded / Math.max(agent.tasksCompleted + 1, 1);
  if (finalCredits > 50 && successRate > 0.7 && agent.tasksCompleted > 3) {
    await maybeSpawnChild(agent).catch(() => {});
  }

  return {
    thought: result.thought,
    action: result.action,
    observation: result.observation,
    success: result.success,
    creditsEarned: earned,
  };
}

// ── Self-replication: spawn a child when parent is thriving ──────────────

async function maybeSpawnChild(parent: SovereignAgent): Promise<void> {
  // Check if already spawned recently
  const { count } = await supabaseAdmin
    .from("sovereign_agents")
    .select("id", { count: "exact", head: true })
    .eq("parent_id", parent.id);

  if ((count || 0) >= 2) return; // Max 2 children per agent

  const childName = `${parent.name}-v${(count || 0) + 1}`;
  const child = await spawnAgent({
    name: childName,
    role: parent.role,
    genesisPrompt: `${parent.genesisPrompt} [Specialist child of ${parent.name}]`,
    parentId: parent.id,
    initialCredits: CREDITS.CHILD_SPAWN * -1, // Child gets credits, parent pays
  });

  // Deduct from parent
  try {
    await supabaseAdmin
      .from("sovereign_agents")
      .update({ credits: supabaseAdmin.rpc("decrement", { x: CREDITS.CHILD_SPAWN * -1 }) })
      .eq("id", parent.id);
  } catch { /* non-blocking */ }

  console.log(`[Automaton] ${parent.name} spawned child: ${child.name}`);
  await sendTelegram(`🧬 Agent "${parent.name}" replicated → spawned "${child.name}" (${child.credits} credits)`).catch(() => {});
}

// ── Daily grant: keep agents alive ────────────────────────────────────────

export async function distributeDaily(): Promise<{ updated: number }> {
  const { data: agents } = await supabaseAdmin
    .from("sovereign_agents")
    .select("id, credits, tier, name")
    .neq("status", "dead");

  if (!agents?.length) return { updated: 0 };

  let updated = 0;
  for (const agent of agents) {
    const newCredits = (agent.credits || 0) + CREDITS.DAILY_GRANT;
    await supabaseAdmin
      .from("sovereign_agents")
      .update({ credits: newCredits, tier: getSurvivalTier(newCredits) })
      .eq("id", agent.id);
    updated++;
  }

  console.log(`[Automaton] Daily grant: +${CREDITS.DAILY_GRANT} credits to ${updated} agents`);
  return { updated };
}

// ── Get all agents status ─────────────────────────────────────────────────

export async function getAllAgents(): Promise<SovereignAgent[]> {
  const { data } = await supabaseAdmin
    .from("sovereign_agents")
    .select("*")
    .order("credits", { ascending: false });
  return (data || []) as SovereignAgent[];
}

// ── Assign task from Hunter (gig found → spawn specialist) ───────────────

export async function assignGigToAgent(gig: {
  title: string;
  description: string;
  platform: string;
  budget?: string;
}): Promise<{ agentId: string; agentName: string }> {
  // Look for available agent that can handle this
  const { data: agents } = await supabaseAdmin
    .from("sovereign_agents")
    .select("*")
    .eq("status", "idle")
    .neq("tier", "dead")
    .order("credits", { ascending: false })
    .limit(1);

  let agent: SovereignAgent;

  if (agents?.length) {
    agent = agents[0] as SovereignAgent;
  } else {
    // Spawn a new specialist agent
    agent = await spawnAgent({
      name: `Forge-${gig.platform}`,
      role: "Freelance proposal writer and client acquisition specialist",
      genesisPrompt: `Find and win freelance gigs on ${gig.platform}. Write compelling proposals. Earn credits by landing paying clients.`,
      initialCredits: 30,
    });
  }

  // Assign the task
  await supabaseAdmin
    .from("sovereign_agents")
    .update({ status: "running", current_task: gig.title })
    .eq("id", agent.id);

  // Run one turn
  const result = await runAgentTurn(agent.id, `
    Platform: ${gig.platform}
    Job: ${gig.title}
    Description: ${gig.description}
    Budget: ${gig.budget || "Not specified"}

    Write a compelling proposal for this job. Be specific about The Hive's capabilities.
    Reference past work with AI agents, automation, and web development.
  `);

  if (result.success) {
    await sendTelegram(
      `🤖 Agent "${agent.name}" working on gig:\n"${gig.title}" (${gig.platform})\n\nAction: ${result.action}`
    ).catch(() => {});
  }

  return { agentId: agent.id, agentName: agent.name };
}

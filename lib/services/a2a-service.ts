/**
 * Agent-to-Agent (A2A) Messaging Service
 * Inspired by OpenWhale's coordinator.ts fan-out pattern
 *
 * WHAT THIS FIXES:
 * Previously, agents worked in isolation. Minion could not ask Lint to review.
 * Scout could not send findings directly to Sage. Each agent was a silo.
 *
 * NOW: Any agent can:
 * 1. Send a task directly to another agent
 * 2. Request a review/analysis from a specialist
 * 3. Broadcast a discovery to the whole team
 * 4. Coordinate parallel work (fan-out)
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "./signal-service";
import type { AgentId } from "@/lib/agents/types";

export interface A2AMessage {
  id?: string;
  fromAgent: AgentId;
  toAgent: AgentId | "broadcast";   // broadcast = all agents see it
  type: "task" | "review" | "info" | "question" | "result";
  subject: string;
  body: string;
  priority: number;                  // 1-10, 10 = critical
  requiresReply: boolean;
  replyToId?: string;               // thread replies
  metadata?: Record<string, unknown>;
  createdAt?: string;
  readAt?: string;
}

// ── Send a message from one agent to another ─────────────────────────────────
export async function sendA2AMessage(msg: Omit<A2AMessage, "id" | "createdAt">): Promise<string> {
  const supabase = supabaseAdmin;

  // Store message in signals table (type = "a2a")
  const { data } = await supabase
    .from("signals")
    .insert({
      agent_id: msg.fromAgent,
      type:     "a2a",
      message:  `[A2A ${msg.toAgent}] ${msg.subject}`,
      metadata: {
        fromAgent:    msg.fromAgent,
        toAgent:      msg.toAgent,
        msgType:      msg.type,
        subject:      msg.subject,
        body:         msg.body,
        priority:     msg.priority,
        requiresReply: msg.requiresReply,
        replyToId:    msg.replyToId,
        ...msg.metadata,
      },
    })
    .select("id")
    .single();

  const id = data?.id ?? "unknown";

  // Create visible signal so the dashboard shows the communication
  const emoji = { task: "📋", review: "🔍", info: "💡", question: "❓", result: "✅" }[msg.type] ?? "💬";
  await createSignal(
    msg.fromAgent,
    "started",
    `${emoji} ${msg.fromAgent} → ${msg.toAgent}: ${msg.subject.slice(0, 80)}`
  );

  return id;
}

// ── Read messages for an agent ────────────────────────────────────────────────
export async function readA2AMessages(
  agentId: AgentId,
  unreadOnly = true
): Promise<A2AMessage[]> {
  const supabase = supabaseAdmin;

  const query = supabase
    .from("signals")
    .select("*")
    .eq("type", "a2a")
    .order("created_at", { ascending: false })
    .limit(20);

  const { data } = await query;
  if (!data) return [];

  return data
    .filter((row: Record<string, unknown>) => {
      const m = row.metadata as Record<string, unknown>;
      return m.toAgent === agentId || m.toAgent === "broadcast";
    })
    .filter((row: Record<string, unknown>) => {
      if (!unreadOnly) return true;
      const m = row.metadata as Record<string, unknown>;
      return !m.readAt;
    })
    .map((row: Record<string, unknown>) => {
      const m = row.metadata as Record<string, unknown>;
      return {
        id: row.id as string,
        fromAgent: m.fromAgent as AgentId,
        toAgent: m.toAgent as AgentId | "broadcast",
        type: m.msgType as A2AMessage["type"],
        subject: m.subject as string,
        body: m.body as string,
        priority: (m.priority as number) ?? 5,
        requiresReply: (m.requiresReply as boolean) ?? false,
        replyToId: m.replyToId as string | undefined,
        createdAt: row.created_at as string,
      };
    });
}

// ── Fan-out: one agent tasks multiple agents in parallel ─────────────────────
// Stolen from OpenWhale coordinator.ts
export async function fanOut(
  fromAgent: AgentId,
  tasks: { toAgent: AgentId; subject: string; body: string }[]
): Promise<string[]> {
  const ids = await Promise.all(
    tasks.map(t =>
      sendA2AMessage({
        fromAgent,
        toAgent: t.toAgent,
        type: "task",
        subject: t.subject,
        body: t.body,
        priority: 7,
        requiresReply: false,
      })
    )
  );

  await createSignal(
    fromAgent,
    "started",
    `🌐 ${fromAgent} fan-out → ${tasks.map(t => t.toAgent).join(", ")}: ${tasks[0].subject.slice(0, 60)}`
  );

  return ids;
}

// ── Broadcast to entire team ──────────────────────────────────────────────────
export async function broadcastToTeam(
  fromAgent: AgentId,
  subject: string,
  body: string
): Promise<string> {
  return sendA2AMessage({
    fromAgent,
    toAgent: "broadcast",
    type: "info",
    subject,
    body,
    priority: 5,
    requiresReply: false,
  });
}

// ── Request review (agent asks another agent to check their work) ─────────────
export async function requestReview(
  fromAgent: AgentId,
  reviewerAgent: AgentId,
  workTitle: string,
  workContent: string
): Promise<string> {
  return sendA2AMessage({
    fromAgent,
    toAgent: reviewerAgent,
    type: "review",
    subject: `Review requested: ${workTitle}`,
    body: workContent.slice(0, 2000),
    priority: 8,
    requiresReply: true,
    metadata: { workTitle },
  });
}

// ── Key A2A workflows (hardcoded pipelines stolen from Auto-Company) ──────────

/**
 * Content Review Chain: Quill → Buzz → Canvas
 * Quill writes → Buzz reviews for social → Canvas designs visuals
 */
export async function contentReviewChain(
  content: string,
  topic: string
): Promise<void> {
  // Step 1: Quill broadcasts content is ready
  await broadcastToTeam("quill", `Content ready: ${topic}`, content.slice(0, 500));

  // Step 2: Buzz gets direct task to create social version
  await sendA2AMessage({
    fromAgent: "quill",
    toAgent:   "buzz",
    type:      "task",
    subject:   `Social post for: ${topic}`,
    body:      `Please create a social media post for this content:\n\n${content.slice(0, 800)}`,
    priority:  7,
    requiresReply: false,
  });

  // Step 3: Canvas gets task to design visuals
  await sendA2AMessage({
    fromAgent: "quill",
    toAgent:   "canvas",
    type:      "task",
    subject:   `Design header image for: ${topic}`,
    body:      `Create a blog header image (1280×720) for this article: ${topic}\n\nContent preview: ${content.slice(0, 200)}`,
    priority:  6,
    requiresReply: false,
  });
}

/**
 * Auto-Company's 3-cycle convergence — stolen and adapted
 * Cycle 1: Research + Propose (Scout → Sage)
 * Cycle 2: Validate + GO/NO-GO (Sage + Nexus → Hivemind)
 * Cycle 3: Execute (Hivemind routes to execution team)
 */
export async function startConvergenceCycle(
  topic: string,
  cycleNumber: number
): Promise<void> {
  if (cycleNumber === 1) {
    // Brainstorm — Scout researches, proposes to Sage
    await sendA2AMessage({
      fromAgent: "hivemind",
      toAgent:   "scout",
      type:      "task",
      subject:   `[CYCLE 1] Research: ${topic}`,
      body:      `Research "${topic}" — find top opportunities, competition, data. Propose top 3 actionable ideas.`,
      priority:  9,
      requiresReply: true,
      metadata:  { convergenceTopic: topic, cycle: 1 },
    });
  } else if (cycleNumber === 2) {
    // Validate — Sage does pre-mortem, Nexus validates data
    await fanOut("hivemind", [
      { toAgent: "sage",  subject: `[CYCLE 2] Pre-mortem: ${topic}`, body: `Apply Charlie Munger's inversion: what could go wrong with "${topic}"? GO/NO-GO decision required.` },
      { toAgent: "nexus", subject: `[CYCLE 2] Data validate: ${topic}`, body: `Validate the market data for "${topic}". Are the assumptions correct? Check numbers.` },
    ]);
  } else {
    // Cycle 3+: Execute — route to appropriate execution team
    await sendA2AMessage({
      fromAgent: "hivemind",
      toAgent:   "spark",
      type:      "task",
      subject:   `[CYCLE 3 — EXECUTE] Build: ${topic}`,
      body:      `GO decision made. Build the solution for "${topic}". Start immediately. No more analysis.`,
      priority:  10,
      requiresReply: false,
      metadata:  { convergenceTopic: topic, cycle: cycleNumber, status: "EXECUTE" },
    });
  }
}

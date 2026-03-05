/**
 * POST /api/agent/message — Agent-to-Agent messaging
 *
 * Any agent (or external system) can send a message to any other agent.
 * Messages queue in Supabase agent_inbox table.
 * Hivemind (queen) broadcasts to whole teams.
 *
 * Ruflo pattern: peer-to-peer mesh + queen broadcast
 * Automaton pattern: inbox/outbox with priority queue
 *
 * POST body:
 *   { from, to, type, payload, priority? }
 *
 * Special to values:
 *   "team:content"   → broadcast to all content agents
 *   "team:dev"       → broadcast to all dev agents
 *   "all"            → broadcast to all 33 agents
 *   "hivemind"       → escalate to queen
 *
 * GET /api/agent/message?agent=quill — read agent's inbox
 */

import { NextRequest, NextResponse } from "next/server";
import {
  agentSend,
  agentInbox,
  agentAck,
  routeBestAgent,
  type MessageType,
} from "@/lib/services/agent-mesh";
import { callAI } from "@/lib/services/ai-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const VALID_TYPES: MessageType[] = [
  "delegate_task", "task_complete", "request_help", "data_share",
  "spawn_request", "load_alert", "coordination", "escalate", "ping", "broadcast",
];

// ── Process received message and execute it ───────────────────────────────────
// When an agent receives a message, it acts on it immediately

async function processMessage(message: {
  from_agent: string;
  to_agent: string;
  type: MessageType;
  payload: Record<string, unknown>;
  id: string;
}): Promise<string> {
  const { from_agent, to_agent, type, payload } = message;

  switch (type) {
    case "delegate_task": {
      // Agent executes a delegated task using AI
      const action = String(payload.action || "");
      const taskTitle = String(payload.taskTitle || action);

      const response = await callAI(
        [
          {
            role: "system",
            content: `You are ${to_agent.toUpperCase()}, an AI agent at The Hive. You received a delegated task from ${from_agent}. Execute it and return a concise result.`,
          },
          {
            role: "user",
            content: `Task: ${taskTitle}\nAction: ${action}\nContext: ${JSON.stringify(payload).slice(0, 500)}`,
          },
        ],
        400,
        0.7
      );

      // Reply to sender with result
      await agentSend(to_agent, from_agent, "task_complete", {
        originalTaskTitle: taskTitle,
        result: response,
        completedAt: new Date().toISOString(),
      });

      return response;
    }

    case "request_help": {
      const question = String(payload.question || payload.request || "");
      const response = await callAI(
        [
          {
            role: "system",
            content: `You are ${to_agent.toUpperCase()} at The Hive AI company. Answer this help request from ${from_agent} concisely and accurately.`,
          },
          { role: "user", content: question },
        ],
        300,
        0.7
      );

      await agentSend(to_agent, from_agent, "data_share", {
        inResponseTo: payload.question,
        data: response,
      });

      return response;
    }

    case "ping": {
      await agentSend(to_agent, from_agent, "data_share", {
        pong: true,
        agent: to_agent,
        timestamp: Date.now(),
        status: "alive",
      });
      return "pong";
    }

    case "escalate": {
      const issue = String(payload.issue || payload.message || "");
      await createSignal(
        "hivemind",
        "escalation",
        `${from_agent} escalated: ${issue.slice(0, 100)}`
      );
      // Hivemind acknowledges and coordinates response
      await agentSend("hivemind", from_agent, "coordination", {
        escalationReceived: true,
        issue,
        response: "Hivemind is coordinating a response. Stand by.",
      });
      return "Escalation received by Hivemind";
    }

    case "coordination":
    case "task_complete":
    case "data_share":
    case "load_alert":
    case "spawn_request":
    case "broadcast":
    default:
      return `Message received by ${to_agent}`;
  }
}

// ── POST: send message ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const from = String(body.from || "system");
    const to = String(body.to || "hivemind");
    const type = (body.type || "data_share") as MessageType;
    const payload = body.payload || body.data || {};
    const priority = Number(body.priority || 5);
    const autoProcess = body.auto_process !== false; // default true

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json(
        { ok: false, error: `Invalid type. Use: ${VALID_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    // If "to" specifies best-in-team, resolve it
    let resolvedTo = to;
    if (to.startsWith("best:")) {
      const team = to.replace("best:", "");
      resolvedTo = await routeBestAgent(team, String(payload.action || ""));
    }

    const messageId = await agentSend(from, resolvedTo, type, payload, priority);

    // Auto-process: if recipient is a direct agent (not broadcast), execute immediately
    let result: string | undefined;
    if (autoProcess && messageId && !resolvedTo.startsWith("team:") && resolvedTo !== "all") {
      try {
        result = await processMessage({
          from_agent: from,
          to_agent: resolvedTo,
          type,
          payload,
          id: messageId,
        });
        // Mark as processed
        await agentAck([messageId]);
      } catch (e) {
        // Process failed, leave in inbox for retry
        console.error("[agent/message] Auto-process error:", e);
      }
    }

    return NextResponse.json({
      ok: true,
      messageId,
      from,
      to: resolvedTo,
      type,
      result: result?.slice(0, 300),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

// ── GET: read agent inbox ─────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const agentId = searchParams.get("agent") || "hivemind";
  const ack = searchParams.get("ack") === "true";
  const limit = Math.min(Number(searchParams.get("limit") || "20"), 50);

  // Special: "all" fetches recent messages across all agents (for dashboard feed)
  let messages;
  if (agentId === "all") {
    const { supabaseAdmin } = await import("@/lib/supabase/server");
    const { data } = await supabaseAdmin
      .from("agent_inbox")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    messages = data || [];
  } else {
    messages = await agentInbox(agentId, limit);
  }

  if (ack && messages.length > 0 && agentId !== "all") {
    await agentAck(messages.map((m: { id: string }) => m.id));
  }

  return NextResponse.json({
    ok: true,
    agent: agentId,
    count: messages.length,
    messages: messages.map((m: {
      id: string; from_agent: string; to_agent: string; type: string;
      priority: number; payload: Record<string, unknown>; created_at: string;
    }) => ({
      id: m.id,
      from: m.from_agent,
      from_agent: m.from_agent,
      to_agent: m.to_agent,
      type: m.type,
      priority: m.priority,
      payload: m.payload,
      created_at: m.created_at,
    })),
  });
}

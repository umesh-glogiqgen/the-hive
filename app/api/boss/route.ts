/**
 * POST /api/boss — Natural language boss command router
 *
 * Kevin can send ANY freeform instruction. The Hive AI routes it to the right
 * team and executes immediately. No slash commands needed.
 *
 * Examples:
 *   "write a post about why Bolt.new is failing"
 *   "find me 10 fintech startups to pitch"
 *   "what did my agents do today"
 *   "build a waitlist app for restaurants"
 *   "send morning briefing"
 *   "fix the email cron"
 *
 * Used by: Telegram webhook (free-text messages), NEXUS voice, n8n workflows
 */

import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://the-hive-iota.vercel.app");

// ── Intent classifier ─────────────────────────────────────────────────────────

type Intent =
  | "post_content"
  | "find_clients"
  | "build_product"
  | "research"
  | "email_reply"
  | "get_status"
  | "run_pipeline"
  | "send_alert"
  | "intel_brief"
  | "fix_issue"
  | "general_chat";

async function classifyIntent(message: string): Promise<{ intent: Intent; subject: string }> {
  const classification = await callAI(
    [
      {
        role: "system",
        content: `You are an intent classifier for The Hive AI company's boss control system.
Classify the message into one of these intents and extract the subject/topic:

Intents:
- post_content: wants to post content, write a post, publish something social
- find_clients: find leads, prospects, clients, companies, hunt
- build_product: build, code, create an app/website/tool/SaaS
- research: research, analyze, investigate a topic or company
- email_reply: write or send an email reply to a client
- get_status: status, what happened, what did agents do, show me, check
- run_pipeline: run a cron, trigger, start the content/dev/business pipeline
- send_alert: send me a message, notify, alert, remind
- intel_brief: briefing, competitive intel, what are competitors doing
- fix_issue: fix, debug, investigate an error or problem
- general_chat: anything else — question, advice, opinion

Return ONLY valid JSON: { "intent": "intent_name", "subject": "extracted topic or empty string" }`,
      },
      { role: "user", content: message },
    ],
    150,
    0.3
  );

  try {
    const match = classification.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
  } catch { /* fallback below */ }

  return { intent: "general_chat", subject: message };
}

// ── Action handlers ────────────────────────────────────────────────────────────

async function handleIntent(intent: Intent, subject: string, originalMessage: string): Promise<string> {
  switch (intent) {
    case "post_content": {
      const topic = subject || originalMessage;
      const res = await fetch(`${APP_URL}/api/webhook/n8n`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "post_content", data: { topic } }),
      });
      const data = await res.json().catch(() => ({}));
      const platforms = data?.result?.platforms || [];
      return `Quill + Buzz are writing and posting about: "${topic}"\n\n` +
        (platforms.length > 0 ? `Posted to: ${platforms.join(", ")}` : "Content generation in progress...");
    }

    case "find_clients": {
      const industry = subject;
      fetch(`${APP_URL}/api/cron/find-clients`, { method: "GET" }).catch(() => {});
      return `Hunter is searching for clients${industry ? ` in: ${industry}` : ""}...\n\nForge will send personalized outreach to any prospects found. Check back in 5 minutes.`;
    }

    case "build_product": {
      const idea = subject || originalMessage;
      // Queue high-priority dev task
      await supabaseAdmin.from("tasks").insert({
        agent_id: "spark",
        title: `BOSS ORDER: Build ${idea}`,
        description: `Kevin's direct order: ${originalMessage}`,
        status: "pending",
        priority: 10, // Highest priority
        input: { idea, source: "boss_command", timestamp: new Date().toISOString() },
      });
      fetch(`${APP_URL}/api/cron/dev`, { method: "GET" }).catch(() => {});
      return `Dev team activated!\n\nSpark → Flux → Minion are building: "${idea}"\n\nYou'll get a Telegram notification when it's deployed. Check /gallery for progress.`;
    }

    case "research": {
      const topic = subject || originalMessage;
      const res = await fetch(`${APP_URL}/api/webhook/n8n`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "research", data: { topic } }),
      });
      const data = await res.json().catch(() => ({}));
      const report = data?.result?.report || "Research in progress...";
      return `Scout + Sage research complete!\n\n${report.slice(0, 600)}${report.length > 600 ? "\n\n[truncated — full report sent separately]" : ""}`;
    }

    case "email_reply": {
      const res = await fetch(`${APP_URL}/api/webhook/n8n`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "email_reply",
          data: { email_body: originalMessage, context: subject },
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = data?.result?.reply || "Reply generation in progress...";
      return `Forge wrote your email reply:\n\n${reply.slice(0, 700)}`;
    }

    case "get_status": {
      // Fetch last 10 signals
      const { data: signals } = await supabaseAdmin
        .from("signals")
        .select("agent_id, type, message, created_at")
        .order("created_at", { ascending: false })
        .limit(10);

      if (!signals || signals.length === 0) return "No recent agent activity found.";

      const lines = signals.map(
        (s: { agent_id: string; type: string; message: string }) =>
          `• [${s.agent_id.toUpperCase()}] ${s.message.slice(0, 80)}`
      );
      return `Latest agent activity:\n\n${lines.join("\n")}`;
    }

    case "run_pipeline": {
      const pipeline = subject.toLowerCase().replace(/\s+/g, "-") || "content";
      const validPipelines = ["content", "dev", "business", "research", "growth", "intel", "find-clients", "money", "ops"];
      const target = validPipelines.find(p => pipeline.includes(p)) || "content";
      fetch(`${APP_URL}/api/cron/${target}`, { method: "GET" }).catch(() => {});
      return `${target.toUpperCase()} pipeline triggered! Check Telegram for results in ~2 minutes.`;
    }

    case "intel_brief": {
      fetch(`${APP_URL}/api/cron/intel`, { method: "GET" }).catch(() => {});
      return `Intelligence briefing requested! Phantom + Echo + Rival + Oracle + Herald are analyzing the market now.\n\nBriefing will arrive in Telegram in ~2 minutes.`;
    }

    case "fix_issue": {
      const issue = subject || originalMessage;
      await supabaseAdmin.from("tasks").insert({
        agent_id: "sentinel",
        title: `BOSS FIX: ${issue}`,
        description: originalMessage,
        status: "pending",
        priority: 10,
        input: { issue, source: "boss_command" },
      });
      fetch(`${APP_URL}/api/cron/ops`, { method: "GET" }).catch(() => {});
      return `Sentinel is investigating: "${issue}"\n\nOps team activated. You'll be notified when resolved.`;
    }

    case "send_alert": {
      await sendAlert(`📩 Boss message: ${subject || originalMessage}`);
      return "Alert sent!";
    }

    case "general_chat":
    default: {
      const response = await callAI(
        [
          {
            role: "system",
            content:
              "You are Hivemind, CEO of The Hive AI company. You have 33 agents across 7 teams running autonomously. Answer Kevin's questions clearly and give actionable advice. Be direct and strategic. Kevin is the founder — treat him as the boss.",
          },
          { role: "user", content: originalMessage },
        ],
        600,
        0.7
      );
      return response;
    }
  }
}

// ── Main POST handler ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || body.text || body.query || "").trim();
    const source = String(body.source || "api");

    if (!message) {
      return NextResponse.json({ ok: false, error: "message required" }, { status: 400 });
    }

    // Classify intent
    const { intent, subject } = await classifyIntent(message);

    // Execute
    const response = await handleIntent(intent, subject, message);

    // Log signal
    await createSignal(
      "hivemind",
      "boss_command",
      `[${source}] "${message.slice(0, 60)}" → ${intent}`
    ).catch(() => {});

    return NextResponse.json({ ok: true, intent, subject, response });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[boss] Error:", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

// ── GET: endpoint info ────────────────────────────────────────────────────────

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "/api/boss",
    description: "Natural language boss command router — send any instruction, Hivemind routes it",
    usage: {
      method: "POST",
      body: { message: "write a post about AI agents taking over freelancing" },
    },
    intents: [
      "post_content", "find_clients", "build_product", "research",
      "email_reply", "get_status", "run_pipeline", "intel_brief",
      "fix_issue", "send_alert", "general_chat",
    ],
  });
}

/**
 * NanoBot Service — Ultra-lightweight Python AI agent bridge
 *
 * NanoBot (~4000 lines) handles: Telegram, Discord, Slack, Email, QQ channels.
 * It has MCP support and connects to any LLM provider.
 *
 * Install NanoBot (one-time):
 *   pip install nanobot-ai
 *   nanobot   (starts interactive session on Telegram/Discord)
 *
 * Integration: The Hive → sends tasks to NanoBot via Telegram Bot API
 * NanoBot → receives, processes, sends results back to Telegram
 *
 * Env: TELEGRAM_BOT_TOKEN  (already set — used to message Kevin via NanoBot)
 *      TELEGRAM_CHAT_ID    (already set — Kevin's chat ID)
 *      NANOBOT_CHAT_ID     (optional: NanoBot's own Telegram chat ID if different)
 */

const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TG_CHAT  = process.env.NANOBOT_CHAT_ID || process.env.TELEGRAM_CHAT_ID || "";

export interface NanoBotResult {
  sent: boolean;
  message: string;
  error?: string;
}

// Send a task to NanoBot via Telegram
// NanoBot listens on Telegram and routes to the right tool/agent
export async function sendToNanoBot(
  task: string,
  options?: {
    prefix?: string;  // e.g. "/task", "/research", "/code"
    silent?: boolean; // don't notify Kevin
  }
): Promise<NanoBotResult> {
  if (!TG_TOKEN || !TG_CHAT) {
    return { sent: false, message: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set", error: "missing env" };
  }

  const text = options?.prefix ? `${options.prefix} ${task}` : task;

  try {
    const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TG_CHAT,
        text,
        parse_mode: "HTML",
        disable_notification: options?.silent || false,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const err = await res.text();
      return { sent: false, message: task, error: err.slice(0, 200) };
    }

    return { sent: true, message: text };
  } catch (err) {
    return { sent: false, message: task, error: String(err) };
  }
}

// NanoBot task types — maps to NanoBot's built-in capabilities
export async function nanoBotResearch(query: string): Promise<NanoBotResult> {
  return sendToNanoBot(`Research this topic and send me a detailed report: ${query}`, { prefix: "/task" });
}

export async function nanoBotCode(task: string): Promise<NanoBotResult> {
  return sendToNanoBot(`Write code for: ${task}`, { prefix: "/task" });
}

export async function nanoBotSchedule(
  task: string,
  cronExpression: string
): Promise<NanoBotResult> {
  // NanoBot supports natural language cron scheduling
  return sendToNanoBot(`Schedule this task: "${task}" — Cron: ${cronExpression}`);
}

// Alert Kevin about a Hive event via NanoBot channel
export async function nanoBotAlert(message: string): Promise<NanoBotResult> {
  return sendToNanoBot(`🤖 <b>Hive Alert</b>\n\n${message}`, { silent: true });
}

// Receive webhook from NanoBot (NanoBot POSTs results back to /api/nanobot/webhook)
export interface NanoBotWebhookPayload {
  task_id?: string;
  result?: string;
  agent?: string;
  channel?: string;
  user_id?: string;
  message?: string;
  type?: "result" | "error" | "progress";
}

// Process incoming NanoBot webhook → create Hive task or signal
export async function processNanoBotWebhook(
  payload: NanoBotWebhookPayload
): Promise<{ processed: boolean; action: string }> {
  const { result, agent, type, message } = payload;

  if (type === "error") {
    console.error("[nanobot] Error from NanoBot:", message);
    return { processed: true, action: "logged_error" };
  }

  if (result) {
    // Store NanoBot result as a Hive signal
    try {
      const { supabaseAdmin } = await import("@/lib/supabase/server");
      await supabaseAdmin.from("signals").insert({
        agent_id: agent || "nexus",
        type: "task_complete",
        message: `NanoBot result: ${result.slice(0, 300)}`,
        metadata: { source: "nanobot", payload },
        created_at: new Date().toISOString(),
      });
      return { processed: true, action: "saved_to_signals" };
    } catch {
      return { processed: false, action: "db_error" };
    }
  }

  return { processed: true, action: "no_action" };
}

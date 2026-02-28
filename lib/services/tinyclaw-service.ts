/**
 * TinyClaw Service — Multi-agent, multi-team, multi-channel executor
 *
 * TinyClaw runs multiple AI agent teams collaborating via file-based queue.
 * The Hive sends tasks by writing JSON to TinyClaw's incoming queue.
 *
 * TinyClaw must be running (in tmux or terminal):
 *   cd d:/ship-faster/tinyclaw
 *   npm run build
 *   node dist/queue-processor.js   (processes queue)
 *   node dist/channels/telegram-client.js  (optional: Telegram channel)
 *
 * Queue location: %USERPROFILE%\.tinyclaw\queue\incoming\
 *
 * Env: TINYCLAW_HOME=C:\Users\HP\.tinyclaw  (optional, auto-detected)
 */

import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

const TINYCLAW_HOME = process.env.TINYCLAW_HOME
  || path.join(os.homedir(), ".tinyclaw");
const QUEUE_IN = path.join(TINYCLAW_HOME, "queue", "incoming");

// TinyClaw MessageData format (matches src/lib/types.ts)
interface TinyClawMessage {
  channel: string;      // "hive" | "telegram" | "discord"
  sender: string;       // agent name sending the task
  content: string;      // the task/message
  agent?: string;       // pre-route to specific TinyClaw agent
  timestamp?: string;
  id?: string;
}

// Check if TinyClaw queue directory exists (i.e. TinyClaw has been set up)
export function isTinyClawReady(): boolean {
  try {
    return fs.existsSync(QUEUE_IN);
  } catch {
    return false;
  }
}

// Send a task to TinyClaw via file queue
// TinyClaw's queue-processor picks it up and routes to the right agent team
export async function sendToTinyClaw(
  content: string,
  options?: {
    sender?: string;
    agent?: string;       // route to specific agent: "default" | "@agent_id"
    channel?: string;
  }
): Promise<{ queued: boolean; messageId: string }> {
  const messageId = crypto.randomUUID();

  if (!isTinyClawReady()) {
    // Create queue dir so TinyClaw can start picking up tasks once installed
    try { fs.mkdirSync(QUEUE_IN, { recursive: true }); } catch {}
    console.warn("[tinyclaw] Queue not ready. Run: cd d:/ship-faster/tinyclaw && npm run build && node dist/queue-processor.js");
    return { queued: false, messageId };
  }

  const message: TinyClawMessage = {
    id: messageId,
    channel: options?.channel || "hive",
    sender: options?.sender || "hivemind",
    content,
    agent: options?.agent,
    timestamp: new Date().toISOString(),
  };

  const filename = path.join(QUEUE_IN, `${Date.now()}-${messageId}.json`);
  try {
    fs.writeFileSync(filename, JSON.stringify(message, null, 2), "utf-8");
    console.log(`[tinyclaw] Queued: ${filename}`);
    return { queued: true, messageId };
  } catch (err) {
    console.error("[tinyclaw] Queue write failed:", err);
    return { queued: false, messageId };
  }
}

// Route a Hive agent task to TinyClaw's agent team
// TinyClaw handles: multi-agent chains, Discord/WhatsApp/Telegram handoffs
export async function routeToTinyClaw(
  hivAgentId: string,
  task: string
): Promise<boolean> {
  const result = await sendToTinyClaw(task, {
    sender: hivAgentId,
    agent: hivAgentId,
    channel: "hive",
  });
  return result.queued;
}

// Trigger a full multi-team content pipeline through TinyClaw
// Content → Dev → Business (chain execution)
export async function triggerTinyClawPipeline(
  topic: string
): Promise<boolean> {
  const result = await sendToTinyClaw(
    `Run full pipeline for topic: "${topic}"
     Step 1 (@scout): Research trending angles and keywords
     Step 2 (@quill): Write a full article based on Scout's research
     Step 3 (@buzz): Create social posts from the article
     Step 4 (@hunter): Find potential clients interested in this topic
     Report results when done.`,
    { sender: "hivemind", channel: "hive" }
  );
  return result.queued;
}

// Get TinyClaw queue stats
export function getTinyClawStats(): { ready: boolean; queued: number; home: string } {
  const ready = isTinyClawReady();
  let queued = 0;
  if (ready) {
    try { queued = fs.readdirSync(QUEUE_IN).filter(f => f.endsWith(".json")).length; } catch {}
  }
  return { ready, queued, home: TINYCLAW_HOME };
}

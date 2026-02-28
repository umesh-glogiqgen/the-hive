/**
 * THE HIVE V1 — CLAW INTEGRATIONS
 * Wires all 5 claw services into the V1 pipeline.
 *
 * All claws are optional — V1 works without them.
 * When running locally, they supercharge the pipeline.
 *
 * Claws:
 * - TinyClaw   → logs every result to local queue for processing
 * - OpenClaw   → Scout uses it to browse real web for trending topics
 * - ClawDeck   → shows V1 pipeline progress on kanban board
 * - ZeroClaw   → runs AI tasks locally (Ollama) when cloud is rate-limited
 * - ClawCursor → Probe tests built pages, Flux takes screenshots
 */

import { sendToTinyClaw, isTinyClawReady } from "@/lib/services/tinyclaw-service";
import { openClawBrowse, isOpenClawRunning } from "@/lib/services/openclaw-service";
import {
  createClawDeckTask,
  updateClawDeckTask,
  completeClawDeckTask,
} from "@/lib/services/clawdeck-service";
import { callZeroClaw, isZeroClawRunning } from "@/lib/services/zeroclaw-service";
import type { ChatMessage } from "@/lib/services/ai-service";

// ── TinyClaw: log V1 pipeline result to local queue ─────────────────────────

export async function logToTinyClaw(
  topic: string,
  socialPost: string,
  imageUrl: string,
  posted: { telegram: boolean; bluesky: boolean }
): Promise<void> {
  if (!isTinyClawReady()) return; // silently skip if not running

  const summary = [
    `🐝 V1 Pipeline Complete`,
    `Topic: ${topic}`,
    `Posted: ${[posted.telegram && "Telegram", posted.bluesky && "Bluesky"].filter(Boolean).join(", ") || "none"}`,
    `Image: ${imageUrl.slice(0, 80)}`,
    `Post: ${socialPost.slice(0, 200)}`,
  ].join("\n");

  await sendToTinyClaw(summary, {
    sender: "hivemind",
    agent: "ledger",
    channel: "v1-pipeline",
  });
}

// ── OpenClaw: Scout uses it to find real trending topics ────────────────────

export async function scoutWithOpenClaw(fallbackTopic: string): Promise<string> {
  if (!(await isOpenClawRunning())) return fallbackTopic; // use rotation if not running

  try {
    const result = await openClawBrowse(
      "https://trends.google.com/trending",
      "Find the top 3 trending AI or startup topics today. Return just the topics, one per line."
    );
    if (result && result.length > 20) {
      const firstTrend = result.split("\n").find(l => l.trim().length > 10);
      if (firstTrend) {
        console.log("[V1/OpenClaw] Scout found real trend:", firstTrend.trim());
        return firstTrend.trim();
      }
    }
  } catch {
    // OpenClaw unavailable — use fallback
  }
  return fallbackTopic;
}

// ── ClawDeck: track V1 pipeline as a kanban card ────────────────────────────

export interface ClawDeckHandle {
  taskId: number | null;
}

export async function clawDeckStart(topic: string): Promise<ClawDeckHandle> {
  try {
    const task = await createClawDeckTask("hivemind", `V1: ${topic.slice(0, 60)}`, "high");
    return { taskId: task?.id ?? null };
  } catch {
    return { taskId: null };
  }
}

export async function clawDeckProgress(handle: ClawDeckHandle, note: string): Promise<void> {
  if (!handle.taskId) return;
  try {
    await updateClawDeckTask(handle.taskId, "in_progress", note);
  } catch { /* non-fatal */ }
}

export async function clawDeckDone(handle: ClawDeckHandle, note: string): Promise<void> {
  if (!handle.taskId) return;
  try {
    await completeClawDeckTask(handle.taskId);
  } catch { /* non-fatal */ }
}

// ── ZeroClaw: fallback AI for when cloud providers rate-limit ────────────────

export async function callWithZeroClawFallback(
  messages: ChatMessage[],
  primaryResult: string | null
): Promise<string | null> {
  if (primaryResult) return primaryResult; // already have a result
  if (!(await isZeroClawRunning())) return null;

  try {
    const result = await callZeroClaw(messages);
    console.log("[V1/ZeroClaw] Used local ZeroClaw as AI fallback");
    return result;
  } catch {
    return null;
  }
}

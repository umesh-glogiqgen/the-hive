/**
 * ClawDeck Service — Kanban Mission Control for Agents
 *
 * ClawDeck is a kanban board where The Hive posts task cards.
 * Kevin sees ALL agent activity in a visual kanban in real-time.
 *
 * Use hosted: https://clawdeck.io (sign up free)
 * OR self-host: cd _repos/clawdeck && bundle install && bin/dev (runs at localhost:3000)
 *
 * Env: CLAWDECK_URL=https://clawdeck.io  (or http://localhost:3000)
 *      CLAWDECK_API_TOKEN=<your token>    (from Settings in ClawDeck)
 *      CLAWDECK_BOARD_ID=<board id>       (optional, uses first board if not set)
 */

const CLAWDECK_URL   = process.env.CLAWDECK_URL || "https://clawdeck.io";
const CLAWDECK_TOKEN = process.env.CLAWDECK_API_TOKEN || "";
const CLAWDECK_BOARD = process.env.CLAWDECK_BOARD_ID || "";

// Task statuses in ClawDeck
export type ClawDeckStatus = "inbox" | "up_next" | "in_progress" | "done";

export interface ClawDeckTask {
  id: number;
  name: string;
  description?: string;
  status: ClawDeckStatus;
  priority: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  assigned_to_agent?: boolean;
  url?: string;
}

// ── Check if ClawDeck is configured ──────────────────────────────────────────
function isConfigured(): boolean {
  return !!CLAWDECK_TOKEN;
}

function headers() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${CLAWDECK_TOKEN}`,
    "X-Agent-Name": "The Hive",
    "X-Agent-Emoji": "⬡",
  };
}

// ── Create a task card in ClawDeck ────────────────────────────────────────────
export async function createClawDeckTask(
  agentId: string,
  title: string,
  description?: string,
  priority: ClawDeckTask["priority"] = "medium"
): Promise<ClawDeckTask | null> {
  if (!isConfigured()) return null;

  try {
    const body: Record<string, unknown> = {
      task: {
        name: `[${agentId.toUpperCase()}] ${title}`,
        description: description || title,
        priority,
        status: "in_progress",
        assigned_to_agent: true,
        tags: [agentId, "hive-auto"],
        ...(CLAWDECK_BOARD ? { board_id: CLAWDECK_BOARD } : {}),
      },
    };

    const res = await fetch(`${CLAWDECK_URL}/api/v1/tasks`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
    });

    if (res.ok) {
      return await res.json();
    }
    console.warn("[clawdeck] create task failed:", res.status);
    return null;
  } catch (e) {
    console.warn("[clawdeck] error:", e);
    return null;
  }
}

// ── Update task status (in_progress → done) ───────────────────────────────────
export async function updateClawDeckTask(
  taskId: number,
  status: ClawDeckStatus,
  note?: string
): Promise<boolean> {
  if (!isConfigured()) return false;

  try {
    const res = await fetch(`${CLAWDECK_URL}/api/v1/tasks/${taskId}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({
        task: { status },
        activity_note: note,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Mark a task as done ───────────────────────────────────────────────────────
export async function completeClawDeckTask(
  taskId: number,
  note?: string
): Promise<boolean> {
  return updateClawDeckTask(taskId, "done", note);
}

// ── Helper: create + auto-complete for fire-and-forget tasks ─────────────────
// Creates an in_progress card, runs your task, then marks it done
export async function trackWithClawDeck<T>(
  agentId: string,
  title: string,
  fn: () => Promise<T>
): Promise<T> {
  const task = await createClawDeckTask(agentId, title);
  try {
    const result = await fn();
    if (task) {
      await completeClawDeckTask(task.id, "Completed successfully");
    }
    return result;
  } catch (e) {
    if (task) {
      await updateClawDeckTask(task.id, "inbox", `Failed: ${String(e).slice(0, 100)}`);
    }
    throw e;
  }
}

// ── Get all active (in_progress) tasks ───────────────────────────────────────
export async function getActiveTasks(): Promise<ClawDeckTask[]> {
  if (!isConfigured()) return [];

  try {
    const url = `${CLAWDECK_URL}/api/v1/tasks?status=in_progress&assigned=true`;
    const res = await fetch(url, { headers: headers() });
    if (res.ok) return await res.json();
  } catch {}
  return [];
}

// ── Get next task for an agent to work on ────────────────────────────────────
export async function getNextClawDeckTask(): Promise<ClawDeckTask | null> {
  if (!isConfigured()) return null;

  try {
    const res = await fetch(`${CLAWDECK_URL}/api/v1/tasks/next`, {
      headers: headers(),
    });
    if (res.status === 204) return null; // no tasks
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

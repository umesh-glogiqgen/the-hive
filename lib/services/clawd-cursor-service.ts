/**
 * Clawd-Cursor Service — Desktop Automation
 *
 * Clawd-Cursor runs at localhost:3847 and lets The Hive control your desktop:
 * - Open apps, click buttons, fill forms
 * - Test built websites by clicking through them (Probe agent)
 * - Take screenshots of competitor UIs (Flux agent)
 * - Control Chrome via CDP
 *
 * Start: cd _repos/clawd-cursor && npm start
 *        OR: npm start -- --provider ollama (free, no API key)
 *
 * Env: CLAWD_CURSOR_URL=http://localhost:3847  (optional)
 */

const CURSOR_URL = process.env.CLAWD_CURSOR_URL || "http://localhost:3847";

export interface CursorTaskResult {
  taskId: string;
  status: "running" | "completed" | "failed" | "pending_approval";
  output?: string;
  screenshot?: string; // base64
  error?: string;
}

// ── Check if Clawd-Cursor is running ─────────────────────────────────────────
export async function isCursorRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${CURSOR_URL}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Submit a desktop task ─────────────────────────────────────────────────────
export async function runDesktopTask(
  task: string,
  agentName?: string
): Promise<CursorTaskResult | null> {
  if (!(await isCursorRunning())) {
    console.log("[clawd-cursor] Not running — start with: cd _repos/clawd-cursor && npm start");
    return null;
  }

  try {
    const res = await fetch(`${CURSOR_URL}/task`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(agentName ? { "X-Agent-Name": agentName } : {}),
      },
      body: JSON.stringify({ task }),
    });

    if (!res.ok) {
      console.warn("[clawd-cursor] Task failed:", res.status);
      return null;
    }

    return await res.json();
  } catch (e) {
    console.warn("[clawd-cursor] error:", e);
    return null;
  }
}

// ── Poll for task completion ──────────────────────────────────────────────────
export async function waitForCursorTask(
  taskId: string,
  timeoutMs = 60000
): Promise<CursorTaskResult | null> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${CURSOR_URL}/status`);
      if (res.ok) {
        const status = await res.json();
        if (status.task_id === taskId && status.status !== "running") {
          return status;
        }
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  return null;
}

// ── Test a website by clicking through it (Probe agent) ──────────────────────
export async function testWebsite(url: string): Promise<string | null> {
  const result = await runDesktopTask(
    `Open Chrome, navigate to ${url}, and test the page: check that all buttons are clickable, forms work, navigation is functional, and there are no obvious errors. Report any issues found.`,
    "probe"
  );
  return result?.output ?? null;
}

// ── Take a screenshot of a URL (Flux agent) ───────────────────────────────────
export async function screenshotUrl(url: string): Promise<string | null> {
  const result = await runDesktopTask(
    `Open Chrome, navigate to ${url}, wait for it to fully load, and take a screenshot of the full page.`,
    "flux"
  );
  return result?.screenshot ?? null;
}

// ── Get current agent status ──────────────────────────────────────────────────
export async function getCursorStatus(): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${CURSOR_URL}/status`);
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

// ── Stop the current running task ─────────────────────────────────────────────
export async function abortCursorTask(): Promise<boolean> {
  try {
    const res = await fetch(`${CURSOR_URL}/abort`, { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}

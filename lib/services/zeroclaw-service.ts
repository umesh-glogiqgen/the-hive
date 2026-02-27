/**
 * ZeroClaw Service — Ultra-Lightweight Rust AI Runtime
 *
 * ZeroClaw is a full AI agent runtime in Rust (~5MB RAM).
 * It exposes an OpenAI-compatible API — The Hive calls it like Groq/Gemini.
 *
 * Install: curl -fsSL https://zeroclaw.sh/install | sh  (or build from _repos/zeroclaw)
 * Start:   zeroclaw start  (runs at localhost:50051 by default)
 *
 * Env: ZEROCLAW_URL=http://localhost:50051   (optional)
 *      ZEROCLAW_API_KEY=<your key>            (optional)
 *
 * Best for: tasks that need to run OFFLINE or on low-power hardware.
 * ZeroClaw uses local models (Ollama) as its default — 100% free.
 */

const ZEROCLAW_URL = process.env.ZEROCLAW_URL || "http://localhost:50051";
const ZEROCLAW_KEY = process.env.ZEROCLAW_API_KEY || "";

export interface ZeroClawMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// ── Check if ZeroClaw is running ─────────────────────────────────────────────
export async function isZeroClawRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${ZEROCLAW_URL}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Call ZeroClaw via OpenAI-compatible API ───────────────────────────────────
export async function callZeroClaw(
  messages: ZeroClawMessage[],
  model = "default",
  maxTokens = 2048,
  temperature = 0.7
): Promise<string | null> {
  if (!(await isZeroClawRunning())) {
    console.log("[zeroclaw] Not running — start with: zeroclaw start");
    return null;
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (ZEROCLAW_KEY) headers["Authorization"] = `Bearer ${ZEROCLAW_KEY}`;

    const res = await fetch(`${ZEROCLAW_URL}/v1/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
      }),
    });

    if (!res.ok) {
      console.warn("[zeroclaw] returned", res.status);
      return null;
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (e) {
    console.warn("[zeroclaw] error:", e);
    return null;
  }
}

// ── Use ZeroClaw as an offline-capable AI fallback ───────────────────────────
// Call this when Groq/Gemini are unavailable or rate-limited
export async function zeroClawFallback(
  prompt: string,
  systemPrompt?: string
): Promise<string | null> {
  const messages: ZeroClawMessage[] = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: prompt });

  return callZeroClaw(messages);
}

// ── Get ZeroClaw agent status ─────────────────────────────────────────────────
export async function getZeroClawStatus(): Promise<Record<string, unknown> | null> {
  try {
    const headers: Record<string, string> = {};
    if (ZEROCLAW_KEY) headers["Authorization"] = `Bearer ${ZEROCLAW_KEY}`;

    const res = await fetch(`${ZEROCLAW_URL}/v1/agents`, { headers });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

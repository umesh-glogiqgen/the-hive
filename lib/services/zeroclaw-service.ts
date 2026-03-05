/**
 * ZeroClaw Service — Native TypeScript API Key Gateway
 *
 * Phase 7: replaces the Rust binary dependency with a native TS implementation.
 * Same contract as ZeroClaw (Rust) — "API-agnostic gateway, swappable providers, key rotation"
 *
 * What it does:
 *   - Per-key health tracking: 429 count, backoff expiry, success rate
 *   - Smart rotation across all 10 keys: Gemini×4 + Groq×3 + Cerebras + NVIDIA + OpenRouter
 *   - Weighted round-robin: healthiest keys (most successes, least rate limits) go first
 *   - Auto-recovery: keys re-enter rotation after exponential backoff
 *   - Circuit breaker per provider (existing in ai-service.ts)
 *
 * ALSO supports the Rust ZeroClaw binary via ZEROCLAW_URL (falls through if not running).
 *
 * Usage:
 *   import { zc } from "@/lib/services/zeroclaw-service"
 *   const key = zc.getKey("gemini")       // best Gemini key right now
 *   const keys = zc.getAllKeys("gemini")   // all available, sorted by health
 *   zc.markRateLimit("gemini", key)        // 429 received
 *   zc.markSuccess("gemini", key)          // call succeeded
 *   const status = zc.getStatus()          // full key health report
 */

// ── Rust ZeroClaw binary (optional, falls through if not running) ─────────────
const ZEROCLAW_URL = process.env.ZEROCLAW_URL || "http://localhost:50051";
const ZEROCLAW_KEY = process.env.ZEROCLAW_API_KEY || "";

export interface ZeroClawMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function isZeroClawRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${ZEROCLAW_URL}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function callZeroClaw(
  messages: ZeroClawMessage[],
  model = "default",
  maxTokens = 2048,
  temperature = 0.7
): Promise<string | null> {
  if (!(await isZeroClawRunning())) return null;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (ZEROCLAW_KEY) headers["Authorization"] = `Bearer ${ZEROCLAW_KEY}`;
    const res = await fetch(`${ZEROCLAW_URL}/v1/chat/completions`, {
      method: "POST", headers,
      body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } catch { return null; }
}

export async function zeroClawFallback(prompt: string, systemPrompt?: string): Promise<string | null> {
  const messages: ZeroClawMessage[] = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: prompt });
  return callZeroClaw(messages);
}

export async function getZeroClawStatus(): Promise<Record<string, unknown> | null> {
  try {
    const headers: Record<string, string> = {};
    if (ZEROCLAW_KEY) headers["Authorization"] = `Bearer ${ZEROCLAW_KEY}`;
    const res = await fetch(`${ZEROCLAW_URL}/v1/agents`, { headers });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// NATIVE ZEROCLAW KEY GATEWAY (Phase 7)
// ═══════════════════════════════════════════════════════════════════════════════

export type Provider = "gemini" | "groq" | "cerebras" | "nvidia" | "openrouter" | "airforce";

interface KeyState {
  key: string;
  provider: Provider;
  label: string;
  rateLimitUntil: number;  // timestamp ms — 0 = available
  rateLimitCount: number;  // total 429s ever
  successCount: number;    // total successes
  lastUsed: number;        // last call timestamp
  lastError?: string;
}

// Module-level state — persists within a serverless instance lifecycle
const KEY_STATE = new Map<string, KeyState>();
let initialized = false;

// Exponential backoff: 1min → 5min → 15min → 1hr
function backoffMs(count: number): number {
  if (count <= 1) return 60_000;
  if (count <= 3) return 5 * 60_000;
  if (count <= 6) return 15 * 60_000;
  return 60 * 60_000;
}

function initKey(provider: Provider, key: string, label: string): void {
  if (!key || key === "no-key-needed" || KEY_STATE.has(label)) return;
  KEY_STATE.set(label, { key, provider, label, rateLimitUntil: 0, rateLimitCount: 0, successCount: 0, lastUsed: 0 });
}

function init(): void {
  if (initialized) return;
  initialized = true;

  // Gemini — 4 keys × 2M tokens/day = 8M tokens/day total
  initKey("gemini", process.env.GEMINI_API_KEY    || "", "gemini-1");
  initKey("gemini", process.env.GEMINI_API_KEY_2  || "", "gemini-2");
  initKey("gemini", process.env.GEMINI_API_KEY_3  || "", "gemini-3");
  initKey("gemini", process.env.GEMINI_API_KEY_4  || "", "gemini-4"); // new unrestricted key

  // Groq — 3 keys
  initKey("groq", process.env.GROQ_API_KEY   || "", "groq-1");
  initKey("groq", process.env.GROQ_API_KEY_2 || "", "groq-2");
  initKey("groq", process.env.GROQ_API_KEY_3 || "", "groq-3");

  // Single-key providers
  initKey("cerebras",   process.env.CEREBRAS_API_KEY   || "", "cerebras-1");
  initKey("nvidia",     process.env.NVIDIA_API_KEY     || "", "nvidia-1");
  initKey("openrouter", process.env.OPENROUTER_API_KEY || "", "openrouter-1");

  // Airforce is always available (no key needed)
  KEY_STATE.set("airforce-1", {
    key: "no-key-needed", provider: "airforce", label: "airforce-1",
    rateLimitUntil: 0, rateLimitCount: 0, successCount: 0, lastUsed: 0,
  });
}

// Score key: higher = prefer. Prefers least recently used, high success, low rate limits
function score(k: KeyState): number {
  const recency = Math.min((Date.now() - k.lastUsed) / 60_000, 10);
  const success = Math.min(k.successCount / 10, 5);
  const penalty = k.rateLimitCount * 2;
  return recency + success - penalty;
}

function available(provider: Provider): KeyState[] {
  init();
  const now = Date.now();
  return Array.from(KEY_STATE.values())
    .filter(k => k.provider === provider && k.rateLimitUntil <= now);
}

// ── Public gateway API ────────────────────────────────────────────────────────

export const zc = {
  /** Best available key for provider. Returns null if all rate-limited. */
  getKey(provider: Provider): string | null {
    const keys = available(provider);
    if (keys.length === 0) return null;
    const best = keys.sort((a, b) => score(b) - score(a))[0];
    best.lastUsed = Date.now();
    return best.key;
  },

  /** All available keys sorted by health score (for sequential retry). */
  getAllKeys(provider: Provider): string[] {
    return available(provider).sort((a, b) => score(b) - score(a)).map(k => k.key);
  },

  /** Mark a key as rate-limited. Sets exponential backoff. */
  markRateLimit(provider: Provider, key: string, errorMsg?: string): void {
    init();
    const state = Array.from(KEY_STATE.values()).find(k => k.key === key && k.provider === provider);
    if (!state) return;
    state.rateLimitCount++;
    state.rateLimitUntil = Date.now() + backoffMs(state.rateLimitCount);
    if (errorMsg) state.lastError = errorMsg;
    const secsLeft = Math.round((state.rateLimitUntil - Date.now()) / 1000);
    console.warn(`[ZeroClaw] ${state.label} rate-limited #${state.rateLimitCount} — backoff ${secsLeft}s`);
  },

  /** Mark a key as successful. Improves its score. */
  markSuccess(provider: Provider, key: string): void {
    const state = Array.from(KEY_STATE.values()).find(k => k.key === key && k.provider === provider);
    if (state) state.successCount++;
  },

  /** True if at least one key is available for provider. */
  hasKey(provider: Provider): boolean {
    return available(provider).length > 0;
  },

  /** Full health report for all 10+ keys. */
  getStatus() {
    init();
    const now = Date.now();
    const all = Array.from(KEY_STATE.values());
    const byProvider: Record<string, typeof all> = {};
    for (const k of all) {
      if (!byProvider[k.provider]) byProvider[k.provider] = [];
      byProvider[k.provider].push(k);
    }

    const providers: Record<string, {
      total: number; available: number;
      keys: Array<{ label: string; ok: boolean; success: number; rateLimit429: number; backoffLeft: number; score: number }>;
    }> = {};

    for (const [p, keys] of Object.entries(byProvider)) {
      providers[p] = {
        total: keys.length,
        available: keys.filter(k => k.rateLimitUntil <= now).length,
        keys: keys.map(k => ({
          label: k.label,
          ok: k.rateLimitUntil <= now,
          success: k.successCount,
          rateLimit429: k.rateLimitCount,
          backoffLeft: Math.max(0, Math.round((k.rateLimitUntil - now) / 1000)),
          score: Math.round(score(k) * 10) / 10,
        })).sort((a, b) => b.score - a.score),
      };
    }

    const okCount = all.filter(k => k.rateLimitUntil <= now).length;
    return {
      totalKeys: all.length,
      availableKeys: okCount,
      rateLimitedKeys: all.length - okCount,
      healthPct: all.length > 0 ? Math.round(okCount / all.length * 100) : 0,
      providers,
    };
  },

  /** Emergency: clear all rate limits. */
  resetAll(): void {
    KEY_STATE.forEach(k => { k.rateLimitUntil = 0; k.rateLimitCount = 0; });
    console.log("[ZeroClaw] All rate limits cleared");
  },
};

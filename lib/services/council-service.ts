/**
 * COUNCIL SERVICE — 3-stage multi-LLM deliberation
 * Inspired by Karpathy's llm-council (github.com/karpathy/llm-council)
 *
 * Instead of ONE LLM answering:
 *   Stage 1 — Airforce + Pollinations + Groq all answer in parallel
 *   Stage 2 — Best response is ranked by a fast judge
 *   Stage 3 — Gemini Chairman synthesizes the definitive final answer
 *
 * Use callCouncil() instead of callAI() for high-stakes outputs:
 *   proposals, research summaries, client pitches, strategy
 *
 * Normal agent ticks still use callAI() for speed.
 */

import type { ChatMessage } from "./ai-service";

// ── Direct provider calls (bypass circuit breaker for parallel use) ───────────

async function callAirforce(messages: ChatMessage[], maxTokens = 1200): Promise<string | null> {
  try {
    const sys  = messages.find(m => m.role === "system")?.content ?? "";
    const user = messages.find(m => m.role === "user")?.content ?? "";
    const prompt = sys ? `${sys}\n\n${user}` : user;
    const res = await fetch("https://api.airforce/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch { return null; }
}

async function callPollinations(messages: ChatMessage[], maxTokens = 1200): Promise<string | null> {
  try {
    const sys  = messages.find(m => m.role === "system")?.content ?? "";
    const user = messages.find(m => m.role === "user")?.content ?? "";
    const prompt = sys ? `${sys}\n\n${user}` : user;
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: prompt }], model: "openai" }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return null;
    return (await res.text()).trim() || null;
  } catch { return null; }
}

async function callGroqDirect(messages: ChatMessage[], maxTokens = 1200): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages,
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch { return null; }
}

async function callGeminiDirect(messages: ChatMessage[], maxTokens = 2000): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return null;
  try {
    const sys  = messages.find(m => m.role === "system")?.content ?? "";
    const user = messages.find(m => m.role === "user")?.content ?? "";
    const res  = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(sys ? { system_instruction: { parts: [{ text: sys }] } } : {}),
          contents: [{ parts: [{ text: user }] }],
          generationConfig: { maxOutputTokens: maxTokens, temperature: 0.5 },
        }),
        signal: AbortSignal.timeout(40_000),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  } catch { return null; }
}

// ── Stage 1: Parallel responses from all 3 free providers ────────────────────

interface Draft {
  provider: string;
  label: string;   // "A", "B", "C"
  text: string;
}

async function stage1(messages: ChatMessage[], maxTokens: number): Promise<Draft[]> {
  const [r1, r2, r3] = await Promise.allSettled([
    callAirforce(messages, maxTokens),
    callPollinations(messages, maxTokens),
    callGroqDirect(messages, maxTokens),
  ]);

  const raw = [
    { provider: "airforce",    result: r1 },
    { provider: "pollinations", result: r2 },
    { provider: "groq",        result: r3 },
  ];

  const drafts: Draft[] = [];
  raw.forEach(({ provider, result }) => {
    if (result.status === "fulfilled" && result.value) {
      const label = String.fromCharCode(65 + drafts.length); // A, B, C
      drafts.push({ provider, label, text: result.value });
    }
  });
  return drafts;
}

// ── Stage 2: Rank the drafts (fast judge picks the best) ─────────────────────

function buildRankingPrompt(task: string, drafts: Draft[]): ChatMessage[] {
  const block = drafts
    .map(d => `Response ${d.label}:\n${d.text.slice(0, 700)}`)
    .join("\n\n---\n\n");

  return [{
    role: "user" as const,
    content: `You are judging AI responses to this task:

TASK: ${task.slice(0, 400)}

${block}

Which response is BEST — most accurate, specific, and useful?

FINAL RANKING:
1. Response [X]
2. Response [Y]
3. Response [Z if exists]

Then in one sentence: why is #1 best?`,
  }];
}

function parseBestLabel(rankText: string): string {
  const section = rankText.includes("FINAL RANKING:")
    ? rankText.split("FINAL RANKING:")[1]
    : rankText;
  const match = section.match(/Response ([A-C])/);
  return match ? match[1] : "A";
}

async function stage2(task: string, drafts: Draft[]): Promise<Draft> {
  if (drafts.length === 1) return drafts[0];

  try {
    // Use Groq for ranking (fast) — fallback to Airforce
    const rankMessages = buildRankingPrompt(task, drafts);
    const rankText =
      await callGroqDirect(rankMessages, 200) ??
      await callAirforce(rankMessages, 200);

    if (rankText) {
      const bestLabel = parseBestLabel(rankText);
      const best = drafts.find(d => d.label === bestLabel);
      if (best) return best;
    }
  } catch { /* fall through */ }

  return drafts[0]; // default: first response
}

// ── Stage 3: Gemini Chairman synthesizes final answer ─────────────────────────

async function stage3(
  originalMessages: ChatMessage[],
  bestDraft: string,
  allDrafts: Draft[]
): Promise<{ text: string; isGemini: boolean }> {
  const sys  = originalMessages.find(m => m.role === "system")?.content ?? "";
  const user = originalMessages.find(m => m.role === "user")?.content ?? "";

  // Show all drafts to chairman for synthesis
  const draftSummary = allDrafts
    .map(d => `Draft ${d.label} (${d.provider}): ${d.text.slice(0, 400)}`)
    .join("\n\n");

  const chairMessages: ChatMessage[] = [
    ...(sys ? [{ role: "system" as const, content: sys }] : []),
    {
      role: "user" as const,
      content: `${user}

---
COUNCIL DRAFTS (for context — extract the best ideas):
${draftSummary}

Best draft selected: ${bestDraft.slice(0, 500)}

Now produce the DEFINITIVE final answer. Take the best elements from all drafts. Be specific, high-quality, and better than any individual draft.`,
    },
  ];

  const gemini = await callGeminiDirect(chairMessages, 2000);
  if (gemini) return { text: gemini, isGemini: true };

  // Gemini failed — return best stage-1 draft
  return { text: bestDraft, isGemini: false };
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface CouncilResult {
  final: string;
  providers_used: string[];
  best_draft_provider: string;
  stage1_count: number;
  chairman: "gemini" | "fallback";
}

/**
 * runCouncil — full 3-stage deliberation.
 * Returns the synthesized answer plus metadata for logging.
 */
export async function runCouncil(
  messages: ChatMessage[],
  maxTokens = 1500
): Promise<CouncilResult> {
  const user = messages.find(m => m.role === "user")?.content ?? "";

  // Stage 1 — parallel drafts
  const drafts = await stage1(messages, maxTokens);

  if (drafts.length === 0) {
    // All providers failed — log warning
    console.warn("[Council] All providers failed in Stage 1");
    return {
      final: "Council failed — all providers unavailable. Please retry.",
      providers_used: [],
      best_draft_provider: "none",
      stage1_count: 0,
      chairman: "fallback",
    };
  }

  // Stage 2 — pick best draft
  const best = await stage2(user, drafts);

  // Stage 3 — chairman synthesis
  const { text: final, isGemini } = await stage3(messages, best.text, drafts);

  return {
    final,
    providers_used: drafts.map(d => d.provider),
    best_draft_provider: best.provider,
    stage1_count: drafts.length,
    chairman: isGemini ? "gemini" : "fallback",
  };
}

/**
 * callCouncil — drop-in upgrade for callAI() on high-stakes tasks.
 * Same signature as callAI(), just smarter output.
 */
export async function callCouncil(
  messages: ChatMessage[],
  maxTokens = 1500
): Promise<string> {
  const result = await runCouncil(messages, maxTokens);
  return result.final;
}

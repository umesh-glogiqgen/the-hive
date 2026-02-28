/**
 * OpenFang Service — Agent OS Integration
 *
 * OpenFang runs locally at localhost:4200 and exposes an OpenAI-compatible API.
 * It has 7 pre-built "Hands" + our custom hive-builder agent.
 *
 * API: POST localhost:4200/v1/chat/completions
 *      model = "researcher" | "lead" | "twitter" | "browser" | "collector" | "predictor" | "hive-builder"
 *
 * Start OpenFang: openfang start (runs the binary)
 * Add hive-builder: openfang agent install ./agents/hive-builder
 *
 * Env: OPENFANG_URL=http://localhost:4200  (optional, defaults to localhost:4200)
 *      OPENFANG_API_KEY=<your key>          (optional, set in openfang.toml)
 */

// OpenFang HTTP API is at :4200 (NOT :50051 which is gRPC internal)
const OPENFANG_URL = process.env.OPENFANG_URL || "http://localhost:4200";
const OPENFANG_KEY = process.env.OPENFANG_API_KEY || "";

// ── OpenFang Agent → The Hive Agent mapping ──────────────────────────────────
// Each OpenFang Hand powers one or more of The Hive's agents
export const HAND_MAP: Record<string, string> = {
  scout:     "researcher",   // Deep web research
  sage:      "researcher",   // Analysis + synthesis
  nexus:     "collector",    // OSINT monitoring
  hunter:    "lead",         // Prospect discovery
  buzz:      "twitter",      // Social content posting
  quill:     "writer",       // Content writing
  probe:     "browser",      // Web automation testing
  oracle:    "predictor",    // Forecasting/predictions
  canvas:    "social-media", // Social media visuals
  hivemind:  "orchestrator", // Coordination
  spark:     "hive-builder", // Auto-build sites (our custom Hand)
};

export interface OpenFangMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface OpenFangResponse {
  id: string;
  choices: Array<{
    message: { role: string; content: string };
    finish_reason: string;
  }>;
  usage?: { prompt_tokens: number; completion_tokens: number };
}

// ── Check if OpenFang is running ─────────────────────────────────────────────
export async function isOpenFangRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${OPENFANG_URL}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Call any OpenFang agent via OpenAI-compatible API ────────────────────────
export async function callOpenFang(
  agentName: string,
  messages: OpenFangMessage[],
  maxTokens = 2048,
  temperature = 0.7
): Promise<string | null> {
  if (!(await isOpenFangRunning())) {
    console.log(`[openfang] Not running — skipping ${agentName}`);
    return null;
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (OPENFANG_KEY) {
      headers["Authorization"] = `Bearer ${OPENFANG_KEY}`;
    }

    const res = await fetch(`${OPENFANG_URL}/v1/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: agentName,
        messages,
        max_tokens: maxTokens,
        temperature,
      }),
    });

    if (!res.ok) {
      console.warn(`[openfang] ${agentName} returned ${res.status}`);
      return null;
    }

    const data: OpenFangResponse = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (e) {
    console.warn(`[openfang] ${agentName} error:`, e);
    return null;
  }
}

// ── Route a Hive agent task through OpenFang ─────────────────────────────────
// Returns OpenFang's result, or null if not available (Hive falls back to Groq/Gemini)
export async function routeToOpenFang(
  hiveAgentId: string,
  task: string,
  context?: string
): Promise<string | null> {
  const handName = HAND_MAP[hiveAgentId.toLowerCase()];
  if (!handName) return null;

  const messages: OpenFangMessage[] = [];
  if (context) {
    messages.push({ role: "system", content: context });
  }
  messages.push({ role: "user", content: task });

  return callOpenFang(handName, messages);
}

// ── Trigger the hive-builder Hand to auto-build a site ───────────────────────
export async function triggerHiveBuilder(options?: {
  problem?: string;
  solution?: string;
  category?: string;
}): Promise<string | null> {
  const prompt = options?.problem
    ? `Build a site for this problem: "${options.problem}". Solution: "${options.solution || ""}". Category: "${options.category || "saas"}".`
    : "Run your full autonomous pipeline: discover a real problem, build a website, deploy it.";

  return callOpenFang("hive-builder", [{ role: "user", content: prompt }], 4096, 0.8);
}

// ── Research via OpenFang Researcher Hand ────────────────────────────────────
export async function openFangResearch(query: string): Promise<string | null> {
  return callOpenFang("researcher", [
    { role: "user", content: `Research this thoroughly and give me a structured report: ${query}` },
  ], 4096, 0.5);
}

// ── Lead discovery via OpenFang Lead Hand ────────────────────────────────────
export async function openFangFindLeads(icp: string): Promise<string | null> {
  return callOpenFang("lead", [
    { role: "user", content: `Find prospects matching this ICP: ${icp}. Return as JSON array with fields: company, contact, email, need, score.` },
  ], 2048, 0.3);
}

// ── OSINT monitoring via Collector Hand ──────────────────────────────────────
export async function openFangCollect(target: string): Promise<string | null> {
  return callOpenFang("collector", [
    { role: "user", content: `Monitor and collect intelligence on: ${target}. Report key findings, sentiment, and any critical signals.` },
  ], 2048, 0.4);
}

// ── Get status of all active Hands ───────────────────────────────────────────
export async function getOpenFangStatus(): Promise<Record<string, unknown> | null> {
  try {
    const headers: Record<string, string> = {};
    if (OPENFANG_KEY) headers["Authorization"] = `Bearer ${OPENFANG_KEY}`;

    const res = await fetch(`${OPENFANG_URL}/v1/agents`, { headers });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

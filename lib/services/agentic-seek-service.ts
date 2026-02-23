/**
 * AgenticSeek Service — local autonomous web browsing
 * agenticSeek is a Perplexity-like AI agent that browses the web locally
 * using Ollama + SearXNG + Selenium — no API keys, full privacy
 *
 * Docker setup (user runs once):
 *   cd _repos/agenticSeek && docker-compose up -d
 *   # Starts: agenticSeek API (8000), SearXNG (8081), Ollama (11434)
 *
 * Env vars:
 *   AGENTIC_SEEK_URL=http://localhost:8000
 *   AGENTIC_SEEK_ENABLED=true
 */

export interface AgenticSeekResult {
  answer: string;
  sources: Array<{ title: string; url: string; snippet?: string }>;
  query: string;
  model?: string;
  reasoning?: string;
}

/**
 * Run a research query through agenticSeek.
 * Returns full synthesized answer with sources.
 */
export async function queryAgenticSeek(query: string, reasoningEffort?: "low" | "medium" | "high"): Promise<AgenticSeekResult | null> {
  const baseUrl = process.env.AGENTIC_SEEK_URL;
  const enabled = process.env.AGENTIC_SEEK_ENABLED === "true";

  if (!enabled || !baseUrl) return null;

  try {
    const res = await fetch(`${baseUrl}/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        is_conversational: false,
        reasoning_effort:  reasoningEffort || "medium",
      }),
      signal: AbortSignal.timeout(120000), // 2 min — autonomous browsing takes time
    });

    if (!res.ok) return null;

    const data = await res.json();

    // agenticSeek returns { answer, sources: [{ title, url, snippet }], ... }
    return {
      answer:    data.answer || data.response || "",
      sources:   data.sources || data.citations || [],
      query,
      model:     data.model,
      reasoning: data.reasoning,
    };
  } catch {
    return null;
  }
}

/**
 * Fetch and extract the full text content of a URL using agenticSeek's browser.
 * Much better than simple fetch — handles JS-rendered pages, paywalls, etc.
 */
export async function browseUrlWithAgenticSeek(url: string): Promise<string | null> {
  const baseUrl = process.env.AGENTIC_SEEK_URL;
  const enabled = process.env.AGENTIC_SEEK_ENABLED === "true";

  if (!enabled || !baseUrl) return null;

  try {
    const res = await fetch(`${baseUrl}/browse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(30000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.content || data.text || null;
  } catch {
    return null;
  }
}

/**
 * Health check — is agenticSeek running and ready?
 */
export async function isAgenticSeekRunning(): Promise<boolean> {
  const baseUrl = process.env.AGENTIC_SEEK_URL;
  if (!baseUrl) return false;
  try {
    const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

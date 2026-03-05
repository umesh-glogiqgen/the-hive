/**
 * Perplexica Service — Self-hosted Perplexity for The Hive Research Team
 *
 * Perplexica = open-source Perplexity Alternative (https://github.com/ItzCrazyKns/Perplexica)
 * Location: d:/ship-faster/_repos/Perplexica
 *
 * HOW TO START (one-time):
 *   cd d:/ship-faster/_repos/Perplexica
 *   cp sample.config.toml config.toml
 *   # Edit config.toml: set GROQ_API_KEY or GEMINI_API_KEY
 *   docker-compose up -d    (with Docker)
 *   OR: npm install && npm run dev  (without Docker)
 *   → Perplexica at localhost:3001, SearxNG at localhost:4000
 *
 * Set in .env.local:
 *   PERPLEXICA_URL=http://localhost:3001
 *
 * Agents that use this:
 *   - Scout  → web research with citations
 *   - Sage   → deep analysis with sources
 *   - Nexus  → market intelligence
 *   - Gap    → competitor research (FOUNDERS team)
 *
 * Fallback chain: Perplexica → DuckDuckGo → web-search.ts RSS
 */

const PERPLEXICA_URL = process.env.PERPLEXICA_URL || "http://localhost:3001";

export interface PerplexicaResult {
  answer: string;
  sources: Array<{
    title: string;
    url: string;
    snippet?: string;
  }>;
  queryTime?: number;
}

// Check if Perplexica is running
export async function isPerplexicaRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${PERPLEXICA_URL}/api/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    // Try alternate health check
    try {
      const res = await fetch(PERPLEXICA_URL, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }
}

// Search using Perplexica — returns answer + cited sources
export async function perplexicaSearch(
  query: string,
  options?: {
    mode?: "speed" | "balanced" | "quality";
    sources?: ("web" | "academic" | "youtube" | "reddit")[];
    model?: string;
  }
): Promise<PerplexicaResult | null> {
  const startedAt = Date.now();
  try {
    const res = await fetch(`${PERPLEXICA_URL}/api/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        optimizationMode: options?.mode || "balanced",
        sources: options?.sources || ["web"],
        stream: false,
        chatModel: {
          providerId: "groq",
          name: "llama-3.3-70b-versatile",
          key: process.env.GROQ_API_KEY || "",
        },
        embeddingModel: {
          providerId: "local",
          name: "xenova/bge-small-en-v1.5",
          key: "",
        },
        history: [],
      }),
      signal: AbortSignal.timeout(60_000),
    });

    if (!res.ok) return null;
    const data = await res.json();

    return {
      answer: data.message || data.answer || "",
      sources: (data.sources || []).map((s: { metadata?: { title?: string; url?: string; description?: string }; title?: string; url?: string; snippet?: string }) => ({
        title: s.metadata?.title || s.title || "",
        url: s.metadata?.url || s.url || "",
        snippet: s.metadata?.description || s.snippet || "",
      })),
      queryTime: Date.now() - startedAt,
    };
  } catch {
    return null;
  }
}

// DuckDuckGo fallback search (no API key, free, instant)
export async function duckduckgoSearch(query: string): Promise<PerplexicaResult | null> {
  try {
    // DuckDuckGo Instant Answer API (no key needed)
    const encodedQ = encodeURIComponent(query);
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodedQ}&format=json&no_redirect=1&no_html=1&skip_disambig=1`,
      {
        headers: { "User-Agent": "TheHive-Research/1.0" },
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();

    const answer = data.AbstractText || data.Answer || "";
    const sources: PerplexicaResult["sources"] = [];

    if (data.AbstractURL) {
      sources.push({ title: data.AbstractSource || "DuckDuckGo", url: data.AbstractURL, snippet: answer.slice(0, 200) });
    }
    if (data.RelatedTopics?.length) {
      for (const topic of data.RelatedTopics.slice(0, 4)) {
        if (topic.FirstURL) {
          sources.push({ title: topic.Text?.slice(0, 60) || "Related", url: topic.FirstURL, snippet: topic.Text?.slice(0, 150) || "" });
        }
      }
    }

    return { answer: answer || `Search results for: ${query}`, sources };
  } catch {
    return null;
  }
}

// SearxNG fallback (runs with Perplexica, free, no key)
export async function searxngSearch(query: string): Promise<PerplexicaResult | null> {
  const SEARXNG_URL = process.env.SEARXNG_URL || "http://localhost:4000";
  try {
    const res = await fetch(
      `${SEARXNG_URL}/search?q=${encodeURIComponent(query)}&format=json&engines=google,bing,duckduckgo`,
      { signal: AbortSignal.timeout(10_000) }
    );
    if (!res.ok) return null;
    const data = await res.json();

    const results = data.results || [];
    const answer = results[0]?.content || `Found ${results.length} results for: ${query}`;
    const sources = results.slice(0, 5).map((r: { title?: string; url: string; content?: string }) => ({
      title: r.title || r.url,
      url: r.url,
      snippet: r.content?.slice(0, 200) || "",
    }));

    return { answer, sources };
  } catch {
    return null;
  }
}

/**
 * Smart research: Perplexica → SearxNG → DuckDuckGo (full fallback chain)
 * Used by Scout, Sage, Nexus, Gap agents.
 */
export async function smartSearch(
  query: string,
  mode: "speed" | "balanced" | "quality" = "balanced"
): Promise<PerplexicaResult> {
  // 1. Try Perplexica (best — full AI answer + sources)
  const perplexica = await perplexicaSearch(query, { mode });
  if (perplexica?.answer) {
    console.log(`[Research] Perplexica: "${query.slice(0, 50)}" ✓`);
    return perplexica;
  }

  // 2. Try SearxNG (runs with Perplexica, no external API)
  const searxng = await searxngSearch(query);
  if (searxng?.answer) {
    console.log(`[Research] SearxNG: "${query.slice(0, 50)}" ✓`);
    return searxng;
  }

  // 3. DuckDuckGo Instant Answer (no key, always available)
  const ddg = await duckduckgoSearch(query);
  if (ddg?.answer) {
    console.log(`[Research] DuckDuckGo: "${query.slice(0, 50)}" ✓`);
    return ddg;
  }

  // Fallback: return empty result (caller should use AI directly)
  console.log(`[Research] All search engines unavailable for: "${query.slice(0, 50)}"`);
  return { answer: "", sources: [] };
}

// Format results for AI agent consumption
export function formatForAgent(result: PerplexicaResult): string {
  if (!result.answer && !result.sources.length) return "[No search results found]";

  let out = result.answer ? `${result.answer}\n\n` : "";
  if (result.sources.length > 0) {
    out += "Sources:\n";
    out += result.sources.map(s => `- ${s.title}: ${s.url}\n  ${s.snippet || ""}`).join("\n");
  }
  return out.trim();
}

// Research a topic deeply — Scout uses this daily
export async function deepResearch(topic: string): Promise<string> {
  const queries = [
    topic,
    `${topic} market size 2026`,
    `${topic} competitors alternatives`,
    `${topic} problems challenges users`,
  ];

  const results = await Promise.allSettled(
    queries.map(q => smartSearch(q, "quality"))
  );

  const combined = results
    .filter(r => r.status === "fulfilled")
    .map((r, i) => {
      const result = (r as PromiseFulfilledResult<PerplexicaResult>).value;
      return `### Query: ${queries[i]}\n${formatForAgent(result)}`;
    })
    .join("\n\n---\n\n");

  return combined || `[Research failed for: ${topic}]`;
}

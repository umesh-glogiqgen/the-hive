// Web search — agenticSeek (local AI browser) → Firecrawl → Camofox → RSS fallback
// agenticSeek: local Perplexity-like autonomous web browsing (no API key)
// Rowboat pattern: Firecrawl scrapes full article text for richer AI context
import { isCamofoxRunning, googleSearch, redditSearch, twitterSearch } from "./camofox-search";
import { queryAgenticSeek, isAgenticSeekRunning } from "./agentic-seek-service";

interface SearchResult {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  snippet: string;
  fullContent?: string; // Firecrawl: full markdown content of the page
}

// ── FIRECRAWL — Full Page Scraping (Rowboat RAG pattern) ──────────────────────

interface FirecrawlResult {
  success: boolean;
  data?: {
    markdown?: string;
    metadata?: { title?: string; description?: string; url?: string };
  };
  error?: string;
}

/**
 * Scrape a URL with Firecrawl and return full markdown content.
 * Rowboat uses this for RAG — same pattern here for richer Scout research.
 * Free tier: 500 credits/month at firecrawl.dev
 */
export async function scrapeUrl(url: string): Promise<string | null> {
  if (!process.env.FIRECRAWL_API_KEY) return null;

  try {
    const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true }),
    });

    if (!res.ok) return null;
    const data: FirecrawlResult = await res.json();
    return data.data?.markdown?.slice(0, 3000) ?? null;
  } catch {
    return null;
  }
}

/**
 * Search + scrape: find articles via RSS then enrich the top ones with Firecrawl.
 * Returns results with full article content for better AI analysis.
 */
export async function searchAndScrape(query: string, count = 5): Promise<SearchResult[]> {
  const rssResults = await searchNews(query, count + 5);
  const top = rssResults.slice(0, count);

  if (!process.env.FIRECRAWL_API_KEY) return top;

  // Enrich top results with full content (parallel, Rowboat batch pattern)
  const enriched = await Promise.allSettled(
    top.map(async (r) => {
      if (!r.link) return r;
      const content = await scrapeUrl(r.link);
      return { ...r, fullContent: content ?? undefined };
    })
  );

  return enriched.map((r, i) =>
    r.status === "fulfilled" ? r.value : top[i]
  );
}

/**
 * Deep research a topic: agenticSeek → Firecrawl → RSS fallback.
 * agenticSeek gives full autonomous browsing with source citations.
 * Used by Scout and Sage for market research.
 */
export async function deepResearch(topic: string): Promise<string> {
  // Try agenticSeek first (local autonomous browsing — richest results)
  try {
    const seeking = await isAgenticSeekRunning();
    if (seeking) {
      const seekResult = await queryAgenticSeek(topic, "high");
      if (seekResult && seekResult.answer) {
        const sourcesText = seekResult.sources
          .slice(0, 5)
          .map(s => `- [${s.title}](${s.url})`)
          .join("\n");
        return `${seekResult.answer}\n\n**Sources:**\n${sourcesText}`;
      }
    }
  } catch { /* fall through to Firecrawl */ }

  // Firecrawl + RSS fallback
  const results = await searchAndScrape(topic, 4);
  const parts: string[] = [];

  for (const r of results) {
    parts.push(`### ${r.title}\nSource: ${r.source}\n${r.fullContent ?? r.snippet}`);
  }

  return parts.join("\n\n---\n\n") || `No results found for: ${topic}`;
}

/**
 * Search via agenticSeek for richer results with full page content.
 * Falls back to RSS search if agenticSeek is unavailable.
 */
export async function searchViaAgenticSeek(query: string): Promise<SearchResult[]> {
  try {
    const seeking = await isAgenticSeekRunning();
    if (!seeking) return searchNews(query, 10);

    const result = await queryAgenticSeek(query, "medium");
    if (!result) return searchNews(query, 10);

    // Convert agenticSeek sources to SearchResult format
    const results: SearchResult[] = result.sources.map(s => ({
      title:       s.title,
      link:        s.url,
      source:      new URL(s.url).hostname,
      publishedAt: new Date().toISOString(),
      snippet:     s.snippet || result.answer.slice(0, 200),
      fullContent: result.answer,
    }));

    return results.length > 0 ? results : searchNews(query, 10);
  } catch {
    return searchNews(query, 10);
  }
}

export async function searchNews(query: string, count = 10): Promise<SearchResult[]> {
  const encoded = encodeURIComponent(query);
  const url = `https://news.google.com/rss/search?q=${encoded}&hl=en-US&gl=US&ceid=US:en`;

  const res = await fetch(url, { next: { revalidate: 300 } });
  const xml = await res.text();

  // Parse RSS XML
  const items: SearchResult[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null && items.length < count) {
    const itemXml = match[1];
    const title = extractTag(itemXml, "title");
    const link = extractTag(itemXml, "link");
    const pubDate = extractTag(itemXml, "pubDate");
    const source = extractTag(itemXml, "source");
    const description = extractTag(itemXml, "description");

    if (title) {
      items.push({
        title: decodeHtmlEntities(title),
        link: link ?? "",
        source: source ? decodeHtmlEntities(source) : "Unknown",
        publishedAt: pubDate ?? new Date().toISOString(),
        snippet: description ? decodeHtmlEntities(description).slice(0, 200) : "",
      });
    }
  }

  return items;
}

export async function searchTrendingAI(): Promise<SearchResult[]> {
  // Try camofox (real Google) first, fall back to RSS
  const camofox = await isCamofoxRunning();
  if (camofox) {
    try {
      const raw = await googleSearch("AI trends 2026 artificial intelligence news");
      // Convert raw snapshot text to SearchResult format
      return [{ title: "Live Google Results (via camofox)", link: "", source: "google", publishedAt: new Date().toISOString(), snippet: raw.slice(0, 1000) }];
    } catch { /* fall through */ }
  }
  return searchNews("AI artificial intelligence technology 2026", 15);
}

export async function searchTopic(topic: string): Promise<SearchResult[]> {
  const camofox = await isCamofoxRunning();
  if (camofox) {
    try {
      const raw = await googleSearch(topic);
      return [{ title: `Google: ${topic}`, link: "", source: "google", publishedAt: new Date().toISOString(), snippet: raw.slice(0, 1000) }];
    } catch { /* fall through */ }
  }
  return searchNews(topic, 10);
}

/** Search Reddit for real user pain points (Spark + Scout) */
export async function searchRedditPainPoints(topic: string): Promise<string> {
  const camofox = await isCamofoxRunning();
  if (!camofox) return `[camofox not running — Reddit search unavailable]`;
  return redditSearch("entrepreneur", topic);
}

/** Search Twitter/X trends (Radar) */
export async function searchTwitterTrends(topic: string): Promise<string> {
  const camofox = await isCamofoxRunning();
  if (!camofox) return `[camofox not running — Twitter search unavailable]`;
  return twitterSearch(topic);
}

function extractTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\\/${tag}>`, "s");
  const match = regex.exec(xml);
  return match ? match[1].trim() : null;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]*>/g, "");
}

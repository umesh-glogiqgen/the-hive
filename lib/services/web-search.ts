// Web search — camofox (real browser, anti-detection) with RSS fallback
import { isCamofoxRunning, googleSearch, redditSearch, twitterSearch } from "./camofox-search";

interface SearchResult {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  snippet: string;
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

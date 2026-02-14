// Web Scraping Service — deep web crawling for research, jobs, and content
// Pure Node.js, no external dependencies needed. Uses fetch + HTML parsing.

import { rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";
import type { AgentId } from "@/lib/agents/types";

export interface ScrapedPage {
  url: string;
  title: string;
  content: string; // cleaned text
  links: string[];
  images: string[];
  metadata: Record<string, string>;
  scrapedAt: string;
}

export interface ScrapedJob {
  title: string;
  company: string;
  location: string;
  salary: string;
  link: string;
  description: string;
  platform: string;
  postedAt: string;
}

// Scrape a single page and extract clean content
export async function scrapePage(url: string): Promise<ScrapedPage> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });

  const html = await res.text();

  return {
    url,
    title: extractMetaTag(html, "title") || extractBetweenTags(html, "title") || "",
    content: htmlToCleanText(html),
    links: extractLinks(html, url),
    images: extractImages(html, url),
    metadata: {
      description: extractMetaTag(html, "description") || "",
      keywords: extractMetaTag(html, "keywords") || "",
      author: extractMetaTag(html, "author") || "",
      ogTitle: extractOgTag(html, "og:title") || "",
      ogDescription: extractOgTag(html, "og:description") || "",
      ogImage: extractOgTag(html, "og:image") || "",
    },
    scrapedAt: new Date().toISOString(),
  };
}

// Scrape multiple pages concurrently
export async function scrapePages(urls: string[], maxConcurrent: number = 3): Promise<ScrapedPage[]> {
  const results: ScrapedPage[] = [];

  for (let i = 0; i < urls.length; i += maxConcurrent) {
    const batch = urls.slice(i, i + maxConcurrent);
    const batchResults = await Promise.allSettled(batch.map((url) => scrapePage(url)));

    for (const result of batchResults) {
      if (result.status === "fulfilled") {
        results.push(result.value);
      }
    }
  }

  return results;
}

// Search and scrape job listings from free job APIs
export async function scrapeJobs(query: string): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  // Source 1: RemoteOK (free, no API key)
  try {
    const remoteOkJobs = await scrapeRemoteOK(query);
    jobs.push(...remoteOkJobs);
  } catch { /* continue */ }

  // Source 2: Arbeitnow (free, no API key)
  try {
    const arbeitnowJobs = await scrapeArbeitnow(query);
    jobs.push(...arbeitnowJobs);
  } catch { /* continue */ }

  // Source 3: HackerNews Who's Hiring (free)
  try {
    const hnJobs = await scrapeHNJobs(query);
    jobs.push(...hnJobs);
  } catch { /* continue */ }

  return jobs;
}

// RemoteOK API — completely free, no key needed
async function scrapeRemoteOK(query: string): Promise<ScrapedJob[]> {
  const res = await fetch("https://remoteok.com/api", {
    headers: { "User-Agent": "TheHive/1.0" },
    signal: AbortSignal.timeout(10000),
  });

  const data = await res.json();
  const queryLower = query.toLowerCase();

  // First item is metadata, skip it
  return data
    .slice(1)
    .filter((job: Record<string, unknown>) => {
      const text = `${job.position} ${job.company} ${job.description} ${(job.tags as string[] || []).join(" ")}`.toLowerCase();
      return queryLower.split(" ").some((word: string) => text.includes(word));
    })
    .slice(0, 5)
    .map((job: Record<string, unknown>) => ({
      title: (job.position as string) || "",
      company: (job.company as string) || "",
      location: "Remote",
      salary: (job.salary as string) || "Not listed",
      link: (job.url as string) || `https://remoteok.com/remote-jobs/${job.slug}`,
      description: cleanHtml((job.description as string) || "").slice(0, 300),
      platform: "RemoteOK",
      postedAt: (job.date as string) || new Date().toISOString(),
    }));
}

// Arbeitnow API — free, no key needed
async function scrapeArbeitnow(query: string): Promise<ScrapedJob[]> {
  const encoded = encodeURIComponent(query);
  const res = await fetch(`https://www.arbeitnow.com/api/job-board-api?search=${encoded}`, {
    signal: AbortSignal.timeout(10000),
  });

  const data = await res.json();

  return (data.data || []).slice(0, 5).map((job: Record<string, unknown>) => ({
    title: (job.title as string) || "",
    company: (job.company_name as string) || "",
    location: (job.location as string) || "Remote",
    salary: "",
    link: (job.url as string) || "",
    description: cleanHtml((job.description as string) || "").slice(0, 300),
    platform: "Arbeitnow",
    postedAt: (job.created_at as string) || new Date().toISOString(),
  }));
}

// HackerNews Who's Hiring — free
async function scrapeHNJobs(query: string): Promise<ScrapedJob[]> {
  // Get the latest "Who is hiring?" thread
  const searchRes = await fetch(
    `https://hn.algolia.com/api/v1/search?query=%22who%20is%20hiring%22&tags=story&hitsPerPage=1`,
    { signal: AbortSignal.timeout(10000) }
  );
  const searchData = await searchRes.json();
  const threadId = searchData.hits?.[0]?.objectID;
  if (!threadId) return [];

  // Get comments (job listings)
  const commentsRes = await fetch(
    `https://hn.algolia.com/api/v1/search?tags=comment,story_${threadId}&query=${encodeURIComponent(query)}&hitsPerPage=5`,
    { signal: AbortSignal.timeout(10000) }
  );
  const commentsData = await commentsRes.json();

  return (commentsData.hits || []).map((hit: Record<string, unknown>) => {
    const text = cleanHtml((hit.comment_text as string) || "");
    const firstLine = text.split("\n")[0] || "";
    return {
      title: firstLine.slice(0, 100),
      company: firstLine.split("|")[0]?.trim() || "Unknown",
      location: text.match(/(?:remote|onsite|hybrid)/i)?.[0] || "Not specified",
      salary: text.match(/\$[\d,]+k?(?:\s*-\s*\$?[\d,]+k?)?/)?.[0] || "",
      link: `https://news.ycombinator.com/item?id=${hit.objectID}`,
      description: text.slice(0, 300),
      platform: "HackerNews",
      postedAt: (hit.created_at as string) || new Date().toISOString(),
    };
  });
}

// Deep research: scrape + summarize for agent use
export async function researchTopic(
  topic: string,
  agentId: AgentId
): Promise<{ pages: ScrapedPage[]; summary: string }> {
  // Search Google News RSS for the topic
  const newsUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-US&gl=US&ceid=US:en`;
  const newsRes = await fetch(newsUrl, { signal: AbortSignal.timeout(10000) });
  const newsXml = await newsRes.text();

  // Extract article links
  const linkRegex = /<link>(https?:\/\/[^<]+)<\/link>/g;
  const links: string[] = [];
  let match;
  while ((match = linkRegex.exec(newsXml)) !== null && links.length < 5) {
    if (!match[1].includes("news.google.com")) {
      links.push(match[1]);
    }
  }

  // Scrape the articles
  const pages = await scrapePages(links, 3);

  // Build summary
  const summary = pages
    .map((p) => `## ${p.title}\n${p.content.slice(0, 500)}`)
    .join("\n\n---\n\n");

  // Store as memory
  if (pages.length > 0) {
    await rememberContext(
      agentId,
      MEMORY_CATEGORIES.MARKET_INSIGHT,
      `Researched "${topic}": Found ${pages.length} articles. Key sources: ${pages.map((p) => p.title).join(", ")}`,
      6,
      { topic, pageCount: pages.length },
      30
    );
  }

  return { pages, summary };
}

// --- HTML Utility Functions ---

function htmlToCleanText(html: string): string {
  return html
    // Remove script and style tags with content
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, "")
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, "")
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, "")
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, "")
    // Replace block elements with newlines
    .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    // Remove remaining tags
    .replace(/<[^>]+>/g, " ")
    // Decode entities
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // Clean whitespace
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 5000);
}

function cleanHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function extractMetaTag(html: string, name: string): string | null {
  const regex = new RegExp(`<meta[^>]*name=["']${name}["'][^>]*content=["']([^"']*)["']`, "i");
  const altRegex = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*name=["']${name}["']`, "i");
  return regex.exec(html)?.[1] || altRegex.exec(html)?.[1] || null;
}

function extractOgTag(html: string, property: string): string | null {
  const regex = new RegExp(`<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']`, "i");
  const altRegex = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`, "i");
  return regex.exec(html)?.[1] || altRegex.exec(html)?.[1] || null;
}

function extractBetweenTags(html: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([^<]*)<\/${tag}>`, "i");
  return regex.exec(html)?.[1]?.trim() || null;
}

function extractLinks(html: string, baseUrl: string): string[] {
  const regex = /href=["'](https?:\/\/[^"']+)["']/gi;
  const links: string[] = [];
  let match;
  while ((match = regex.exec(html)) !== null && links.length < 50) {
    links.push(match[1]);
  }
  return [...new Set(links)];
}

function extractImages(html: string, baseUrl: string): string[] {
  const regex = /src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|gif|webp|svg))["']/gi;
  const images: string[] = [];
  let match;
  while ((match = regex.exec(html)) !== null && images.length < 20) {
    images.push(match[1]);
  }
  return [...new Set(images)];
}
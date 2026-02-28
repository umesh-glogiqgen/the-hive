/**
 * browser-service.ts
 * Unified browser automation for The Hive agents.
 *
 * Priority chain:
 * 1. Camofox (localhost:9377) — stealth Firefox, anti-detection, best for real web
 * 2. OpenClaw (localhost:18789) — personal AI gateway with browse capability
 * 3. Web search fallback — Google News RSS (always works)
 *
 * Used by: Scout, Hunter, Probe, Cipher agents
 *
 * To start Camofox:
 *   cd d:\ship-faster\_repos\camofox-browser
 *   node server.js
 *   (or: docker-compose up -d)
 */

import { isCamofoxRunning, googleSearch, browseWebsite } from "./camofox-search";
import { isOpenClawRunning, openClawBrowse } from "./openclaw-service";
import { searchNews } from "./web-search";

export interface BrowseResult {
  content: string;
  source: "camofox" | "openclaw" | "fallback";
  url?: string;
}

// ── Core: Browse any URL with best available engine ─────────────────
export async function browseUrl(url: string, task?: string): Promise<BrowseResult> {
  // 1. Try Camofox (stealth, best quality)
  if (await isCamofoxRunning()) {
    try {
      const content = await browseWebsite(url);
      if (content && content.length > 50) {
        return { content, source: "camofox", url };
      }
    } catch { /* fall through */ }
  }

  // 2. Try OpenClaw (if running locally)
  if (await isOpenClawRunning()) {
    try {
      const content = await openClawBrowse(url, task ?? "Extract main content");
      if (content && content.length > 50) {
        return { content, source: "openclaw", url };
      }
    } catch { /* fall through */ }
  }

  // 3. Fallback: basic fetch (no JS, but works for simple pages)
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; HiveBot/1.0)" },
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();
    // Strip HTML tags for readable text
    const content = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 3000);
    return { content, source: "fallback", url };
  } catch { /* fall through */ }

  return { content: "", source: "fallback", url };
}

// ── Search the web — returns top results ─────────────────────────────
export async function searchWeb(query: string): Promise<BrowseResult> {
  // 1. Try Camofox Google search (real Google results, anti-detection)
  if (await isCamofoxRunning()) {
    try {
      const content = await googleSearch(query);
      if (content && content.length > 50) {
        return { content, source: "camofox" };
      }
    } catch { /* fall through */ }
  }

  // 2. Try OpenClaw browse (uses real browser)
  if (await isOpenClawRunning()) {
    try {
      const content = await openClawBrowse(
        `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        `Find relevant results for: ${query}`
      );
      if (content && content.length > 50) {
        return { content, source: "openclaw" };
      }
    } catch { /* fall through */ }
  }

  // 3. Google News RSS fallback (always works, no browser needed)
  try {
    const articles = await searchNews(query);
    const content = articles
      .slice(0, 5)
      .map(a => `${a.title}\n${a.snippet ?? ""}`)
      .join("\n\n");
    return { content, source: "fallback" };
  } catch { /* fall through */ }

  return { content: "", source: "fallback" };
}

// ── Status: which browser engines are available ──────────────────────
export async function getBrowserStatus(): Promise<{
  camofox: boolean;
  openclaw: boolean;
  fallback: boolean;
  best: string;
}> {
  const [camofox, openclaw] = await Promise.all([
    isCamofoxRunning(),
    isOpenClawRunning(),
  ]);

  const best = camofox ? "camofox" : openclaw ? "openclaw" : "fallback (RSS)";
  return { camofox, openclaw, fallback: true, best };
}

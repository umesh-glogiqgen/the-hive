/**
 * camofox-search.ts
 * Real web search via camofox-browser (anti-detection Firefox)
 * Port 9377 — run D:/tools/camofox-browser/server.js first
 *
 * Used by: Scout (trend research), Hunter (job hunting), Sage (competitor analysis)
 *
 * Macros available:
 *   @google_search   — full Google results
 *   @reddit_subreddit — Reddit posts + comments
 *   @youtube_search  — YouTube videos
 *   @linkedin_jobs   — LinkedIn job listings
 *   @amazon_search   — Amazon products
 *   @twitter_search  — Twitter/X search
 */

const CAMOFOX_URL  = process.env.CAMOFOX_URL  || "http://localhost:9377";
const CAMOFOX_USER = process.env.CAMOFOX_USER || "hive-agent";

// ── Health check ─────────────────────────────────────────────────────
export async function isCamofoxRunning(): Promise<boolean> {
  try {
    const r = await fetch(`${CAMOFOX_URL}/health`, { signal: AbortSignal.timeout(2000) });
    return r.ok;
  } catch {
    return false;
  }
}

// ── Core: create tab + navigate + get snapshot ────────────────────────
async function browseWithMacro(macro: string, query: string): Promise<string> {
  const tabId = `tab-${Date.now()}`;

  // Navigate using search macro
  const navRes = await fetch(`${CAMOFOX_URL}/tabs/${tabId}/navigate`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: CAMOFOX_USER, macro, query }),
    signal: AbortSignal.timeout(30000),
  });

  if (!navRes.ok) {
    throw new Error(`camofox navigate failed: ${navRes.status}`);
  }

  // Get accessibility snapshot (90% smaller than HTML)
  const snapRes = await fetch(`${CAMOFOX_URL}/tabs/${tabId}/snapshot`, {
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
  });

  const snap = await snapRes.json();

  // Clean up tab
  try {
    await fetch(`${CAMOFOX_URL}/tabs/${tabId}`, { method: "DELETE" });
  } catch { /* best-effort cleanup */ }

  return typeof snap === "string" ? snap : JSON.stringify(snap).slice(0, 8000);
}

// ── Core: navigate to a specific URL ─────────────────────────────────
async function browseUrl(url: string): Promise<string> {
  const tabId = `tab-${Date.now()}`;

  const navRes = await fetch(`${CAMOFOX_URL}/tabs/${tabId}/navigate`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: CAMOFOX_USER, url }),
    signal: AbortSignal.timeout(30000),
  });

  if (!navRes.ok) throw new Error(`camofox navigate failed: ${navRes.status}`);

  const snapRes = await fetch(`${CAMOFOX_URL}/tabs/${tabId}/snapshot`, {
    signal: AbortSignal.timeout(15000),
  });

  const snap = await snapRes.json();

  try { await fetch(`${CAMOFOX_URL}/tabs/${tabId}`, { method: "DELETE" }) } catch {}

  return typeof snap === "string" ? snap : JSON.stringify(snap).slice(0, 8000);
}

// ── Public API ────────────────────────────────────────────────────────

/** Google search — for Scout trend research */
export async function googleSearch(query: string): Promise<string> {
  return browseWithMacro("@google_search", query);
}

/** Reddit search — find real user pain points for Spark */
export async function redditSearch(subreddit: string, query?: string): Promise<string> {
  return browseWithMacro("@reddit_subreddit", query ? `${subreddit} ${query}` : subreddit);
}

/** LinkedIn Jobs — for Hunter */
export async function linkedinJobSearch(query: string): Promise<string> {
  return browseWithMacro("@linkedin_jobs", query);
}

/** Browse any URL — for Scout competitive analysis */
export async function browseWebsite(url: string): Promise<string> {
  return browseUrl(url);
}

/** Twitter/X search — for Radar trend detection */
export async function twitterSearch(query: string): Promise<string> {
  return browseWithMacro("@twitter_search", query);
}

/** YouTube search — for Pixel video research */
export async function youtubeSearch(query: string): Promise<string> {
  return browseWithMacro("@youtube_search", query);
}

/**
 * Smart search — tries camofox first, falls back to message if unavailable.
 * Use this in agents so they degrade gracefully when camofox isn't running.
 */
export async function smartSearch(query: string): Promise<{ result: string; source: "camofox" | "fallback" }> {
  const running = await isCamofoxRunning();

  if (running) {
    try {
      const result = await googleSearch(query);
      return { result, source: "camofox" };
    } catch {
      /* fall through to fallback */
    }
  }

  return {
    result: `[camofox not running — search results unavailable for "${query}". Start camofox: cd D:/tools/camofox-browser && node server.js]`,
    source: "fallback",
  };
}

/**
 * Upwork job search via camofox (bypasses bot detection)
 * Returns raw page snapshot for Hunter to parse
 */
export async function upworkSearch(skills: string): Promise<string> {
  const url = `https://www.upwork.com/nx/jobs/search/?q=${encodeURIComponent(skills)}&sort=recency`;
  try {
    return await browseUrl(url);
  } catch {
    return `[Could not reach Upwork — camofox may not be running]`;
  }
}

/**
 * Extract email address from a website using Camofox.
 * Browses the homepage + /contact page and looks for email patterns.
 * Used by Hunter to find emails for prospects who didn't list one in their post.
 */
export async function extractEmailFromWebsite(websiteUrl: string): Promise<string | null> {
  // Normalize URL
  const base = websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`;
  const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

  // Pages to check: homepage + /contact + /about
  const pagesToCheck = [
    base,
    base.replace(/\/$/, "") + "/contact",
    base.replace(/\/$/, "") + "/about",
  ];

  for (const page of pagesToCheck) {
    try {
      const snapshot = await browseUrl(page);
      const matches  = snapshot.match(EMAIL_RE) || [];
      // Filter out common non-contact emails (noreply, support spam etc.)
      const valid = matches.find(e =>
        !e.includes("noreply") &&
        !e.includes("no-reply") &&
        !e.includes("example.com") &&
        !e.includes("sentry") &&
        !e.includes("cloudflare")
      );
      if (valid) return valid;
    } catch { /* page not found or camofox failed — try next */ }
  }

  return null;
}

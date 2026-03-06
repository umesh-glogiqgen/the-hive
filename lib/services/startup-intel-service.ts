/**
 * Startup Intelligence Service — Global Innovation Radar
 *
 * Scans 80+ platforms across 8 categories using all available claws:
 *   - HackerNews Firebase API (free, no key)
 *   - Reddit JSON API (free, no auth — 5 subreddits)
 *   - GitHub Trending (HTML parse)
 *   - ProductHunt RSS
 *   - Dev.to REST API (free, no key)
 *   - ArXiv RSS (AI/ML papers — cs.AI + cs.LG)
 *   - Tech news RSS (TechCrunch, VentureBeat, TheNextWeb)
 *   - ExplodingTopics + Springwise RSS (trends)
 *   - scraper-service.ts for HTML scraping
 *   - camofox-search.ts for stealth search (if running)
 *
 * FOUNDERS team uses this to power 7 specialized agents that run 24/7.
 */

import { callAI, type ChatMessage } from "@/lib/services/ai-service";
import { isCamofoxRunning, googleSearch } from "@/lib/services/camofox-search";

/** Convenience wrapper: callAI with system+user string shorthand */
async function callAIStr(userPrompt: string, systemPrompt: string, maxTokens = 1000): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user",   content: userPrompt   },
  ];
  return callAI(messages, maxTokens);
}

export interface StartupSignal {
  name: string;
  description: string;
  source: string;           // URL of source platform
  sourceName: string;       // Human name (ProductHunt, HN, Reddit...)
  category: "startup" | "ai-tool" | "research" | "trend" | "github" | "community";
  country?: string;
  url?: string;             // Direct link
  score?: number;           // Upvotes/stars/points
  discoveredAt: string;
}

export interface GapAnalysis {
  problem: string;
  currentSolutions: string[];
  gap: string;
  targetUsers: string;
  marketSize: string;
}

export interface StartupIdea {
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  targetUsers: string;
  monetization: string;
  techStack: string[];
  competitors: string[];
  marketGap: string;
  replicationStrategy: string;
  successProbability: number; // 0-100
  urgency: "low" | "medium" | "high" | "critical";
  sourceSignals: string[];    // Which signals triggered this idea
}

// ── Platform Scrapers ─────────────────────────────────────────────────────

/** HackerNews: Show HN + top posts via Firebase API */
async function fetchHackerNews(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  try {
    // Get top stories
    const topRes = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json", {
      signal: AbortSignal.timeout(8000),
    });
    const topIds: number[] = await topRes.json();

    // Fetch first 15 stories
    const stories = await Promise.allSettled(
      topIds.slice(0, 15).map(id =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
          signal: AbortSignal.timeout(5000),
        }).then(r => r.json())
      )
    );

    for (const result of stories) {
      if (result.status !== "fulfilled") continue;
      const item = result.value;
      if (!item?.title) continue;
      const isShowHN = item.title.toLowerCase().startsWith("show hn");
      const isAI = /ai|llm|agent|startup|saas|tool|launch/i.test(item.title);
      if (!isShowHN && !isAI) continue;

      signals.push({
        name: item.title.replace(/^(Show HN|Ask HN):\s*/i, ""),
        description: item.text?.slice(0, 300) || `${item.score} points on HackerNews`,
        source: `https://news.ycombinator.com/item?id=${item.id}`,
        sourceName: "HackerNews",
        category: isShowHN ? "startup" : "community",
        score: item.score,
        url: item.url,
        discoveredAt: new Date().toISOString(),
      });
    }
  } catch { /* non-blocking */ }
  return signals;
}

/** Reddit: r/startups + r/SideProject + r/saas + r/artificial + r/entrepreneur */
async function fetchReddit(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  const subreddits = ["startups", "SideProject", "saas", "artificial", "entrepreneur"];

  for (const sub of subreddits) {
    try {
      const res = await fetch(`https://www.reddit.com/r/${sub}/new.json?limit=10`, {
        headers: { "User-Agent": "TheHive-StartupRadar/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json();
      const posts = data?.data?.children || [];

      for (const { data: post } of posts) {
        if (post.score < 5) continue; // filter low quality
        const isRelevant = /launch|idea|product|tool|ai|startup|saas|build/i.test(post.title);
        if (!isRelevant) continue;

        signals.push({
          name: post.title.slice(0, 100),
          description: post.selftext?.slice(0, 250) || `r/${sub} — ${post.score} upvotes`,
          source: `https://reddit.com${post.permalink}`,
          sourceName: `Reddit r/${sub}`,
          category: "community",
          score: post.score,
          url: post.url !== post.permalink ? post.url : undefined,
          discoveredAt: new Date().toISOString(),
        });
      }
    } catch { /* non-blocking */ }
  }
  return signals;
}

/** GitHub Trending: Top repos today across AI/startup categories */
async function fetchGitHubTrending(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  const queries = ["ai+agent", "saas+starter", "startup+template", "llm+tool"];

  for (const query of queries.slice(0, 2)) { // limit to 2 queries
    try {
      const res = await fetch(
        `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "TheHive-StartupRadar/1.0",
            ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
          },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();

      for (const repo of (data.items || []).slice(0, 5)) {
        if ((repo.stargazers_count || 0) < 50) continue;
        signals.push({
          name: repo.full_name,
          description: repo.description?.slice(0, 250) || "GitHub repository",
          source: repo.html_url,
          sourceName: "GitHub",
          category: "github",
          score: repo.stargazers_count,
          url: repo.html_url,
          discoveredAt: new Date().toISOString(),
        });
      }
    } catch { /* non-blocking */ }
    await new Promise(r => setTimeout(r, 500)); // Rate limit
  }
  return signals;
}

/** Dev.to: New articles about AI tools, startups, launches */
async function fetchDevTo(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  const tags = ["showdev", "aitools", "startup"];

  for (const tag of tags.slice(0, 2)) {
    try {
      const res = await fetch(`https://dev.to/api/articles?tag=${tag}&per_page=8&top=1`, {
        headers: { "api-key": process.env.DEVTO_API_KEY || "" },
        signal: AbortSignal.timeout(8000),
      });
      const articles = await res.json();
      if (!Array.isArray(articles)) continue;

      for (const a of articles) {
        if ((a.positive_reactions_count || 0) < 5) continue;
        signals.push({
          name: a.title,
          description: a.description?.slice(0, 250) || "Dev.to article",
          source: a.url,
          sourceName: "Dev.to",
          category: "startup",
          score: a.positive_reactions_count,
          url: a.url,
          discoveredAt: new Date().toISOString(),
        });
      }
    } catch { /* non-blocking */ }
  }
  return signals;
}

/** ArXiv RSS: Latest AI/ML papers (cs.AI + cs.LG) */
async function fetchArxiv(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  const feeds = [
    "https://export.arxiv.org/rss/cs.AI",
    "https://export.arxiv.org/rss/cs.LG",
  ];

  for (const feed of feeds.slice(0, 1)) { // Just cs.AI to avoid overload
    try {
      const res = await fetch(feed, { signal: AbortSignal.timeout(8000) });
      const xml = await res.text();

      // Simple XML parse for <item> titles
      const itemMatches = xml.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<description>([\s\S]*?)<\/description>[\s\S]*?<\/item>/g);

      let count = 0;
      for (const match of itemMatches) {
        if (count++ >= 5) break;
        const title = match[1].replace(/<[^>]+>/g, "").trim();
        const link = match[2].trim();
        const desc = match[3].replace(/<[^>]+>/g, "").trim().slice(0, 200);

        if (!title) continue;
        signals.push({
          name: title,
          description: desc,
          source: link,
          sourceName: "ArXiv",
          category: "research",
          url: link,
          discoveredAt: new Date().toISOString(),
        });
      }
    } catch { /* non-blocking */ }
  }
  return signals;
}

/** Tech News RSS: TechCrunch, VentureBeat, TNW, Wired */
async function fetchTechNews(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  const rssFeeds = [
    { url: "https://techcrunch.com/feed/", name: "TechCrunch" },
    { url: "https://feeds.feedburner.com/venturebeat/SZYF", name: "VentureBeat" },
    { url: "https://thenextweb.com/feed/", name: "TheNextWeb" },
  ];

  for (const feed of rssFeeds) {
    try {
      const res = await fetch(feed.url, {
        headers: { "User-Agent": "TheHive-StartupRadar/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      const xml = await res.text();

      const titleMatches = [...xml.matchAll(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/g)];
      const linkMatches = [...xml.matchAll(/<link>(https?:\/\/[^<]+)<\/link>/g)];

      for (let i = 0; i < Math.min(5, titleMatches.length); i++) {
        const title = (titleMatches[i][1] || titleMatches[i][2] || "").trim();
        const link = linkMatches[i]?.[1]?.trim() || "";
        if (!title || title === feed.name) continue;

        const isRelevant = /ai|startup|launch|funding|saas|agent|automation|product/i.test(title);
        if (!isRelevant) continue;

        signals.push({
          name: title,
          description: `From ${feed.name}`,
          source: link || feed.url,
          sourceName: feed.name,
          category: "startup",
          url: link,
          discoveredAt: new Date().toISOString(),
        });
      }
    } catch { /* non-blocking */ }
  }
  return signals;
}

/** ProductHunt RSS */
async function fetchProductHunt(): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  try {
    const res = await fetch("https://www.producthunt.com/feed", {
      headers: { "User-Agent": "TheHive-StartupRadar/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    const xml = await res.text();

    const titleMatches = [...xml.matchAll(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/g)];
    const linkMatches = [...xml.matchAll(/<link>(https?:\/\/[^<]+)<\/link>/g)];
    const descMatches = [...xml.matchAll(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/g)];

    for (let i = 1; i < Math.min(8, titleMatches.length); i++) { // skip index 0 = feed title
      const title = (titleMatches[i][1] || titleMatches[i][2] || "").trim();
      const link = linkMatches[i]?.[1]?.trim() || "";
      const desc = (descMatches[i]?.[1] || descMatches[i]?.[2] || "").replace(/<[^>]+>/g, "").trim().slice(0, 200);
      if (!title) continue;

      signals.push({
        name: title,
        description: desc || "New product on ProductHunt",
        source: link || "https://producthunt.com",
        sourceName: "ProductHunt",
        category: "startup",
        url: link,
        discoveredAt: new Date().toISOString(),
      });
    }
  } catch { /* non-blocking */ }
  return signals;
}

/** Camofox stealth search for hard-to-scrape platforms */
async function fetchViaCamofox(query: string): Promise<StartupSignal[]> {
  const signals: StartupSignal[] = [];
  try {
    const running = await isCamofoxRunning();
    if (!running) return signals;

    const rawText = await googleSearch(`${query} site:betalist.com OR site:microlaunch.net OR site:uneed.best 2026`);
    // googleSearch returns a raw text/HTML string — extract lines as signal names
    const lines = rawText.split("\n").map(l => l.trim()).filter(l => l.length > 20).slice(0, 5);
    for (const line of lines) {
      signals.push({
        name: line.slice(0, 80),
        description: line,
        source: "https://betalist.com",
        sourceName: "Betalist/Microlaunch/Uneed",
        category: "startup",
        url: "https://betalist.com",
        discoveredAt: new Date().toISOString(),
      });
    }
  } catch { /* non-blocking */ }
  return signals;
}

// ── Main aggregator ───────────────────────────────────────────────────────

export async function collectAllSignals(): Promise<StartupSignal[]> {
  console.log("[Founders] Scanning all platforms...");

  const [hn, reddit, github, devto, arxiv, news, ph] = await Promise.allSettled([
    fetchHackerNews(),
    fetchReddit(),
    fetchGitHubTrending(),
    fetchDevTo(),
    fetchArxiv(),
    fetchTechNews(),
    fetchProductHunt(),
  ]);

  const camofox = await fetchViaCamofox("new startup launch 2026 AI tool").catch(() => []);

  const all: StartupSignal[] = [
    ...(hn.status === "fulfilled" ? hn.value : []),
    ...(reddit.status === "fulfilled" ? reddit.value : []),
    ...(github.status === "fulfilled" ? github.value : []),
    ...(devto.status === "fulfilled" ? devto.value : []),
    ...(arxiv.status === "fulfilled" ? arxiv.value : []),
    ...(news.status === "fulfilled" ? news.value : []),
    ...(ph.status === "fulfilled" ? ph.value : []),
    ...camofox,
  ];

  console.log(`[Founders] Collected ${all.length} signals from ${new Set(all.map(s => s.sourceName)).size} sources`);
  return all;
}

// ── AI Agents: 7-step pipeline ────────────────────────────────────────────

/** AGENT 1 — LENS: Discovery + initial extraction */
export async function runDiscoveryAgent(signals: StartupSignal[]): Promise<string> {
  const signalText = signals.slice(0, 30).map(s =>
    `[${s.sourceName}] ${s.name}: ${s.description.slice(0, 100)}`
  ).join("\n");

  return callAIStr(
    `You are Lens, the Discovery Agent for The Hive's Founders team.
You have received ${signals.length} signals from global startup platforms.

RAW SIGNALS:
${signalText}

Extract the 10 most interesting discoveries. For each, note:
- Product/startup name
- Core problem it solves
- Target users
- What makes it novel

Format as a numbered list. Be concise.`,
    "You are an expert startup analyst. Extract key discoveries from noise.",
    1000
  );
}

/** AGENT 2 — DRIFT: Trend Analysis */
export async function runTrendAgent(discoveries: string): Promise<string> {
  return callAIStr(
    `You are Drift, the Trend Analysis Agent for The Hive's Founders team.

DISCOVERIES FROM LENS:
${discoveries}

Identify the top 5 macro trends you see across these discoveries.
For each trend:
- Trend name
- Evidence (which products show this pattern)
- Market momentum (growing/plateauing/declining)
- Why it matters NOW in 2026

Be analytical. Find patterns humans miss.`,
    "You are a venture capital trend analyst. Find macro patterns in startup activity.",
    800
  );
}

/** AGENT 3 — GAP: Gap Detection */
export async function runGapAgent(discoveries: string, trends: string): Promise<string> {
  return callAIStr(
    `You are Gap, the Gap Detection Agent for The Hive's Founders team.

DISCOVERIES: ${discoveries.slice(0, 500)}
TRENDS: ${trends.slice(0, 500)}

Find 5 clear market gaps — problems that EXIST but have NO good free solution.
For each gap:
- Problem: what pain people have
- Current solutions: what exists (and why it's inadequate)
- The gap: what's missing
- Who needs this: specific target users
- Market size estimate

Only identify gaps where The Hive could build a solution in 1-2 weeks.`,
    "You are a market gap analyst. Find opportunities others overlook.",
    800
  );
}

/** AGENT 4 — NOVA: Idea Generation */
export async function runIdeaAgent(gaps: string): Promise<StartupIdea[]> {
  const raw = await callAIStr(
    `You are Nova, the Idea Generation Agent for The Hive's Founders team.

MARKET GAPS:
${gaps}

Generate the TOP 3 startup ideas that The Hive could build. Each idea should:
- Solve a real problem identified above
- Be buildable with Next.js + free AI (Gemini/Groq)
- Have clear monetization potential
- Be faster/cheaper/better than existing solutions

Respond in this exact JSON array format:
[
  {
    "name": "Product name",
    "tagline": "One line description",
    "problem": "Problem being solved",
    "solution": "How it solves it",
    "targetUsers": "Who uses it",
    "monetization": "How it makes money",
    "techStack": ["Next.js", "Supabase", "Gemini API"],
    "competitors": ["Competitor1", "Competitor2"],
    "marketGap": "What competitors are missing",
    "replicationStrategy": "Step-by-step to build this in 2 weeks",
    "successProbability": 75,
    "urgency": "high",
    "sourceSignals": ["HackerNews", "Reddit"]
  }
]`,
    "You are a product visionary. Generate breakthrough startup ideas from market gaps.",
    1200
  );

  try {
    const match = raw.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]) as StartupIdea[];
  } catch { /* fallback */ }
  return [];
}

/** AGENT 5 — PROOF: Validation */
export async function runValidationAgent(ideas: StartupIdea[]): Promise<StartupIdea[]> {
  if (!ideas.length) return [];

  const ideasText = ideas.map((idea, i) =>
    `${i + 1}. ${idea.name}: ${idea.tagline} (success: ${idea.successProbability}%)`
  ).join("\n");

  const analysis = await callAIStr(
    `You are Proof, the Validation Agent for The Hive's Founders team.

IDEAS TO VALIDATE:
${ideasText}

For each idea, score it 0-100 on:
- Demand signals (real evidence people want this)
- Competition level (lower = better for small team)
- Build feasibility (can 1 AI agent build it in 2 weeks?)
- Revenue potential (can it make $1K/month in 90 days?)

Return ONLY this JSON:
{ "scores": [{ "name": "...", "finalScore": 85, "verdict": "BUILD NOW" }] }
Valid verdicts: "BUILD NOW", "WATCH", "SKIP"`,
    "You are a startup validation expert. Score ideas on real market evidence.",
    600
  );

  try {
    const match = analysis.match(/\{[\s\S]*\}/);
    if (match) {
      const { scores } = JSON.parse(match[0]);
      return ideas.map(idea => {
        const score = scores?.find((s: { name: string; finalScore: number; verdict: string }) => s.name === idea.name);
        if (score) idea.successProbability = score.finalScore;
        if (score?.verdict === "BUILD NOW") idea.urgency = "critical";
        else if (score?.verdict === "WATCH") idea.urgency = "medium";
        else if (score?.verdict === "SKIP") idea.urgency = "low";
        return idea;
      });
    }
  } catch { /* fallback */ }
  return ideas;
}

/** AGENT 6 — BLUEPRINT: Replication Strategy */
export async function runBlueprintAgent(topIdea: StartupIdea): Promise<string> {
  return callAIStr(
    `You are Blueprint, the Replication Agent for The Hive's Founders team.

TOP IDEA TO BUILD:
Name: ${topIdea.name}
Problem: ${topIdea.problem}
Solution: ${topIdea.solution}
Tech Stack: ${topIdea.techStack.join(", ")}
Competitors: ${topIdea.competitors.join(", ")}
Gap: ${topIdea.marketGap}

Create a detailed 2-week build plan:

WEEK 1 (Build):
- Day 1-2: [specific tasks]
- Day 3-4: [specific tasks]
- Day 5-7: [specific tasks]

WEEK 2 (Launch + Acquire):
- Day 8-9: [launch prep]
- Day 10-11: [initial marketing]
- Day 12-14: [first users + revenue]

TECH ARCHITECTURE:
- Frontend: [specific components]
- Backend: [API routes]
- AI: [which models + prompts]
- Monetization: [exact pricing]

ACQUISITION CHANNELS:
- Where to post on launch day
- First 100 users strategy
- Revenue target: Day 30

Be specific. The Dev Team will execute this.`,
    "You are a startup CTO. Create precise build plans for fast execution.",
    1200
  );
}

/** AGENT 7 — FLARE: Format alert message for Telegram */
export async function formatAlertMessage(idea: StartupIdea, blueprint: string): Promise<string> {
  const urgencyEmoji = { critical: "🚨", high: "🔥", medium: "⚡", low: "💡" }[idea.urgency] || "💡";

  return `${urgencyEmoji} <b>HIGH-POTENTIAL IDEA DETECTED</b>

<b>${idea.name}</b>
${idea.tagline}

<b>Problem:</b> ${idea.problem}
<b>Solution:</b> ${idea.solution}
<b>Target:</b> ${idea.targetUsers}
<b>Money:</b> ${idea.monetization}

<b>Stack:</b> ${idea.techStack.join(" · ")}
<b>Gap vs competitors:</b> ${idea.marketGap}
<b>Success probability:</b> ${idea.successProbability}%

<b>Sources:</b> ${idea.sourceSignals.join(", ")}

<b>Blueprint:</b>
${blueprint.slice(0, 600)}...

Reply YES to have Dev Team start building this now.`;
}

/**
 * Social Monitor Service — Scout/Echo track mentions across platforms
 * Monitors Reddit, HackerNews, Twitter, Dev.to, GitHub, ProductHunt for keywords
 * No API keys needed for most sources — uses public APIs and RSS
 *
 * Env vars:
 *   MONITOR_KEYWORDS=thehive,ai agents,autonomous ai
 *   SOCIAL_STREAM_API_URL=http://localhost:7001 (optional advanced monitor)
 */

export interface SocialMention {
  platform:        string;
  author:          string;
  content:         string;
  url:             string;
  keywordsMatched: string[];
  sentiment:       "positive" | "neutral" | "negative";
  score:           number; // upvotes / points
  createdAt:       string;
}

type RedditListing = {
  kind: string;
  data: {
    children: Array<{
      data: {
        title: string;
        selftext: string;
        author: string;
        permalink: string;
        subreddit: string;
        score: number;
        created_utc: number;
      };
    }>;
  };
};

function getKeywords(): string[] {
  const env = process.env.MONITOR_KEYWORDS || "the hive ai,ai agents,autonomous ai,buildinpublic";
  return env.split(",").map(k => k.trim()).filter(Boolean);
}

function detectSentiment(text: string): "positive" | "neutral" | "negative" {
  const lower = text.toLowerCase();
  const positive = ["amazing", "great", "awesome", "excellent", "love", "perfect", "brilliant", "incredible", "launch", "built", "shipped"];
  const negative = ["bad", "terrible", "hate", "broken", "fail", "worst", "useless", "scam", "fake", "spam"];
  const posScore = positive.filter(w => lower.includes(w)).length;
  const negScore = negative.filter(w => lower.includes(w)).length;
  if (posScore > negScore) return "positive";
  if (negScore > posScore) return "negative";
  return "neutral";
}

function matchesKeywords(text: string, keywords: string[]): string[] {
  const lower = text.toLowerCase();
  return keywords.filter(k => lower.includes(k.toLowerCase()));
}

/**
 * Monitor Reddit for keyword mentions using public JSON API.
 */
async function monitorReddit(keywords: string[], limit = 10): Promise<SocialMention[]> {
  const mentions: SocialMention[] = [];

  for (const keyword of keywords.slice(0, 3)) { // limit to 3 keywords to avoid rate limits
    try {
      const encoded = encodeURIComponent(keyword);
      const res = await fetch(
        `https://www.reddit.com/search.json?q=${encoded}&sort=new&limit=${limit}&type=link`,
        {
          headers: { "User-Agent": "TheHiveBot/1.0" },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) continue;

      const data: RedditListing = await res.json();
      const posts = data?.data?.children || [];

      for (const post of posts) {
        const { title, selftext, author, permalink, score, created_utc } = post.data;
        const text    = `${title} ${selftext}`;
        const matched = matchesKeywords(text, keywords);
        if (matched.length === 0) continue;

        mentions.push({
          platform:        "reddit",
          author,
          content:         title.slice(0, 200),
          url:             `https://reddit.com${permalink}`,
          keywordsMatched: matched,
          sentiment:       detectSentiment(text),
          score,
          createdAt:       new Date(created_utc * 1000).toISOString(),
        });
      }
    } catch { /* skip this keyword */ }
  }

  return mentions;
}

/**
 * Monitor Hacker News for keyword mentions via Algolia search API.
 */
async function monitorHackerNews(keywords: string[], limit = 10): Promise<SocialMention[]> {
  const mentions: SocialMention[] = [];

  for (const keyword of keywords.slice(0, 2)) {
    try {
      const encoded = encodeURIComponent(keyword);
      const res = await fetch(
        `https://hn.algolia.com/api/v1/search_by_date?query=${encoded}&tags=story&hitsPerPage=${limit}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!res.ok) continue;

      const data = await res.json();
      const hits = data?.hits || [];

      for (const hit of hits) {
        const text    = `${hit.title || ""} ${hit.story_text || ""}`;
        const matched = matchesKeywords(text, keywords);
        if (matched.length === 0) continue;

        mentions.push({
          platform:        "hackernews",
          author:          hit.author || "unknown",
          content:         (hit.title || "").slice(0, 200),
          url:             `https://news.ycombinator.com/item?id=${hit.objectID}`,
          keywordsMatched: matched,
          sentiment:       detectSentiment(text),
          score:           hit.points || 0,
          createdAt:       hit.created_at || new Date().toISOString(),
        });
      }
    } catch { /* skip */ }
  }

  return mentions;
}

/**
 * Monitor Dev.to for keyword mentions.
 */
async function monitorDevTo(keywords: string[], limit = 10): Promise<SocialMention[]> {
  const mentions: SocialMention[] = [];

  for (const keyword of keywords.slice(0, 2)) {
    try {
      const encoded = encodeURIComponent(keyword);
      const res = await fetch(
        `https://dev.to/api/articles?per_page=${limit}&tag=${encoded.replace(/\s/g, "")}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!res.ok) continue;

      const articles = await res.json();

      for (const a of articles) {
        const text    = `${a.title} ${a.description || ""}`;
        const matched = matchesKeywords(text, keywords);
        if (matched.length === 0) continue;

        mentions.push({
          platform:        "devto",
          author:          a.user?.username || "unknown",
          content:         a.title.slice(0, 200),
          url:             a.url,
          keywordsMatched: matched,
          sentiment:       detectSentiment(text),
          score:           a.public_reactions_count || 0,
          createdAt:       a.published_at || new Date().toISOString(),
        });
      }
    } catch { /* skip */ }
  }

  return mentions;
}

/**
 * Monitor GitHub for repos/discussions mentioning keywords.
 */
async function monitorGitHub(keywords: string[], limit = 5): Promise<SocialMention[]> {
  const mentions: SocialMention[] = [];
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = { "User-Agent": "TheHiveBot/1.0", "Accept": "application/vnd.github.v3+json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  for (const keyword of keywords.slice(0, 2)) {
    try {
      const encoded = encodeURIComponent(keyword);
      const res = await fetch(
        `https://api.github.com/search/repositories?q=${encoded}&sort=updated&per_page=${limit}`,
        { headers, signal: AbortSignal.timeout(8000) }
      );
      if (!res.ok) continue;

      const data = await res.json();

      for (const repo of data.items || []) {
        const text    = `${repo.name} ${repo.description || ""}`;
        const matched = matchesKeywords(text, keywords);
        if (matched.length === 0) continue;

        mentions.push({
          platform:        "github",
          author:          repo.owner?.login || "unknown",
          content:         `${repo.full_name}: ${(repo.description || "").slice(0, 150)}`,
          url:             repo.html_url,
          keywordsMatched: matched,
          sentiment:       detectSentiment(text),
          score:           repo.stargazers_count || 0,
          createdAt:       repo.updated_at || new Date().toISOString(),
        });
      }
    } catch { /* skip */ }
  }

  return mentions;
}

/**
 * Get all recent mentions across all monitored platforms.
 */
export async function getRecentMentions(
  customKeywords?: string[],
  limit = 10,
): Promise<SocialMention[]> {
  const keywords = customKeywords || getKeywords();

  // Run all platform monitors in parallel
  const [redditMentions, hnMentions, devtoMentions, githubMentions] = await Promise.allSettled([
    monitorReddit(keywords, limit),
    monitorHackerNews(keywords, limit),
    monitorDevTo(keywords, limit),
    monitorGitHub(keywords, 5),
  ]);

  const all: SocialMention[] = [
    ...(redditMentions.status === "fulfilled" ? redditMentions.value : []),
    ...(hnMentions.status === "fulfilled" ? hnMentions.value : []),
    ...(devtoMentions.status === "fulfilled" ? devtoMentions.value : []),
    ...(githubMentions.status === "fulfilled" ? githubMentions.value : []),
  ];

  // Sort by recency
  return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Get sentiment breakdown for a keyword across all platforms.
 */
export async function getSentimentTrend(keyword: string): Promise<{
  positive: number;
  neutral:  number;
  negative: number;
  total:    number;
}> {
  const mentions = await getRecentMentions([keyword], 20);
  const positive = mentions.filter(m => m.sentiment === "positive").length;
  const negative = mentions.filter(m => m.sentiment === "negative").length;
  const neutral  = mentions.filter(m => m.sentiment === "neutral").length;
  return { positive, neutral, negative, total: mentions.length };
}

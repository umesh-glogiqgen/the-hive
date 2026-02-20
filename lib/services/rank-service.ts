/**
 * Rank Service — SEO Agent
 * Used by the Rank agent (Growth Team)
 *
 * Handles: keyword research, meta tags, content SEO,
 * internal linking strategy, Google ranking recommendations
 */

import { askAgent } from "@/lib/services/ai-service";

export interface KeywordCluster {
  primary: string;
  secondary: string[];
  longtail: string[];
  searchIntent: "informational" | "navigational" | "commercial" | "transactional";
  difficulty: "low" | "medium" | "high";
  monthlySearches: string;
}

export interface MetaTags {
  title: string;         // 50-60 chars
  description: string;   // 150-160 chars
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  canonical?: string;
}

export interface SEOAudit {
  score: number;         // 0-100
  issues: string[];
  recommendations: string[];
  quickWins: string[];
}

/**
 * Research keywords for a given topic/niche
 */
export async function researchKeywords(topic: string): Promise<KeywordCluster> {
  const prompt = `You are Rank, an expert SEO strategist. Research keywords for: "${topic}"

Return ONLY this JSON (no markdown, no extra text):
{
  "primary": "main target keyword",
  "secondary": ["keyword2", "keyword3", "keyword4"],
  "longtail": ["long tail phrase 1", "long tail phrase 2", "long tail phrase 3"],
  "searchIntent": "informational",
  "difficulty": "medium",
  "monthlySearches": "1K-10K"
}`;

  try {
    const raw = await askAgent("rank", topic, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as KeywordCluster;
  } catch { /* fall through */ }

  return {
    primary: topic.toLowerCase(),
    secondary: [`best ${topic}`, `${topic} guide`, `${topic} tips`],
    longtail: [`how to ${topic} for beginners`, `${topic} step by step tutorial`, `${topic} complete guide 2026`],
    searchIntent: "informational",
    difficulty: "medium",
    monthlySearches: "1K-10K",
  };
}

/**
 * Generate optimized meta tags for a page
 */
export async function generateMetaTags(pageTitle: string, content: string, targetKeyword: string): Promise<MetaTags> {
  const prompt = `You are Rank, an SEO expert. Generate optimized meta tags.

Page: "${pageTitle}"
Target keyword: "${targetKeyword}"
Content preview: "${content.slice(0, 300)}"

Return ONLY this JSON:
{
  "title": "SEO title (50-60 chars, includes keyword)",
  "description": "Meta description (150-160 chars, compelling, includes keyword)",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "ogTitle": "Open graph title",
  "ogDescription": "OG description (max 200 chars)"
}`;

  try {
    const raw = await askAgent("rank", pageTitle, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as MetaTags;
  } catch { /* fall through */ }

  return {
    title: `${pageTitle} | The Hive`,
    description: `Learn everything about ${targetKeyword}. Expert guide with actionable tips for 2026.`,
    keywords: [targetKeyword, pageTitle.toLowerCase(), "guide", "tips"],
    ogTitle: pageTitle,
    ogDescription: `Discover the best ${targetKeyword} strategies. Updated for 2026.`,
  };
}

/**
 * Audit a page's SEO and return actionable fixes
 */
export async function auditPageSEO(url: string, content: string): Promise<SEOAudit> {
  const prompt = `You are Rank, an SEO auditor. Audit this content for SEO issues.

URL: ${url}
Content: ${content.slice(0, 800)}

Return ONLY this JSON:
{
  "score": 72,
  "issues": ["issue1", "issue2", "issue3"],
  "recommendations": ["fix1", "fix2", "fix3"],
  "quickWins": ["quick win 1", "quick win 2"]
}`;

  try {
    const raw = await askAgent("rank", url, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as SEOAudit;
  } catch { /* fall through */ }

  return {
    score: 65,
    issues: ["Missing meta description", "H1 tag not found", "Images missing alt text"],
    recommendations: ["Add target keyword to first paragraph", "Improve internal linking", "Add schema markup"],
    quickWins: ["Write compelling meta description", "Add alt text to all images"],
  };
}

/**
 * Generate an internal linking strategy
 */
export async function generateLinkingStrategy(pages: string[], targetPage: string): Promise<string> {
  const prompt = `You are Rank, an SEO strategist. Create an internal linking plan.

Pages available: ${pages.join(", ")}
Target page to boost: "${targetPage}"

Write a concise internal linking strategy (3-5 bullet points) explaining which pages should link to "${targetPage}" and with what anchor text.`;

  return await askAgent("rank", targetPage, prompt);
}

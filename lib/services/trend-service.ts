import { callAI } from "./ai-service";

export interface TrendResult {
  topic: string;
  angle: string;
  keywords: string;
  isHivePost?: boolean; // true = post is about The Hive itself
}

// The Hive building-in-public topics (every 3rd slot)
// These generate posts that document The Hive's own journey
const HIVE_TOPICS = [
  "THE_HIVE: autonomous AI agents replacing human teams with zero cost",
  "THE_HIVE: building an AI company alone with 33 agents and no employees",
  "THE_HIVE: AI agents doing real work — content, code, research, proposals",
  "THE_HIVE: proving autonomous AI revenue generation is possible in 2026",
  "THE_HIVE: solopreneur + 33 AI agents = zero-cost business operations",
  "THE_HIVE: what happens when AI agents run a company 24/7 unsupervised",
  "THE_HIVE: replacing a 5-person team with AI — week-by-week results",
];

// Industry topics (for reach and credibility)
const INDUSTRY_TOPICS = [
  "AI agents market reaching $199B by 2034 — what this means for founders",
  "startup funding and venture capital news in AI and automation",
  "developer tools and AI coding assistants changing how software is built",
  "SaaS products and no-code tools disrupting traditional agencies",
  "remote work and the rise of the solopreneur economy",
  "AI and machine learning breakthroughs from major labs in 2026",
  "open source projects and community developments in AI",
  "UX design trends and how AI is automating interface creation",
  "fintech and digital payments being disrupted by AI automation",
  "education technology and online learning in the AI era",
];

// Interleave: 2 industry → 1 Hive → 2 industry → 1 Hive...
const CATEGORIES: string[] = [];
let hiveIdx = 0;
let industryIdx = 0;
for (let i = 0; i < INDUSTRY_TOPICS.length + HIVE_TOPICS.length; i++) {
  if (i % 3 === 2) {
    CATEGORIES.push(HIVE_TOPICS[hiveIdx++ % HIVE_TOPICS.length]);
  } else {
    CATEGORIES.push(INDUSTRY_TOPICS[industryIdx++ % INDUSTRY_TOPICS.length]);
  }
}

let categoryIndex = 0;

// Discover a fresh trending topic using AI
export async function discoverTrendingTopics(): Promise<TrendResult> {
  const raw = CATEGORIES[categoryIndex++ % CATEGORIES.length];
  const isHivePost = raw.startsWith("THE_HIVE:");
  const category = isHivePost ? raw.replace("THE_HIVE:", "").trim() : raw;

  const systemPrompt = isHivePost
    ? `You are Buzz, the social media agent for The Hive — an autonomous AI company with 33 agents doing real work 24/7.

Your job: generate a compelling social media post ABOUT THE HIVE ITSELF.

The Hive facts:
- 33 AI agents across 7 teams (Content, Dev, Research, Business, Growth, Intelligence, Ops)
- Near-zero cost: uses Groq, Gemini, Pollinations (all free APIs)
- Agents: Scout finds trends, Quill writes articles, Buzz posts to social media, Minion writes code, Hunter finds clients, Forge writes proposals, Sage does research
- Running autonomously: content pipeline every 2h, dev pipeline every 4h
- Posts to Telegram and Bluesky automatically
- Built by a solo founder with no team and no funding

OUTPUT FORMAT (exactly 3 lines, nothing else):
TOPIC: [compelling headline about The Hive in 10-15 words]
ANGLE: [unique hook or insight about autonomous AI companies in 15-20 words]
KEYWORDS: [5-7 comma-separated hashtag-ready keywords]

Example:
TOPIC: I built a company with 33 AI agents across 7 teams — their salary is zero dollars
ANGLE: How a solo founder replaced an entire team with 33 autonomous agents and zero budget
KEYWORDS: AI agents, autonomous company, solopreneur, building in public, The Hive, AI automation`
    : `You are Scout, a trend researcher for a tech media company. Your job is to discover the HOTTEST, most current trending topic in a given category.

RULES:
- Pick a SPECIFIC trending topic, not a generic one
- Focus on what's happening RIGHT NOW in 2026
- Choose topics that would get high engagement on social media
- Be specific: name companies, products, technologies, or events
- The topic should be interesting to developers, founders, and tech enthusiasts

OUTPUT FORMAT (exactly 3 lines, nothing else):
TOPIC: [specific trending topic in 10-15 words]
ANGLE: [unique perspective or hot take in 15-20 words]
KEYWORDS: [5-7 comma-separated SEO keywords]

Example:
TOPIC: OpenAI launches GPT-5 with real-time reasoning and agent capabilities
ANGLE: Why this changes the game for developers building AI-native applications
KEYWORDS: GPT-5, OpenAI, AI agents, real-time reasoning, developer tools, AI native apps`;

  const userPrompt = isHivePost
    ? `Write a building-in-public post about: ${category}\n\nMake it authentic, specific, and stop-the-scroll worthy. Show real numbers or facts.`
    : `Find the most exciting trending topic in: ${category}\n\nRemember: be SPECIFIC and current. Name real things happening in tech right now.`;

  const output = await callAI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    200,
    1.0
  );

  // Parse the structured output
  const topicMatch = output.match(/TOPIC:\s*(.+)/i);
  const angleMatch = output.match(/ANGLE:\s*(.+)/i);
  const keywordsMatch = output.match(/KEYWORDS:\s*(.+)/i);

  return {
    topic: topicMatch?.[1]?.trim() || (isHivePost ? "Building an autonomous AI company in public" : `Latest breakthrough in ${category}`),
    angle: angleMatch?.[1]?.trim() || "Fresh perspective on what this means for the future of work",
    keywords: keywordsMatch?.[1]?.trim() || (isHivePost ? "AI agents, autonomous company, solopreneur, building in public" : category),
    isHivePost,
  };
}

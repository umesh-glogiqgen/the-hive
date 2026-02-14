import { callAI } from "./ai-service";

export interface TrendResult {
  topic: string;
  angle: string;
  keywords: string;
}

// Categories to rotate through — ensures variety across cycles
const CATEGORIES = [
  "AI and machine learning breakthroughs",
  "startup funding and venture capital news",
  "developer tools and programming languages",
  "cybersecurity threats and data privacy",
  "remote work and future of employment",
  "SaaS products and no-code tools",
  "web3, blockchain, and crypto developments",
  "climate tech and green technology",
  "social media platform updates and algorithm changes",
  "mobile app trends and app store insights",
  "open source projects and community developments",
  "cloud computing and edge computing",
  "UX design trends and accessibility",
  "e-commerce and digital marketing shifts",
  "space tech and scientific discoveries",
  "health tech and wearable technology",
  "gaming industry and game development",
  "robotics and automation in manufacturing",
  "fintech and digital payments",
  "education technology and online learning",
];

let categoryIndex = 0;

// Discover a fresh trending topic using AI
export async function discoverTrendingTopics(): Promise<TrendResult> {
  const category = CATEGORIES[categoryIndex++ % CATEGORIES.length];

  const output = await callAI(
    [
      {
        role: "system",
        content: `You are Scout, a trend researcher for a tech media company. Your job is to discover the HOTTEST, most current trending topic in a given category.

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
KEYWORDS: GPT-5, OpenAI, AI agents, real-time reasoning, developer tools, AI native apps`,
      },
      {
        role: "user",
        content: `Find the most exciting trending topic in: ${category}\n\nRemember: be SPECIFIC and current. Name real things happening in tech right now.`,
      },
    ],
    200,
    1.0
  );

  // Parse the structured output
  const topicMatch = output.match(/TOPIC:\s*(.+)/i);
  const angleMatch = output.match(/ANGLE:\s*(.+)/i);
  const keywordsMatch = output.match(/KEYWORDS:\s*(.+)/i);

  return {
    topic: topicMatch?.[1]?.trim() || `Latest breakthrough in ${category}`,
    angle: angleMatch?.[1]?.trim() || `Fresh perspective on what this means for the industry`,
    keywords: keywordsMatch?.[1]?.trim() || category,
  };
}

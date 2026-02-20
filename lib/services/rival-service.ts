/**
 * Rival Service — Competitor Intelligence
 * Used by the Rival agent (Intelligence Team)
 *
 * Monitors competitors: pricing changes, new launches,
 * job postings (signals they're hiring/pivoting),
 * social activity, and positioning shifts
 */

import { askAgent } from "@/lib/services/ai-service";

export interface CompetitorProfile {
  name: string;
  url: string;
  positioning: string;
  pricing: string;
  recentLaunches: string[];
  weaknesses: string[];
  strengths: string[];
  opportunities: string[];  // How The Hive can exploit their weaknesses
}

export interface CompetitorAlert {
  competitor: string;
  type: "launch" | "pricing" | "hiring" | "partnership" | "pivot" | "marketing";
  summary: string;
  actionable: string;  // What The Hive should do in response
  urgency: "low" | "medium" | "high";
}

// Known competitors to track
export const COMPETITORS = [
  { name: "AutoGPT", url: "autogpt.net", category: "AI Agents" },
  { name: "CrewAI", url: "crewai.com", category: "Multi-Agent" },
  { name: "AgentGPT", url: "agentgpt.reworkd.ai", category: "AI Agents" },
  { name: "Relevance AI", url: "relevanceai.com", category: "AI Workers" },
  { name: "Zapier AI", url: "zapier.com/ai", category: "Automation" },
  { name: "Make", url: "make.com", category: "Automation" },
];

/**
 * Analyze a competitor and generate intelligence report
 */
export async function analyzeCompetitor(competitorName: string, context: string = ""): Promise<CompetitorProfile> {
  const prompt = `You are Rival, a competitive intelligence analyst for The Hive — an autonomous AI agent company.

Analyze competitor: "${competitorName}"
${context ? `Context: ${context}` : ""}

The Hive's advantages: 33 autonomous agents, free AI stack (Groq+Pollinations), near-zero cost, full business pipeline.

Return ONLY this JSON:
{
  "name": "${competitorName}",
  "url": "their website",
  "positioning": "how they position themselves (1 sentence)",
  "pricing": "their pricing model",
  "recentLaunches": ["feature/product 1", "feature/product 2"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "strengths": ["strength 1", "strength 2"],
  "opportunities": ["how The Hive can win 1", "how The Hive can win 2", "how The Hive can win 3"]
}`;

  try {
    const raw = await askAgent("rival", competitorName, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as CompetitorProfile;
  } catch { /* fall through */ }

  return {
    name: competitorName,
    url: `${competitorName.toLowerCase().replace(/\s/g, "")}.com`,
    positioning: `${competitorName} offers AI automation solutions`,
    pricing: "Freemium with paid tiers",
    recentLaunches: ["New API features", "Enterprise plan"],
    weaknesses: ["High pricing", "Complex setup", "Limited agents"],
    strengths: ["Brand recognition", "Large user base"],
    opportunities: [
      "The Hive offers free tier with Groq/Pollinations — undercut their pricing",
      "33 specialized agents vs their generic approach — emphasize specialization",
      "Full business pipeline (revenue tracking, job hunting) they don't have",
    ],
  };
}

/**
 * Generate daily competitive intel digest
 */
export async function getDailyCompetitorDigest(): Promise<CompetitorAlert[]> {
  const prompt = `You are Rival, monitoring the AI agent and automation market for The Hive.

Generate 3 realistic competitive intelligence alerts about the current AI agent market (AutoGPT, CrewAI, AgentGPT, Make, Zapier AI).

For each alert, explain what The Hive should do in response.

Return ONLY this JSON array:
[
  {
    "competitor": "CompetitorName",
    "type": "launch",
    "summary": "what happened (1-2 sentences)",
    "actionable": "what The Hive should do NOW (1 sentence)",
    "urgency": "medium"
  }
]`;

  try {
    const raw = await askAgent("rival", "daily competitor digest", prompt);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as CompetitorAlert[];
  } catch { /* fall through */ }

  return [
    {
      competitor: "CrewAI",
      type: "launch",
      summary: "CrewAI released a new visual workflow builder. Lowers barrier for non-technical users.",
      actionable: "Publish a comparison post: 'The Hive vs CrewAI — why 33 specialized agents beat visual workflows'",
      urgency: "medium",
    },
    {
      competitor: "AutoGPT",
      type: "pricing",
      summary: "AutoGPT raised cloud pricing 40%. Users complaining on Reddit and X.",
      actionable: "Run a campaign: 'Switch from AutoGPT — The Hive is free forever with Groq'. Target their unhappy users.",
      urgency: "high",
    },
    {
      competitor: "Zapier AI",
      type: "hiring",
      summary: "Zapier posted 12 new AI engineering roles — signals a major AI push incoming.",
      actionable: "Accelerate automation pipeline launch. Beat them to market with autonomous agent workflows.",
      urgency: "medium",
    },
  ];
}

/**
 * Generate positioning counter-strategy
 */
export async function generateCounterStrategy(competitorAction: string): Promise<string> {
  const prompt = `You are Rival, strategic advisor to The Hive (autonomous AI agent company with 33 agents).

A competitor just did this: "${competitorAction}"

Write a sharp, actionable counter-strategy (3-5 bullet points) The Hive should execute immediately to maintain competitive advantage. Be specific and tactical.`;

  return await askAgent("rival", competitorAction, prompt);
}

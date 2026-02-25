import { callCouncil } from "./council-service";

export interface MarketResult {
  opportunity: string;
  market: string;
  insight: string;
}

// Market sectors to research
const MARKET_SECTORS = [
  "AI-powered SaaS tools",
  "no-code and low-code platforms",
  "developer productivity tools",
  "remote team collaboration",
  "creator economy platforms",
  "vertical SaaS for specific industries",
  "API-first businesses",
  "data analytics and business intelligence",
  "cybersecurity services",
  "digital marketing automation",
  "e-commerce infrastructure",
  "EdTech and online learning",
  "HealthTech and digital health",
  "FinTech and neobanking",
  "sustainability and climate tech",
  "Web3 infrastructure",
  "mobile-first applications",
  "enterprise automation",
  "freelance marketplace platforms",
  "subscription economy tools",
];

let sectorIndex = 0;

// Discover market opportunities for business analysis
export async function discoverMarketOpportunity(): Promise<MarketResult> {
  const sector = MARKET_SECTORS[sectorIndex++ % MARKET_SECTORS.length];

  // Council: 3 models independently research → Gemini synthesizes best market insight
  const output = await callCouncil(
    [
      {
        role: "system",
        content: `You are Scout, a market researcher for The Hive — an AI-powered agency. Your job is to discover hot market opportunities.

RULES:
- Find a SPECIFIC, current market opportunity in 2026
- Focus on gaps where a website/product could succeed
- Include market size estimates or growth indicators
- Be data-driven and specific, not generic

OUTPUT FORMAT (exactly 3 lines, nothing else):
OPPORTUNITY: [specific market gap in 10-15 words]
MARKET: [target market size or growth rate in 10 words]
INSIGHT: [actionable insight about why this matters in 15-20 words]`,
      },
      {
        role: "user",
        content: `Find the most promising market opportunity in: ${sector}\n\nBe specific about what's happening right now and where the gap is.`,
      },
    ],
    300
  );

  const oppMatch = output.match(/OPPORTUNITY:\s*(.+)/i);
  const marketMatch = output.match(/MARKET:\s*(.+)/i);
  const insightMatch = output.match(/INSIGHT:\s*(.+)/i);

  return {
    opportunity: oppMatch?.[1]?.trim() || `Emerging gap in ${sector}`,
    market: marketMatch?.[1]?.trim() || `Growing ${sector} market`,
    insight: insightMatch?.[1]?.trim() || `First-movers in this space have a significant advantage`,
  };
}

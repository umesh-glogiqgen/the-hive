import type { Signal, AgentId, SignalType } from "./types";

const MOCK_SIGNAL_DATA: { agentId: AgentId; type: SignalType; message: string }[] = [
  // Content Team
  { agentId: "pixel", type: "completed", message: "Generated 30-sec product reel from text script" },
  { agentId: "quill", type: "published", message: "Published blog post: \"Why AI Companies Ship Faster\"" },
  { agentId: "buzz", type: "published", message: "Posted Instagram carousel: 5 AI workflow tips" },
  { agentId: "canvas", type: "completed", message: "Created glassmorphism banner for landing page" },
  { agentId: "radar", type: "found", message: "Found 12 high-volume keywords for AI agents niche" },
  { agentId: "quill", type: "completed", message: "Wrote Twitter thread on autonomous AI workflows" },
  { agentId: "buzz", type: "published", message: "Scheduled 7 LinkedIn posts for next week" },
  { agentId: "pixel", type: "started", message: "Generating motion graphics intro animation" },
  { agentId: "canvas", type: "completed", message: "Designed retro-style thumbnail for YouTube" },

  // Dev Team
  { agentId: "minion", type: "completed", message: "Built responsive dashboard component" },
  { agentId: "lint", type: "completed", message: "Reviewed PR #47 — found 3 security issues, all fixed" },
  { agentId: "xalt", type: "published", message: "Deployed v2.1.0 to production on Vercel" },
  { agentId: "probe", type: "completed", message: "Wrote 24 unit tests for auth module — all passing" },
  { agentId: "minion", type: "started", message: "Implementing real-time WebSocket connections" },
  { agentId: "xalt", type: "completed", message: "Configured CI/CD pipeline for staging" },
  { agentId: "lint", type: "thinking", message: "Analyzing bundle size impact of new dependencies" },

  // Research Team
  { agentId: "scout", type: "found", message: "Discovered trending topic: AI agents in production" },
  { agentId: "sage", type: "completed", message: "Finished competitive analysis of 12 SaaS tools" },
  { agentId: "nexus", type: "completed", message: "Scraped pricing data from 50 competitor landing pages" },
  { agentId: "scout", type: "found", message: "Identified 3 new market opportunities in EdTech" },
  { agentId: "sage", type: "thinking", message: "Analyzing pricing strategy for enterprise tier" },
  { agentId: "nexus", type: "completed", message: "Built dataset: top 100 AI startups with funding data" },

  // Business Team
  { agentId: "forge", type: "completed", message: "Drafted outreach email sequence for 25 prospects" },
  { agentId: "ledger", type: "completed", message: "Monthly report: $12.4K revenue, 68% gross margin" },
  { agentId: "forge", type: "published", message: "Sent proposal to TechCorp for AI dashboard project" },
  { agentId: "hunter", type: "found", message: "Found 12 new Upwork gigs matching our skills" },
  { agentId: "hunter", type: "completed", message: "Applied to 'Build restaurant site' on Upwork — $800 budget" },
  { agentId: "hunter", type: "found", message: "LinkedIn job: 'React dev needed for AI startup' — $120K remote" },

  // Content — Portfolio
  { agentId: "showcase", type: "completed", message: "Added AI Pomodoro Timer to portfolio — live demo linked" },
  { agentId: "showcase", type: "published", message: "Updated portfolio page with 3 new projects" },

  // Dev — Auto-Builder
  { agentId: "spark", type: "started", message: "Building a markdown editor — real-world problem spotted" },
  { agentId: "spark", type: "completed", message: "Built & deployed color palette generator → palette.vercel.app" },
  { agentId: "spark", type: "found", message: "Idea: people need a free JSON formatter — building it" },

  // Operations
  { agentId: "hivemind", type: "completed", message: "Routed 8 new tasks across 5 teams" },
  { agentId: "sentinel", type: "found", message: "All 20 agents operational — 99.97% uptime this week" },
  { agentId: "hivemind", type: "started", message: "Prioritizing client project: restaurant booking app" },
  { agentId: "sentinel", type: "completed", message: "Cleared 3 stale background processes" },
  { agentId: "tempo", type: "completed", message: "Scheduled 9 social posts across 5 platforms for tomorrow" },
  { agentId: "tempo", type: "started", message: "Triggering evening content batch — TikTok + Pinterest + Reddit" },
];

let signalCounter = 0;

export function generateMockSignals(count: number): Signal[] {
  const now = Date.now();
  return MOCK_SIGNAL_DATA.slice(0, count).map((data, i) => ({
    id: `signal-${++signalCounter}`,
    agentId: data.agentId,
    type: data.type,
    message: data.message,
    metadata: {},
    createdAt: new Date(now - i * 120_000).toISOString(),
  }));
}

export function getRandomSignal(): Signal {
  const data = MOCK_SIGNAL_DATA[Math.floor(Math.random() * MOCK_SIGNAL_DATA.length)];
  return {
    id: `signal-${++signalCounter}`,
    agentId: data.agentId,
    type: data.type,
    message: data.message,
    metadata: {},
    createdAt: new Date().toISOString(),
  };
}

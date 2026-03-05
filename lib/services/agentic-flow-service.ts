/**
 * Agentic-Flow Service — 66 self-learning agents, 213 MCP tools
 * GitHub: agentic-flow v2 — TypeScript, production-ready
 * Location: d:/ship-faster/_repos/agentic-flow
 *
 * Start: npx agentic-flow mcp start   (MCP server mode)
 * Port: 3020 (MCP JSON-RPC)
 *
 * Capabilities used here:
 *   - Route tasks to optimal agents (Q-learning router)
 *   - Dispatch background workers by keyword
 *   - Get learning metrics
 *   - List available agents
 */

const AGENTIC_FLOW_URL = process.env.AGENTIC_FLOW_URL || "http://localhost:3020";

export interface AgentRoute {
  agent: string;
  confidence: number;
  reasoning: string;
}

export interface FlowMetrics {
  totalRouted: number;
  successRate: number;
  topAgents: Array<{ name: string; uses: number }>;
  learningIterations: number;
}

async function isAgenticFlowRunning(): Promise<boolean> {
  try {
    const res = await fetch(`${AGENTIC_FLOW_URL}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Route a task description to the optimal agent using agentic-flow's Q-learning router.
 * Falls back to simple keyword matching if agentic-flow is offline.
 */
export async function routeTask(taskDescription: string): Promise<AgentRoute> {
  // Try agentic-flow MCP first
  if (await isAgenticFlowRunning()) {
    try {
      const res = await fetch(`${AGENTIC_FLOW_URL}/route`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: taskDescription }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          agent: data.agent || "hivemind",
          confidence: data.confidence || 0.8,
          reasoning: data.reasoning || "agentic-flow routing",
        };
      }
    } catch { /* fallthrough */ }
  }

  // Local fallback: keyword-based routing
  return localRoute(taskDescription);
}

/**
 * Dispatch a background worker by keyword trigger.
 * agentic-flow supports: "ultralearn", "optimize", "audit", "research", "build"
 */
export async function dispatchWorker(keyword: string, context: string): Promise<boolean> {
  if (!await isAgenticFlowRunning()) return false;
  try {
    const res = await fetch(`${AGENTIC_FLOW_URL}/workers/dispatch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword, context }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Get learning metrics from agentic-flow's Q-learning router.
 */
export async function getFlowMetrics(): Promise<FlowMetrics | null> {
  if (!await isAgenticFlowRunning()) return null;
  try {
    const res = await fetch(`${AGENTIC_FLOW_URL}/metrics`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

// ── Local fallback routing (keyword-based) ────────────────────────────────────

const ROUTING_RULES: Array<{ keywords: string[]; agent: string; confidence: number }> = [
  { keywords: ["build", "code", "develop", "implement", "deploy", "ship"], agent: "spark", confidence: 0.85 },
  { keywords: ["design", "ui", "ux", "layout", "style", "figma"], agent: "flux", confidence: 0.85 },
  { keywords: ["write", "blog", "article", "content", "post", "copy"], agent: "quill", confidence: 0.85 },
  { keywords: ["research", "analyze", "study", "market", "trend", "scout"], agent: "scout", confidence: 0.85 },
  { keywords: ["client", "prospect", "lead", "outreach", "email", "proposal"], agent: "hunter", confidence: 0.85 },
  { keywords: ["social", "twitter", "telegram", "bluesky", "post to"], agent: "buzz", confidence: 0.85 },
  { keywords: ["image", "photo", "visual", "graphic", "art", "picture"], agent: "pixel", confidence: 0.85 },
  { keywords: ["revenue", "invoice", "money", "financial", "track"], agent: "ledger", confidence: 0.85 },
  { keywords: ["test", "debug", "fix", "error", "bug", "issue"], agent: "probe", confidence: 0.85 },
  { keywords: ["competitor", "monitor", "spy", "intelligence", "rival"], agent: "phantom", confidence: 0.85 },
  { keywords: ["health", "ops", "coordinate", "monitor", "sentinel"], agent: "hivemind", confidence: 0.80 },
  { keywords: ["startup", "idea", "founder", "gap", "opportunity"], agent: "lens", confidence: 0.85 },
  { keywords: ["growth", "seo", "rank", "viral", "audience"], agent: "pulse", confidence: 0.85 },
];

function localRoute(task: string): AgentRoute {
  const lower = task.toLowerCase();

  for (const rule of ROUTING_RULES) {
    if (rule.keywords.some(k => lower.includes(k))) {
      return {
        agent: rule.agent,
        confidence: rule.confidence,
        reasoning: `Local keyword match: "${rule.keywords.find(k => lower.includes(k))}"`,
      };
    }
  }

  return { agent: "hivemind", confidence: 0.5, reasoning: "No specific match — routed to Hivemind coordinator" };
}

export { isAgenticFlowRunning };

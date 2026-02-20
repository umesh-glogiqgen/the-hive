/**
 * Oracle Service — Analytics & Prediction
 * Used by the Oracle agent (Intelligence Team)
 *
 * Reads all agent outputs across the system,
 * measures what's working, predicts best next moves,
 * surfaces insights from the signal stream
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { askAgent } from "@/lib/services/ai-service";

export interface PerformanceInsight {
  agentId: string;
  agentName: string;
  tasksCompleted: number;
  signalCount: number;
  topOutput: string;
  recommendation: string;
}

export interface OracleReport {
  generatedAt: string;
  totalSignals: number;
  topPerformingAgents: PerformanceInsight[];
  contentWinners: string[];     // Best performing content types
  growthOpportunities: string[];
  nextBestActions: string[];    // Ranked list of what to do next
  predictedRevenue: string;
}

/**
 * Analyze system-wide performance from signals table
 */
export async function analyzeSystemPerformance(days = 7): Promise<OracleReport> {
  const supabase = supabaseAdmin;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  // Fetch recent signals
  const { data: signals } = await supabase
    .from("signals")
    .select("agent_id, type, message, metadata, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(200);

  // Fetch agent task counts
  const { data: agents } = await supabase
    .from("agents")
    .select("id, name, tasks_completed")
    .order("tasks_completed", { ascending: false });

  const signalList = signals ?? [];
  const agentList = agents ?? [];

  // Build signal counts per agent
  const signalCounts: Record<string, number> = {};
  for (const s of signalList) {
    signalCounts[s.agent_id] = (signalCounts[s.agent_id] ?? 0) + 1;
  }

  // Top agents by activity
  const topAgents = agentList.slice(0, 5).map((a: Record<string, unknown>) => ({
    agentId: a.id as string,
    agentName: a.name as string,
    tasksCompleted: (a.tasks_completed as number) ?? 0,
    signalCount: signalCounts[a.id as string] ?? 0,
    topOutput: `${a.name} completed ${(a.tasks_completed as number) ?? 0} tasks`,
    recommendation: `Continue ${a.name}'s current workload — high performer`,
  }));

  // Ask AI to generate strategic insights from signal data
  const signalSummary = signalList
    .slice(0, 20)
    .map((s: Record<string, unknown>) => `[${s.agent_id}] ${s.type}: ${String(s.message).slice(0, 80)}`)
    .join("\n");

  const aiPrompt = `You are Oracle, an analytics AI for The Hive's autonomous agent company.

Recent activity (last ${days} days):
${signalSummary}

Agents by tasks: ${agentList.slice(0, 5).map((a: Record<string, unknown>) => `${a.name}(${a.tasks_completed})`).join(", ")}

Return ONLY this JSON:
{
  "contentWinners": ["content type that performed best", "second best", "third"],
  "growthOpportunities": ["opportunity 1", "opportunity 2", "opportunity 3"],
  "nextBestActions": ["action 1 (highest ROI)", "action 2", "action 3", "action 4", "action 5"],
  "predictedRevenue": "$X-Y range based on current trajectory"
}`;

  let aiInsights = {
    contentWinners: ["AI tutorial articles", "Short-form video scripts", "Research reports"],
    growthOpportunities: ["SEO content for AI agent market", "Video content on YouTube Shorts", "LinkedIn B2B outreach"],
    nextBestActions: [
      "Run Buzz on trending AI agent topic (highest engagement)",
      "Have Hunter scan for 'AI automation' gigs (high budget)",
      "Deploy Rank for SEO meta tag optimization",
      "Run Reel for TikTok/Reels script batch",
      "Have Rival monitor CrewAI and AutoGPT",
    ],
    predictedRevenue: "$500-2000/month at current trajectory",
  };

  try {
    const raw = await askAgent("oracle", "system analytics", aiPrompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) aiInsights = { ...aiInsights, ...JSON.parse(jsonMatch[0]) };
  } catch { /* use defaults */ }

  return {
    generatedAt: new Date().toISOString(),
    totalSignals: signalList.length,
    topPerformingAgents: topAgents,
    ...aiInsights,
  };
}

/**
 * Predict best next task for a specific agent
 */
export async function predictNextTask(agentId: string, agentRole: string): Promise<string> {
  const supabase = supabaseAdmin;

  const { data: recentTasks } = await supabase
    .from("tasks")
    .select("title, status")
    .eq("agent_id", agentId)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(5);

  const history = (recentTasks ?? []).map((t: Record<string, unknown>) => t.title as string).join(", ") || "no history yet";

  const prompt = `You are Oracle, predicting the highest-value next task for ${agentRole} (agent: ${agentId}).

Recent completed tasks: ${history}

Based on their role and history, what single task would have the highest impact right now?
Answer in ONE sentence: a specific, actionable task title.`;

  return await askAgent("oracle", agentId, prompt);
}

/**
 * Weekly performance summary for the dashboard
 */
export async function getWeeklySummary(): Promise<string> {
  const report = await analyzeSystemPerformance(7);
  const lines = [
    `Oracle Weekly Report — ${new Date().toLocaleDateString()}`,
    `Total signals: ${report.totalSignals} | Top agents: ${report.topPerformingAgents.map(a => a.agentName).join(", ")}`,
    `Best content: ${report.contentWinners[0]}`,
    `Top opportunity: ${report.growthOpportunities[0]}`,
    `Next action: ${report.nextBestActions[0]}`,
    `Revenue outlook: ${report.predictedRevenue}`,
  ];
  return lines.join("\n");
}

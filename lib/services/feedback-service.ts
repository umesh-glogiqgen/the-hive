// Feedback Loop Service — tracks what content performs best
// Agents learn from past results to improve future output

import { supabaseAdmin } from "@/lib/supabase/server";
import { rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";
import type { AgentId } from "@/lib/agents/types";

export interface FeedbackEntry {
  id: string;
  taskId: string;
  agentId: AgentId;
  contentType: string;
  platform: string;
  metrics: ContentMetrics;
  score: number; // 0-100 computed performance score
  createdAt: string;
}

export interface ContentMetrics {
  views?: number;
  likes?: number;
  shares?: number;
  comments?: number;
  clicks?: number;
  impressions?: number;
  engagement_rate?: number;
  conversions?: number;
  revenue?: number;
}

// Record feedback for a piece of content
export async function recordFeedback(
  taskId: string,
  agentId: AgentId,
  contentType: string,
  platform: string,
  metrics: ContentMetrics
): Promise<FeedbackEntry> {
  const score = computeScore(metrics);

  const { data, error } = await supabaseAdmin
    .from("feedback")
    .insert({
      task_id: taskId,
      agent_id: agentId,
      content_type: contentType,
      platform,
      metrics,
      score,
    })
    .select()
    .single();

  if (error) throw error;

  // Auto-store high-performing content as a memory
  if (score >= 70) {
    await rememberContext(
      agentId,
      MEMORY_CATEGORIES.FEEDBACK_RECEIVED,
      `High-performing ${contentType} on ${platform} (score: ${score}/100). Metrics: ${JSON.stringify(metrics)}`,
      Math.min(10, Math.floor(score / 10)),
      { taskId, score, platform, metrics },
      90 // remember for 90 days
    );
  }

  return {
    id: data.id,
    taskId: data.task_id,
    agentId: data.agent_id as AgentId,
    contentType: data.content_type,
    platform: data.platform,
    metrics: data.metrics,
    score: data.score,
    createdAt: data.created_at,
  };
}

// Compute a 0-100 performance score from raw metrics
function computeScore(metrics: ContentMetrics): number {
  let score = 0;
  let factors = 0;

  if (metrics.engagement_rate !== undefined) {
    // Engagement rate: 5%+ = excellent
    score += Math.min(100, metrics.engagement_rate * 20);
    factors++;
  }

  if (metrics.views !== undefined && metrics.likes !== undefined) {
    // Like-to-view ratio
    const ratio = metrics.views > 0 ? (metrics.likes / metrics.views) * 100 : 0;
    score += Math.min(100, ratio * 10);
    factors++;
  }

  if (metrics.shares !== undefined) {
    // Shares are highly valuable
    score += Math.min(100, metrics.shares * 5);
    factors++;
  }

  if (metrics.clicks !== undefined) {
    score += Math.min(100, metrics.clicks * 2);
    factors++;
  }

  if (metrics.conversions !== undefined) {
    score += Math.min(100, metrics.conversions * 20);
    factors++;
  }

  if (metrics.revenue !== undefined && metrics.revenue > 0) {
    score += 100; // Any revenue = top score
    factors++;
  }

  return factors > 0 ? Math.round(score / factors) : 50;
}

// Get performance insights for an agent
export async function getAgentPerformance(
  agentId: AgentId,
  days: number = 30
): Promise<{
  totalContent: number;
  avgScore: number;
  bestPlatform: string;
  bestContentType: string;
  topPerformers: FeedbackEntry[];
  trend: "improving" | "declining" | "stable";
}> {
  const since = new Date(Date.now() - days * 86400000).toISOString();

  const { data, error } = await supabaseAdmin
    .from("feedback")
    .select("*")
    .eq("agent_id", agentId)
    .gte("created_at", since)
    .order("score", { ascending: false });

  if (error) throw error;
  const entries = data ?? [];

  if (entries.length === 0) {
    return {
      totalContent: 0,
      avgScore: 0,
      bestPlatform: "none",
      bestContentType: "none",
      topPerformers: [],
      trend: "stable",
    };
  }

  // Average score
  const avgScore = Math.round(entries.reduce((sum, e) => sum + e.score, 0) / entries.length);

  // Best platform
  const platformScores: Record<string, number[]> = {};
  for (const e of entries) {
    if (!platformScores[e.platform]) platformScores[e.platform] = [];
    platformScores[e.platform].push(e.score);
  }
  const bestPlatform = Object.entries(platformScores)
    .map(([p, scores]) => ({ platform: p, avg: scores.reduce((a, b) => a + b, 0) / scores.length }))
    .sort((a, b) => b.avg - a.avg)[0]?.platform ?? "none";

  // Best content type
  const typeScores: Record<string, number[]> = {};
  for (const e of entries) {
    if (!typeScores[e.content_type]) typeScores[e.content_type] = [];
    typeScores[e.content_type].push(e.score);
  }
  const bestContentType = Object.entries(typeScores)
    .map(([t, scores]) => ({ type: t, avg: scores.reduce((a, b) => a + b, 0) / scores.length }))
    .sort((a, b) => b.avg - a.avg)[0]?.type ?? "none";

  // Trend: compare first half vs second half
  const midpoint = Math.floor(entries.length / 2);
  const recentAvg = entries.slice(0, midpoint).reduce((s, e) => s + e.score, 0) / Math.max(1, midpoint);
  const olderAvg = entries.slice(midpoint).reduce((s, e) => s + e.score, 0) / Math.max(1, entries.length - midpoint);
  const trend = recentAvg > olderAvg + 5 ? "improving" : recentAvg < olderAvg - 5 ? "declining" : "stable";

  // Top performers
  const topPerformers = entries.slice(0, 5).map((row) => ({
    id: row.id,
    taskId: row.task_id,
    agentId: row.agent_id as AgentId,
    contentType: row.content_type,
    platform: row.platform,
    metrics: row.metrics,
    score: row.score,
    createdAt: row.created_at,
  }));

  return { totalContent: entries.length, avgScore, bestPlatform, bestContentType, topPerformers, trend };
}

// Build feedback-aware context for agent prompts
export async function buildFeedbackContext(agentId: AgentId): Promise<string> {
  const performance = await getAgentPerformance(agentId, 30);

  if (performance.totalContent === 0) return "";

  return `\n\n--- PERFORMANCE INSIGHTS (last 30 days) ---
Content pieces: ${performance.totalContent}
Average score: ${performance.avgScore}/100
Best platform: ${performance.bestPlatform}
Best content type: ${performance.bestContentType}
Trend: ${performance.trend}
${performance.trend === "improving" ? "Keep doing what you're doing!" : ""}
${performance.trend === "declining" ? "Try different approaches — past strategies are losing effectiveness." : ""}
Focus more on ${performance.bestPlatform} and ${performance.bestContentType} content.
--- END INSIGHTS ---\n`;
}

// Get company-wide performance summary
export async function getCompanyPerformance(days: number = 30): Promise<{
  totalContent: number;
  avgScore: number;
  totalRevenue: number;
  topAgents: { agentId: string; avgScore: number; count: number }[];
  platformBreakdown: { platform: string; avgScore: number; count: number }[];
}> {
  const since = new Date(Date.now() - days * 86400000).toISOString();

  const { data, error } = await supabaseAdmin
    .from("feedback")
    .select("*")
    .gte("created_at", since);

  if (error) throw error;
  const entries = data ?? [];

  const totalContent = entries.length;
  const avgScore = totalContent > 0
    ? Math.round(entries.reduce((s, e) => s + e.score, 0) / totalContent)
    : 0;

  const totalRevenue = entries.reduce((s, e) => s + (e.metrics?.revenue ?? 0), 0);

  // Top agents
  const agentMap: Record<string, { total: number; count: number }> = {};
  for (const e of entries) {
    if (!agentMap[e.agent_id]) agentMap[e.agent_id] = { total: 0, count: 0 };
    agentMap[e.agent_id].total += e.score;
    agentMap[e.agent_id].count++;
  }
  const topAgents = Object.entries(agentMap)
    .map(([agentId, { total, count }]) => ({ agentId, avgScore: Math.round(total / count), count }))
    .sort((a, b) => b.avgScore - a.avgScore);

  // Platform breakdown
  const platMap: Record<string, { total: number; count: number }> = {};
  for (const e of entries) {
    if (!platMap[e.platform]) platMap[e.platform] = { total: 0, count: 0 };
    platMap[e.platform].total += e.score;
    platMap[e.platform].count++;
  }
  const platformBreakdown = Object.entries(platMap)
    .map(([platform, { total, count }]) => ({ platform, avgScore: Math.round(total / count), count }))
    .sort((a, b) => b.avgScore - a.avgScore);

  return { totalContent, avgScore, totalRevenue, topAgents, platformBreakdown };
}
// Revenue Tracking Service — proof of autonomous revenue generation
// Tracks all income, expenses, and metrics for the company dashboard

import { supabaseAdmin } from "@/lib/supabase/server";
import { rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";
import type { AgentId } from "@/lib/agents/types";

export interface RevenueEntry {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  currency: string;
  description: string;
  agentId: AgentId | null;
  source: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface RevenueStats {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  revenueBySource: Record<string, number>;
  revenueByAgent: Record<string, number>;
  monthlyTrend: { month: string; revenue: number; expenses: number }[];
  proposalsSent: number;
  proposalsWon: number;
  winRate: number;
  websitesDeployed: number;
  contentPublished: number;
  jobsApplied: number;
}

// Record revenue or expense
export async function recordRevenue(
  type: "income" | "expense",
  category: string,
  amount: number,
  description: string,
  agentId: AgentId | null = null,
  source: string = "manual",
  metadata: Record<string, unknown> = {}
): Promise<RevenueEntry> {
  const { data, error } = await supabaseAdmin
    .from("revenue")
    .insert({
      type,
      category,
      amount,
      currency: "USD",
      description,
      agent_id: agentId,
      source,
      metadata,
    })
    .select()
    .single();

  if (error) throw error;

  // Store income as memory for the responsible agent
  if (type === "income" && agentId) {
    await rememberContext(
      agentId,
      MEMORY_CATEGORIES.REVENUE_EARNED,
      `Earned $${amount} from ${category}: ${description}`,
      9,
      { amount, category, source },
      null // never forget revenue
    );
  }

  return {
    id: data.id,
    type: data.type,
    category: data.category,
    amount: data.amount,
    currency: data.currency,
    description: data.description,
    agentId: data.agent_id,
    source: data.source,
    metadata: data.metadata ?? {},
    createdAt: data.created_at,
  };
}

// Get full revenue statistics
export async function getRevenueStats(days: number = 30): Promise<RevenueStats> {
  const since = new Date(Date.now() - days * 86400000).toISOString();

  // Get revenue entries
  const { data: revenueData, error: revError } = await supabaseAdmin
    .from("revenue")
    .select("*")
    .gte("created_at", since);

  if (revError) throw revError;
  const entries = revenueData ?? [];

  // Calculate totals
  const totalRevenue = entries
    .filter((e) => e.type === "income")
    .reduce((sum, e) => sum + e.amount, 0);

  const totalExpenses = entries
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0);

  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // Revenue by source
  const revenueBySource: Record<string, number> = {};
  for (const e of entries.filter((e) => e.type === "income")) {
    revenueBySource[e.source] = (revenueBySource[e.source] || 0) + e.amount;
  }

  // Revenue by agent
  const revenueByAgent: Record<string, number> = {};
  for (const e of entries.filter((e) => e.type === "income" && e.agent_id)) {
    revenueByAgent[e.agent_id] = (revenueByAgent[e.agent_id] || 0) + e.amount;
  }

  // Monthly trend (last 6 months)
  const monthlyTrend: { month: string; revenue: number; expenses: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const monthEntries = entries.filter((e) => e.created_at.startsWith(monthKey));
    monthlyTrend.push({
      month: monthKey,
      revenue: monthEntries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0),
      expenses: monthEntries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0),
    });
  }

  // Get activity counts from tasks table
  const { count: proposalsSent } = await supabaseAdmin
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .in("agent_id", ["forge", "hunter"])
    .eq("status", "completed")
    .gte("created_at", since);

  const { count: contentPublished } = await supabaseAdmin
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .in("agent_id", ["quill", "buzz", "pixel", "canvas"])
    .eq("status", "completed")
    .gte("created_at", since);

  const { count: websitesDeployed } = await supabaseAdmin
    .from("deployments")
    .select("id", { count: "exact", head: true })
    .eq("status", "live")
    .gte("created_at", since);

  const { count: jobsApplied } = await supabaseAdmin
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .eq("agent_id", "hunter")
    .eq("status", "completed")
    .gte("created_at", since);

  // Win rate (proposals that led to revenue)
  const proposalsWon = entries.filter((e) => e.type === "income" && e.category === "freelance").length;
  const winRate = (proposalsSent ?? 0) > 0 ? Math.round((proposalsWon / (proposalsSent ?? 1)) * 100) : 0;

  return {
    totalRevenue,
    totalExpenses,
    netProfit,
    profitMargin,
    revenueBySource,
    revenueByAgent,
    monthlyTrend,
    proposalsSent: proposalsSent ?? 0,
    proposalsWon,
    winRate,
    websitesDeployed: websitesDeployed ?? 0,
    contentPublished: contentPublished ?? 0,
    jobsApplied: jobsApplied ?? 0,
  };
}

// Get recent revenue entries
export async function getRecentRevenue(limit: number = 20): Promise<RevenueEntry[]> {
  const { data, error } = await supabaseAdmin
    .from("revenue")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    type: row.type,
    category: row.category,
    amount: row.amount,
    currency: row.currency,
    description: row.description,
    agentId: row.agent_id,
    source: row.source,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
  }));
}
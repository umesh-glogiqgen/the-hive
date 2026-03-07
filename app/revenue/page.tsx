"use client";

import { useState, useEffect } from "react";
import { AGENT_MAP } from "@/lib/agents/definitions";
import {
  ArrowLeft, DollarSign, TrendingUp, TrendingDown, BarChart3,
  Briefcase, Globe, FileText, Target, Rocket, Users, Zap,
  ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";

interface RevenueEntry {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  currency: string;
  description: string;
  agentId: string | null;
  source: string;
  createdAt: string;
}

interface RevenueStats {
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

interface ContentPerformance {
  totalContent: number;
  avgScore: number;
  totalRevenue: number;
  topAgents: { agentId: string; avgScore: number; count: number }[];
  platformBreakdown: { platform: string; avgScore: number; count: number }[];
}

interface DeploymentStats {
  total: number;
  live: number;
  platforms: Record<string, number>;
}

interface DashboardData {
  revenue: RevenueStats | null;
  entries: RevenueEntry[];
  content: ContentPerformance | null;
  deployments: DeploymentStats | null;
}

export default function RevenuePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/revenue?days=${days}`);
        const json = await res.json();
        setData(json);
      } catch {
        /* API may not be ready yet */
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [days]);

  const rev = data?.revenue;
  const content = data?.content;
  const deploys = data?.deployments;
  const entries = data?.entries ?? [];

  const maxTrend = Math.max(
    ...(rev?.monthlyTrend ?? []).map((m) => Math.max(m.revenue, m.expenses, 1))
  );

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)]">
      <div className="max-w-6xl mx-auto p-4 md:p-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
          >
            <ArrowLeft size={14} /> Dashboard
          </Link>
          <div className="flex-1" />
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`text-[10px] px-3 py-1 rounded-full transition-colors ${
                  days === d
                    ? "bg-[#22c55e] text-black font-bold"
                    : "bg-[var(--color-hive-surface)] text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)]"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold mb-2">Revenue Proof</h1>
        <p className="text-sm text-[var(--color-hive-muted)] mb-8">
          Real income, real metrics, real proof — all generated autonomously by AI agents
        </p>

        {loading ? (
          <div className="glass rounded-xl p-12 text-center">
            <Zap size={24} className="text-[#22c55e] mx-auto mb-3 animate-pulse" />
            <p className="text-sm text-[var(--color-hive-muted)]">Loading revenue data...</p>
          </div>
        ) : (
          <>
            {/* ── TOP STATS ─────────────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              <StatCard
                label="Total Revenue"
                value={`$${(rev?.totalRevenue ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
                icon={<DollarSign size={16} />}
                color="#22c55e"
                sub={rev?.profitMargin ? `${rev.profitMargin}% margin` : undefined}
              />
              <StatCard
                label="Net Profit"
                value={`$${(rev?.netProfit ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
                icon={<TrendingUp size={16} />}
                color={(rev?.netProfit ?? 0) >= 0 ? "#22c55e" : "#ef4444"}
                sub={`$${(rev?.totalExpenses ?? 0).toLocaleString()} expenses`}
              />
              <StatCard
                label="Content Published"
                value={String(rev?.contentPublished ?? content?.totalContent ?? 0)}
                icon={<FileText size={16} />}
                color="#3b82f6"
                sub={content?.avgScore ? `${content.avgScore}/100 avg score` : undefined}
              />
              <StatCard
                label="Sites Deployed"
                value={String(deploys?.live ?? rev?.websitesDeployed ?? 0)}
                icon={<Globe size={16} />}
                color="#f97316"
                sub={deploys ? `${deploys.total} total` : undefined}
              />
            </div>

            {/* ── BUSINESS METRICS ──────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              <StatCard
                label="Proposals Sent"
                value={String(rev?.proposalsSent ?? 0)}
                icon={<Briefcase size={16} />}
                color="#a855f7"
              />
              <StatCard
                label="Proposals Won"
                value={String(rev?.proposalsWon ?? 0)}
                icon={<Target size={16} />}
                color="#22c55e"
                sub={rev?.winRate ? `${rev.winRate}% win rate` : undefined}
              />
              <StatCard
                label="Jobs Applied"
                value={String(rev?.jobsApplied ?? 0)}
                icon={<Rocket size={16} />}
                color="#eab308"
              />
              <StatCard
                label="Avg Score"
                value={content?.avgScore ? `${content.avgScore}/100` : "—"}
                icon={<BarChart3 size={16} />}
                color="#06b6d4"
                sub={content?.totalContent ? `${content.totalContent} pieces` : undefined}
              />
            </div>

            {/* ── MONTHLY TREND ─────────────────────────────── */}
            {rev?.monthlyTrend && rev.monthlyTrend.length > 0 && (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
                  <BarChart3 size={14} className="text-[#22c55e]" /> Monthly Trend
                </h2>
                <div className="glass rounded-xl p-5 mb-8">
                  <div className="flex items-end gap-2 h-32">
                    {rev.monthlyTrend.map((m) => {
                      const revH = maxTrend > 0 ? (m.revenue / maxTrend) * 100 : 0;
                      const expH = maxTrend > 0 ? (m.expenses / maxTrend) * 100 : 0;
                      const label = m.month.split("-")[1];
                      const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
                      const monthName = monthNames[parseInt(label || "1") - 1];
                      return (
                        <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                          <div className="flex gap-0.5 items-end w-full justify-center" style={{ height: "100px" }}>
                            <div
                              className="w-3 rounded-t transition-all"
                              style={{ height: `${revH}%`, backgroundColor: "#22c55e" }}
                              title={`Revenue: $${m.revenue}`}
                            />
                            <div
                              className="w-3 rounded-t transition-all"
                              style={{ height: `${expH}%`, backgroundColor: "#ef4444" }}
                              title={`Expenses: $${m.expenses}`}
                            />
                          </div>
                          <span className="text-[9px] text-[var(--color-hive-muted)]">{monthName}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-center gap-6 mt-3 text-[10px] text-[var(--color-hive-muted)]">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-sm bg-[#22c55e]" /> Revenue
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-sm bg-[#ef4444]" /> Expenses
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* ── TWO-COLUMN: REVENUE BY SOURCE + TOP AGENTS ── */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">

              {/* Revenue by Source */}
              {rev?.revenueBySource && Object.keys(rev.revenueBySource).length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
                    <DollarSign size={14} className="text-[#22c55e]" /> Revenue by Source
                  </h2>
                  <div className="glass rounded-xl p-4 space-y-3">
                    {Object.entries(rev.revenueBySource)
                      .sort(([, a], [, b]) => b - a)
                      .map(([source, amount]) => {
                        const pct = rev.totalRevenue > 0 ? (amount / rev.totalRevenue) * 100 : 0;
                        return (
                          <div key={source}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="capitalize">{source}</span>
                              <span className="text-[#22c55e] font-mono">${amount.toLocaleString()}</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[var(--color-hive-surface-2)]">
                              <div
                                className="h-full rounded-full bg-[#22c55e] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Top Agents by Revenue */}
              {rev?.revenueByAgent && Object.keys(rev.revenueByAgent).length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
                    <Users size={14} className="text-[#a855f7]" /> Top Earning Agents
                  </h2>
                  <div className="glass rounded-xl p-4 space-y-3">
                    {Object.entries(rev.revenueByAgent)
                      .sort(([, a], [, b]) => b - a)
                      .map(([agentId, amount]) => {
                        const agent = AGENT_MAP[agentId];
                        return (
                          <div key={agentId} className="flex items-center gap-3">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                              style={{ backgroundColor: `${agent?.color ?? "#666"}20`, color: agent?.color ?? "#666" }}
                            >
                              {(agent?.name ?? agentId)[0].toUpperCase()}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-medium">{agent?.name ?? agentId}</div>
                              <div className="text-[10px] text-[var(--color-hive-muted)]">{agent?.role ?? "Agent"}</div>
                            </div>
                            <span className="text-sm font-mono text-[#22c55e]">${amount.toLocaleString()}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            {/* ── CONTENT PERFORMANCE ───────────────────────── */}
            {content && content.platformBreakdown.length > 0 && (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
                  <BarChart3 size={14} className="text-[#3b82f6]" /> Content Performance by Platform
                </h2>
                <div className="glass rounded-xl p-4 mb-8">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {content.platformBreakdown.map((p) => (
                      <div key={p.platform} className="bg-[var(--color-hive-surface-2)] rounded-lg p-3 text-center">
                        <div className="text-lg font-bold text-[#3b82f6]">{p.avgScore}</div>
                        <div className="text-[10px] text-[var(--color-hive-muted)] uppercase tracking-wider">{p.platform}</div>
                        <div className="text-[9px] text-[var(--color-hive-muted)] mt-0.5">{p.count} pieces</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── DEPLOYMENT PLATFORMS ──────────────────────── */}
            {deploys && Object.keys(deploys.platforms).length > 0 && (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
                  <Globe size={14} className="text-[#f97316]" /> Deployment Platforms
                </h2>
                <div className="glass rounded-xl p-4 mb-8">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(deploys.platforms).map(([platform, count]) => (
                      <div key={platform} className="bg-[var(--color-hive-surface-2)] rounded-lg p-3 flex items-center gap-3">
                        <Globe size={16} className="text-[#f97316] shrink-0" />
                        <div className="flex-1">
                          <div className="text-xs font-medium capitalize">{platform}</div>
                          <div className="text-[10px] text-[var(--color-hive-muted)]">{count} deployments</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── RECENT TRANSACTIONS ──────────────────────── */}
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
              <TrendingUp size={14} className="text-[#22c55e]" /> Recent Transactions
            </h2>

            {entries.length === 0 ? (
              <div className="glass rounded-xl p-8 text-center">
                <DollarSign size={24} className="text-[var(--color-hive-muted)] mx-auto mb-3" />
                <p className="text-sm text-[var(--color-hive-muted)]">
                  No revenue entries yet. Agents will log income and expenses as they work.
                </p>
              </div>
            ) : (
              <div className="glass rounded-xl overflow-hidden">
                <div className="divide-y divide-[var(--color-hive-border)]">
                  {entries.map((entry) => {
                    const agent = entry.agentId ? AGENT_MAP[entry.agentId] : null;
                    const isIncome = entry.type === "income";
                    return (
                      <div key={entry.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: isIncome ? "#22c55e15" : "#ef444415",
                            color: isIncome ? "#22c55e" : "#ef4444",
                          }}
                        >
                          {isIncome ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{entry.description || entry.category}</div>
                          <div className="flex items-center gap-2 text-[10px] text-[var(--color-hive-muted)]">
                            <span className="capitalize">{entry.category}</span>
                            {agent && (
                              <span style={{ color: agent.color }}>
                                {agent.name}
                              </span>
                            )}
                            <span>{entry.source}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className={`text-sm font-mono ${isIncome ? "text-[#22c55e]" : "text-[#ef4444]"}`}>
                            {isIncome ? "+" : "-"}${Math.abs(entry.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </div>
                          <div className="text-[9px] text-[var(--color-hive-muted)]">
                            {new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  sub?: string;
}) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span style={{ color }} className="shrink-0">{icon}</span>
        <span className="text-[10px] uppercase tracking-wider text-[var(--color-hive-muted)]">{label}</span>
      </div>
      <div className="text-xl md:text-2xl font-bold font-mono" style={{ color }}>{value}</div>
      {sub && <div className="text-[10px] text-[var(--color-hive-muted)] mt-1">{sub}</div>}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { AGENT_MAP } from "@/lib/agents/definitions";
import {
  ArrowLeft, Search, Brain, Database, TrendingUp,
  Copy, Check, FileText, BarChart3,
} from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";

interface TaskRow {
  id: string;
  agent_id: string;
  title: string;
  status: string;
  output: { result?: string; images?: string[] } | null;
  created_at: string;
}

// Group research tasks by opportunity/topic
interface ResearchReport {
  id: string;
  topic: string;
  tasks: TaskRow[];
  createdAt: string;
}

function groupIntoReports(tasks: TaskRow[]): ResearchReport[] {
  const researchAgents = new Set(["scout", "sage", "nexus"]);
  const filtered = tasks.filter((t) => researchAgents.has(t.agent_id));

  const groups = new Map<string, TaskRow[]>();
  for (const task of filtered) {
    const match = task.title.match(/(?:Market scan|Deep analysis|Data report|Strategy brief):\s*(.+)/i);
    const key = match?.[1]?.trim() || task.title;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(task);
  }

  const reports: ResearchReport[] = [];
  for (const [topic, groupTasks] of groups) {
    reports.push({
      id: groupTasks[0].id,
      topic,
      tasks: groupTasks,
      createdAt: groupTasks[0].created_at,
    });
  }

  return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

const AGENT_ICONS: Record<string, React.ReactNode> = {
  scout: <Search size={12} />,
  sage: <Brain size={12} />,
  nexus: <Database size={12} />,
};

export default function ResearchPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResearchTasks() {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("status", "completed")
        .in("agent_id", ["scout", "sage", "nexus"])
        .order("created_at", { ascending: false })
        .limit(100);

      if (data) setTasks(data as TaskRow[]);
    }

    fetchResearchTasks();
    const interval = setInterval(fetchResearchTasks, 15000);

    const channel = supabase
      .channel("research-page")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => fetchResearchTasks())
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const reports = groupIntoReports(tasks);

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Also show business tasks
  const [bizTasks, setBizTasks] = useState<TaskRow[]>([]);
  useEffect(() => {
    async function fetchBizTasks() {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("status", "completed")
        .in("agent_id", ["hunter", "forge", "ledger"])
        .order("created_at", { ascending: false })
        .limit(50);

      if (data) setBizTasks(data as TaskRow[]);
    }
    fetchBizTasks();
    const interval = setInterval(fetchBizTasks, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)]">
      <div className="max-w-5xl mx-auto p-4 md:p-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
          >
            <ArrowLeft size={14} /> Dashboard
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-4 text-[10px] text-[var(--color-hive-muted)]">
            <span className="flex items-center gap-1">
              <BarChart3 size={12} className="text-[#22c55e]" />
              {reports.length} reports
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp size={12} className="text-[#f97316]" />
              {bizTasks.length} business intel
            </span>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold mb-2">Research & Intelligence</h1>
        <p className="text-sm text-[var(--color-hive-muted)] mb-8">
          Market analysis, competitive research, and business intelligence — powered by Scout, Sage & Nexus
        </p>

        {/* ── RESEARCH REPORTS ────────────────────────────── */}
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
          <Search size={14} className="text-[#22c55e]" /> Market Research
        </h2>

        {reports.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center mb-8">
            <Search size={24} className="text-[var(--color-hive-muted)] mx-auto mb-3" />
            <p className="text-sm text-[var(--color-hive-muted)]">
              No research reports yet. Start the Research team from the dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-4 mb-10">
            {reports.map((report) => (
              <div key={report.id} className="glass rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
                  className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors"
                >
                  <TrendingUp size={16} className="text-[#22c55e] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{report.topic}</h3>
                    <p className="text-[10px] text-[var(--color-hive-muted)] mt-0.5">
                      {report.tasks.length} analyses &middot;{" "}
                      {new Date(report.createdAt).toLocaleDateString("en-US", {
                        month: "short", day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {report.tasks.map((t) => {
                      const agent = AGENT_MAP[t.agent_id];
                      return (
                        <span
                          key={t.id}
                          className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded"
                          style={{ color: agent?.color, backgroundColor: `${agent?.color}15` }}
                        >
                          {AGENT_ICONS[t.agent_id]} {agent?.name}
                        </span>
                      );
                    })}
                  </div>
                </button>

                {expandedReport === report.id && (
                  <div className="border-t border-[var(--color-hive-border)] divide-y divide-[var(--color-hive-border)]">
                    {report.tasks.map((task) => {
                      const agent = AGENT_MAP[task.agent_id];
                      return (
                        <div key={task.id} className="px-5 py-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                                style={{ color: agent?.color, backgroundColor: `${agent?.color}15` }}
                              >
                                {AGENT_ICONS[task.agent_id]} {agent?.name}
                              </span>
                              <span className="text-xs text-[var(--color-hive-muted)]">{task.title}</span>
                            </div>
                            <button
                              onClick={() => copyText(task.id, task.output?.result ?? "")}
                              className="flex items-center gap-1 text-[10px] text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
                            >
                              {copiedId === task.id ? (
                                <><Check size={10} className="text-[#22c55e]" /> Copied</>
                              ) : (
                                <><Copy size={10} /> Copy</>
                              )}
                            </button>
                          </div>
                          <div className="bg-[var(--color-hive-surface-2)] rounded-lg p-4 max-h-[300px] overflow-y-auto">
                            <pre className="text-[13px] whitespace-pre-wrap leading-relaxed opacity-90 font-sans">
                              {task.output?.result ?? "No output"}
                            </pre>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── BUSINESS INTELLIGENCE ──────────────────────── */}
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-hive-muted)] mb-4 flex items-center gap-2">
          <TrendingUp size={14} className="text-[#f97316]" /> Business Intelligence
        </h2>

        {bizTasks.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center">
            <FileText size={24} className="text-[var(--color-hive-muted)] mx-auto mb-3" />
            <p className="text-sm text-[var(--color-hive-muted)]">
              No business intel yet. Start the Business team from the dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {bizTasks.map((task) => {
              const agent = AGENT_MAP[task.agent_id];
              return (
                <div key={task.id} className="glass rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                      style={{ color: agent?.color, backgroundColor: `${agent?.color}15` }}
                    >
                      {agent?.name}
                    </span>
                    <span className="text-xs font-medium">{task.title}</span>
                    <span className="text-[10px] text-[var(--color-hive-muted)] ml-auto">
                      {new Date(task.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <div className="bg-[var(--color-hive-surface-2)] rounded-lg p-3 max-h-[200px] overflow-y-auto">
                    <pre className="text-[12px] whitespace-pre-wrap leading-relaxed opacity-90 font-sans">
                      {(task.output?.result ?? "").slice(0, 500)}
                      {(task.output?.result ?? "").length > 500 ? "..." : ""}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRealtimeAgents } from "@/lib/hooks/useRealtimeAgents";
import Link from "next/link";
export const dynamic = "force-dynamic";

// ── Division config ────────────────────────────────────────────────────────

const DIVISIONS = [
  {
    id: "research",
    name: "Research Division",
    icon: "🔬",
    color: "#22c55e",
    borderColor: "border-green-500/40",
    bgColor: "bg-green-500/10",
    textColor: "text-green-400",
    agents: ["scout", "sage", "nexus"],
    mission: "Market intelligence & trend discovery",
    autopilotDiv: "research",
  },
  {
    id: "content",
    name: "Content Division",
    icon: "✍️",
    color: "#3b82f6",
    borderColor: "border-blue-500/40",
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-400",
    agents: ["quill", "pixel", "buzz", "canvas", "reel"],
    mission: "Content creation & social publishing",
    autopilotDiv: "content",
  },
  {
    id: "dev",
    name: "Dev Division",
    icon: "⚙️",
    color: "#facc15",
    borderColor: "border-yellow-500/40",
    bgColor: "bg-yellow-500/10",
    textColor: "text-yellow-400",
    agents: ["spark", "flux", "minion", "lint", "probe", "xalt", "cipher"],
    mission: "Product building, security & deployment",
    autopilotDiv: "dev",
  },
  {
    id: "business",
    name: "Business Division",
    icon: "💼",
    color: "#f97316",
    borderColor: "border-orange-500/40",
    bgColor: "bg-orange-500/10",
    textColor: "text-orange-400",
    agents: ["hunter", "forge", "ledger", "aide"],
    mission: "Revenue generation & client acquisition",
    autopilotDiv: "business",
  },
  {
    id: "intelligence",
    name: "Intelligence Division",
    icon: "🕵️",
    color: "#22d3ee",
    borderColor: "border-cyan-500/40",
    bgColor: "bg-cyan-500/10",
    textColor: "text-cyan-400",
    agents: ["rival", "echo", "phantom", "oracle", "herald"],
    mission: "Competitive intel, OSINT & PR",
    autopilotDiv: "intelligence",
  },
  {
    id: "growth",
    name: "Growth Division",
    icon: "📈",
    color: "#a78bfa",
    borderColor: "border-purple-500/40",
    bgColor: "bg-purple-500/10",
    textColor: "text-purple-400",
    agents: ["pulse", "orbit", "vibe", "rank"],
    mission: "SEO, growth loops & community",
    autopilotDiv: "growth",
  },
];

const OPS_AGENTS = ["hivemind", "sentinel", "tempo"];

// ── Shared types ───────────────────────────────────────────────────────────

interface LiveAgent {
  name: string;
  role: string;
  status: string;
  tasksCompleted: number;
  color: string;
}

// ── Status dot ─────────────────────────────────────────────────────────────

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    working:   "#22c55e",
    thinking:  "#a78bfa",
    idle:      "#3f3f46",
    error:     "#ef4444",
    completed: "#3b82f6",
  };
  const glow = status === "working" || status === "thinking";
  return (
    <span
      className="w-2 h-2 rounded-full flex-shrink-0 inline-block"
      style={{
        background: colors[status] ?? "#3f3f46",
        boxShadow: glow ? `0 0 6px ${colors[status]}` : "none",
      }}
    />
  );
}

// ── Agent card ─────────────────────────────────────────────────────────────

function AgentCard({ agentId, liveAgent }: { agentId: string; liveAgent?: LiveAgent }) {
  const status = liveAgent?.status ?? "idle";
  const name   = liveAgent?.name ?? agentId;
  const role   = liveAgent?.role ?? "";
  const done   = liveAgent?.tasksCompleted ?? 0;
  const color  = liveAgent?.color ?? "#a1a1aa";
  const active = status === "working" || status === "thinking";

  return (
    <div
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] transition-all duration-300"
      style={{ borderColor: active ? color + "66" : undefined }}
    >
      <StatusDot status={status} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold truncate" style={{ color }}>{name}</p>
        <p className="text-[9px] text-[var(--color-hive-muted)] truncate">{role}</p>
      </div>
      <span className="text-[9px] text-[var(--color-hive-muted)] tabular-nums flex-shrink-0">{done}</span>
    </div>
  );
}

// ── Division card ──────────────────────────────────────────────────────────

function DivisionCard({
  div,
  agentMap,
  onAutopilot,
  running,
}: {
  div: typeof DIVISIONS[0];
  agentMap: Map<string, LiveAgent>;
  onAutopilot: (d: string) => void;
  running: string | null;
}) {
  const activeCount = div.agents.filter((id) => {
    const s = agentMap.get(id)?.status;
    return s === "working" || s === "thinking";
  }).length;

  const totalDone = div.agents.reduce((acc, id) => acc + (agentMap.get(id)?.tasksCompleted ?? 0), 0);

  return (
    <div className={`glass rounded-2xl p-4 border ${div.borderColor} flex flex-col gap-3`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-base">{div.icon}</span>
            <h3 className="font-bold text-sm" style={{ color: div.color }}>{div.name}</h3>
          </div>
          <p className="text-[10px] text-[var(--color-hive-muted)]">{div.mission}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className={`text-[9px] px-2 py-0.5 rounded-full ${div.bgColor} ${div.textColor} font-medium`}>
            {div.agents.length} agents
          </div>
          {activeCount > 0 && (
            <div className="text-[9px] text-green-400">{activeCount} active</div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { value: div.agents.length, label: "Agents", color: div.color },
          { value: activeCount, label: "Active", color: "#22c55e" },
          { value: totalDone, label: "Done", color: "#3b82f6" },
        ].map((s) => (
          <div key={s.label} className="bg-[var(--color-hive-surface)] rounded-lg py-1.5">
            <p className="text-sm font-bold tabular-nums" style={{ color: s.color }}>{s.value}</p>
            <p className="text-[8px] text-[var(--color-hive-muted)] uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Agent list */}
      <div className="flex flex-col gap-1.5">
        {div.agents.map((id) => (
          <AgentCard key={id} agentId={id} liveAgent={agentMap.get(id)} />
        ))}
      </div>

      {/* Activate button */}
      <button
        onClick={() => onAutopilot(div.autopilotDiv)}
        disabled={running === div.autopilotDiv}
        className={`mt-1 w-full py-2 rounded-xl text-xs font-semibold transition-all ${div.bgColor} border ${div.borderColor} ${div.textColor} disabled:opacity-40 hover:opacity-80`}
      >
        {running === div.autopilotDiv ? "Running…" : `⚡ Activate ${div.name}`}
      </button>
    </div>
  );
}

// ── Hivemind CEO banner ────────────────────────────────────────────────────

function HivemindBanner({
  agentMap,
  onRunAll,
  running,
}: {
  agentMap: Map<string, LiveAgent>;
  onRunAll: () => void;
  running: boolean;
}) {
  const hivemind     = agentMap.get("hivemind");
  const totalActive  = [...agentMap.values()].filter((a) => a.status === "working" || a.status === "thinking").length;
  const totalDone    = [...agentMap.values()].reduce((acc, a) => acc + a.tasksCompleted, 0);
  const totalAgents  = agentMap.size || 33;

  return (
    <div className="glass rounded-2xl p-5 border border-white/20 mb-4 animate-[fade-in_0.5s_ease-out]">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl">
            👑
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base text-white">Hivemind</h2>
              <StatusDot status={hivemind?.status ?? "idle"} />
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 uppercase tracking-widest">CEO</span>
            </div>
            <p className="text-xs text-[var(--color-hive-muted)]">Supreme Orchestrator — coordinates all 6 divisions</p>
          </div>
        </div>

        <div className="flex gap-5 ml-auto flex-wrap">
          {[
            { value: totalAgents, label: "Agents",    color: "#ffffff" },
            { value: 6,           label: "Divisions", color: "#a78bfa" },
            { value: totalActive, label: "Active",    color: "#22c55e" },
            { value: totalDone,   label: "Tasks Done", color: "#3b82f6" },
          ].map((s) => (
            <div key={s.label} className="text-center min-w-[52px]">
              <p className="text-xl font-bold tabular-nums" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[9px] text-[var(--color-hive-muted)] uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onRunAll}
          disabled={running}
          className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-bold disabled:opacity-40 hover:bg-white/15 transition-all"
        >
          {running ? "🔄 Coordinating all divisions…" : "⚡ Supreme Autopilot — All 6 Divisions"}
        </button>
      </div>

      <div className="mt-4 flex items-center">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <span className="text-[9px] text-white/30 px-3 uppercase tracking-widest">commands 6 divisions · 33 agents</span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>
    </div>
  );
}

// ── Ops sidebar ────────────────────────────────────────────────────────────

function OpsSidebar({ agentMap }: { agentMap: Map<string, LiveAgent> }) {
  return (
    <div className="glass rounded-2xl p-4 border border-[var(--color-hive-border)] flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">⚙️</span>
        <h3 className="font-bold text-xs text-[var(--color-hive-muted)] uppercase tracking-wider">Operations</h3>
      </div>
      {OPS_AGENTS.map((id) => (
        <AgentCard key={id} agentId={id} liveAgent={agentMap.get(id)} />
      ))}
      <div className="mt-2 p-3 bg-[var(--color-hive-surface)] rounded-xl">
        <p className="text-[10px] text-[var(--color-hive-muted)] leading-relaxed">
          <strong className="text-white/60">Sentinel</strong> monitors uptime ·{" "}
          <strong className="text-white/60">Tempo</strong> schedules tasks ·{" "}
          <strong className="text-white/60">Hivemind</strong> orchestrates all
        </p>
      </div>

      {/* Quick links */}
      <div className="flex flex-col gap-1.5 mt-1">
        {[
          { href: "/intelligence", label: "🕵️ Intelligence Hub" },
          { href: "/power",        label: "⚡ Command Center" },
          { href: "/research",     label: "🔬 Research" },
          { href: "/revenue",      label: "💰 Revenue" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-xs px-3 py-2 rounded-lg bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] hover:border-[var(--color-hive-accent)] transition-colors"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

// ── Status legend ──────────────────────────────────────────────────────────

function Legend() {
  return (
    <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-4 flex-wrap mb-4">
      <span className="text-[9px] text-[var(--color-hive-muted)] uppercase tracking-widest">Status</span>
      {[
        { color: "#22c55e", label: "Working", glow: true },
        { color: "#a78bfa", label: "Thinking", glow: true },
        { color: "#3b82f6", label: "Completed" },
        { color: "#3f3f46", label: "Idle" },
        { color: "#ef4444", label: "Error" },
      ].map((s) => (
        <div key={s.label} className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: s.color, boxShadow: s.glow ? `0 0 6px ${s.color}` : "none" }}
          />
          <span className="text-[10px] text-[var(--color-hive-muted)]">{s.label}</span>
        </div>
      ))}
      <span className="ml-auto text-[9px] text-[var(--color-hive-muted)]">rightmost number = tasks completed</span>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function CompanyPage() {
  const { agents } = useRealtimeAgents();
  const [runningDiv, setRunningDiv] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);

  const agentMap = new Map<string, LiveAgent>(
    agents.map((a) => [
      a.id,
      { name: a.name, role: a.role, status: a.status, tasksCompleted: a.tasksCompleted, color: a.color },
    ])
  );

  async function runDivision(div: string) {
    setRunningDiv(div);
    try {
      await fetch("/api/engine/master-autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division: div, topic: "AI automation and autonomous company operations" }),
      });
    } finally {
      setTimeout(() => setRunningDiv(null), 3000);
    }
  }

  async function runAll() {
    setRunningAll(true);
    try {
      await fetch("/api/engine/master-autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division: "all", topic: "AI automation and autonomous company operations" }),
      });
    } finally {
      setTimeout(() => setRunningAll(false), 5000);
    }
  }

  return (
    <div className="min-h-screen p-3 md:p-5 lg:p-6 max-w-[1440px] mx-auto">

      {/* Top bar */}
      <header className="glass rounded-2xl px-5 py-3.5 mb-4 animate-[fade-in_0.5s_ease-out]">
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/" className="text-[var(--color-hive-muted)] hover:text-white text-sm transition-colors">← Hive</Link>
          <span className="text-[var(--color-hive-border)]">│</span>
          <h1 className="text-lg font-bold tracking-tight">Company Hierarchy</h1>
          <span className="text-[10px] text-[var(--color-hive-muted)]">The Hive — Autonomous AI Company</span>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/intelligence" className="text-xs px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-colors">
              Intel
            </Link>
            <Link href="/power" className="text-xs px-3 py-1 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 transition-colors">
              ⚡ Power
            </Link>
          </div>
        </div>
      </header>

      {/* CEO Hivemind banner */}
      <HivemindBanner agentMap={agentMap} onRunAll={runAll} running={runningAll} />

      <Legend />

      {/* 6 divisions + ops sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {DIVISIONS.map((div) => (
            <DivisionCard
              key={div.id}
              div={div}
              agentMap={agentMap}
              onAutopilot={runDivision}
              running={runningDiv}
            />
          ))}
        </div>
        <OpsSidebar agentMap={agentMap} />
      </div>

      {/* Footer */}
      <div className="mt-6 glass rounded-xl px-5 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs font-semibold">The Hive — Autonomous AI Company</p>
          <p className="text-[10px] text-[var(--color-hive-muted)] mt-0.5">
            {agents.length || 33} agents · 6 divisions · Running 24/7 · Near-zero operating cost
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/" className="text-[10px] text-[var(--color-hive-muted)] hover:text-white transition-colors">Dashboard</Link>
          <Link href="/api/engine/master-autopilot" target="_blank" className="text-[10px] text-[var(--color-hive-muted)] hover:text-white transition-colors">API ↗</Link>
        </div>
      </div>
    </div>
  );
}

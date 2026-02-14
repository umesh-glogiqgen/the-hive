"use client";

import { LiveBadge } from "./LiveBadge";
import { AgentGrid } from "./AgentGrid";
import { SignalFeed } from "./SignalFeed";
import { TaskInput } from "./TaskInput";
import { StopButton } from "./StopButton";
import { AutopilotToggle } from "./AutopilotToggle";
import { TaskHistory } from "./TaskHistory";
import { ContentOverview } from "./ContentOverview";
import { useRealtimeAgents } from "@/lib/hooks/useRealtimeAgents";
import { useRealtimeSignals } from "@/lib/hooks/useRealtimeSignals";
import { useState } from "react";
import Link from "next/link";

export function Dashboard() {
  const { agents } = useRealtimeAgents();
  const { signals } = useRealtimeSignals();
  const [allStopped, setAllStopped] = useState(false);

  const totalTasks = agents.reduce((sum, a) => sum + a.tasksCompleted, 0);
  const activeCount = agents.filter(
    (a) => a.status === "working" || a.status === "thinking"
  ).length;

  return (
    <div className="min-h-screen p-3 md:p-5 lg:p-6 max-w-[1440px] mx-auto">

      {/* ━━━ TOP BAR ━━━ */}
      <header className="glass rounded-2xl px-5 py-3.5 mb-4 animate-[fade-in_0.5s_ease-out]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <h1 className="text-lg md:text-xl font-bold tracking-tight">The Hive</h1>
            <LiveBadge />
          </div>

          <div className="hidden md:flex items-center gap-5">
            <Stat value={agents.length} label="Agents" />
            <Sep />
            <Stat value={activeCount} label="Active" color="#22c55e" />
            <Sep />
            <Stat value={signals.length} label="Signals" color="#a78bfa" />
            <Sep />
            <Stat value={totalTasks} label="Done" color="#3b82f6" />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/content"
              className="text-[10px] font-medium px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              Content
            </Link>
            <Link
              href="/gallery"
              className="text-[10px] font-medium px-3 py-1.5 rounded-lg bg-[#facc15]/5 border border-[#facc15]/20 hover:bg-[#facc15]/10 text-[#facc15] transition-colors"
            >
              Gallery
            </Link>
            <Link
              href="/deployments"
              className="text-[10px] font-medium px-3 py-1.5 rounded-lg bg-[#8b5cf6]/5 border border-[#8b5cf6]/20 hover:bg-[#8b5cf6]/10 text-[#8b5cf6] transition-colors"
            >
              Deployments
            </Link>
            <Link
              href="/research"
              className="text-[10px] font-medium px-3 py-1.5 rounded-lg bg-[#22c55e]/5 border border-[#22c55e]/20 hover:bg-[#22c55e]/10 text-[#22c55e] transition-colors"
            >
              Research
            </Link>
            <Link
              href="/revenue"
              className="text-[10px] font-medium px-3 py-1.5 rounded-lg bg-[#f97316]/5 border border-[#f97316]/20 hover:bg-[#f97316]/10 text-[#f97316] transition-colors"
            >
              Revenue
            </Link>
            <StopButton
              allStopped={allStopped}
              onStop={() => { setAllStopped(true); window.dispatchEvent(new CustomEvent("hive-stop-all")); }}
              onStart={() => { setAllStopped(false); window.dispatchEvent(new CustomEvent("hive-start-all")); }}
            />
          </div>
        </div>
      </header>

      {/* ━━━ CONTROLS ROW: Teams + Task Input ━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-3 mb-4">
        <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-3">
          <span className="text-[9px] text-[var(--color-hive-muted)] uppercase tracking-[0.15em] font-semibold shrink-0">
            Teams
          </span>
          <div className="w-px h-4 bg-[var(--color-hive-border)]" />
          <AutopilotToggle />
        </div>
        <TaskInput />
      </div>

      {/* ━━━ MAIN: Task Output (hero) + Signal Feed (sidebar) ━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 mb-4">
        <TaskHistory />
        <SignalFeed signals={signals} />
      </div>

      {/* ━━━ CONTENT TEAM OVERVIEW ━━━ */}
      <div className="mb-4">
        <ContentOverview />
      </div>

      {/* ━━━ AGENTS OVERVIEW ━━━ */}
      <AgentGrid agents={agents} />
    </div>
  );
}

function Stat({ value, label, color = "#a1a1aa" }: { value: number; label: string; color?: string }) {
  return (
    <div className="text-center min-w-[48px]">
      <p className="text-base font-bold tabular-nums leading-none" style={{ color }}>{value}</p>
      <p className="text-[9px] text-[var(--color-hive-muted)] uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  );
}

function Sep() {
  return <div className="w-px h-7 bg-[var(--color-hive-border)]" />;
}

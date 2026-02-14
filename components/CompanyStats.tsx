"use client";

import { Bot, Activity, Radio, CheckCircle } from "lucide-react";
import type { Agent, Signal } from "@/lib/agents/types";

interface CompanyStatsProps {
  agents: Agent[];
  signals: Signal[];
}

const stats = [
  { key: "agents", label: "Agents", icon: Bot, color: "#e5e5e5" },
  { key: "active", label: "Active", icon: Activity, color: "#22c55e" },
  { key: "signals", label: "Signals", icon: Radio, color: "#a855f7" },
  { key: "tasks", label: "Tasks Done", icon: CheckCircle, color: "#3b82f6" },
] as const;

export function CompanyStats({ agents, signals }: CompanyStatsProps) {
  const values = {
    agents: agents.length,
    active: agents.filter((a) => a.status === "working" || a.status === "thinking").length,
    signals: signals.length,
    tasks: agents.reduce((sum, a) => sum + a.tasksCompleted, 0),
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="glass rounded-xl p-4 animate-[slide-up_0.4s_ease-out]"
        >
          <div className="flex items-center gap-2 mb-2">
            <stat.icon size={16} style={{ color: stat.color }} />
            <span className="text-xs text-[var(--color-hive-muted)] uppercase tracking-wider">
              {stat.label}
            </span>
          </div>
          <p className="text-2xl font-bold tabular-nums" style={{ color: stat.color }}>
            {values[stat.key]}
          </p>
        </div>
      ))}
    </div>
  );
}

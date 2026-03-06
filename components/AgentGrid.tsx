"use client";

import type { Agent, AgentTeam } from "@/lib/agents/types";
import { TEAM_LABELS, TEAM_ORDER } from "@/lib/agents/types";
import { Users } from "lucide-react";

interface AgentGridProps {
  agents: Agent[];
}

const TEAM_COLORS: Record<AgentTeam, string> = {
  content:      "#ec4899",
  dev:          "#facc15",
  research:     "#22c55e",
  business:     "#f97316",
  ops:          "#6366f1",
  growth:       "#f43f5e",
  intelligence: "#64748b",
  founders:     "#a855f7",
};

export function AgentGrid({ agents }: AgentGridProps) {
  const grouped = TEAM_ORDER.map((team) => ({
    team,
    label: TEAM_LABELS[team],
    color: TEAM_COLORS[team],
    agents: agents.filter((a) => a.team === team),
  }));

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Users size={14} className="text-[var(--color-hive-muted)]" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-hive-muted)]">
          All Agents
        </h2>
        <span className="text-[10px] font-mono text-[var(--color-hive-muted)] ml-auto">
          {agents.filter((a) => a.status === "working" || a.status === "thinking").length} active / {agents.length} total
        </span>
      </div>

      <div className="glass rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          {grouped.map(({ team, label, color, agents: teamAgents }) => (
            <div key={team}>
              {/* Team header */}
              <div className="flex items-center gap-1.5 mb-2">
                <div
                  className="w-2 h-2 rounded-sm"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color }}>
                  {label}
                </span>
              </div>

              {/* Agent pills */}
              <div className="space-y-1">
                {teamAgents.map((agent) => {
                  const isActive = agent.status === "working" || agent.status === "thinking";
                  return (
                    <div
                      key={agent.id}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-300 ${
                        isActive
                          ? `bg-[var(--color-hive-surface-2)] glow-${agent.id}`
                          : "hover:bg-[var(--color-hive-surface-2)]"
                      }`}
                    >
                      {/* Status dot */}
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: isActive ? agent.color : "#3f3f46",
                          animation: isActive ? "pulse-glow 2s ease-in-out infinite" : "none",
                        }}
                      />
                      {/* Name */}
                      <span
                        className="text-[11px] font-medium truncate"
                        style={{ color: isActive ? agent.color : "#a1a1aa" }}
                      >
                        {agent.name}
                      </span>
                      {/* Task count */}
                      {agent.tasksCompleted > 0 && (
                        <span className="text-[9px] font-mono text-[var(--color-hive-muted)] ml-auto">
                          {agent.tasksCompleted}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  Hammer, Brain, Search, Pen, Rocket, Video, Share2, Palette,
  Radar, ShieldCheck, FlaskConical, Database, Handshake, Receipt,
  Crown, Eye, Layout, Zap, Target, Clock,
} from "lucide-react";
import type { Agent } from "@/lib/agents/types";

const ICONS = {
  Hammer, Brain, Search, Pen, Rocket, Video, Share2, Palette,
  Radar, ShieldCheck, FlaskConical, Database, Handshake, Receipt,
  Crown, Eye, Layout, Zap, Target, Clock,
} as const;

const STATUS_LABELS: Record<string, string> = {
  idle: "Idle",
  working: "Working",
  thinking: "Thinking",
  blocked: "Blocked",
};

interface AgentCardProps {
  agent: Agent;
  compact?: boolean;
}

export function AgentCard({ agent, compact }: AgentCardProps) {
  const Icon = ICONS[agent.icon as keyof typeof ICONS] ?? Hammer;
  const isActive = agent.status === "working" || agent.status === "thinking";
  const glowClass = isActive ? `glow-${agent.id}` : "";

  if (compact) {
    return (
      <div
        className={`glass rounded-lg p-3 transition-all duration-500 ${glowClass}`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${agent.color}15` }}
          >
            <Icon size={15} style={{ color: agent.color }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-xs">{agent.name}</h3>
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: isActive ? agent.color : "#525252",
                  animation: isActive ? "pulse-glow 2s ease-in-out infinite" : "none",
                }}
              />
              <span className="text-[10px] ml-auto font-mono" style={{ color: "#525252" }}>
                {agent.tasksCompleted}
              </span>
            </div>
            <p className="text-[10px] text-[var(--color-hive-muted)] truncate">{agent.role}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`glass rounded-xl p-4 transition-all duration-500 ${glowClass}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${agent.color}15` }}
          >
            <Icon size={18} style={{ color: agent.color }} />
          </div>
          <div>
            <h3 className="font-semibold text-sm">{agent.name}</h3>
            <p className="text-xs text-[var(--color-hive-muted)]">{agent.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: isActive ? agent.color : "#525252",
              animation: isActive ? "pulse-glow 2s ease-in-out infinite" : "none",
            }}
          />
          <span
            className="text-xs font-medium"
            style={{ color: isActive ? agent.color : "#737373" }}
          >
            {STATUS_LABELS[agent.status]}
          </span>
        </div>
      </div>
      <p className="text-xs text-[var(--color-hive-muted)]">{agent.description}</p>
      <div className="mt-3 pt-3 border-t border-white/5">
        <span className="text-xs text-[var(--color-hive-muted)]">
          <span className="font-mono font-medium text-[var(--color-hive-text)]">
            {agent.tasksCompleted}
          </span>{" "}
          tasks completed
        </span>
      </div>
    </div>
  );
}

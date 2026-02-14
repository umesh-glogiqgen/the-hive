"use client";

import { AGENT_MAP } from "@/lib/agents/definitions";
import type { Signal } from "@/lib/agents/types";

const TYPE_LABELS: Record<string, string> = {
  started: "started",
  completed: "completed",
  found: "found",
  published: "published",
  error: "error",
  thinking: "thinking",
};

interface SignalItemProps {
  signal: Signal;
}

export function SignalItem({ signal }: SignalItemProps) {
  const agent = AGENT_MAP[signal.agentId];
  if (!agent) return null;

  const timeAgo = getTimeAgo(signal.createdAt);

  return (
    <div
      className="flex gap-3 p-3 rounded-lg hover:bg-white/[0.02] transition-colors animate-[signal-in_0.3s_ease-out]"
    >
      <div
        className="w-1 rounded-full shrink-0 mt-1"
        style={{ backgroundColor: agent.color, height: 32 }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-semibold" style={{ color: agent.color }}>
            {agent.name}
          </span>
          <span className="text-xs text-[var(--color-hive-muted)]">
            {TYPE_LABELS[signal.type]}
          </span>
          <span className="text-xs text-[var(--color-hive-muted)] ml-auto shrink-0">
            {timeAgo}
          </span>
        </div>
        <p className="text-sm text-[var(--color-hive-text)] leading-snug truncate">
          {signal.message}
        </p>
      </div>
    </div>
  );
}

function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

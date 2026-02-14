"use client";

import { useRef } from "react";
import { AGENT_MAP } from "@/lib/agents/definitions";
import type { Signal } from "@/lib/agents/types";
import { Radio } from "lucide-react";

interface SignalFeedProps {
  signals: Signal[];
}

const TYPE_STYLE: Record<string, { color: string; label: string }> = {
  started: { color: "#3b82f6", label: "started" },
  completed: { color: "#22c55e", label: "done" },
  found: { color: "#a78bfa", label: "found" },
  published: { color: "#06b6d4", label: "published" },
  error: { color: "#ef4444", label: "error" },
  thinking: { color: "#f59e0b", label: "thinking" },
};

export function SignalFeed({ signals }: SignalFeedProps) {
  const feedRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-0">
      <div className="flex items-center gap-2 mb-3">
        <Radio size={14} className="text-[var(--color-hive-muted)]" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-hive-muted)]">
          Activity Log
        </h2>
        {signals.length > 0 && (
          <span className="text-[10px] font-mono text-[var(--color-hive-muted)] ml-auto">
            {signals.length}
          </span>
        )}
      </div>

      <div ref={feedRef} className="glass rounded-xl overflow-hidden">
        <div className="max-h-[600px] overflow-y-auto">
          {signals.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs text-[var(--color-hive-muted)]">
                Waiting for activity...
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-hive-border)]">
              {signals.map((signal) => {
                const agent = AGENT_MAP[signal.agentId];
                if (!agent) return null;
                const style = TYPE_STYLE[signal.type] ?? TYPE_STYLE.started;

                return (
                  <div
                    key={signal.id}
                    className="px-4 py-2.5 hover:bg-[var(--color-hive-surface-2)] transition-colors animate-[signal-in_0.3s_ease-out]"
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <div
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: agent.color }}
                      />
                      <span className="text-[11px] font-semibold" style={{ color: agent.color }}>
                        {agent.name}
                      </span>
                      <span
                        className="text-[10px] font-medium px-1.5 py-px rounded"
                        style={{ color: style.color, backgroundColor: `${style.color}15` }}
                      >
                        {style.label}
                      </span>
                      <span className="text-[10px] text-[var(--color-hive-muted)] ml-auto font-mono">
                        {getTimeAgo(signal.createdAt)}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--color-hive-text)] leading-snug opacity-80 pl-3.5 truncate">
                      {signal.message}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

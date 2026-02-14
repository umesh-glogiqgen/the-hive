"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { AGENT_MAP } from "@/lib/agents/definitions";
import {
  ChevronDown, ChevronUp, CheckCircle2, Loader2, XCircle, Clock,
  FileText, Copy, Check, Image as ImageIcon, ExternalLink, Send,
} from "lucide-react";

interface PostResult {
  platform: string;
  success: boolean;
  postUrl?: string;
  error?: string;
  draft?: boolean;
}

interface TaskRow {
  id: string;
  agent_id: string;
  title: string;
  status: string;
  output: { result?: string; error?: string; images?: string[]; videos?: string[]; posts?: PostResult[] } | null;
  created_at: string;
  completed_at: string | null;
}

const STATUS_CONFIG = {
  completed: { icon: CheckCircle2, color: "#22c55e", label: "Completed", bg: "rgba(34,197,94,0.08)" },
  in_progress: { icon: Loader2, color: "#f59e0b", label: "Working...", bg: "rgba(245,158,11,0.08)" },
  failed: { icon: XCircle, color: "#ef4444", label: "Failed", bg: "rgba(239,68,68,0.08)" },
  queued: { icon: Clock, color: "#71717a", label: "Queued", bg: "rgba(113,113,122,0.08)" },
} as const;

export function TaskHistory() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTasks() {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (data) setTasks(data as TaskRow[]);
    }

    fetchTasks();
    const interval = setInterval(fetchTasks, 8000);

    const channel = supabase
      .channel("tasks-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => fetchTasks())
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const copyOutput = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Auto-expand first completed task
  useEffect(() => {
    if (expandedId === null && tasks.length > 0) {
      const firstCompleted = tasks.find((t) => t.status === "completed" && t.output?.result);
      if (firstCompleted) setExpandedId(firstCompleted.id);
    }
  }, [tasks, expandedId]);

  return (
    <div className="min-h-0">
      <div className="flex items-center gap-2 mb-3">
        <FileText size={14} className="text-[var(--color-hive-muted)]" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-hive-muted)]">
          Task Output
        </h2>
        {tasks.filter((t) => t.status === "completed").length > 0 && (
          <span className="text-[10px] font-mono text-[#22c55e] ml-auto">
            {tasks.filter((t) => t.status === "completed").length} completed
          </span>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-[var(--color-hive-surface-2)] flex items-center justify-center mx-auto mb-3">
            <Clock size={20} className="text-[var(--color-hive-muted)]" />
          </div>
          <p className="text-sm text-[var(--color-hive-muted)]">
            Waiting for agents to start working...
          </p>
          <p className="text-xs text-[var(--color-hive-muted)] mt-1 opacity-60">
            Quill will begin writing within 45 seconds
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => {
            const agent = task.agent_id ? AGENT_MAP[task.agent_id] : null;
            const isExpanded = expandedId === task.id;
            const status = task.status as keyof typeof STATUS_CONFIG;
            const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.queued;
            const Icon = config.icon;
            const output = task.output?.result ?? null;
            const error = task.output?.error ?? null;
            const images = task.output?.images ?? [];
            const videos = task.output?.videos ?? [];
            const posts = task.output?.posts ?? [];
            const isWorking = status === "in_progress";

            return (
              <div
                key={task.id}
                className={`glass rounded-xl overflow-hidden transition-all duration-300 ${
                  isWorking && agent ? `glow-${agent.id}` : ""
                }`}
              >
                {/* Task header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : task.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--color-hive-surface-2)] transition-colors"
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: config.bg }}
                  >
                    <Icon
                      size={14}
                      style={{ color: config.color }}
                      className={isWorking ? "animate-spin" : ""}
                    />
                  </div>

                  {agent && (
                    <span
                      className="text-[11px] font-bold uppercase tracking-wider shrink-0"
                      style={{ color: agent.color }}
                    >
                      {agent.name}
                    </span>
                  )}

                  <span className="text-sm text-[var(--color-hive-text)] truncate flex-1">
                    {task.title}
                  </span>

                  <span
                    className="text-[10px] font-medium shrink-0 px-2 py-0.5 rounded-full hidden sm:inline"
                    style={{ color: config.color, backgroundColor: config.bg }}
                  >
                    {config.label}
                  </span>

                  <span className="text-[10px] text-[var(--color-hive-muted)] shrink-0 font-mono">
                    {getTimeAgo(task.created_at)}
                  </span>

                  {(output || error) && (
                    isExpanded
                      ? <ChevronUp size={14} className="text-[var(--color-hive-muted)] shrink-0" />
                      : <ChevronDown size={14} className="text-[var(--color-hive-muted)] shrink-0" />
                  )}
                </button>

                {/* Working indicator */}
                {isWorking && (
                  <div className="px-4 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" style={{ animation: "typing 1.4s ease-in-out infinite" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" style={{ animation: "typing 1.4s ease-in-out 0.2s infinite" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" style={{ animation: "typing 1.4s ease-in-out 0.4s infinite" }} />
                      </div>
                      <span className="text-xs text-[#f59e0b]">
                        {agent?.name} is thinking...
                      </span>
                    </div>
                  </div>
                )}

                {/* Expanded output */}
                {isExpanded && (output || images.length > 0 || videos.length > 0 || posts.length > 0) && (
                  <div className="border-t border-[var(--color-hive-border)]">
                    {/* Social post status */}
                    {posts.length > 0 && (
                      <div className="px-4 py-3 border-b border-[var(--color-hive-border)] bg-[var(--color-hive-surface-2)]">
                        <div className="flex items-center gap-2 mb-2">
                          <Send size={12} className="text-[var(--color-hive-muted)]" />
                          <span className="text-[10px] text-[var(--color-hive-muted)] uppercase tracking-wider">
                            Social Posts
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {posts.map((post, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                              <span className={`w-1.5 h-1.5 rounded-full ${post.success ? "bg-[#22c55e]" : "bg-[#71717a]"}`} />
                              <span className="capitalize text-[var(--color-hive-text)]">
                                {post.platform}
                              </span>
                              {post.success && post.postUrl ? (
                                <a
                                  href={post.postUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-[#3b82f6] hover:underline ml-auto"
                                >
                                  View post <ExternalLink size={10} />
                                </a>
                              ) : post.draft ? (
                                <span className="text-[var(--color-hive-muted)] ml-auto">
                                  Draft — keys not configured
                                </span>
                              ) : (
                                <span className="text-red-400 ml-auto truncate max-w-[200px]">
                                  {post.error}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Images */}
                    {images.length > 0 && (
                      <div className="p-4 border-b border-[var(--color-hive-border)]">
                        <div className="flex items-center gap-2 mb-3">
                          <ImageIcon size={12} className="text-[var(--color-hive-muted)]" />
                          <span className="text-[10px] text-[var(--color-hive-muted)] uppercase tracking-wider">
                            Generated Images ({images.length})
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {images.map((url, i) => (
                            <a
                              key={i}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg overflow-hidden border border-[var(--color-hive-border)] hover:border-[var(--color-hive-muted)] transition-colors"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`Generated image ${i + 1} for: ${task.title}`}
                                className="w-full h-auto object-cover"
                                loading="lazy"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Videos */}
                    {videos.length > 0 && (
                      <div className="p-4 border-b border-[var(--color-hive-border)]">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-[10px] text-[#ec4899] uppercase tracking-wider font-bold">
                            Generated Video
                          </span>
                        </div>
                        <div className="space-y-3">
                          {videos.map((url, i) => (
                            <div key={i} className="rounded-lg overflow-hidden border border-[var(--color-hive-border)]">
                              <video
                                src={url}
                                controls
                                className="w-full h-auto"
                                poster={images[0] || undefined}
                              />
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 px-3 py-1.5 bg-[var(--color-hive-surface-2)] text-[9px] text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
                              >
                                <ExternalLink size={8} /> Download video
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Text output */}
                    {output && (
                      <>
                        <div className="flex items-center justify-between px-4 py-2 bg-[var(--color-hive-surface-2)]">
                          <span className="text-[10px] text-[var(--color-hive-muted)] uppercase tracking-wider">
                            Text Output
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); copyOutput(task.id, output); }}
                            className="flex items-center gap-1.5 text-[10px] text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
                          >
                            {copiedId === task.id ? (
                              <><Check size={12} className="text-[#22c55e]" /> Copied</>
                            ) : (
                              <><Copy size={12} /> Copy</>
                            )}
                          </button>
                        </div>
                        <div className="p-4 max-h-[400px] overflow-y-auto">
                          <div className="output-text text-[13px] text-[var(--color-hive-text)] whitespace-pre-wrap leading-relaxed opacity-90">
                            {output}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Error output */}
                {isExpanded && error && !output && (
                  <div className="border-t border-[var(--color-hive-border)] p-4">
                    <p className="text-xs text-red-400 font-mono break-all">{error}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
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

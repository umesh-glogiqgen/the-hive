"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
export const dynamic = "force-dynamic";

// ── Types ──────────────────────────────────────────────────────────────────

interface FreelanceJob {
  id: string;
  platform: string;
  title: string;
  description: string;
  url: string;
  budget: string;
  score: number;
  score_reason: string;
  posted_at: string;
  saved: boolean;
  applied: boolean;
  created_at: string;
}

interface Stats {
  total: number;
  byPlatform: Record<string, number>;
  avgScore: number;
  saved: number;
  applied: number;
}

// ── Platform config ────────────────────────────────────────────────────────

const PLATFORM_COLORS: Record<string, string> = {
  "Freelancer.com": "#0e76a8",
  "Guru.com":       "#00c98d",
  "PeoplePerHour":  "#ff6b35",
  "RemoteOK":       "#27ae60",
  "Arbeitnow":      "#6c5ce7",
};

const PLATFORM_ICONS: Record<string, string> = {
  "Freelancer.com": "💼",
  "Guru.com":       "🧠",
  "PeoplePerHour":  "⏰",
  "RemoteOK":       "🌍",
  "Arbeitnow":      "⚡",
};

const ALL_PLATFORMS = ["Freelancer.com", "Guru.com", "PeoplePerHour", "RemoteOK", "Arbeitnow"];

// ── Score helpers ──────────────────────────────────────────────────────────

function scoreColor(score: number) {
  if (score >= 8) return "#22c55e";
  if (score >= 6) return "#3b82f6";
  if (score >= 4) return "#f59e0b";
  return "#ef4444";
}

function scoreLabel(score: number) {
  if (score >= 8) return "Hot";
  if (score >= 6) return "Good";
  if (score >= 4) return "OK";
  return "Low";
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ── Main component ─────────────────────────────────────────────────────────

export default function InboxPage() {
  const [jobs, setJobs]           = useState<FreelanceJob[]>([]);
  const [stats, setStats]         = useState<Stats | null>(null);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("all");       // platform filter
  const [minScore, setMinScore]   = useState(6);
  const [savedOnly, setSavedOnly] = useState(false);
  const [search, setSearch]       = useState("");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchJobs = useCallback(async () => {
    const params = new URLSearchParams({
      minScore: String(minScore),
      limit:    "100",
    });
    if (filter !== "all") params.set("platform", filter);
    if (savedOnly)        params.set("saved", "true");

    const res = await fetch(`/api/freelance-jobs?${params}`);
    const data = await res.json();
    if (data.jobs) {
      setJobs(data.jobs);
      setStats(data.stats);
      setLastRefresh(new Date());
    }
    setLoading(false);
  }, [filter, minScore, savedOnly]);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 60_000); // poll every 60s
    return () => clearInterval(interval);
  }, [fetchJobs]);

  // ── Actions ──────────────────────────────────────────────────────────────

  async function toggleSave(job: FreelanceJob) {
    await fetch("/api/freelance-jobs", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ action: "save", id: job.id, value: !job.saved }),
    });
    setJobs(prev =>
      prev.map(j => j.id === job.id ? { ...j, saved: !j.saved } : j)
    );
  }

  async function markApplied(job: FreelanceJob) {
    await fetch("/api/freelance-jobs", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ action: "apply", id: job.id }),
    });
    setJobs(prev =>
      prev.map(j => j.id === job.id ? { ...j, applied: true } : j)
    );
  }

  function openPitchForge(job: FreelanceJob) {
    const text = `${job.title}\n\n${job.description}`;
    const encoded = encodeURIComponent(text.substring(0, 2000));
    window.open(`/pitch?job=${encoded}`, "_blank");
  }

  // ── Filtered list ─────────────────────────────────────────────────────────

  const filtered = jobs.filter(j => {
    if (search) {
      const q = search.toLowerCase();
      return j.title.toLowerCase().includes(q) || j.description.toLowerCase().includes(q);
    }
    return true;
  });

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d0d0f",
      color: "#e4e4e7",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    }}>

      {/* ── Header ── */}
      <div style={{
        borderBottom: "1px solid #1a1a1f",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/" style={{ color: "#71717a", textDecoration: "none", fontSize: 13 }}>
            ← The Hive
          </Link>
          <span style={{ color: "#3f3f46" }}>·</span>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            📬 FreelanceInbox
          </h1>
          {stats && (
            <span style={{
              background: "#1a1a2e",
              border: "1px solid #2d2d3a",
              borderRadius: 20,
              padding: "2px 10px",
              fontSize: 12,
              color: "#a78bfa",
              fontWeight: 600,
            }}>
              {stats.total} jobs
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {lastRefresh && (
            <span style={{ fontSize: 11, color: "#52525b" }}>
              Updated {timeAgo(lastRefresh.toISOString())}
            </span>
          )}
          <button
            onClick={fetchJobs}
            style={{
              background: "#1a1a2e",
              border: "1px solid #2d2d3a",
              borderRadius: 8,
              padding: "6px 12px",
              color: "#a78bfa",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            ↻ Refresh
          </button>
          <Link
            href="/pitch"
            style={{
              background: "#a78bfa",
              border: "none",
              borderRadius: 8,
              padding: "6px 14px",
              color: "white",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            🎯 PitchForge
          </Link>
        </div>
      </div>

      {/* ── Stats bar ── */}
      {stats && (
        <div style={{
          display: "flex",
          gap: 12,
          padding: "12px 24px",
          borderBottom: "1px solid #1a1a1f",
          overflowX: "auto",
        }}>
          <StatChip label="Avg Score" value={`${stats.avgScore}/10`} color="#a78bfa" />
          <StatChip label="Saved"     value={String(stats.saved)}   color="#22c55e" />
          <StatChip label="Applied"   value={String(stats.applied)} color="#3b82f6" />
          {ALL_PLATFORMS.map(p => (
            <StatChip
              key={p}
              label={p.split(".")[0]}
              value={String(stats.byPlatform[p] || 0)}
              color={PLATFORM_COLORS[p]}
            />
          ))}
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{
        display: "flex",
        gap: 10,
        padding: "12px 24px",
        borderBottom: "1px solid #1a1a1f",
        alignItems: "center",
        flexWrap: "wrap",
      }}>
        {/* Search */}
        <input
          type="text"
          placeholder="Search jobs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            background: "#131316",
            border: "1px solid #23232a",
            borderRadius: 8,
            padding: "7px 12px",
            color: "#e4e4e7",
            fontSize: 13,
            width: 200,
            outline: "none",
          }}
        />

        {/* Platform filter */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["all", ...ALL_PLATFORMS].map(p => (
            <button
              key={p}
              onClick={() => setFilter(p)}
              style={{
                background: filter === p ? (PLATFORM_COLORS[p] || "#a78bfa") : "#131316",
                border: `1px solid ${filter === p ? (PLATFORM_COLORS[p] || "#a78bfa") : "#23232a"}`,
                borderRadius: 20,
                padding: "4px 12px",
                color: filter === p ? "white" : "#71717a",
                fontSize: 12,
                cursor: "pointer",
                fontWeight: 600,
                transition: "all 0.15s",
              }}
            >
              {p === "all" ? "All" : `${PLATFORM_ICONS[p]} ${p.split(".")[0]}`}
            </button>
          ))}
        </div>

        {/* Min score */}
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#71717a" }}>
          Min score:
          <select
            value={minScore}
            onChange={e => setMinScore(Number(e.target.value))}
            style={{
              background: "#131316",
              border: "1px solid #23232a",
              borderRadius: 6,
              padding: "4px 8px",
              color: "#e4e4e7",
              fontSize: 12,
              outline: "none",
            }}
          >
            {[1,3,5,6,7,8,9].map(n => (
              <option key={n} value={n}>{n}+</option>
            ))}
          </select>
        </label>

        {/* Saved only toggle */}
        <button
          onClick={() => setSavedOnly(s => !s)}
          style={{
            background: savedOnly ? "rgba(34,197,94,0.15)" : "#131316",
            border: `1px solid ${savedOnly ? "#22c55e" : "#23232a"}`,
            borderRadius: 20,
            padding: "4px 12px",
            color: savedOnly ? "#22c55e" : "#71717a",
            fontSize: 12,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          ★ Saved only
        </button>
      </div>

      {/* ── Job list ── */}
      <div style={{ padding: "16px 24px", maxWidth: 900 }}>
        {loading && (
          <div style={{ textAlign: "center", padding: 60, color: "#52525b" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📬</div>
            <div>Loading jobs...</div>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <EmptyState
            savedOnly={savedOnly}
            search={search}
            onClear={() => { setSearch(""); setSavedOnly(false); setFilter("all"); setMinScore(1); }}
          />
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onSave={toggleSave}
              onApply={markApplied}
              onPitch={openPitchForge}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatChip({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      background: "#131316",
      border: "1px solid #1a1a1f",
      borderRadius: 8,
      padding: "6px 12px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      minWidth: 52,
      flexShrink: 0,
    }}>
      <div style={{ fontSize: 15, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 10, color: "#52525b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
    </div>
  );
}

function JobCard({
  job,
  onSave,
  onApply,
  onPitch,
}: {
  job: FreelanceJob;
  onSave: (j: FreelanceJob) => void;
  onApply: (j: FreelanceJob) => void;
  onPitch: (j: FreelanceJob) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const color = scoreColor(job.score);

  return (
    <div style={{
      background: "#131316",
      border: `1px solid ${job.applied ? "#1e3a5f" : job.saved ? "#1a3320" : "#1e1e24"}`,
      borderRadius: 12,
      padding: "16px 18px",
      opacity: job.applied ? 0.65 : 1,
      transition: "border-color 0.2s",
    }}>
      {/* ── Top row ── */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>

        {/* Score ring */}
        <div style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 13, fontWeight: 800, color, lineHeight: 1 }}>{job.score}</div>
          <div style={{ fontSize: 8, color, opacity: 0.7 }}>/10</div>
        </div>

        {/* Title + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "#e4e4e7",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 15,
                lineHeight: 1.3,
              }}
            >
              {job.title}
            </a>
            {job.applied && (
              <span style={{
                background: "rgba(59,130,246,0.15)",
                border: "1px solid rgba(59,130,246,0.3)",
                borderRadius: 10,
                padding: "1px 8px",
                fontSize: 10,
                color: "#60a5fa",
                fontWeight: 600,
              }}>
                Applied ✓
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            <span style={{
              background: `${PLATFORM_COLORS[job.platform]}22`,
              border: `1px solid ${PLATFORM_COLORS[job.platform]}44`,
              borderRadius: 10,
              padding: "2px 8px",
              fontSize: 11,
              color: PLATFORM_COLORS[job.platform] || "#a1a1aa",
              fontWeight: 600,
            }}>
              {PLATFORM_ICONS[job.platform]} {job.platform}
            </span>

            {job.budget && (
              <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>
                💰 {job.budget}
              </span>
            )}

            <span style={{
              fontSize: 11,
              color: "#52525b",
              background: `${color}18`,
              border: `1px solid ${color}30`,
              borderRadius: 10,
              padding: "2px 7px",
              fontWeight: 600,
            }}>
              {scoreLabel(job.score)}
            </span>

            <span style={{ fontSize: 11, color: "#3f3f46" }}>
              {timeAgo(job.posted_at)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <ActionBtn
            onClick={() => onSave(job)}
            title={job.saved ? "Unsave" : "Save"}
            active={job.saved}
            activeColor="#22c55e"
          >
            {job.saved ? "★" : "☆"}
          </ActionBtn>
          <ActionBtn
            onClick={() => onPitch(job)}
            title="Generate proposal"
            active={false}
            activeColor="#a78bfa"
          >
            🎯
          </ActionBtn>
          {!job.applied && (
            <ActionBtn
              onClick={() => onApply(job)}
              title="Mark as applied"
              active={false}
              activeColor="#3b82f6"
            >
              ✓
            </ActionBtn>
          )}
        </div>
      </div>

      {/* ── Score reason ── */}
      {job.score_reason && (
        <div style={{
          marginTop: 10,
          fontSize: 12,
          color: "#71717a",
          paddingLeft: 56,
          fontStyle: "italic",
        }}>
          "{job.score_reason}"
        </div>
      )}

      {/* ── Description toggle ── */}
      {job.description && (
        <div style={{ paddingLeft: 56, marginTop: 8 }}>
          <button
            onClick={() => setExpanded(e => !e)}
            style={{
              background: "none",
              border: "none",
              color: "#52525b",
              fontSize: 11,
              cursor: "pointer",
              padding: 0,
            }}
          >
            {expanded ? "▲ Hide description" : "▼ Show description"}
          </button>
          {expanded && (
            <div style={{
              marginTop: 8,
              fontSize: 12,
              color: "#a1a1aa",
              lineHeight: 1.7,
              whiteSpace: "pre-wrap",
            }}>
              {job.description}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ActionBtn({
  children,
  onClick,
  title,
  active,
  activeColor,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active: boolean;
  activeColor: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: active ? `${activeColor}22` : "#1e1e24",
        border: `1px solid ${active ? activeColor : "#2d2d3a"}`,
        borderRadius: 7,
        padding: "5px 9px",
        cursor: "pointer",
        fontSize: 14,
        color: active ? activeColor : "#71717a",
        transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}

function EmptyState({
  savedOnly,
  search,
  onClear,
}: {
  savedOnly: boolean;
  search: string;
  onClear: () => void;
}) {
  return (
    <div style={{
      textAlign: "center",
      padding: "60px 24px",
      color: "#52525b",
    }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>
        {savedOnly ? "★" : search ? "🔍" : "📬"}
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, color: "#71717a", marginBottom: 8 }}>
        {savedOnly ? "No saved jobs yet"
          : search ? `No jobs match "${search}"`
          : "No jobs yet"}
      </div>
      <div style={{ fontSize: 13, marginBottom: 20 }}>
        {savedOnly || search
          ? "Try adjusting your filters"
          : "Import the n8n workflow and run it to start aggregating jobs from 5 platforms."}
      </div>
      {(savedOnly || search) ? (
        <button
          onClick={onClear}
          style={{
            background: "#a78bfa",
            border: "none",
            borderRadius: 8,
            padding: "8px 20px",
            color: "white",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Clear filters
        </button>
      ) : (
        <div style={{ fontSize: 12, color: "#3f3f46" }}>
          Workflow file: <code style={{ color: "#a78bfa" }}>the-hive/n8n-workflows/freelance-inbox.json</code>
        </div>
      )}
    </div>
  );
}

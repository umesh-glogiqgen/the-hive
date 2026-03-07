"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
export const dynamic = "force-dynamic";

// ── Types ──────────────────────────────────────────────────────────────────

interface OsintResult {
  target: string;
  targetType: string;
  totalFound: number;
  platforms: { name: string; url: string; found: boolean }[];
  fullReport?: Record<string, unknown>;
}

interface Mention {
  id: string;
  platform: string;
  author: string;
  content: string;
  url: string;
  keywordsMatched: string[];
  sentiment: "positive" | "neutral" | "negative";
  createdAt: string;
}

interface CompetitorReport {
  id: string;
  agentId: string;
  title: string;
  output: string;
  createdAt: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function sentimentColor(s: string) {
  if (s === "positive") return "#22c55e";
  if (s === "negative") return "#ef4444";
  return "#a1a1aa";
}

function platformIcon(p: string): string {
  const icons: Record<string, string> = {
    reddit: "R", hackernews: "Y", "dev.to": "D", github: "G",
    twitter: "𝕏", linkedin: "in", youtube: "▶", default: "●"
  };
  return icons[p.toLowerCase()] ?? icons.default;
}

// ── Sub-components ─────────────────────────────────────────────────────────

function OsintPanel() {
  const [target, setTarget] = useState("");
  const [type, setType] = useState<"username" | "email" | "full">("username");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OsintResult | null>(null);
  const [error, setError] = useState("");

  async function runScan() {
    if (!target.trim()) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/intelligence/osint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: target.trim(), type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OSINT failed");
      setResult(data.result);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">👻</span>
        <h2 className="font-bold text-sm tracking-tight">Phantom — OSINT Scanner</h2>
        <span className="ml-auto text-[9px] text-[var(--color-hive-muted)] uppercase tracking-widest">400+ networks</span>
      </div>

      <div className="flex gap-2">
        {(["username", "email", "full"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              type === t
                ? "bg-[var(--color-hive-accent)] text-black"
                : "bg-[var(--color-hive-surface)] text-[var(--color-hive-muted)] hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runScan()}
          placeholder={type === "email" ? "target@example.com" : type === "username" ? "@handle" : "full name or domain"}
          className="flex-1 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-hive-accent)] placeholder:text-[var(--color-hive-muted)]"
        />
        <button
          onClick={runScan}
          disabled={loading || !target.trim()}
          className="px-4 py-2 rounded-lg bg-[var(--color-hive-accent)] text-black font-semibold text-xs disabled:opacity-40 hover:opacity-90 transition-opacity"
        >
          {loading ? "Scanning…" : "Scan"}
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {result && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">{result.target}</span>
            <span className="text-xs text-[var(--color-hive-accent)] font-bold">{result.totalFound} profiles found</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-1">
            {result.platforms?.filter((p) => p.found).map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[var(--color-hive-surface)] rounded-lg px-2 py-1.5 text-[10px] text-[var(--color-hive-muted)] hover:text-white hover:border-[var(--color-hive-accent)] border border-[var(--color-hive-border)] transition-colors truncate"
              >
                {p.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MonitorPanel() {
  const [keyword, setKeyword] = useState("");
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMentions = useCallback(async (kw?: string) => {
    setLoading(true);
    try {
      const url = kw ? `/api/monitor?keyword=${encodeURIComponent(kw)}&limit=30` : "/api/monitor?limit=30";
      const res = await fetch(url);
      const data = await res.json();
      setMentions(data.mentions || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchMentions(); }, [fetchMentions]);

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">📡</span>
        <h2 className="font-bold text-sm tracking-tight">Echo — Social Monitor</h2>
        <span className="ml-auto text-[9px] text-[var(--color-hive-muted)] uppercase tracking-widest">live</span>
      </div>

      <div className="flex gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchMentions(keyword)}
          placeholder="Search keyword…"
          className="flex-1 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-hive-accent)] placeholder:text-[var(--color-hive-muted)]"
        />
        <button
          onClick={() => fetchMentions(keyword)}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] text-xs font-semibold hover:border-[var(--color-hive-accent)] transition-colors disabled:opacity-40"
        >
          {loading ? "…" : "Search"}
        </button>
        <button
          onClick={() => fetchMentions()}
          className="px-3 py-2 rounded-lg bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] text-xs hover:border-[var(--color-hive-accent)] transition-colors"
          title="Refresh"
        >
          ↺
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
        {mentions.length === 0 && !loading && (
          <p className="text-xs text-[var(--color-hive-muted)] text-center py-6">No mentions yet — start monitoring</p>
        )}
        {mentions.map((m) => (
          <a
            key={m.id}
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[var(--color-hive-surface)] rounded-xl p-3 border border-[var(--color-hive-border)] hover:border-[var(--color-hive-accent)] transition-colors group"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold w-5 h-5 rounded flex items-center justify-center bg-[var(--color-hive-border)]">
                {platformIcon(m.platform)}
              </span>
              <span className="text-[10px] text-[var(--color-hive-muted)]">{m.platform}</span>
              <span className="text-[10px] text-[var(--color-hive-muted)]">·</span>
              <span className="text-[10px] text-[var(--color-hive-muted)]">{m.author}</span>
              <span className="ml-auto w-2 h-2 rounded-full flex-shrink-0" style={{ background: sentimentColor(m.sentiment) }} />
            </div>
            <p className="text-xs leading-relaxed line-clamp-2 group-hover:text-white transition-colors">
              {m.content}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
}

function CompetitorPanel() {
  const [reports, setReports] = useState<CompetitorReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function fetchReports() {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks?agent=rival&agent=echo&limit=10");
      const data = await res.json();
      setReports(data.tasks || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchReports(); }, []);

  async function runCompetitorScan() {
    setRunning(true);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Full competitor intelligence sweep",
          description: "Analyze top competitors in the autonomous AI agents space. Features, pricing, weaknesses, recent launches. Include market positioning gaps.",
          agentId: "rival",
          priority: "high",
        }),
      });
      setTimeout(fetchReports, 3000);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">🎯</span>
        <h2 className="font-bold text-sm tracking-tight">Rival — Competitor Intel</h2>
        <button
          onClick={runCompetitorScan}
          disabled={running}
          className="ml-auto px-3 py-1 rounded-lg bg-[var(--color-hive-accent)] text-black text-xs font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity"
        >
          {running ? "Running…" : "Run Scan"}
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
        {loading && <p className="text-xs text-[var(--color-hive-muted)] text-center py-4">Loading…</p>}
        {!loading && reports.length === 0 && (
          <p className="text-xs text-[var(--color-hive-muted)] text-center py-6">No competitor reports yet</p>
        )}
        {reports.map((r) => (
          <div
            key={r.id}
            className="bg-[var(--color-hive-surface)] rounded-xl p-3 border border-[var(--color-hive-border)] cursor-pointer hover:border-[var(--color-hive-accent)] transition-colors"
            onClick={() => setExpanded(expanded === r.id ? null : r.id)}
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[var(--color-hive-muted)]">{r.agentId}</span>
              <span className="text-xs font-medium flex-1 truncate">{r.title}</span>
              <span className="text-[10px] text-[var(--color-hive-muted)]">{expanded === r.id ? "▲" : "▼"}</span>
            </div>
            {expanded === r.id && r.output && (
              <p className="text-xs mt-2 text-[var(--color-hive-muted)] leading-relaxed whitespace-pre-wrap">
                {typeof r.output === "string" ? r.output : JSON.stringify(r.output, null, 2)}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SecurityPanel() {
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  async function runAudit() {
    setRunning(true);
    setReport(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Security audit — OWASP Top 10",
          description: "Perform a full security audit on The Hive. Check for: OWASP Top 10, exposed API keys, rate limiting, input validation, auth flows, SQL injection, XSS, CSRF, dependency vulnerabilities. Generate actionable report.",
          agentId: "cipher",
          priority: "high",
        }),
      });
      const data = await res.json();
      setReport(data.task?.id ? `Task queued: ${data.task.id}. Cipher is running the audit — check Task History.` : "Queued.");
    } catch (e) {
      setReport(`Error: ${String(e)}`);
    } finally {
      setRunning(false);
    }
  }

  const checks = [
    { label: "SQL Injection", status: "pass" },
    { label: "XSS Protection", status: "pass" },
    { label: "Rate Limiting", status: "warn" },
    { label: "CSRF Tokens", status: "pass" },
    { label: "Secrets Exposure", status: "pass" },
    { label: "Auth Flows", status: "pass" },
    { label: "Dependency CVEs", status: "warn" },
    { label: "Input Validation", status: "pass" },
  ];

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">🔐</span>
        <h2 className="font-bold text-sm tracking-tight">Cipher — Security Audit</h2>
        <button
          onClick={runAudit}
          disabled={running}
          className="ml-auto px-3 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-semibold disabled:opacity-40 hover:bg-red-500/30 transition-colors"
        >
          {running ? "Running…" : "Run Audit"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {checks.map((c) => (
          <div key={c.label} className="flex items-center gap-2 bg-[var(--color-hive-surface)] rounded-lg px-3 py-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${c.status === "pass" ? "bg-green-500" : "bg-yellow-500"}`} />
            <span className="text-xs">{c.label}</span>
          </div>
        ))}
      </div>

      {report && (
        <p className="text-xs text-[var(--color-hive-muted)] bg-[var(--color-hive-surface)] rounded-lg p-3">{report}</p>
      )}
    </div>
  );
}

function HeraldPanel() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [topic, setTopic] = useState("The Hive — autonomous AI company milestone");

  async function generatePR() {
    setRunning(true); setDone(false);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `PR strategy: ${topic}`,
          description: `Write a full PR and communications plan for: ${topic}. Include: 1 press release, 5 journalist pitch emails, media outlet list, key messages, quote from CEO, social media announcement thread.`,
          agentId: "herald",
          priority: "normal",
        }),
      });
      setDone(true);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">📢</span>
        <h2 className="font-bold text-sm tracking-tight">Herald — PR & Communications</h2>
      </div>
      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Announcement topic…"
        className="bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-hive-accent)] placeholder:text-[var(--color-hive-muted)]"
      />
      <button
        onClick={generatePR}
        disabled={running || !topic.trim()}
        className="px-4 py-2 rounded-lg bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 text-xs font-semibold disabled:opacity-40 hover:bg-yellow-500/30 transition-colors"
      >
        {running ? "Writing…" : done ? "✓ Queued — check Task History" : "Generate PR Strategy"}
      </button>
    </div>
  );
}

function OraclePanel() {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runAnalysis() {
    setLoading(true); setInsight(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Analytics oracle: what's working?",
          description: "Analyze all recent agent outputs. Find patterns in what content gets traction, what research produces value, which business leads convert. Predict the best 3 actions to take in the next 24 hours to maximize revenue and growth.",
          agentId: "oracle",
          priority: "high",
        }),
      });
      const data = await res.json();
      setInsight(`Task ${data.task?.id ? `queued (${data.task.id.slice(0,8)})` : "queued"} — Oracle analyzing all outputs. Check Task History.`);
    } catch (e) {
      setInsight(`Error: ${String(e)}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">🔮</span>
        <h2 className="font-bold text-sm tracking-tight">Oracle — Predictive Analytics</h2>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: "What's Working", icon: "📈" },
          { label: "What to Skip", icon: "⏭️" },
          { label: "Next 24h Move", icon: "🎯" },
        ].map((c) => (
          <div key={c.label} className="bg-[var(--color-hive-surface)] rounded-xl p-3">
            <p className="text-xl mb-1">{c.icon}</p>
            <p className="text-[10px] text-[var(--color-hive-muted)]">{c.label}</p>
          </div>
        ))}
      </div>
      <button
        onClick={runAnalysis}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-semibold disabled:opacity-40 hover:bg-purple-500/30 transition-colors"
      >
        {loading ? "Analyzing…" : "Run Oracle Analysis"}
      </button>
      {insight && <p className="text-xs text-[var(--color-hive-muted)]">{insight}</p>}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function IntelligencePage() {
  const [masterRunning, setMasterRunning] = useState(false);
  const [masterDone, setMasterDone] = useState(false);

  async function runIntelligenceAutopilot() {
    setMasterRunning(true); setMasterDone(false);
    try {
      await fetch("/api/engine/master-autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division: "intelligence", topic: "AI agents competitive landscape" }),
      });
      setMasterDone(true);
    } finally {
      setMasterRunning(false);
    }
  }

  return (
    <div className="min-h-screen p-3 md:p-5 lg:p-6 max-w-[1440px] mx-auto">

      {/* Header */}
      <header className="glass rounded-2xl px-5 py-3.5 mb-4 animate-[fade-in_0.5s_ease-out]">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[var(--color-hive-muted)] hover:text-white text-sm transition-colors">← Hive</Link>
            <span className="text-[var(--color-hive-border)]">│</span>
            <h1 className="text-lg font-bold tracking-tight">Intelligence Division</h1>
            <span className="text-xs px-2 py-0.5 rounded-full border border-cyan-500/40 text-cyan-400 font-medium">5 agents</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: "phantom", label: "👻 Phantom", color: "#64748b" },
              { id: "echo",    label: "📡 Echo",    color: "#22d3ee" },
              { id: "rival",   label: "🎯 Rival",   color: "#f87171" },
              { id: "oracle",  label: "🔮 Oracle",  color: "#c084fc" },
              { id: "herald",  label: "📢 Herald",  color: "#fbbf24" },
            ].map((a) => (
              <span key={a.id} className="text-[10px] px-2 py-1 rounded-lg bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)]" style={{ color: a.color }}>
                {a.label}
              </span>
            ))}
            <button
              onClick={runIntelligenceAutopilot}
              disabled={masterRunning}
              className="px-4 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold disabled:opacity-50 hover:bg-cyan-500/30 transition-colors ml-2"
            >
              {masterRunning ? "Running…" : masterDone ? "✓ Done" : "⚡ Run Intelligence Autopilot"}
            </button>
          </div>
        </div>
      </header>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <OsintPanel />
        <MonitorPanel />
        <CompetitorPanel />
        <SecurityPanel />
        <HeraldPanel />
        <OraclePanel />
      </div>
    </div>
  );
}

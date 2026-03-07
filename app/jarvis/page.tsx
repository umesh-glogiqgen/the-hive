"use client";

/**
 * /jarvis — JARVIS CEO Command Center
 *
 * Mobile-first dashboard. Kevin controls The Hive from his phone.
 * - See everything happening in real-time
 * - One-tap to trigger any pipeline
 * - Give text/voice commands to any agent
 * - See clients, revenue, built sites, content posted
 * - The Hive runs 24/7 without Kevin — he only opens this when he wants
 */

import { useState, useEffect, useRef } from "react";
export const dynamic = "force-dynamic";

interface Signal { id: string; agent_id: string; type: string; message: string; created_at: string; }
interface Stats { tasks: number; prospects: number; posts: number; sites: number; }

const ACTIONS = [
  { id: "dev",      label: "Build Site",      icon: "🏗️", color: "#6366f1", desc: "Spark finds problem → Minion builds → deploys live" },
  { id: "content",  label: "Post Content",    icon: "✍️", color: "#10b981", desc: "Scout finds trend → Quill writes → Buzz posts everywhere" },
  { id: "business", label: "Find Clients",    icon: "🎯", color: "#f59e0b", desc: "Hunter scans job boards → Forge writes proposals → sends emails" },
  { id: "research", label: "Research Market", icon: "🔬", color: "#8b5cf6", desc: "Scout + Sage analyze trends → Nexus reports insights" },
  { id: "master",   label: "FULL PIPELINE",   icon: "⚡", color: "#ef4444", desc: "ALL teams run at once — maximum output" },
];

const OF_HANDS = [
  { id: "lead",        label: "Find Leads",    icon: "👥", color: "#f97316" },
  { id: "twitter",     label: "Tweet Now",     icon: "🐦", color: "#0ea5e9" },
  { id: "researcher",  label: "Research",      icon: "🔍", color: "#a78bfa" },
  { id: "hive-builder",label: "Auto-Build",    icon: "⚙️", color: "#22d3ee" },
];

export default function JarvisPage() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [stats, setStats] = useState<Stats>({ tasks: 0, prospects: 0, posts: 0, sites: 0 });
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState<string | null>(null);
  const [command, setCommand] = useState("");
  const [commandResult, setCommandResult] = useState("");
  const [sendingCmd, setSendingCmd] = useState(false);
  const [tab, setTab] = useState<"actions" | "feed" | "command">("actions");
  const [ofRunning, setOfRunning] = useState(false);
  const [ofHand, setOfHand] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAll();
    checkOpenFang();
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, []);

  async function fetchAll() {
    try {
      const [signalsRes, statsRes] = await Promise.all([
        fetch("/api/signals?limit=20"),
        fetch("/api/stats"),
      ]);
      if (signalsRes.ok) {
        const data = await signalsRes.json();
        setSignals(data.signals || data || []);
      }
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
    } catch {}
    setLoading(false);
  }

  async function checkOpenFang() {
    try {
      const res = await fetch("/api/openfang");
      if (res.ok) {
        const data = await res.json();
        setOfRunning(data.running === true);
      }
    } catch {}
  }

  async function triggerPipeline(id: string) {
    if (running) return;
    setRunning(id);
    try {
      await fetch(`/api/cron/${id}`);
      setCommandResult(
        id === "master" ? "⚡ Full pipeline triggered — all teams running!" :
        `✅ ${id} pipeline started — check feed for updates`
      );
      setTab("feed");
      setTimeout(fetchAll, 3000);
    } catch (e) {
      setCommandResult(`❌ Failed: ${String(e)}`);
    }
    setRunning(null);
  }

  async function triggerOpenFangHand(hand: string) {
    if (ofHand) return;
    setOfHand(hand);
    setCommandResult("");
    try {
      const res = await fetch("/api/openfang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hand }),
      });
      const data = await res.json();
      if (data.success) {
        setCommandResult(`✅ OpenFang ${hand} Hand complete!\n\n${data.result || ""}`);
        setTimeout(fetchAll, 2000);
      } else {
        setCommandResult(`⚠️ ${data.error || "OpenFang unavailable — start it on your laptop"}`);
      }
    } catch (e) {
      setCommandResult(`❌ ${String(e)}`);
    }
    setOfHand(null);
  }

  async function sendCommand() {
    if (!command.trim() || sendingCmd) return;
    setSendingCmd(true);
    setCommandResult("");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: command,
          description: command,
          priority: "high",
        }),
      });
      if (res.ok) {
        setCommandResult(`✅ Task queued: "${command}"\n\nBest agent assigned. Check feed for updates.`);
        setCommand("");
        setTimeout(fetchAll, 2000);
      } else {
        setCommandResult(`⚠️ HTTP ${res.status}`);
      }
    } catch (e) {
      setCommandResult(`❌ ${String(e)}`);
    }
    setSendingCmd(false);
  }

  const agentColors: Record<string, string> = {
    spark: "#f59e0b", minion: "#6366f1", flux: "#0ea5e9",
    scout: "#8b5cf6", sage: "#ec4899", hunter: "#f97316",
    quill: "#fb923c", buzz: "#22d3ee", hivemind: "#a78bfa",
    forge: "#06b6d4", lint: "#10b981", xalt: "#84cc16",
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white" style={{ fontFamily: "system-ui, sans-serif", maxWidth: 480, margin: "0 auto" }}>

      {/* Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm">J</div>
            <div>
              <div className="font-bold text-lg leading-none">JARVIS</div>
              <div className="text-xs text-white/40">The Hive CEO Center</div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* OpenFang indicator */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full" style={{ background: ofRunning ? "#10b98115" : "#ffffff08", border: `1px solid ${ofRunning ? "#10b98130" : "#ffffff10"}` }}>
            <div className={`w-1.5 h-1.5 rounded-full ${ofRunning ? "bg-emerald-400" : "bg-white/20"}`} />
            <span className="text-xs" style={{ color: ofRunning ? "#10b981" : "rgba(255,255,255,0.3)" }}>
              {ofRunning ? "OF" : "OF off"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-white/40">LIVE</span>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 border-b border-white/5">
        {[
          { label: "Tasks", value: stats.tasks || "—" },
          { label: "Prospects", value: stats.prospects || "—" },
          { label: "Posts", value: stats.posts || "—" },
          { label: "Sites", value: stats.sites || "—" },
        ].map((s) => (
          <div key={s.label} className="py-3 text-center border-r border-white/5 last:border-r-0">
            <div className="text-lg font-bold text-white">{s.value}</div>
            <div className="text-xs text-white/30">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        {(["actions", "feed", "command"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-3 text-xs font-medium uppercase tracking-wider transition-colors"
            style={{ color: tab === t ? "#6366f1" : "rgba(255,255,255,0.3)", borderBottom: tab === t ? "2px solid #6366f1" : "2px solid transparent" }}
          >
            {t === "actions" ? "⚡ Actions" : t === "feed" ? "📡 Feed" : "💬 Command"}
          </button>
        ))}
      </div>

      {/* ACTIONS TAB */}
      {tab === "actions" && (
        <div className="p-4 space-y-3">
          <div className="text-xs text-white/30 uppercase tracking-widest mb-4">Trigger a pipeline — agents run immediately</div>

          {commandResult && (
            <div className="bg-white/5 rounded-xl p-3 text-sm text-white/80 border border-white/10 mb-4 whitespace-pre-wrap">
              {commandResult}
            </div>
          )}

          {ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() => triggerPipeline(action.id)}
              disabled={!!running}
              className="w-full rounded-2xl p-4 text-left transition-all active:scale-95 disabled:opacity-50 border"
              style={{ background: `${action.color}10`, borderColor: `${action.color}25` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{action.icon}</span>
                  <div>
                    <div className="font-semibold text-white">{action.label}</div>
                    <div className="text-xs text-white/40 mt-0.5">{action.desc}</div>
                  </div>
                </div>
                {running === action.id ? (
                  <svg className="w-5 h-5 animate-spin" style={{ color: action.color }} fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                  </svg>
                )}
              </div>
            </button>
          ))}

          {/* OpenFang Hands */}
          <div className="pt-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="text-xs text-white/30 uppercase tracking-widest">OpenFang Hands</div>
              <div className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${ofRunning ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/20"}`}>
                {ofRunning ? "LIVE" : "offline"}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {OF_HANDS.map((h) => (
                <button
                  key={h.id}
                  onClick={() => triggerOpenFangHand(h.id)}
                  disabled={!ofRunning || !!ofHand}
                  className="rounded-xl p-3 text-left transition-all active:scale-95 disabled:opacity-30 border"
                  style={{ background: `${h.color}10`, borderColor: `${h.color}20` }}
                >
                  <div className="flex items-center gap-2">
                    <span>{h.icon}</span>
                    <div className="text-xs font-medium text-white/80">{h.label}</div>
                    {ofHand === h.id && (
                      <svg className="w-3 h-3 animate-spin ml-auto" style={{ color: h.color }} fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
            {!ofRunning && (
              <div className="mt-2 text-xs text-white/20 text-center">
                Run <span className="font-mono text-white/30">openfang start</span> on your laptop to enable
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="pt-2 grid grid-cols-3 gap-2">
            {[
              { label: "Gallery", href: "/gallery", icon: "🖼️" },
              { label: "Network", href: "/network", icon: "🕸️" },
              { label: "Revenue", href: "/revenue", icon: "💰" },
            ].map((l) => (
              <a key={l.label} href={l.href}
                className="rounded-xl py-3 text-center bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white transition-colors">
                <div className="text-lg mb-1">{l.icon}</div>
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* FEED TAB */}
      {tab === "feed" && (
        <div className="p-4" ref={feedRef}>
          <div className="text-xs text-white/30 uppercase tracking-widest mb-4">Live agent activity</div>
          {loading ? (
            <div className="text-center text-white/30 py-8">Loading...</div>
          ) : signals.length === 0 ? (
            <div className="text-center text-white/30 py-8">No activity yet.<br/>Trigger a pipeline to start.</div>
          ) : (
            <div className="space-y-2">
              {signals.map((s) => {
                const color = agentColors[s.agent_id] || "#6366f1";
                const time = new Date(s.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
                return (
                  <div key={s.id} className="rounded-xl p-3 bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{ background: `${color}22`, color }}>
                        {s.agent_id}
                      </span>
                      <span className="text-xs text-white/20">{time}</span>
                    </div>
                    <div className="text-xs text-white/70 leading-relaxed">{s.message}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* COMMAND TAB */}
      {tab === "command" && (
        <div className="p-4">
          <div className="text-xs text-white/30 uppercase tracking-widest mb-4">Tell The Hive what to do</div>

          <div className="space-y-3">
            <textarea
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder={"Type any task...\n\nExamples:\n• Build a SaaS for restaurant bookings\n• Find clients who need AI automation\n• Write an article about AI agents in 2026\n• Research competitors to The Hive"}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder-white/20 resize-none focus:outline-none focus:border-indigo-500/50"
              rows={6}
              onKeyDown={(e) => { if (e.key === "Enter" && e.metaKey) sendCommand(); }}
            />
            <button
              onClick={sendCommand}
              disabled={!command.trim() || sendingCmd}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all active:scale-95 disabled:opacity-40"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              {sendingCmd ? "Sending..." : "Send to Hive ⚡"}
            </button>

            {commandResult && (
              <div className="bg-white/5 rounded-xl p-4 text-sm text-white/80 border border-white/10 whitespace-pre-wrap">
                {commandResult}
              </div>
            )}
          </div>

          {/* Voice shortcut */}
          <div className="mt-6 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
            <div className="text-sm font-medium text-white/80 mb-1">🎤 Prefer voice?</div>
            <div className="text-xs text-white/40 mb-3">Use the voice command center to speak your instructions</div>
            <a href="/command" className="text-xs text-indigo-400 font-medium">Open Voice Center →</a>
          </div>

          {/* Telegram shortcut */}
          <div className="mt-3 p-4 rounded-2xl bg-white/5 border border-white/5">
            <div className="text-sm font-medium text-white/80 mb-1">📱 From Telegram?</div>
            <div className="text-xs text-white/40">Send commands directly to your Telegram bot</div>
            <div className="mt-2 text-xs text-white/30 font-mono">
              /build [topic]<br/>
              /hunt<br/>
              /post [topic]<br/>
              /status
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] border-t border-white/5 bg-[#030303] px-4 py-3">
        <div className="flex justify-around">
          {[
            { href: "/jarvis",   label: "Jarvis",   icon: "⚡" },
            { href: "/network",  label: "Network",  icon: "🕸️" },
            { href: "/gallery",  label: "Gallery",  icon: "🖼️" },
            { href: "/revenue",  label: "Revenue",  icon: "💰" },
            { href: "/settings", label: "Settings", icon: "⚙️" },
          ].map((item) => (
            <a key={item.href} href={item.href}
              className="flex flex-col items-center gap-1 text-white/30 hover:text-white transition-colors">
              <span className="text-lg">{item.icon}</span>
              <span className="text-xs">{item.label}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="h-20" />
    </div>
  );
}

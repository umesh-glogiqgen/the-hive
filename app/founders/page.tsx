"use client";

import { useState, useEffect, useCallback } from "react";
export const dynamic = "force-dynamic";

interface StartupIdea {
  id?: string;
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  target_users: string;
  monetization: string;
  tech_stack: string[];
  competitors: string[];
  market_gap: string;
  replication_strategy: string;
  success_probability: number;
  urgency: "critical" | "high" | "medium" | "low";
  blueprint?: string;
  source_signals: string[];
  discovered_at: string;
}

interface RecentSignal {
  id: string;
  agent_id: string;
  type: string;
  message: string;
  metadata?: { description?: string; url?: string; score?: number; category?: string };
  created_at: string;
}

const URGENCY_STYLE: Record<string, string> = {
  critical: "border-red-500 bg-red-900/20",
  high: "border-orange-500 bg-orange-900/20",
  medium: "border-yellow-600 bg-yellow-900/20",
  low: "border-gray-600 bg-gray-900/20",
};

const URGENCY_BADGE: Record<string, string> = {
  critical: "🚨 Critical",
  high: "🔥 High",
  medium: "⚡ Medium",
  low: "💡 Low",
};

const SOURCE_ICONS: Record<string, string> = {
  HackerNews: "🟠",
  Reddit: "🔴",
  GitHub: "⚫",
  ProductHunt: "🐱",
  "Dev.to": "🟣",
  ArXiv: "📄",
  TechCrunch: "💚",
  VentureBeat: "🔵",
  TheNextWeb: "⚪",
};

export default function FoundersPage() {
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [signals, setSignals] = useState<RecentSignal[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<StartupIdea | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 20));

  const fetchData = useCallback(async () => {
    try {
      // Fetch startup ideas
      const res = await fetch("/api/founders/ideas");
      const data = await res.json();
      if (data.ok) setIdeas(data.ideas || []);

      // Fetch recent discovery signals
      const sigRes = await fetch("/api/signals?limit=20&type=discovery");
      const sigData = await sigRes.json();
      if (sigData.signals) setSignals(sigData.signals);
    } catch { /* non-blocking */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  async function triggerScan() {
    setRunning(true);
    addLog("Starting global platform scan...");
    try {
      const res = await fetch("/api/cron/founders");
      const data = await res.json();
      if (data.ok) {
        addLog(`✅ Scan complete — ${data.summary?.signalsCollected} signals, ${data.summary?.ideasGenerated} ideas`);
        if (data.summary?.topIdea) {
          addLog(`🏆 Top idea: ${data.summary.topIdea.name} (${data.summary.topIdea.successProbability}%)`);
        }
        fetchData();
      } else {
        addLog(`❌ Scan error: ${data.error}`);
      }
    } catch (e) {
      addLog(`❌ ${e}`);
    }
    setRunning(false);
  }

  async function buildIdea(idea: StartupIdea) {
    addLog(`🔨 Sending "${idea.name}" to Dev Team...`);
    const res = await fetch("/api/boss", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: `Build this product idea: "${idea.name}" — ${idea.tagline}. Problem: ${idea.problem}. Solution: ${idea.solution}. Stack: ${idea.tech_stack?.join(", ")}`,
        source: "founders-dashboard",
      }),
    });
    const data = await res.json();
    addLog(data.ok ? `✅ Dev Team notified: ${data.response?.slice(0, 80)}...` : `❌ ${data.error}`);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-spin">🔭</div>
          <p className="text-gray-400">Loading Founders Intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              🔭 FOUNDERS Team — Global Startup Radar
            </h1>
            <p className="text-gray-400 mt-1 text-sm">
              7 AI agents scan 80+ platforms 24/7. High-potential ideas → Telegram alert.
            </p>
            <div className="flex gap-2 mt-2 flex-wrap">
              {["HackerNews", "Reddit", "GitHub", "ProductHunt", "Dev.to", "ArXiv", "TechCrunch"].map(s => (
                <span key={s} className="text-xs text-gray-500 bg-gray-800 rounded px-2 py-0.5">
                  {SOURCE_ICONS[s] || "●"} {s}
                </span>
              ))}
              <span className="text-xs text-gray-600 bg-gray-800/50 rounded px-2 py-0.5">+70 more</span>
            </div>
          </div>
          <button
            onClick={triggerScan}
            disabled={running}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg font-medium text-sm"
          >
            {running ? (
              <span className="flex items-center gap-2"><span className="animate-spin">⟳</span> Scanning...</span>
            ) : "🔍 Run Scan Now"}
          </button>
        </div>

        {/* Agents Overview */}
        <div className="grid grid-cols-7 gap-2 mb-8">
          {[
            { name: "Lens", role: "Discovery", icon: "👁️" },
            { name: "Drift", role: "Trends", icon: "📊" },
            { name: "Gap", role: "Gaps", icon: "🎯" },
            { name: "Nova", role: "Ideas", icon: "💡" },
            { name: "Proof", role: "Validate", icon: "✅" },
            { name: "Blueprint", role: "Build Plan", icon: "🗺️" },
            { name: "Flare", role: "Alerts", icon: "🚨" },
          ].map(agent => (
            <div key={agent.name} className="bg-gray-900 rounded-xl p-3 border border-gray-800 text-center">
              <div className="text-xl mb-1">{agent.icon}</div>
              <div className="text-xs font-semibold text-white">{agent.name}</div>
              <div className="text-xs text-gray-500">{agent.role}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Ideas list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Discovered Ideas</h2>
              <span className="text-sm text-gray-500">{ideas.length} total</span>
            </div>

            {ideas.length === 0 ? (
              <div className="bg-gray-900 rounded-xl p-8 border border-gray-800 text-center">
                <div className="text-4xl mb-4">🔭</div>
                <p className="text-gray-400">No ideas discovered yet.</p>
                <p className="text-gray-600 text-sm mt-1">Run a scan to start discovering startup opportunities.</p>
                <button
                  onClick={triggerScan}
                  disabled={running}
                  className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
                >
                  Run First Scan
                </button>
              </div>
            ) : (
              ideas.map((idea, i) => (
                <div
                  key={i}
                  className={`rounded-xl p-5 border cursor-pointer transition-all hover:opacity-90 ${URGENCY_STYLE[idea.urgency] || URGENCY_STYLE.low}`}
                  onClick={() => setSelectedIdea(idea === selectedIdea ? null : idea)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white">{idea.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-black/30 text-current">
                          {URGENCY_BADGE[idea.urgency]}
                        </span>
                        <span className="text-xs text-gray-400">
                          {idea.success_probability}% success
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{idea.tagline}</p>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); buildIdea(idea); }}
                      className="ml-3 bg-green-700 hover:bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg"
                    >
                      Build →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-400 mb-3">
                    <div><span className="text-gray-500">Problem: </span>{idea.problem.slice(0, 80)}...</div>
                    <div><span className="text-gray-500">Target: </span>{idea.target_users}</div>
                    <div><span className="text-gray-500">Money: </span>{idea.monetization}</div>
                    <div><span className="text-gray-500">Gap: </span>{idea.market_gap.slice(0, 60)}...</div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {idea.tech_stack?.map(t => (
                      <span key={t} className="text-xs bg-black/30 text-blue-300 px-2 py-0.5 rounded">{t}</span>
                    ))}
                    {idea.source_signals?.map(s => (
                      <span key={s} className="text-xs bg-black/30 text-gray-400 px-2 py-0.5 rounded">
                        {SOURCE_ICONS[s] || "●"} {s}
                      </span>
                    ))}
                  </div>

                  {/* Blueprint panel */}
                  {selectedIdea === idea && idea.blueprint && (
                    <div className="mt-4 bg-black/30 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-white mb-2">🗺️ Build Blueprint</h3>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                        {idea.blueprint}
                      </pre>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Right column: signals + log */}
          <div className="space-y-4">

            {/* Recent Discoveries */}
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <h3 className="text-sm font-semibold mb-3 text-gray-300">📡 Recent Signals</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {signals.length === 0 && (
                  <p className="text-xs text-gray-600">No signals yet. Run a scan.</p>
                )}
                {signals.map(s => (
                  <div key={s.id} className="text-xs border-b border-gray-800 pb-2">
                    <span className="text-gray-400">
                      {s.message.replace(/^\[.*?\]\s*/, "").slice(0, 80)}
                    </span>
                    {s.metadata?.url && (
                      <a
                        href={s.metadata.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-400 ml-1"
                      >↗</a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Scan log */}
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <h3 className="text-sm font-semibold mb-3 text-gray-300">⚙️ Scan Log</h3>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {log.length === 0 && <p className="text-xs text-gray-600">No activity</p>}
                {log.map((entry, i) => (
                  <p key={i} className="text-xs text-gray-400 font-mono">{entry}</p>
                ))}
              </div>
            </div>

            {/* Source summary */}
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <h3 className="text-sm font-semibold mb-3 text-gray-300">🌍 Sources Monitored</h3>
              <div className="space-y-1 text-xs text-gray-500">
                {[
                  "20 Startup Launch Platforms",
                  "20 AI Tool Directories",
                  "10 Tech Communities",
                  "10 Startup Databases",
                  "10 Trend Platforms",
                  "10 Open Source Hubs",
                  "10 Tech News Sources",
                  "10 AI Research Labs",
                ].map(s => (
                  <div key={s} className="flex items-center gap-2">
                    <span className="text-green-500">●</span> {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

/**
 * /office — Phase 10: Star Office UI integration
 * Shows visual pixel office with 40 agents working in real-time
 *
 * When Star Office is running locally (port 5000):
 *   → Shows embedded iframe
 *   → Pulls Supabase agent data as context
 *
 * When offline:
 *   → Shows setup instructions + fallback animated grid
 */

import { useState, useEffect } from "react";
import { useRealtimeAgents } from "@/lib/hooks/useRealtimeAgents";
export const dynamic = "force-dynamic";

const TEAMS = [
  { id: "content",      label: "Content",      color: "#f59e0b", icon: "✍️",  agents: ["pixel","quill","buzz","canvas","radar","showcase"] },
  { id: "dev",          label: "Dev",          color: "#6366f1", icon: "⚡",  agents: ["spark","flux","minion","lint","xalt","probe","cipher"] },
  { id: "research",     label: "Research",     color: "#10b981", icon: "🔭",  agents: ["scout","sage","nexus"] },
  { id: "business",     label: "Business",     color: "#ec4899", icon: "💼",  agents: ["hunter","forge","ledger","aide"] },
  { id: "growth",       label: "Growth",       color: "#f43f5e", icon: "📈",  agents: ["pulse","orbit","vibe","reel","rank"] },
  { id: "intelligence", label: "Intel",        color: "#22d3ee", icon: "🕵️", agents: ["phantom","echo","rival","oracle","herald"] },
  { id: "ops",          label: "Ops",          color: "#8b5cf6", icon: "⚙️",  agents: ["hivemind","sentinel","tempo"] },
  { id: "founders",     label: "Founders",     color: "#f97316", icon: "🚀",  agents: ["lens","drift","gap","nova","proof","blueprint","flare"] },
];

export default function OfficePage() {
  const { agents } = useRealtimeAgents();
  const [starOfficeOnline, setStarOfficeOnline] = useState<boolean | null>(null);
  const [showIframe, setShowIframe] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Check if Star Office is running
    fetch("http://localhost:5000", { signal: AbortSignal.timeout(2000) })
      .then(r => setStarOfficeOnline(r.ok || r.status < 500))
      .catch(() => setStarOfficeOnline(false));

    const tick = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  const working  = agents.filter(a => a.status === "working" || a.status === "thinking");
  const idle     = agents.filter(a => a.status === "idle");

  const getAgentStatus = (name: string) => {
    const a = agents.find(a => a.id === name || a.name?.toLowerCase() === name);
    return a?.status || "idle";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Hive Office</h1>
            <p className="text-xs text-gray-500">
              {time.toLocaleTimeString()} — {working.length} agents active · {idle.length} idle
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full ${
              starOfficeOnline ? "bg-green-900/30 text-green-400 border border-green-800" : "bg-gray-800 text-gray-500"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${starOfficeOnline ? "bg-green-400 animate-pulse" : "bg-gray-600"}`} />
              Star Office {starOfficeOnline ? "online :5000" : "offline"}
            </div>
            {starOfficeOnline && (
              <button
                onClick={() => setShowIframe(!showIframe)}
                className="text-xs bg-blue-600/20 hover:bg-blue-600/30 border border-blue-700/50 text-blue-300 px-3 py-1.5 rounded-lg"
              >
                {showIframe ? "Hide" : "Open"} Pixel Office
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Star Office iframe */}
        {showIframe && starOfficeOnline && (
          <div className="mb-6 rounded-xl overflow-hidden border border-gray-700">
            <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-medium">Star Office UI — Pixel Agent Visualizer</span>
              <a href="http://localhost:5000" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400">
                Open fullscreen ↗
              </a>
            </div>
            <iframe
              src="http://localhost:5000"
              className="w-full"
              style={{ height: "500px" }}
              title="Star Office"
            />
          </div>
        )}

        {/* Setup instructions when offline */}
        {starOfficeOnline === false && (
          <div className="mb-6 bg-gray-900 rounded-xl p-5 border border-gray-800">
            <h2 className="text-sm font-semibold text-yellow-400 mb-3">Start Star Office UI</h2>
            <p className="text-xs text-gray-400 mb-3">
              Star Office shows your 40 agents as a pixel art office — like VoxYZ.xyz. Each agent&apos;s room lights up when they&apos;re working.
            </p>
            <div className="space-y-2">
              <div className="bg-gray-800 rounded-lg p-3 font-mono text-xs text-green-400">
                cd d:/ship-faster/_repos/Star-Office-UI
              </div>
              <div className="bg-gray-800 rounded-lg p-3 font-mono text-xs text-green-400">
                pip install -r backend/requirements.txt
              </div>
              <div className="bg-gray-800 rounded-lg p-3 font-mono text-xs text-green-400">
                python backend/app.py
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-3">
              Then refresh this page. The pixel office will appear embedded above.
            </p>
          </div>
        )}

        {/* Fallback: Our own animated agent grid */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">40 Agents — Live View</h2>
          <span className="text-xs text-gray-600">{agents.length > 0 ? "Supabase realtime" : "Loading..."}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {TEAMS.map(team => (
            <div key={team.id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              {/* Team header */}
              <div
                className="px-4 py-3 flex items-center gap-2"
                style={{ borderBottom: `1px solid ${team.color}30`, background: `${team.color}10` }}
              >
                <span>{team.icon}</span>
                <span className="text-sm font-semibold" style={{ color: team.color }}>{team.label}</span>
                <span className="ml-auto text-xs text-gray-600">{team.agents.length} agents</span>
              </div>

              {/* Agent list */}
              <div className="p-3 space-y-1.5">
                {team.agents.map(agentName => {
                  const status = getAgentStatus(agentName);
                  const isActive = status === "working" || status === "thinking";
                  return (
                    <div
                      key={agentName}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                        isActive ? "bg-gray-800" : "hover:bg-gray-800/50"
                      }`}
                    >
                      {/* Status dot */}
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        isActive ? "animate-pulse" : ""
                      }`}
                        style={{ backgroundColor: isActive ? team.color : "#374151" }}
                      />

                      {/* Name */}
                      <span className={`capitalize font-medium ${isActive ? "text-white" : "text-gray-500"}`}>
                        {agentName}
                      </span>

                      {/* Status badge */}
                      {isActive && (
                        <span className="ml-auto text-xs px-1.5 py-0.5 rounded" style={{
                          background: `${team.color}20`,
                          color: team.color,
                        }}>
                          {status}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Stats footer */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Agents", value: 40, color: "#f59e0b" },
            { label: "Active Now", value: working.length || 0, color: "#10b981" },
            { label: "Teams", value: 8, color: "#6366f1" },
            { label: "Idle", value: idle.length || 0, color: "#6b7280" },
          ].map(s => (
            <div key={s.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
              <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Phase 10 checklist */}
        <div className="mt-6 bg-gray-900/50 rounded-xl p-5 border border-gray-800 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-semibold mb-2">Phase 10 — Star Office Integration:</p>
          <p>✅ <strong className="text-gray-300">This page</strong> — Live agent grid, iframe embed when running</p>
          <p>✅ <strong className="text-gray-300">40 agents</strong> — 8 teams including FOUNDERS team (7 agents)</p>
          <p>✅ <strong className="text-gray-300">Realtime status</strong> — Supabase Realtime subscription</p>
          <p>⚙️ <strong className="text-gray-300">Star Office UI</strong> — Run <code className="text-yellow-400">python backend/app.py</code> in Star-Office-UI</p>
          <p>⚙️ <strong className="text-gray-300">Wire Supabase</strong> — Star Office backend needs SUPABASE_URL + SUPABASE_KEY in its .env</p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
export const dynamic = "force-dynamic";

interface SovereignAgent {
  id: string;
  name: string;
  role: string;
  credits: number;
  tier: "normal" | "low_compute" | "critical" | "dead";
  status: "running" | "idle" | "dead";
  tasksCompleted: number;
  tasksSucceeded: number;
  parentId?: string;
  lastActive: string;
}

interface Fleet {
  total: number;
  alive: number;
  dead: number;
  totalCredits: number;
  successRate: number;
  byTier: Record<string, number>;
}

const TIER_COLOR: Record<string, string> = {
  normal: "text-green-400 bg-green-900/30 border-green-700",
  low_compute: "text-yellow-400 bg-yellow-900/30 border-yellow-700",
  critical: "text-red-400 bg-red-900/30 border-red-700",
  dead: "text-gray-500 bg-gray-900/30 border-gray-700",
};

const TIER_BADGE: Record<string, string> = {
  normal: "🟢 Normal",
  low_compute: "🟡 Low Compute",
  critical: "🔴 Critical",
  dead: "💀 Dead",
};

const PRESET_ROLES = [
  { name: "Hunter-Alpha", preset: "Hunter-Alpha" },
  { name: "Forge-Pro", preset: "Forge-Pro" },
  { name: "Spark-Builder", preset: "Spark-Builder" },
  { name: "Scout-Recon", preset: "Scout-Recon" },
  { name: "Quill-Writer", preset: "Quill-Writer" },
];

export default function HiveAgentsPage() {
  const [fleet, setFleet] = useState<Fleet | null>(null);
  const [agents, setAgents] = useState<SovereignAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [spawning, setSpawning] = useState(false);
  const [ticking, setTicking] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState("Hunter-Alpha");
  const [customTask, setCustomTask] = useState("");
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 30));

  const fetchStatus = useCallback(async () => {
    const res = await fetch("/api/automaton/status");
    const data = await res.json();
    if (data.ok) {
      setFleet(data.fleet);
      setAgents(data.agents);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  async function spawnAgent() {
    setSpawning(true);
    addLog(`Spawning ${selectedPreset}...`);
    const res = await fetch("/api/automaton/spawn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preset: selectedPreset }),
    });
    const data = await res.json();
    if (data.ok) {
      addLog(`✅ ${data.agent.name} alive — ${data.agent.credits} credits`);
      fetchStatus();
    } else {
      addLog(`❌ Spawn failed: ${data.error}`);
    }
    setSpawning(false);
  }

  async function tickAll() {
    setTicking(true);
    addLog("Ticking all alive agents...");
    const res = await fetch("/api/automaton/tick", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId: "all", task: customTask || undefined }),
    });
    const data = await res.json();
    if (data.ok) {
      addLog(`✅ ${data.count} agents ticked — ${data.results?.filter((r: {success: boolean}) => r.success).length} succeeded`);
      fetchStatus();
    }
    setTicking(false);
  }

  async function fundAgent(agentId: string, credits: number) {
    addLog(`Funding ${agentId} with ${credits} credits...`);
    const res = await fetch("/api/automaton/fund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, credits, reason: "Kevin manual fund" }),
    });
    const data = await res.json();
    if (data.ok) {
      addLog(`✅ ${data.agentName}: ${data.creditsAfter} credits (${data.tier})${data.revived ? " REVIVED!" : ""}`);
      fetchStatus();
    }
  }

  async function killAgent(agentId: string, name: string) {
    if (!confirm(`Terminate "${name}"?`)) return;
    await fetch(`/api/automaton/fund?id=${agentId}`, { method: "DELETE" });
    addLog(`💀 ${name} terminated`);
    fetchStatus();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">🧬</div>
          <p className="text-gray-400">Loading sovereign agents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            🧬 Sovereign Agent Fleet
          </h1>
          <p className="text-gray-400 mt-1">
            Autonomous sub-agents that earn credits to survive. They die if they stop producing value.
          </p>
        </div>

        {/* Fleet overview */}
        {fleet && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-2xl font-bold text-blue-400">{fleet.alive}</div>
              <div className="text-xs text-gray-400">Alive agents</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-2xl font-bold text-green-400">{fleet.byTier.normal || 0}</div>
              <div className="text-xs text-gray-400">Normal tier</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-2xl font-bold text-yellow-400">{fleet.byTier.low_compute || 0}</div>
              <div className="text-xs text-gray-400">Low compute</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-2xl font-bold text-red-400">{fleet.byTier.critical || 0}</div>
              <div className="text-xs text-gray-400">Critical</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-2xl font-bold text-purple-400">{fleet.totalCredits}</div>
              <div className="text-xs text-gray-400">Total credits</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <h2 className="text-lg font-semibold mb-4">Spawn Agent</h2>
              <select
                value={selectedPreset}
                onChange={e => setSelectedPreset(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm mb-3"
              >
                {PRESET_ROLES.map(r => (
                  <option key={r.preset} value={r.preset}>{r.name}</option>
                ))}
              </select>
              <button
                onClick={spawnAgent}
                disabled={spawning}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium"
              >
                {spawning ? "Spawning..." : "🧬 Spawn Agent"}
              </button>
            </div>

            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <h2 className="text-lg font-semibold mb-4">Tick All Agents</h2>
              <input
                type="text"
                value={customTask}
                onChange={e => setCustomTask(e.target.value)}
                placeholder="Custom task (optional)"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm mb-3"
              />
              <button
                onClick={tickAll}
                disabled={ticking || !fleet?.alive}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium"
              >
                {ticking ? "Running..." : "⚡ Run One Turn"}
              </button>
            </div>

            {/* Activity log */}
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <h2 className="text-sm font-semibold mb-3 text-gray-400">Activity Log</h2>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {log.length === 0 && (
                  <p className="text-xs text-gray-600">No activity yet</p>
                )}
                {log.map((entry, i) => (
                  <p key={i} className="text-xs text-gray-400 font-mono">{entry}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Agent cards */}
          <div className="lg:col-span-2 space-y-3">
            {agents.length === 0 ? (
              <div className="bg-gray-900 rounded-xl p-8 border border-gray-800 text-center">
                <div className="text-4xl mb-4">🧬</div>
                <p className="text-gray-400">No sovereign agents yet.</p>
                <p className="text-gray-600 text-sm mt-1">Spawn one to start the autonomous fleet.</p>
              </div>
            ) : (
              agents.map(agent => (
                <div
                  key={agent.id}
                  className={`rounded-xl p-4 border ${TIER_COLOR[agent.tier] || TIER_COLOR.dead}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{agent.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full border text-current opacity-70">
                          {TIER_BADGE[agent.tier]}
                        </span>
                        {agent.status === "running" && (
                          <span className="text-xs text-blue-400 animate-pulse">● running</span>
                        )}
                        {agent.parentId && (
                          <span className="text-xs text-gray-500">↳ child</span>
                        )}
                      </div>
                      <p className="text-xs text-current opacity-60 mb-2">{agent.role}</p>
                      <div className="flex items-center gap-4 text-xs opacity-70">
                        <span>💰 {agent.credits} credits</span>
                        <span>✅ {agent.tasksSucceeded}/{agent.tasksCompleted} tasks</span>
                        <span>🕐 {new Date(agent.lastActive).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-3">
                      <button
                        onClick={() => fundAgent(agent.id, 10)}
                        className="text-xs bg-green-800 hover:bg-green-700 text-green-200 px-2 py-1 rounded"
                        title="+10 credits"
                      >
                        +10
                      </button>
                      {agent.tier === "dead" && (
                        <button
                          onClick={() => fundAgent(agent.id, 30)}
                          className="text-xs bg-purple-800 hover:bg-purple-700 text-purple-200 px-2 py-1 rounded"
                          title="Revive with 30 credits"
                        >
                          ♻️
                        </button>
                      )}
                      <button
                        onClick={() => killAgent(agent.id, agent.name)}
                        className="text-xs bg-red-900 hover:bg-red-800 text-red-300 px-2 py-1 rounded"
                        title="Terminate"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Credit bar */}
                  <div className="mt-3 h-1.5 bg-black/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-current opacity-60 transition-all duration-500"
                      style={{ width: `${Math.min(100, (agent.credits / 100) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bottom info */}
        <div className="mt-8 p-4 bg-gray-900/50 rounded-xl border border-gray-800 text-xs text-gray-500">
          <strong className="text-gray-400">Survival Law:</strong> Agents earn credits by completing tasks (+5) and lose credits by failing (-2) or existing (−0.5/turn).
          Agents with 0 credits die permanently. Daily grant: +10 credits to all alive agents. Successful agents with 50+ credits automatically spawn children.
          <span className="ml-2 text-purple-400">Inspired by Conway Research Automaton.</span>
        </div>
      </div>
    </div>
  );
}

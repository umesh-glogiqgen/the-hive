"use client";

import { useState, useEffect, useCallback } from "react";
export const dynamic = "force-dynamic";

interface ServiceStatus {
  name: string;
  url: string;
  port: number;
  description: string;
  category: "local" | "cloud" | "claw";
  checkUrl: string;
  online: boolean | null;
  startCmd?: string;
  docsUrl?: string;
}

const SERVICES: Omit<ServiceStatus, "online">[] = [
  // Local AI
  { name: "AirLLM", url: "http://localhost:8000", port: 8000, description: "Local LLM + RAG — reads books, PDFs, URLs. Runs 70B on 4GB VRAM.", category: "local", checkUrl: "/api/airllm/documents?status=1", startCmd: "cd _repos/airllm && python api_wrapper.py" },
  { name: "Perplexica", url: "http://localhost:3001", port: 3001, description: "Self-hosted Perplexity — deep web search with citations.", category: "local", checkUrl: "http://localhost:3001", startCmd: "cd _repos/Perplexica && npm run dev" },
  { name: "Ollama", url: "http://localhost:11434", port: 11434, description: "Local LLM runner — Llama3, Mistral, Qwen. Unlimited, offline.", category: "local", checkUrl: "http://localhost:11434/api/tags", startCmd: "ollama serve" },

  // Claws
  { name: "OpenClaw", url: "http://localhost:18789", port: 18789, description: "Agent gateway — multi-channel Telegram/Discord/WhatsApp/Slack.", category: "claw", checkUrl: "http://localhost:18789/health", startCmd: "openclaw start" },
  { name: "n8n", url: "http://localhost:5678", port: 5678, description: "4343 workflow templates — automates everything via visual editor.", category: "claw", checkUrl: "http://localhost:5678/healthz", startCmd: "cd n8n-claw && docker-compose up" },
  { name: "MaxClaw", url: "http://localhost:9377", port: 9377, description: "Go agent scheduler — long-running dev tasks, sub-agents.", category: "claw", checkUrl: "http://localhost:9377/health", startCmd: "cd claws/maxclaw && ./maxclaw gateway" },
  { name: "Camofox", url: "http://localhost:9377", port: 9377, description: "Anti-detection browser — stealth email scraping for Hunter.", category: "claw", checkUrl: "/api/system/camofox-status", startCmd: "openclaw plugins install @askjo/camofox-browser" },
  { name: "Agent Zero", url: "http://localhost:50002", port: 50002, description: "Computer-use agent — Docker, web UI, can run code.", category: "claw", checkUrl: "http://localhost:50002", startCmd: "docker run -p 50002:80 agent0ai/agent-zero" },
  { name: "Paperclip", url: "http://localhost:3100", port: 3100, description: "Company OS — goals, org chart, budgets, KPIs.", category: "claw", checkUrl: "http://localhost:3100", startCmd: "cd _repos/paperclip && pnpm dev" },

  // Cloud/always-on
  { name: "The Hive", url: "https://the-hive-iota.vercel.app", port: 443, description: "Main app — 33 agents, 7 teams, all crons running.", category: "cloud", checkUrl: "https://the-hive-iota.vercel.app/api/health" },
  { name: "ZeroClaw Keys", url: "/api/zeroclaw/status", port: 0, description: "10 API keys tracked — Gemini×4, Groq×3, Cerebras, NVIDIA, OpenRouter.", category: "cloud", checkUrl: "/api/zeroclaw/status" },
  { name: "Sovereign Agents", url: "/hive-agents", port: 0, description: "Automaton-inspired fleet — agents that earn credits or die.", category: "cloud", checkUrl: "/api/automaton/status" },
];

const CATEGORY_STYLE: Record<string, string> = {
  local: "border-blue-700 bg-blue-900/20",
  claw:  "border-purple-700 bg-purple-900/20",
  cloud: "border-green-700 bg-green-900/20",
};

const N8N_WORKFLOWS = [
  { name: "01 — Telegram ↔ Hive Brain", desc: "Messages → AI → reply", file: "01-telegram-hive-brain.json" },
  { name: "02 — Lead Gen Pipeline", desc: "Every 6h: prospects + proposals", file: "02-lead-gen-pipeline.json" },
  { name: "03 — Social Scheduler", desc: "Backup for Buzz agent — every 4h", file: "03-social-scheduler.json" },
  { name: "04 — Founders Radar", desc: "Startup idea alerts → Telegram", file: "04-founders-radar.json" },
  { name: "05 — AirLLM Daily Ingest", desc: "Books → knowledge base every day", file: "05-airllm-daily-ingest.json" },
];

export default function Phase9Page() {
  const [services, setServices] = useState<ServiceStatus[]>(
    SERVICES.map(s => ({ ...s, online: null }))
  );
  const [checking, setChecking] = useState(false);
  const [zeroclaw, setZeroclaw] = useState<{ healthPct?: number; availableKeys?: number; totalKeys?: number } | null>(null);
  const [airllmDocs, setAirllmDocs] = useState<{ count?: number; running?: boolean } | null>(null);

  const checkService = useCallback(async (service: ServiceStatus): Promise<boolean> => {
    try {
      const url = service.checkUrl.startsWith("http")
        ? service.checkUrl
        : service.checkUrl;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }, []);

  const checkAll = useCallback(async () => {
    setChecking(true);
    const updated = await Promise.all(
      services.map(async (s) => ({ ...s, online: await checkService(s) }))
    );
    setServices(updated);

    // Fetch extra details
    fetch("/api/zeroclaw/status").then(r => r.json()).then(d => setZeroclaw(d.health)).catch(() => {});
    fetch("/api/airllm/documents?status=1").then(r => r.json()).then(d => setAirllmDocs(d)).catch(() => {});

    setChecking(false);
  }, [services, checkService]);

  useEffect(() => { checkAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onlineCount = services.filter(s => s.online === true).length;
  const byCategory = (cat: string) => services.filter(s => s.category === cat);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">⚙️ Phase 9 — Full Integration Status</h1>
            <p className="text-gray-400 mt-1 text-sm">AirLLM + Perplexica + n8n + All Claws + MCP + FOUNDERS team</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm text-green-400">{onlineCount}/{services.length} services online</span>
              {zeroclaw && <span className="text-sm text-blue-400">ZeroClaw: {zeroclaw.healthPct}% ({zeroclaw.availableKeys}/{zeroclaw.totalKeys} keys)</span>}
              {airllmDocs && <span className="text-sm text-purple-400">AirLLM: {airllmDocs.running ? `${airllmDocs.count} docs` : "offline"}</span>}
            </div>
          </div>
          <button
            onClick={checkAll}
            disabled={checking}
            className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
          >
            {checking ? "Checking..." : "🔄 Refresh Status"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Local services */}
          <div>
            <h2 className="text-sm font-semibold text-blue-400 mb-3 uppercase tracking-wide">🔵 Local AI</h2>
            <div className="space-y-2">
              {byCategory("local").map(s => (
                <ServiceCard key={s.name} service={s} />
              ))}
            </div>
          </div>

          {/* Claws */}
          <div>
            <h2 className="text-sm font-semibold text-purple-400 mb-3 uppercase tracking-wide">🟣 Claws</h2>
            <div className="space-y-2">
              {byCategory("claw").map(s => (
                <ServiceCard key={s.name} service={s} />
              ))}
            </div>
          </div>

          {/* Cloud + n8n workflows */}
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-green-400 mb-3 uppercase tracking-wide">🟢 Cloud/Always-On</h2>
              <div className="space-y-2">
                {byCategory("cloud").map(s => (
                  <ServiceCard key={s.name} service={s} />
                ))}
              </div>
            </div>

            {/* n8n workflows */}
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <h2 className="text-sm font-semibold text-yellow-400 mb-3">📋 n8n Workflows (import these)</h2>
              <p className="text-xs text-gray-500 mb-3">
                Import from <code className="text-yellow-300">the-hive/n8n-workflows/</code><br/>
                Set env: <code className="text-yellow-300">HIVE_URL=http://localhost:3000</code>
              </p>
              <div className="space-y-2">
                {N8N_WORKFLOWS.map(w => (
                  <div key={w.file} className="flex items-start gap-2 text-xs">
                    <span className="text-yellow-500 mt-0.5">▶</span>
                    <div>
                      <div className="text-white font-medium">{w.name}</div>
                      <div className="text-gray-500">{w.desc}</div>
                      <code className="text-gray-600 text-xs">{w.file}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <a href="/founders" className="bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-700 rounded-xl p-4 text-center transition-all">
            <div className="text-2xl mb-1">🔭</div>
            <div className="text-sm font-medium">Founders Radar</div>
            <div className="text-xs text-gray-500">Startup intelligence</div>
          </a>
          <a href="/hive-agents" className="bg-purple-900/40 hover:bg-purple-900/60 border border-purple-700 rounded-xl p-4 text-center transition-all">
            <div className="text-2xl mb-1">🧬</div>
            <div className="text-sm font-medium">Sovereign Agents</div>
            <div className="text-xs text-gray-500">Automaton fleet</div>
          </a>
          <a href="/api/airllm/documents" target="_blank" className="bg-blue-900/40 hover:bg-blue-900/60 border border-blue-700 rounded-xl p-4 text-center transition-all">
            <div className="text-2xl mb-1">📚</div>
            <div className="text-sm font-medium">AirLLM Knowledge</div>
            <div className="text-xs text-gray-500">Ingested docs</div>
          </a>
          <a href="/api/zeroclaw/status" target="_blank" className="bg-green-900/40 hover:bg-green-900/60 border border-green-700 rounded-xl p-4 text-center transition-all">
            <div className="text-2xl mb-1">🔑</div>
            <div className="text-sm font-medium">ZeroClaw Keys</div>
            <div className="text-xs text-gray-500">10-key health</div>
          </a>
        </div>

        {/* What changed in Phase 9 */}
        <div className="mt-6 bg-gray-900/50 rounded-xl p-5 border border-gray-800 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-semibold mb-2">Phase 9 — What was built:</p>
          <p>✅ <strong className="text-gray-300">Perplexica</strong> — perplexica-service.ts: smartSearch() with Perplexica → SearxNG → DuckDuckGo fallback chain</p>
          <p>✅ <strong className="text-gray-300">AirLLM RAG</strong> — /api/airllm/{"{"}ingest,query,documents{"}"}: books + PDF ingestion, knowledge base queries</p>
          <p>✅ <strong className="text-gray-300">Research cron</strong> — Scout now uses Perplexica deep research + AirLLM context before AI analysis</p>
          <p>✅ <strong className="text-gray-300">DuckDuckGo MCP</strong> — wired into mcp-service.ts (MCP_DUCKDUCKGO_URL=http://localhost:3010)</p>
          <p>✅ <strong className="text-gray-300">n8n workflows</strong> — 5 importable JSONs: Telegram bot, lead gen, social scheduler, founders radar, AirLLM ingest</p>
          <p>✅ <strong className="text-gray-300">n8n webhook</strong> — 5 new events: perplexica_search, airllm_query, founders_scan, agent_tick, content_posted</p>
          <p>✅ <strong className="text-gray-300">FOUNDERS team</strong> — 7 agents scanning 80+ platforms every 6h (built in previous step)</p>
          <p>✅ <strong className="text-gray-300">Sovereign agents</strong> — Automaton-inspired fleet at /hive-agents (built in Phase 8)</p>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({ service }: { service: ServiceStatus }) {
  const CATEGORY_COLORS: Record<string, string> = {
    local: "border-blue-700 bg-blue-900/10",
    claw:  "border-purple-700 bg-purple-900/10",
    cloud: "border-green-700 bg-green-900/10",
  };

  return (
    <div className={`rounded-lg p-3 border ${CATEGORY_COLORS[service.category]}`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-white">{service.name}</span>
        <span className={`text-xs px-1.5 py-0.5 rounded ${
          service.online === true ? "bg-green-900 text-green-300" :
          service.online === false ? "bg-red-900/50 text-red-400" :
          "bg-gray-800 text-gray-500"
        }`}>
          {service.online === true ? "● online" : service.online === false ? "● offline" : "○ checking"}
        </span>
      </div>
      <p className="text-xs text-gray-500">{service.description}</p>
      {service.online === false && service.startCmd && (
        <code className="text-xs text-yellow-600 block mt-1">{service.startCmd}</code>
      )}
      {service.port > 0 && (
        <a href={service.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-400 mt-1 block">
          :{service.port} ↗
        </a>
      )}
    </div>
  );
}

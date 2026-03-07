"use client";

/**
 * /tools — Unified Local Tool Dashboard
 * All external tools accessible from one place: iframes + status + launch commands
 * MaxClaw (9377), n8n (5678), Paperclip (3100), AirLLM (8000), Perplexica (3001),
 * Star Office (5000), Agent Zero (50002), OpenClaw (18789), Ollama (11434)
 */

import { useState, useEffect } from "react";
export const dynamic = "force-dynamic";

interface Tool {
  name: string;
  port: number;
  url: string;
  desc: string;
  icon: string;
  category: "local-ai" | "automation" | "browser" | "monitoring" | "company-os";
  startCmd: string;
  online?: boolean | null;
}

const TOOLS: Tool[] = [
  // Local AI
  { name: "Ollama", port: 11434, url: "http://localhost:11434", desc: "Local LLMs — Llama3, Qwen, Mistral. Unlimited, offline", icon: "🦙", category: "local-ai", startCmd: "ollama serve" },
  { name: "AirLLM", port: 8000, url: "http://localhost:8000", desc: "RAG server — ingest books/PDFs, BM25 search, local answers", icon: "📚", category: "local-ai", startCmd: "cd _repos/airllm && python api_wrapper.py" },
  { name: "Perplexica", port: 3001, url: "http://localhost:3001", desc: "Self-hosted Perplexity — deep web search with citations", icon: "🔍", category: "local-ai", startCmd: "cd _repos/Perplexica && npm run dev" },

  // Automation
  { name: "n8n", port: 5678, url: "http://localhost:5678", desc: "4343 workflow templates — visual automation editor", icon: "⚡", category: "automation", startCmd: "cd n8n-claw && docker-compose up" },
  { name: "OpenClaw", port: 18789, url: "http://localhost:18789", desc: "Agent gateway — Telegram/Discord/WhatsApp/Slack multi-channel", icon: "🦞", category: "automation", startCmd: "openclaw start" },
  { name: "MaxClaw", port: 9377, url: "http://localhost:9377", desc: "Go agent scheduler — long dev tasks, sub-agents, local dashboard", icon: "⚙️", category: "automation", startCmd: "cd claws/maxclaw && ./maxclaw gateway" },
  { name: "Kestra", port: 8080, url: "http://localhost:8080", desc: "Orchestration platform — Airflow alternative, 500+ plugins", icon: "🌊", category: "automation", startCmd: "cd _repos/kestra && docker-compose up" },

  // Company OS
  { name: "Paperclip", port: 3100, url: "http://localhost:3100", desc: "Company OS — goals, org chart, budgets, KPIs for 33 agents", icon: "📎", category: "company-os", startCmd: "cd _repos/paperclip && pnpm dev" },
  { name: "Star Office", port: 5000, url: "http://localhost:5000", desc: "Pixel office UI — 33 agents shown working in real-time", icon: "🏢", category: "company-os", startCmd: "cd _repos/Star-Office-UI && python backend/app.py" },
  { name: "OpenLIT", port: 3002, url: "http://localhost:3002", desc: "LLM observability — token cost, latency, usage per agent", icon: "📊", category: "monitoring", startCmd: "cd _repos/openlit && docker-compose up" },

  // Browser Automation
  { name: "Agent Zero", port: 50002, url: "http://localhost:50002", desc: "Computer-use agent — Docker, web UI, code execution", icon: "🤖", category: "browser", startCmd: "docker run -p 50002:80 agent0ai/agent-zero" },
  { name: "Web UI (Playwright)", port: 7788, url: "http://localhost:7788", desc: "Gradio + Playwright browser automation for complex tasks", icon: "🌐", category: "browser", startCmd: "cd claws/web-ui && python webui.py" },
  { name: "Sim Workflow", port: 3010, url: "http://localhost:3010", desc: "Visual agent workflow builder — drag & drop canvas", icon: "🎨", category: "automation", startCmd: "cd _repos/sim && docker compose up" },
];

const CATEGORY_LABELS: Record<string, string> = {
  "local-ai": "Local AI",
  "automation": "Automation",
  "browser": "Browser Agents",
  "monitoring": "Monitoring",
  "company-os": "Company OS",
};

const CATEGORY_COLORS: Record<string, string> = {
  "local-ai": "border-blue-700 bg-blue-900/10",
  "automation": "border-purple-700 bg-purple-900/10",
  "browser": "border-orange-700 bg-orange-900/10",
  "monitoring": "border-green-700 bg-green-900/10",
  "company-os": "border-yellow-700 bg-yellow-900/10",
};

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>(TOOLS.map(t => ({ ...t, online: null })));
  const [activeIframe, setActiveIframe] = useState<Tool | null>(null);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const checkAll = async () => {
    setChecking(true);
    const updated = await Promise.all(
      tools.map(async t => {
        try {
          const res = await fetch(t.url, { signal: AbortSignal.timeout(2500) });
          return { ...t, online: res.ok || res.status < 500 };
        } catch {
          return { ...t, online: false };
        }
      })
    );
    setTools(updated);
    setChecking(false);
  };

  useEffect(() => { checkAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = (cmd: string, name: string) => {
    navigator.clipboard.writeText(cmd);
    setCopied(name);
    setTimeout(() => setCopied(null), 2000);
  };

  const onlineCount = tools.filter(t => t.online === true).length;
  const categories = [...new Set(TOOLS.map(t => t.category))];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gray-950/95 border-b border-gray-800 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Tool Dashboard</h1>
            <p className="text-xs text-gray-500">
              {onlineCount}/{tools.length} online — all local services
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeIframe && (
              <button
                onClick={() => setActiveIframe(null)}
                className="text-sm bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg"
              >
                ✕ Close {activeIframe.name}
              </button>
            )}
            <button
              onClick={checkAll}
              disabled={checking}
              className="text-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-50 px-3 py-1.5 rounded-lg"
            >
              {checking ? "Checking..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Iframe embed */}
        {activeIframe && (
          <div className="mb-6 rounded-xl overflow-hidden border border-gray-700 bg-gray-900">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
              <span className="text-sm font-medium">{activeIframe.icon} {activeIframe.name} — {activeIframe.url}</span>
              <div className="flex gap-2">
                <a
                  href={activeIframe.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Open in new tab ↗
                </a>
                <button onClick={() => setActiveIframe(null)} className="text-xs text-gray-500 hover:text-white">✕</button>
              </div>
            </div>
            <iframe
              src={activeIframe.url}
              className="w-full"
              style={{ height: "600px" }}
              title={activeIframe.name}
            />
          </div>
        )}

        {/* Tools grid by category */}
        {categories.map(cat => {
          const catTools = tools.filter(t => t.category === cat);
          return (
            <div key={cat} className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                {CATEGORY_LABELS[cat]}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {catTools.map(tool => (
                  <div
                    key={tool.name}
                    className={`rounded-xl p-4 border ${CATEGORY_COLORS[tool.category]} transition-all hover:brightness-110`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{tool.icon}</span>
                        <div>
                          <div className="text-sm font-semibold text-white">{tool.name}</div>
                          <div className="text-xs text-gray-500">:{tool.port}</div>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        tool.online === true ? "bg-green-900/50 text-green-400" :
                        tool.online === false ? "bg-red-900/30 text-red-500" :
                        "bg-gray-800 text-gray-600"
                      }`}>
                        {tool.online === true ? "online" : tool.online === false ? "offline" : "..."}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 mb-3">{tool.desc}</p>

                    <div className="flex gap-2">
                      {tool.online === true ? (
                        <button
                          onClick={() => setActiveIframe(tool)}
                          className="flex-1 text-xs bg-blue-600/20 hover:bg-blue-600/30 border border-blue-700/50 text-blue-300 py-1.5 rounded-lg transition-all"
                        >
                          Open Embedded
                        </button>
                      ) : (
                        <button
                          onClick={() => copy(tool.startCmd, tool.name)}
                          className="flex-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 py-1.5 rounded-lg transition-all"
                        >
                          {copied === tool.name ? "✓ Copied!" : "Copy Start Cmd"}
                        </button>
                      )}
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 px-3 py-1.5 rounded-lg"
                      >
                        ↗
                      </a>
                    </div>

                    {tool.online === false && (
                      <code className="text-xs text-yellow-600 block mt-2 truncate">{tool.startCmd}</code>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Quick links to all Hive pages */}
        <div className="mt-8 bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">All Hive Pages</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {[
              ["/", "Dashboard"], ["/hq", "HQ War Room"], ["/founders", "Founders Radar"],
              ["/hive-agents", "Sovereign Agents"], ["/phase9", "Phase 9 Status"], ["/arsenal", "Arsenal"],
              ["/research", "Research"], ["/content", "Content"], ["/gallery", "Gallery"],
              ["/revenue", "Revenue"], ["/live", "Live Feed"], ["/jobs", "Jobs"],
              ["/acquire", "Acquire"], ["/intelligence", "Intel"], ["/pipeline", "Pipeline"],
              ["/network", "Network"], ["/broadcast", "Broadcast"], ["/settings", "Settings"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-2 rounded-lg text-center transition-all"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

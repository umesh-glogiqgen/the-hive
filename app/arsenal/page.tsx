"use client";

import { useState } from "react";
export const dynamic = "force-dynamic";

interface Repo {
  name: string;
  path: string;
  desc: string;
  start?: string;
  port?: number;
  url?: string;
  tags: string[];
  highlight?: boolean;
}

const REPOS: Record<string, Repo[]> = {
  "AI Agent Frameworks": [
    { name: "agentic-flow", path: "_repos/agentic-flow", desc: "66 self-learning agents, 213 MCP tools, TypeScript. npx agentic-flow mcp start", start: "cd _repos/agentic-flow && npx agentic-flow mcp start", tags: ["typescript", "mcp", "agents"], highlight: true },
    { name: "agenticSeek", path: "_repos/agenticSeek", desc: "100% local Manus alternative — voice, autonomous web browsing, coding, Docker", start: "cd _repos/agenticSeek && docker compose up", port: 3000, tags: ["local", "voice", "browser"], highlight: true },
    { name: "suna (Kortix)", path: "_repos/suna", desc: "Complete autonomous agent platform — Docker stack, full UI, computer use", start: "cd _repos/suna && docker compose up", tags: ["autonomous", "computer-use"] },
    { name: "SuperAGI", path: "_repos/SuperAGI", desc: "Open-source autonomous AI agent framework + marketplace", start: "cd _repos/SuperAGI && docker-compose up", tags: ["agents", "marketplace"] },
    { name: "OpenManus", path: "_repos/OpenManus", desc: "Manus clone — computer use, no invite code needed", start: "cd _repos/OpenManus && pip install -r requirements.txt && python main.py", tags: ["computer-use", "python"] },
    { name: "AutoGPT", path: "_repos/AutoGPT", desc: "Original AutoGPT autonomous agent framework", start: "cd _repos/AutoGPT && python -m autogpt", tags: ["agents", "classic"] },
    { name: "AgentGPT", path: "_repos/AgentGPT", desc: "Browser-based autonomous agent builder", start: "cd _repos/AgentGPT && pnpm dev", port: 3000, tags: ["agents", "browser"] },
    { name: "agency-agents", path: "_repos/agency-agents", desc: "30+ specialist AI personas (Bezos/DHH/Munger patterns) — copy to Claude agents", start: "cp -r _repos/agency-agents/* ~/.claude/agents/", tags: ["personas", "claude"], highlight: true },
    { name: "agent-studio (AgentX)", path: "_repos/agent-studio", desc: "Modern desktop AI agent studio — Windows/Linux/macOS", start: "cd _repos/agent-studio && npm install && npm start", tags: ["desktop", "studio"] },
    { name: "ruflo", path: "_repos/ruflo", desc: "60+ agents, Q-Learning task router, WASM Rust kernels — 'very powerful'", start: "cd _repos/ruflo && npm install && npm start", tags: ["rust", "router", "wasm"], highlight: true },
    { name: "hello-agents", path: "_repos/hello-agents", desc: "Chinese guide: build agents from scratch, 0 to production", tags: ["learning", "guide"] },
  ],

  "Browser & Computer Use": [
    { name: "nanobrowser", path: "_repos/nanobrowser", desc: "Chrome extension multi-agent (Planner+Navigator) — form filling, job apps", start: "Load _repos/nanobrowser/ as Chrome unpacked extension", tags: ["chrome", "browser"], highlight: true },
    { name: "openbrowser", path: "_repos/openbrowser", desc: "Open-source browser automation agent", start: "cd _repos/openbrowser && npm install && npm start", tags: ["browser"] },
    { name: "openbrowserclaw", path: "_repos/openbrowserclaw", desc: "OpenClaw-integrated browser automation", start: "cd _repos/openbrowserclaw && npm install && npm start", tags: ["browser", "openclaw"] },
    { name: "self-operating-computer", path: "_repos/self-operating-computer", desc: "Computer control via multimodal AI — keyboard, mouse, screenshot loop", start: "cd _repos/self-operating-computer && pip install self-operating-computer && operate", tags: ["computer-use", "python"] },
    { name: "clawd-cursor", path: "_repos/clawd-cursor", desc: "Desktop automation for Spark/Minion agents", start: "cd _repos/clawd-cursor && npm start", port: 3847, tags: ["desktop", "automation"] },
    { name: "PhoneDriver", path: "_repos/PhoneDriver", desc: "AI phone control via ADB — Android automation", tags: ["android", "mobile"] },
  ],

  "Multi-LLM & Orchestration": [
    { name: "llm-council", path: "_repos/llm-council", desc: "Multi-LLM consensus: Stage 1 opinions → Stage 2 review → Chairman final answer. OpenRouter backend", start: "cd _repos/llm-council && uv sync && cd frontend && npm install && npm start", port: 5173, tags: ["consensus", "multi-llm"], highlight: true },
    { name: "maestro", path: "_repos/maestro", desc: "Run 1-6 Claude Code sessions in parallel in isolated git worktrees. Rust+TypeScript", start: "cd _repos/maestro && cargo build --release && ./target/release/maestro", tags: ["parallel", "claude", "rust"], highlight: true },
    { name: "sim", path: "_repos/sim", desc: "Visual AI agent workflow builder — drag & drop canvas, sim.ai Docker stack", start: "cd _repos/sim && docker compose -f docker-compose.prod.yml up -d", port: 3000, tags: ["visual", "workflow"] },
    { name: "Auto-Company", path: "_repos/Auto-Company", desc: "14 expert personas (Bezos/DHH/Munger), consensus.md auto-company pattern", start: "cd _repos/Auto-Company && python worker.py", tags: ["personas", "consensus"], highlight: true },
    { name: "maestro (parallel)", path: "_repos/maestro", desc: "Orchestrate 1-6 Claude Code sessions in parallel, each in isolated git worktree", tags: ["parallel", "worktree"] },
    { name: "mission-control", path: "_repos/mission-control", desc: "Agent mission control panel — multi-agent coordination dashboard", start: "cd _repos/mission-control && npm install && npm start", tags: ["dashboard", "coordination"] },
  ],

  "Research & Search": [
    { name: "Perplexica", path: "_repos/Perplexica", desc: "Self-hosted Perplexity clone — Ollama/Groq backend, full web search + citations", start: "cd _repos/Perplexica && npm run dev", port: 3001, tags: ["search", "self-hosted"], highlight: true },
    { name: "Auto-Deep-Research", path: "_repos/Auto-Deep-Research", desc: "Beats GPT-4 on GAIA benchmark — deep research for Scout/Sage agents", start: "cd _repos/Auto-Deep-Research && pip install -r requirements.txt && python run.py", tags: ["research", "gaia"], highlight: true },
    { name: "AI-Researcher", path: "_repos/AI-Researcher", desc: "Autonomous AI research assistant — web search + synthesis", start: "cd _repos/AI-Researcher && python main.py", tags: ["research", "web"] },
    { name: "KResearch", path: "_repos/KResearch", desc: "Knowledge research agent — documents, PDFs, URLs", tags: ["documents", "rag"] },
    { name: "Skills-ContextManager", path: "_repos/Skills-ContextManager", desc: "Web UI to toggle agent skills on/off — MCP server", start: "cd _repos/Skills-ContextManager && npm install && npm start", tags: ["mcp", "skills"] },
    { name: "n8n-mcp", path: "_repos/n8n-mcp", desc: "n8n documentation + node builder MCP server — 4343 workflow templates", start: "cd _repos/n8n-mcp && npm install && node dist/index.js", tags: ["mcp", "n8n"] },
  ],

  "Social & Content": [
    { name: "AutoViralAI", path: "_repos/AutoViralAI", desc: "Viral content: finds trends, generates, publishes, rewrites strategy. LangGraph + Telegram approval", start: "cd _repos/AutoViralAI && pip install -r requirements.txt && python main.py", tags: ["viral", "social"], highlight: true },
    { name: "MoneyPrinterV2", path: "_repos/MoneyPrinterV2", desc: "YouTube Shorts + Twitter + Amazon Affiliate + Google Maps cold outreach. All FREE via g4f", start: "cd _repos/MoneyPrinterV2 && python -m venv venv && pip install -r requirements.txt && python src/main.py", tags: ["youtube", "twitter", "revenue"], highlight: true },
    { name: "MoneyPrinter", path: "_repos/MoneyPrinter", desc: "YouTube Shorts automation — simpler V1", start: "cd _repos/MoneyPrinter && python main.py", tags: ["youtube", "shorts"] },
    { name: "linkedin-viral-automation", path: "_repos/linkedin-viral-automation", desc: "AI LinkedIn posts, scheduled, engagement tracking — build LinkedIn presence", start: "cd _repos/linkedin-viral-automation && python main.py", tags: ["linkedin", "viral"] },
    { name: "linkedin-post-automation", path: "_repos/linkedin-post-automation", desc: "LinkedIn post scheduler and automation", start: "cd _repos/linkedin-post-automation && python main.py", tags: ["linkedin"] },
    { name: "social_stream", path: "_repos/social_stream", desc: "Multi-platform social media stream aggregator", tags: ["social", "aggregator"] },
    { name: "VerseCrafter", path: "_repos/VerseCrafter", desc: "AI creative writing + verse generation for social content", start: "cd _repos/VerseCrafter && npm install && npm start", tags: ["creative", "writing"] },
    { name: "moyin-creator", path: "_repos/moyin-creator", desc: "AI content creator — videos, posts, audio", tags: ["video", "content"] },
  ],

  "Company OS & Productivity": [
    { name: "paperclip", path: "_repos/paperclip", desc: "Company OS — goals, org chart, budgets, KPIs for all 33 agents", start: "cd _repos/paperclip && pnpm dev", port: 3100, tags: ["company-os", "goals"], highlight: true },
    { name: "Star-Office-UI", path: "_repos/Star-Office-UI", desc: "Pixel office — agents shown working in real-time like VoxYZ. Port 5000", start: "cd _repos/Star-Office-UI && pip install -r backend/requirements.txt && python backend/app.py", port: 5000, tags: ["visual", "office", "dashboard"], highlight: true },
    { name: "kestra", path: "_repos/kestra", desc: "Open-source orchestration platform — Airflow alternative. Docker", start: "cd _repos/kestra && docker-compose up", port: 8080, tags: ["orchestration", "workflow"] },
    { name: "Cronicle", path: "_repos/Cronicle", desc: "Distributed cron job scheduler with web UI", start: "cd _repos/Cronicle && npm install && node bin/cronicled.js setup && node bin/cronicled.js start", port: 3012, tags: ["cron", "scheduler"] },
    { name: "statusnook", path: "_repos/statusnook", desc: "Status page + uptime monitoring for The Hive", start: "cd _repos/statusnook && go run main.go", port: 8080, tags: ["monitoring", "uptime"] },
    { name: "openlit", path: "_repos/openlit", desc: "LLM observability — cost tracking, token usage, latency for all AI calls", start: "cd _repos/openlit && docker-compose up", port: 3000, tags: ["observability", "monitoring"] },
    { name: "watchtower", path: "_repos/watchtower", desc: "Auto-update Docker containers — keep all services current", start: "docker run -v /var/run/docker.sock:/var/run/docker.sock containrrr/watchtower", tags: ["docker", "updates"] },
  ],

  "Dev Tools & Coding Agents": [
    { name: "pi_agent_rust", path: "_repos/pi_agent_rust", desc: "4.95x faster Rust coding agent, 12x less RAM. Perfect for Minion agent", start: "cd _repos/pi_agent_rust && cargo build --release && ./target/release/pi-agent", tags: ["rust", "coding", "fast"] },
    { name: "Dyad", path: "dyad", desc: "Local Lovable/v0 alternative — desktop app. Build full web apps locally", start: "Download from dyad.sh", tags: ["build", "local", "lovable"] },
    { name: "napkins", path: "_repos/napkins", desc: "Sketch-to-code: draw UI mockup → get working code", tags: ["design", "code-gen"] },
    { name: "vibecraft", path: "_repos/vibecraft", desc: "AI-powered vibe coding tool", tags: ["coding", "ai"] },
    { name: "visual-explainer", path: "_repos/visual-explainer", desc: "Explain code visually — diagrams from code", tags: ["docs", "visual"] },
    { name: "videoeditor", path: "_repos/videoeditor", desc: "AI video editor — for Pixel/Reel agents", tags: ["video", "editor"] },
  ],

  "Email & Outreach": [
    { name: "Scrapling", path: "_repos/Scrapling", desc: "Stealth scraper — bypass Cloudflare, extract emails from company sites. Fix Hunter!", start: "pip install scrapling", tags: ["scraping", "stealth", "email"], highlight: true },
    { name: "Auto_job_applier_linkedIn", path: "_repos/Auto_job_applier_linkedIn", desc: "Automated LinkedIn job applications — Easy Apply button, resume upload", start: "cd _repos/Auto_job_applier_linkedIn && pip install -r requirements.txt && python main.py", tags: ["jobs", "linkedin", "apply"], highlight: true },
    { name: "mail2telegram", path: "_repos/mail2telegram", desc: "Forward emails → Telegram. Get client replies instantly on phone", start: "cd _repos/mail2telegram && go build && ./mail2telegram", tags: ["email", "telegram"] },
    { name: "InstaPy", path: "_repos/InstaPy", desc: "Instagram automation — follow, like, comment for growth", start: "cd _repos/InstaPy && pip install instapy && python quickstart.py", tags: ["instagram", "growth"] },
  ],

  "Voice & Media": [
    { name: "OpenVoice", path: "_repos/OpenVoice", desc: "Instant voice cloning — NEXUS can speak in any voice", start: "cd _repos/OpenVoice && pip install -r requirements.txt && python demo.py", tags: ["voice", "tts", "clone"] },
    { name: "moonshine", path: "_repos/moonshine", desc: "Fast offline speech-to-text (STT) — better than Whisper on edge", start: "cd _repos/moonshine && pip install moonshine-onnx && python demo.py", tags: ["stt", "offline", "fast"] },
    { name: "FireRedVAD", path: "_repos/FireRedVAD", desc: "Voice activity detection — know when someone is speaking", tags: ["vad", "voice"] },
    { name: "NoizAI-skills", path: "_repos/NoizAI-skills", desc: "Noise cancellation AI skills", tags: ["audio", "noise"] },
    { name: "VerseCrafter", path: "_repos/VerseCrafter", desc: "AI verse and lyric generation", tags: ["creative", "audio"] },
  ],

  "Data & Analytics": [
    { name: "Finance-LLMs", path: "_repos/Finance-LLMs", desc: "LLMs trained/tuned for financial data — Ledger agent upgrade", tags: ["finance", "llm"] },
    { name: "Hands-On-Large-Language-Models", path: "_repos/Hands-On-Large-Language-Models", desc: "Book companion: practical LLM engineering", tags: ["learning", "llm"] },
    { name: "maths-cs-ai-compendium", path: "_repos/maths-cs-ai-compendium", desc: "Math + CS + AI reference — for AirLLM knowledge base", tags: ["reference", "math"] },
    { name: "production-agentic-rag-course", path: "_repos/production-agentic-rag-course", desc: "Production RAG course — upgrade AirLLM RAG pipeline", tags: ["rag", "course"] },
    { name: "Memori", path: "_repos/Memori", desc: "Memory system for AI agents — persistent episodic/semantic memory", start: "cd _repos/Memori && npm install && npm start", tags: ["memory", "agents"] },
  ],

  "MCP Servers": [
    { name: "n8n-mcp", path: "_repos/n8n-mcp", desc: "MCP server for n8n — access 4343 workflow templates from Claude", start: "cd _repos/n8n-mcp && node dist/index.js", tags: ["mcp", "n8n"], highlight: true },
    { name: "googleworkspace-cli", path: "_repos/googleworkspace-cli", desc: "Google Workspace CLI — Gmail, Drive, Sheets for agents", tags: ["mcp", "google"] },
    { name: "mcp-chrome", path: "_repos/mcp-chrome", desc: "Chrome MCP server — browser control from agents", start: "cd _repos/mcp-chrome && npm install && node index.js", tags: ["mcp", "chrome"] },
    { name: "Skills-ContextManager", path: "_repos/Skills-ContextManager", desc: "Web UI to toggle Claude Code skills on/off, MCP server", tags: ["mcp", "skills"] },
    { name: "skill-compose", path: "_repos/skill-compose", desc: "Compose multiple Claude skills into workflows", tags: ["mcp", "skills"] },
  ],

  "Infrastructure": [
    { name: "fonoster", path: "_repos/fonoster", desc: "Open-source Twilio alternative — calls, SMS for agent outreach", start: "cd _repos/fonoster && docker-compose up", tags: ["telephony", "calls"] },
    { name: "go-whatsapp-web-multidevice", path: "_repos/go-whatsapp-web-multidevice", desc: "WhatsApp Web multi-device API in Go — unlimited WhatsApp messaging", start: "cd _repos/go-whatsapp-web-multidevice && go run main.go", port: 3000, tags: ["whatsapp", "go"], highlight: true },
    { name: "Leon", path: "_repos/leon", desc: "Open-source personal assistant — voice, skills, home automation", start: "cd _repos/leon && npm run dev", port: 1337, tags: ["assistant", "voice"] },
    { name: "restreamer", path: "_repos/restreamer", desc: "Live streaming server — for Pixel agent video broadcasts", start: "cd _repos/restreamer && docker-compose up", port: 8080, tags: ["streaming", "video"] },
    { name: "ProzillaOS", path: "_repos/ProzillaOS", desc: "Browser-based OS UI — show The Hive as an operating system", start: "cd _repos/ProzillaOS && npm install && npm start", tags: ["ui", "os"] },
    { name: "Aurora-OS.js", path: "_repos/Aurora-OS.js", desc: "Beautiful browser-based OS interface for The Hive dashboard", start: "cd _repos/Aurora-OS.js && npm install && npm start", tags: ["ui", "os"] },
    { name: "Pake", path: "_repos/Pake", desc: "Turn any website into a desktop app (Tauri). Package The Hive as desktop app", start: "cd _repos/Pake && npm install && npm start", tags: ["desktop", "tauri"] },
  ],
};

const ALL_TAGS = ["all", "highlight", "agents", "browser", "research", "social", "mcp", "typescript", "python", "local", "revenue", "voice"];

export default function ArsenalPage() {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("all");
  const [copied, setCopied] = useState<string | null>(null);

  const copyCmd = (cmd: string, name: string) => {
    navigator.clipboard.writeText(cmd);
    setCopied(name);
    setTimeout(() => setCopied(null), 2000);
  };

  const totalRepos = Object.values(REPOS).flat().length;
  const totalCategories = Object.keys(REPOS).length;

  const filtered = Object.entries(REPOS).reduce<Record<string, Repo[]>>((acc, [cat, repos]) => {
    const matches = repos.filter(r => {
      const matchesSearch = !search ||
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.desc.toLowerCase().includes(search.toLowerCase()) ||
        r.tags.some(t => t.includes(search.toLowerCase()));
      const matchesTag = activeTag === "all" ||
        (activeTag === "highlight" ? r.highlight : r.tags.includes(activeTag));
      return matchesSearch && matchesTag;
    });
    if (matches.length > 0) acc[cat] = matches;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Arsenal</h1>
          <p className="text-gray-400 mt-1 text-sm">
            {totalRepos} repos across {totalCategories} categories — all cloned in <code className="text-yellow-400">_repos/</code>
          </p>

          <div className="flex flex-wrap gap-3 mt-4">
            <input
              type="text"
              placeholder="Search repos..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 w-64 focus:outline-none focus:border-blue-500"
            />
            <div className="flex flex-wrap gap-1">
              {ALL_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    activeTag === tag
                      ? "bg-blue-600 text-white"
                      : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Total Repos", value: totalRepos, color: "text-blue-400" },
            { label: "Categories", value: totalCategories, color: "text-purple-400" },
            { label: "Highlighted (must use)", value: Object.values(REPOS).flat().filter(r => r.highlight).length, color: "text-yellow-400" },
            { label: "With Start Commands", value: Object.values(REPOS).flat().filter(r => r.start).length, color: "text-green-400" },
          ].map(s => (
            <div key={s.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Repo sections */}
        {Object.entries(filtered).map(([category, repos]) => (
          <div key={category} className="mb-8">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              {category} <span className="text-gray-600 normal-case font-normal">({repos.length})</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {repos.map(repo => (
                <div
                  key={repo.name}
                  className={`rounded-xl p-4 border transition-all hover:border-gray-600 ${
                    repo.highlight
                      ? "border-yellow-700/50 bg-yellow-900/10"
                      : "border-gray-800 bg-gray-900/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {repo.highlight && <span className="text-yellow-400 text-xs">★</span>}
                      <span className="text-sm font-semibold text-white">{repo.name}</span>
                    </div>
                    {repo.port && (
                      <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded">
                        :{repo.port}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-400 mb-3 leading-relaxed">{repo.desc}</p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {repo.tags.map(tag => (
                      <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-gray-800 text-gray-500">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {repo.start && (
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-green-400 bg-gray-800 px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
                        {repo.start}
                      </code>
                      <button
                        onClick={() => copyCmd(repo.start!, repo.name)}
                        className="text-xs text-gray-500 hover:text-white px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 flex-shrink-0 transition-all"
                      >
                        {copied === repo.name ? "✓" : "copy"}
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-gray-600 mt-1">{repo.path}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(filtered).length === 0 && (
          <div className="text-center text-gray-600 py-20">
            No repos match &quot;{search}&quot;
          </div>
        )}
      </div>
    </div>
  );
}

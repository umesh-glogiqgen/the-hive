"use client";

/**
 * /power — The Hive Command Center
 * Unified view of all integrations, AI stack, capabilities, and controls
 */

import { useState, useEffect } from "react";
import { VoiceCommandPanel } from "@/components/VoiceCommandPanel";
export const dynamic = "force-dynamic";

interface IntegrationStatus {
  whatsapp:        boolean;
  linkedinApplier: boolean;
  agenticSeek:     boolean;
  restreamer:      boolean;
  verseCrafter:    boolean;
  osint:           boolean;
  n8n:             boolean;
  timestamp?:      string;
}

const INTEGRATIONS = [
  {
    key:     "whatsapp" as const,
    label:   "WhatsApp",
    desc:    "2B users · Direct + Group messaging",
    icon:    "📱",
    docker:  "go-whatsapp-web-multidevice",
    port:    3001,
  },
  {
    key:     "agenticSeek" as const,
    label:   "AgenticSeek",
    desc:    "Autonomous web browser · No API keys",
    icon:    "🌐",
    docker:  "agenticseek",
    port:    8000,
  },
  {
    key:     "verseCrafter" as const,
    label:   "VerseCrafter",
    desc:    "4D geometric video · Tencent ARC",
    icon:    "🎬",
    docker:  "manual (GPU required)",
    port:    7860,
  },
  {
    key:     "linkedinApplier" as const,
    label:   "LinkedIn Apply",
    desc:    "100+ applications/hour · Selenium",
    icon:    "💼",
    docker:  "manual (Python Flask)",
    port:    5000,
  },
  {
    key:     "restreamer" as const,
    label:   "Restreamer",
    desc:    "Live to YouTube/Twitch/Twitter",
    icon:    "📡",
    docker:  "datarhei/restreamer",
    port:    8082,
  },
  {
    key:     "osint" as const,
    label:   "OSINT API",
    desc:    "Sherlock + GHunt · 300+ networks",
    icon:    "🔍",
    docker:  "manual (Python Flask)",
    port:    9001,
  },
  {
    key:     "n8n" as const,
    label:   "n8n",
    desc:    "100+ workflow templates",
    icon:    "⚡",
    docker:  "n8nio/n8n",
    port:    5678,
  },
];

const PLATFORMS = [
  { name: "Telegram",   reach: "900M",  icon: "✈" },
  { name: "WhatsApp",   reach: "2B",    icon: "📱" },
  { name: "Twitter/X",  reach: "350M",  icon: "𝕏" },
  { name: "Reddit",     reach: "430M",  icon: "📖" },
  { name: "Discord",    reach: "150M",  icon: "🎮" },
  { name: "LinkedIn",   reach: "900M",  icon: "💼" },
  { name: "Bluesky",    reach: "25M",   icon: "🦋" },
  { name: "Mastodon",   reach: "8M",    icon: "🐘" },
  { name: "Instagram",  reach: "2B",    icon: "📸" },
  { name: "Dev.to",     reach: "1M",    icon: "💻" },
  { name: "Medium",     reach: "170M",  icon: "📝" },
  { name: "Hashnode",   reach: "2M",    icon: "⬡" },
  { name: "Nostr",      reach: "5M",    icon: "📡" },
  { name: "Pinterest",  reach: "450M",  icon: "📌" },
  { name: "GitHub",     reach: "100M",  icon: "⚙" },
  { name: "Tumblr",     reach: "135M",  icon: "🎨" },
  { name: "Telegraph",  reach: "10M",   icon: "✉" },
  { name: "Write.as",   reach: "2M",    icon: "✍" },
  { name: "Rentry",     reach: "1M",    icon: "📋" },
  { name: "YouTube",    reach: "2.5B",  icon: "▶" },
];

const AI_STACK = [
  { name: "Groq",        speed: "Ultra",  cost: "Free",   models: ["llama-3.3-70b", "gemma-2-9b"] },
  { name: "Cerebras",    speed: "2000 t/s", cost: "Free", models: ["llama-3.3-70b"] },
  { name: "OpenRouter",  speed: "Fast",   cost: "Free",   models: ["200+ models"] },
  { name: "Gemini",      speed: "Fast",   cost: "Free",   models: ["flash-2.0", "pro"] },
  { name: "VerseCrafter",speed: "Slow",  cost: "Local",  models: ["Wan2.1-14B (4D video)"] },
  { name: "agenticSeek", speed: "Medium",cost: "Local",  models: ["Any Ollama model"] },
];

export default function PowerPage() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<string>("");

  const fetchStatus = async () => {
    try {
      const res = await fetch("/api/power/status");
      const data = await res.json();
      setStatus(data);
      setLastRefresh(new Date().toLocaleTimeString());
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const activeCount = status ? Object.values(status).filter(v => v === true).length : 0;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-amber-500/20 bg-black/80 px-6 py-5 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                THE HIVE — <span className="text-amber-400">COMMAND CENTER</span>
              </h1>
              <p className="text-xs text-white/40">Autonomous AI Company · {PLATFORMS.length} platforms · {INTEGRATIONS.length} integrations</p>
            </div>
            <div className="flex items-center gap-3">
              {lastRefresh && (
                <span className="text-xs text-white/30">Updated {lastRefresh}</span>
              )}
              <button
                onClick={fetchStatus}
                className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400 transition-all hover:bg-amber-500/20"
              >
                Refresh
              </button>
              <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">LIVE</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Integrations Active", value: loading ? "..." : `${activeCount}/${INTEGRATIONS.length}`, color: "text-amber-400" },
            { label: "Social Platforms",    value: `${PLATFORMS.length}`,  color: "text-sky-400" },
            { label: "AI Models",           value: "200+",                  color: "text-purple-400" },
            { label: "Autonomous Agents",   value: "33",                    color: "text-emerald-400" },
          ].map(stat => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="mt-1 text-xs text-white/40">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Integrations Status */}
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/50">
              Integration Status
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {INTEGRATIONS.map(integration => {
                const online = status ? status[integration.key] : false;
                return (
                  <div
                    key={integration.key}
                    className={`flex items-start gap-3 rounded-xl border p-4 transition-all ${
                      online
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-white/10 bg-black/20"
                    }`}
                  >
                    <span className="text-xl">{integration.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-white truncate">{integration.label}</p>
                        <div className={`flex-shrink-0 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          loading ? "bg-white/10 text-white/30" :
                          online ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                        }`}>
                          <span className={`h-1 w-1 rounded-full ${
                            loading ? "bg-white/30" : online ? "bg-emerald-400" : "bg-red-400"
                          }`} />
                          {loading ? "..." : online ? "ON" : "OFF"}
                        </div>
                      </div>
                      <p className="text-[11px] text-white/40">{integration.desc}</p>
                      {!online && !loading && (
                        <p className="mt-1 text-[10px] text-white/20">
                          Port {integration.port} · {integration.docker}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[10px] text-white/20">
              Start all: <code className="text-amber-400/70">docker-compose -f docker-compose.integrations.yml up -d</code>
            </p>
          </div>

          {/* Voice Command */}
          <div className="flex flex-col gap-4">
            <VoiceCommandPanel
              placeholder="Say a command to the hive..."
              className="flex-1"
            />

            {/* Quick Actions */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">Quick Actions</p>
              <div className="flex flex-col gap-2">
                {[
                  { label: "4D Video Studio",   href: "/studio",    icon: "🎬" },
                  { label: "Live Broadcast",     href: "/broadcast", icon: "📡" },
                  { label: "OSINT Lookup",       href: "/research",  icon: "🔍" },
                  { label: "Job Hunt",           href: "/jobs",      icon: "💼" },
                  { label: "Content Dashboard",  href: "/content",   icon: "✍" },
                  { label: "Revenue",            href: "/revenue",   icon: "💰" },
                ].map(action => (
                  <a
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white/60 transition-all hover:border-amber-500/30 hover:text-amber-400"
                  >
                    <span>{action.icon}</span>
                    {action.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI Stack */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/50">AI Stack</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {AI_STACK.map(ai => (
              <div key={ai.name} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="text-sm font-bold text-white">{ai.name}</p>
                <p className="text-[10px] text-amber-400">{ai.speed}</p>
                <p className="text-[10px] text-emerald-400">{ai.cost}</p>
                <p className="mt-1 text-[10px] text-white/30">{ai.models[0]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Reach */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Platform Reach</p>
            <p className="text-xs text-amber-400 font-bold">
              ~{PLATFORMS.reduce((acc, p) => {
                const num = parseFloat(p.reach.replace(/[MB]/g, ""));
                const mult = p.reach.includes("B") ? 1000 : 1;
                return acc + num * mult;
              }, 0).toFixed(0)}M+ potential reach
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <div key={p.name} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-3 py-1.5">
                <span className="text-sm">{p.icon}</span>
                <span className="text-xs text-white/60">{p.name}</span>
                <span className="text-[10px] text-amber-400 font-bold">{p.reach}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Capabilities */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title:  "Video Generation",
              icon:   "🎬",
              items:  ["VerseCrafter 4D (GPU)", "Pollinations seedance", "HuggingFace models", "Kling AI · MiniMax"],
            },
            {
              title:  "Web Intelligence",
              icon:   "🌐",
              items:  ["agenticSeek (local AI browser)", "Firecrawl scraping", "Google News RSS", "SearXNG private search"],
            },
            {
              title:  "Business Automation",
              icon:   "💼",
              items:  ["LinkedIn auto-apply 100/hr", "Hunter prospect finding", "Forge cold email 7-sequence", "Ledger financial modeling"],
            },
            {
              title:  "OSINT & Security",
              icon:   "🔍",
              items:  ["Sherlock 300+ networks", "GHunt Google accounts", "spiderfoot 200+ modules", "Cipher security audits"],
            },
          ].map(cap => (
            <div key={cap.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="mb-3 flex items-center gap-2">
                <span className="text-2xl">{cap.icon}</span>
                <p className="text-sm font-bold text-white">{cap.title}</p>
              </div>
              <ul className="space-y-1">
                {cap.items.map(item => (
                  <li key={item} className="flex items-start gap-1.5 text-xs text-white/50">
                    <span className="mt-0.5 text-amber-400/60">›</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

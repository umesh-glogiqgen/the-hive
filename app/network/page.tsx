"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";
export const dynamic = "force-dynamic";

// ── TEAM COLOURS ──────────────────────────────────────────────────────────────
const TEAM_COLOR: Record<string, string> = {
  content:      "#ec4899",
  dev:          "#3b82f6",
  research:     "#8b5cf6",
  business:     "#f59e0b",
  growth:       "#10b981",
  intelligence: "#ef4444",
  ops:          "#06b6d4",
};

// ── AGENT NODES (id, name, team, x%, y%) ─────────────────────────────────────
const NODES = [
  // Content
  { id:"pixel",     name:"Pixel",     team:"content",      x:12,  y:15 },
  { id:"quill",     name:"Quill",     team:"content",      x:20,  y:8  },
  { id:"buzz",      name:"Buzz",      team:"content",      x:28,  y:15 },
  { id:"canvas",    name:"Canvas",    team:"content",      x:8,   y:28 },
  { id:"radar",     name:"Radar",     team:"content",      x:22,  y:28 },
  { id:"showcase",  name:"Showcase",  team:"content",      x:30,  y:22 },
  // Dev
  { id:"minion",    name:"Minion",    team:"dev",          x:50,  y:8  },
  { id:"lint",      name:"Lint",      team:"dev",          x:58,  y:15 },
  { id:"xalt",      name:"Xalt",      team:"dev",          x:42,  y:15 },
  { id:"probe",     name:"Probe",     team:"dev",          x:50,  y:22 },
  { id:"spark",     name:"Spark",     team:"dev",          x:40,  y:28 },
  { id:"flux",      name:"Flux",      team:"dev",          x:58,  y:28 },
  { id:"cipher",    name:"Cipher",    team:"dev",          x:66,  y:20 },
  // Research
  { id:"scout",     name:"Scout",     team:"research",     x:78,  y:8  },
  { id:"sage",      name:"Sage",      team:"research",     x:86,  y:15 },
  { id:"nexus",     name:"Nexus",     team:"research",     x:78,  y:22 },
  // Business
  { id:"forge",     name:"Forge",     team:"business",     x:12,  y:55 },
  { id:"ledger",    name:"Ledger",    team:"business",     x:20,  y:62 },
  { id:"hunter",    name:"Hunter",    team:"business",     x:8,   y:68 },
  { id:"aide",      name:"Aide",      team:"business",     x:26,  y:68 },
  // Growth
  { id:"pulse",     name:"Pulse",     team:"growth",       x:42,  y:55 },
  { id:"orbit",     name:"Orbit",     team:"growth",       x:50,  y:62 },
  { id:"vibe",      name:"Vibe",      team:"growth",       x:38,  y:68 },
  { id:"reel",      name:"Reel",      team:"growth",       x:54,  y:68 },
  { id:"rank",      name:"Rank",      team:"growth",       x:46,  y:75 },
  // Intelligence
  { id:"phantom",   name:"Phantom",   team:"intelligence", x:70,  y:55 },
  { id:"echo",      name:"Echo",      team:"intelligence", x:78,  y:62 },
  { id:"rival",     name:"Rival",     team:"intelligence", x:66,  y:68 },
  { id:"oracle",    name:"Oracle",    team:"intelligence", x:82,  y:68 },
  { id:"herald",    name:"Herald",    team:"intelligence", x:74,  y:75 },
  // Ops
  { id:"hivemind",  name:"Hivemind",  team:"ops",          x:88,  y:55 },
  { id:"sentinel",  name:"Sentinel",  team:"ops",          x:92,  y:65 },
  { id:"tempo",     name:"Tempo",     team:"ops",          x:84,  y:72 },
];

interface Signal {
  id: string;
  agent_id: string;
  type: string;
  message: string;
  created_at: string;
}

interface Pulse {
  id: string;
  from: string;
  to: string;
  progress: number; // 0..1
  color: string;
  message: string;
}

// Smart routing: which agent talks to which based on signal type
function getTargetAgent(fromId: string, type: string): string | null {
  const routes: Record<string, Record<string, string>> = {
    spark:    { started: "minion", completed: "xalt", thinking: "flux" },
    minion:   { completed: "xalt", thinking: "lint", started: "probe" },
    scout:    { found: "sage",     completed: "nexus" },
    sage:     { completed: "oracle" },
    hunter:   { found: "forge",    completed: "ledger" },
    forge:    { completed: "hunter" },
    quill:    { completed: "buzz", thinking: "canvas" },
    buzz:     { completed: "pixel" },
    hivemind: { started: "sentinel", completed: "tempo" },
    cipher:   { completed: "probe" },
    pulse:    { completed: "orbit" },
    rank:     { completed: "radar" },
  };
  return routes[fromId]?.[type] ?? null;
}

export default function NetworkPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const [activeAgents, setActiveAgents] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState({ total: 0, active: 0, messages: 0 });
  const pulsesRef = useRef<Pulse[]>([]);
  const animRef = useRef<number>(0);

  // ── Load initial signals ──────────────────────────────────────────────────
  useEffect(() => {
    supabase
      .from("signals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data) {
          setSignals(data);
          const active = new Set(data.slice(0, 10).map((s: Signal) => s.agent_id));
          setActiveAgents(active);
          setStats({ total: NODES.length, active: active.size, messages: data.length });
        }
      });
  }, []);

  // ── Supabase Realtime subscription ───────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel("network-signals")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "signals" }, (payload) => {
        const sig = payload.new as Signal;
        setSignals(prev => [sig, ...prev].slice(0, 100));
        setActiveAgents(prev => new Set([...prev, sig.agent_id]));
        setStats(prev => ({ ...prev, messages: prev.messages + 1, active: Math.min(prev.active + 1, 33) }));

        // Create animated pulse between agents
        const target = getTargetAgent(sig.agent_id, sig.type);
        if (target) {
          const color = TEAM_COLOR[NODES.find(n => n.id === sig.agent_id)?.team ?? "ops"];
          const pulse: Pulse = {
            id: `${Date.now()}-${Math.random()}`,
            from: sig.agent_id,
            to: target,
            progress: 0,
            color,
            message: sig.message.slice(0, 40),
          };
          pulsesRef.current = [...pulsesRef.current, pulse];
          setPulses([...pulsesRef.current]);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // ── Canvas animation loop ─────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    function getPos(id: string) {
      const node = NODES.find(n => n.id === id);
      if (!node) return { x: 50, y: 50 };
      const w = canvas!.offsetWidth;
      const h = canvas!.offsetHeight;
      return { x: (node.x / 100) * w, y: (node.y / 100) * h };
    }

    function draw() {
      if (!ctx || !canvas) return;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      // Background grid
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Static connection lines between same-team agents
      const teams = [...new Set(NODES.map(n => n.team))];
      teams.forEach(team => {
        const teamNodes = NODES.filter(n => n.team === team);
        const color = TEAM_COLOR[team];
        for (let i = 0; i < teamNodes.length - 1; i++) {
          const a = getPos(teamNodes[i].id);
          const b = getPos(teamNodes[i + 1].id);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = color + "22";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Animated pulses
      const alive: Pulse[] = [];
      pulsesRef.current.forEach(pulse => {
        const from = getPos(pulse.from);
        const to = getPos(pulse.to);
        const t = pulse.progress;

        // Draw trail line
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = pulse.color + "15";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw moving dot
        const px = from.x + (to.x - from.x) * t;
        const py = from.y + (to.y - from.y) * t;

        // Glow
        const grad = ctx.createRadialGradient(px, py, 0, px, py, 12);
        grad.addColorStop(0, pulse.color + "cc");
        grad.addColorStop(1, pulse.color + "00");
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = pulse.color;
        ctx.fill();

        if (pulse.progress < 1) {
          alive.push({ ...pulse, progress: pulse.progress + 0.012 });
        }
      });
      pulsesRef.current = alive;

      // Draw agent nodes
      NODES.forEach(node => {
        const pos = getPos(node.id);
        const color = TEAM_COLOR[node.team];
        const isActive = activeAgents.has(node.id);
        const r = isActive ? 14 : 10;

        // Active ring pulse
        if (isActive) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 6 + Math.sin(Date.now() / 400 + pos.x) * 3, 0, Math.PI * 2);
          ctx.strokeStyle = color + "44";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Node circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? color : color + "44";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label
        ctx.fillStyle = isActive ? "#ffffff" : "#ffffff88";
        ctx.font = `${isActive ? "bold " : ""}10px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(node.name, pos.x, pos.y + r + 12);
      });

      animRef.current = requestAnimationFrame(draw);
    }

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [activeAgents]);

  const teamGroups = [...new Set(NODES.map(n => n.team))];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-yellow-400">⬡</span> The Hive — Agent Network
          </h1>
          <p className="text-xs text-white/40 mt-0.5">Real-time agent communication via Supabase</p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-yellow-400">{stats.total}</div>
            <div className="text-xs text-white/40">Agents</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">{stats.active}</div>
            <div className="text-xs text-white/40">Active</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-400">{stats.messages}</div>
            <div className="text-xs text-white/40">Signals</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-400">{pulses.length}</div>
            <div className="text-xs text-white/40">Live Pulses</div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Canvas — agent network */}
        <div className="flex-1 relative">
          <canvas
            ref={canvasRef}
            className="w-full h-full"
            style={{ background: "radial-gradient(ellipse at center, #0a0a1a 0%, #000000 100%)" }}
          />

          {/* Team legend overlay */}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            {teamGroups.map(team => (
              <div key={team} className="flex items-center gap-1.5 bg-black/60 rounded px-2 py-1 text-xs border border-white/10">
                <div className="w-2 h-2 rounded-full" style={{ background: TEAM_COLOR[team] }} />
                <span className="text-white/60 capitalize">{team}</span>
              </div>
            ))}
          </div>

          {/* LIVE indicator */}
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-white/60">LIVE</span>
          </div>
        </div>

        {/* Signal feed */}
        <div className="w-72 border-l border-white/10 flex flex-col">
          <div className="px-4 py-3 border-b border-white/10">
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Signal Feed</p>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {signals.length === 0 && (
              <div className="text-center text-white/20 text-xs py-8">
                Waiting for agent signals...
                <br />
                <span className="text-white/10">Run a task to see agents communicate</span>
              </div>
            )}
            {signals.map((sig) => {
              const node = NODES.find(n => n.id === sig.agent_id);
              const color = TEAM_COLOR[node?.team ?? "ops"];
              return (
                <div
                  key={sig.id}
                  className="rounded-lg p-2.5 border text-xs"
                  style={{ borderColor: color + "33", background: color + "0a" }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold" style={{ color }}>
                      {node?.name ?? sig.agent_id}
                    </span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full"
                      style={{ background: color + "22", color }}
                    >
                      {sig.type}
                    </span>
                  </div>
                  <p className="text-white/60 leading-snug">{sig.message}</p>
                  <p className="text-white/20 mt-1">
                    {new Date(sig.created_at).toLocaleTimeString()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Bottom: fire a test pulse */}
          <div className="px-3 py-3 border-t border-white/10">
            <button
              onClick={async () => {
                await fetch("/api/engine/tick", { method: "POST" });
              }}
              className="w-full py-2 rounded-lg text-xs font-semibold bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/20 transition"
            >
              ⚡ Trigger Agent Tick
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

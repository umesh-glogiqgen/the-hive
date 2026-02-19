'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

/* ─── Team config ────────────────────────────────────────── */
const TEAMS = [
  {
    id: 'content', label: 'Content', color: '#f59e0b', bg: '#1a1200',
    border: '#f59e0b30',
    agents: [
      { id: 'pixel',    icon: '🎨', role: 'Designer'  },
      { id: 'quill',    icon: '✍️',  role: 'Writer'    },
      { id: 'buzz',     icon: '📢', role: 'Publisher'  },
      { id: 'canvas',   icon: '🖼️',  role: 'Visuals'   },
      { id: 'radar',    icon: '📡', role: 'Trends'     },
      { id: 'showcase', icon: '🌟', role: 'Showcase'   },
    ],
  },
  {
    id: 'dev', label: 'Dev', color: '#6366f1', bg: '#0c0c1e',
    border: '#6366f130',
    agents: [
      { id: 'minion', icon: '💻', role: 'Coder'    },
      { id: 'lint',   icon: '🔍', role: 'Reviewer' },
      { id: 'xalt',   icon: '🚀', role: 'Deploy'   },
      { id: 'probe',  icon: '🧪', role: 'Testing'  },
      { id: 'spark',  icon: '💡', role: 'Ideas'    },
      { id: 'flux',   icon: '🎭', role: 'UX/UI'   },
    ],
  },
  {
    id: 'research', label: 'Research', color: '#10b981', bg: '#001a0e',
    border: '#10b98130',
    agents: [
      { id: 'scout', icon: '🔭', role: 'Scanner'  },
      { id: 'sage',  icon: '🧠', role: 'Analyst'  },
      { id: 'nexus', icon: '🕸️',  role: 'Connector'},
    ],
  },
  {
    id: 'business', label: 'Business', color: '#ec4899', bg: '#1a001a',
    border: '#ec489930',
    agents: [
      { id: 'forge',  icon: '🔨', role: 'Proposals'},
      { id: 'ledger', icon: '💰', role: 'Finance'  },
      { id: 'hunter', icon: '🎯', role: 'Gig Hunt' },
    ],
  },
  {
    id: 'ops', label: 'Ops', color: '#8b5cf6', bg: '#0e0018',
    border: '#8b5cf630',
    agents: [
      { id: 'hivemind', icon: '👁️',  role: 'Coordinator'},
      { id: 'sentinel', icon: '🛡️',  role: 'Monitor'    },
      { id: 'tempo',    icon: '⏱️',  role: 'Scheduler'  },
    ],
  },
]

/* ─── Pixel character component ──────────────────────────── */
function PixelAgent({
  icon, name, role, status, color, lastTask,
}: {
  icon: string; name: string; role: string
  status: string; color: string; lastTask?: string
}) {
  const isWorking  = status === 'working'
  const isThinking = status === 'thinking'
  const isActive   = isWorking || isThinking

  return (
    <div className="flex flex-col items-center gap-1 group relative">
      {/* Speech bubble */}
      {isActive && lastTask && (
        <div
          className="absolute -top-8 left-1/2 -translate-x-1/2 text-[9px] whitespace-nowrap
                     px-2 py-0.5 rounded border z-10 max-w-[120px] truncate text-center"
          style={{
            background: '#000',
            borderColor: color + '60',
            color: color,
            boxShadow: `0 0 8px ${color}30`,
          }}
        >
          {lastTask}
        </div>
      )}

      {/* Pixel avatar */}
      <div
        className="relative w-10 h-10 rounded flex items-center justify-center text-lg
                   transition-all duration-300 cursor-default select-none"
        style={{
          background: isActive ? color + '22' : '#ffffff08',
          border: `1px solid ${isActive ? color + '80' : '#ffffff10'}`,
          boxShadow: isActive ? `0 0 16px ${color}50, inset 0 0 8px ${color}20` : 'none',
          animation: isWorking ? 'bounce 0.6s ease-in-out infinite alternate'
                   : isThinking ? 'pulse-slow 1.4s ease-in-out infinite'
                   : 'none',
          imageRendering: 'pixelated',
        }}
      >
        <span style={{ imageRendering: 'pixelated', fontSize: '18px' }}>{icon}</span>

        {/* Status dot */}
        <div
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-black"
          style={{
            background: isWorking ? '#22c55e'
                      : isThinking ? '#f59e0b'
                      : '#374151',
            boxShadow: isActive ? `0 0 6px ${isWorking ? '#22c55e' : '#f59e0b'}` : 'none',
            animation: isActive ? 'blink 1s step-end infinite' : 'none',
          }}
        />

        {/* Thinking dots */}
        {isThinking && (
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-0.5">
            {[0,1,2].map(i => (
              <div
                key={i}
                className="w-1 h-1 rounded-full"
                style={{
                  background: color,
                  animation: `thinking-dot 1s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Name + role */}
      <div className="text-center">
        <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color }}>
          {name}
        </div>
        <div className="text-[8px] text-white/30 uppercase tracking-wider">{role}</div>
      </div>
    </div>
  )
}

/* ─── Team room ──────────────────────────────────────────── */
function TeamRoom({
  team, agents,
}: {
  team: typeof TEAMS[0]
  agents: Record<string, { status: string; currentTask?: string; tasksCompleted?: number }>
}) {
  const activeCount = team.agents.filter(a => {
    const s = agents[a.id]?.status
    return s === 'working' || s === 'thinking'
  }).length

  return (
    <div
      className="rounded-xl border p-4 flex flex-col gap-3 relative overflow-hidden"
      style={{
        background: team.bg,
        borderColor: activeCount > 0 ? team.color + '60' : team.color + '20',
        boxShadow: activeCount > 0 ? `0 0 24px ${team.color}15` : 'none',
      }}
    >
      {/* Room floor scanlines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, #fff 3px, #fff 4px)',
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-sm"
            style={{
              background: team.color,
              boxShadow: `0 0 6px ${team.color}`,
              imageRendering: 'pixelated',
            }}
          />
          <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: team.color }}>
            {team.label}
          </span>
        </div>
        {activeCount > 0 && (
          <div
            className="text-[9px] px-1.5 py-0.5 rounded font-bold"
            style={{
              background: team.color + '20',
              color: team.color,
              border: `1px solid ${team.color}40`,
            }}
          >
            {activeCount} active
          </div>
        )}
      </div>

      {/* Pixel floor strip */}
      <div
        className="h-px w-full"
        style={{
          background: `linear-gradient(to right, transparent, ${team.color}40, transparent)`,
        }}
      />

      {/* Agents grid */}
      <div className="grid grid-cols-3 gap-x-3 gap-y-5 relative z-10 pt-2">
        {team.agents.map(a => {
          const dbAgent = agents[a.id]
          return (
            <PixelAgent
              key={a.id}
              icon={a.icon}
              name={a.id}
              role={a.role}
              status={dbAgent?.status ?? 'idle'}
              color={team.color}
              lastTask={dbAgent?.currentTask}
            />
          )
        })}
      </div>

      {/* Task count */}
      <div className="text-center relative z-10">
        <span className="text-[9px] text-white/20">
          {team.agents.reduce((s, a) => s + (agents[a.id]?.tasksCompleted ?? 0), 0)} tasks done
        </span>
      </div>
    </div>
  )
}

/* ─── Signal row ─────────────────────────────────────────── */
function SignalRow({ sig, teamColor }: { sig: { agent_id: string; type: string; message: string; created_at: string }; teamColor: string }) {
  const typeColors: Record<string, string> = {
    task_complete: '#22c55e',
    task_start:    '#6366f1',
    social_post:   '#f59e0b',
    error:         '#ef4444',
    info:          '#60a5fa',
  }
  const c = typeColors[sig.type] ?? teamColor

  return (
    <div className="flex items-start gap-2 py-1.5 border-b border-white/5 last:border-0">
      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: c, boxShadow: `0 0 4px ${c}` }} />
      <div className="flex-1 min-w-0">
        <span className="text-[10px] font-bold uppercase mr-2" style={{ color: c }}>{sig.agent_id}</span>
        <span className="text-[10px] text-white/50 break-words">{sig.message}</span>
      </div>
    </div>
  )
}

/* ─── Main page ──────────────────────────────────────────── */
export default function PixelPage() {
  const { agents: dbAgents } = useRealtimeAgents()
  const { signals }          = useRealtimeSignals()
  const [now, setNow]        = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  /* Turn agent array into lookup map */
  const agentMap: Record<string, { status: string; currentTask?: string; tasksCompleted?: number }> = {}
  dbAgents.forEach(a => {
    agentMap[a.id ?? a.name?.toLowerCase() ?? ''] = {
      status:        a.status ?? 'idle',
      currentTask:   a.current_task_id ?? undefined,
      tasksCompleted: a.tasks_completed ?? 0,
    }
  })

  const totalActive = dbAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const totalTasks  = dbAgents.reduce((s, a) => s + (a.tasks_completed ?? 0), 0)

  /* Team color lookup for signals */
  const agentTeamColor: Record<string, string> = {}
  TEAMS.forEach(t => t.agents.forEach(a => { agentTeamColor[a.id] = t.color }))

  return (
    <div className="min-h-screen bg-[#050508] text-white overflow-x-hidden">

      {/* CSS animations */}
      <style>{`
        @keyframes bounce {
          from { transform: translateY(0px); }
          to   { transform: translateY(-4px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.6; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes thinking-dot {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50%       { opacity: 1;   transform: scale(1.2); }
        }
        @keyframes scanline {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        @keyframes signal-in {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* CRT scanline sweep */}
      <div
        className="fixed inset-x-0 top-0 h-40 pointer-events-none z-50 opacity-[0.02]"
        style={{
          background: 'linear-gradient(to bottom, transparent, #fff 50%, transparent)',
          animation: 'scanline 6s linear infinite',
        }}
      />

      {/* ── NAV ── */}
      <nav className="fixed top-0 inset-x-0 z-40 border-b border-white/5 bg-[#050508]/90 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded flex items-center justify-center text-black font-black text-sm bg-yellow-400"
                 style={{ imageRendering: 'pixelated' }}>
              ⬡
            </div>
            <span className="font-black text-base tracking-tight">THE HIVE</span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-[10px] font-bold">PIXEL LIVE</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-white/40">
            <span>{now.toLocaleTimeString()}</span>
            <span className="text-white/20">·</span>
            <span className="text-green-400 font-bold">{totalActive} working</span>
            <span className="text-white/20">·</span>
            <span>{totalTasks} tasks total</span>
          </div>

          <div className="flex items-center gap-3">
            {[
              ['/', 'Home'],
              ['/live', 'Live'],
              ['/gallery', 'Gallery'],
              ['/research', 'Research'],
              ['/settings', 'Settings'],
            ].map(([href, label]) => (
              <Link key={href} href={href}
                className="text-[11px] text-white/40 hover:text-white/80 transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* ── MAIN ── */}
      <div className="max-w-[1600px] mx-auto px-4 pt-20 pb-12">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight mb-1">
            <span className="text-white">AGENT </span>
            <span className="text-yellow-400">WORLD</span>
          </h1>
          <p className="text-white/30 text-xs uppercase tracking-[0.3em]">
            21 agents · 5 teams · live view
          </p>
        </div>

        {/* ── 5 TEAM ROOMS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
          {TEAMS.map(team => (
            <TeamRoom key={team.id} team={team} agents={agentMap} />
          ))}
        </div>

        {/* ── STATS BAR ── */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {TEAMS.map(team => {
            const active = team.agents.filter(a => {
              const s = agentMap[a.id]?.status
              return s === 'working' || s === 'thinking'
            }).length
            const done = team.agents.reduce((s, a) => s + (agentMap[a.id]?.tasksCompleted ?? 0), 0)
            return (
              <div
                key={team.id}
                className="rounded-lg border p-3 text-center"
                style={{ borderColor: team.color + '30', background: team.bg }}
              >
                <div className="text-2xl font-black" style={{ color: team.color }}>{done}</div>
                <div className="text-[9px] uppercase tracking-wider text-white/30 mt-0.5">{team.label} tasks</div>
                {active > 0 && (
                  <div className="text-[9px] mt-1 font-bold" style={{ color: team.color }}>
                    {active} active
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* ── LIVE SIGNAL FEED ── */}
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/60">
              Live Signal Feed
            </span>
            <span className="ml-auto text-[10px] text-white/20">{signals.length} signals</span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-0"
               style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
            {signals.slice(0, 40).map((sig, i) => (
              <div key={sig.id ?? i} style={{ animation: `signal-in 0.3s ease ${i * 0.02}s both` }}>
                <SignalRow sig={sig as any} teamColor={agentTeamColor[sig.agent_id ?? ''] ?? '#6366f1'} />
              </div>
            ))}
            {signals.length === 0 && (
              <div className="text-center py-6 text-white/20 text-xs">
                Waiting for agent signals...
              </div>
            )}
          </div>
        </div>

        {/* ── LEGEND ── */}
        <div className="mt-4 flex items-center justify-center gap-6 flex-wrap">
          {[
            { color: '#22c55e', label: 'Working' },
            { color: '#f59e0b', label: 'Thinking' },
            { color: '#374151', label: 'Idle' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
              <span className="text-[10px] text-white/30 uppercase tracking-wider">{label}</span>
            </div>
          ))}
          <span className="text-white/10 text-[10px]">·</span>
          <span className="text-[10px] text-white/20">Powered by Supabase Realtime</span>
        </div>
      </div>
    </div>
  )
}
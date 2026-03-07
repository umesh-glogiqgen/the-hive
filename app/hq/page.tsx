'use client'

/**
 * THE HIVE — COMPANY HQ
 * One unified war room showing everything the company is doing.
 * Better than any other autonomous company dashboard out there.
 * 33 agents. 7 teams. Real-time. All in one page.
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useState, useCallback, useRef } from 'react'
export const dynamic = "force-dynamic";

// ── A2A message feed hook ──────────────────────────────────────────────────────
function useAgentMessages() {
  const [messages, setMessages] = useState<Array<{
    id: string; from_agent: string; to_agent: string;
    type: string; payload: Record<string, unknown>; created_at: string;
  }>>([])

  useEffect(() => {
    // Fetch recent A2A messages (last 20)
    const fetchMessages = async () => {
      try {
        const res = await fetch('/api/agent/message?agent=all&limit=20')
        const data = await res.json()
        if (data.ok) setMessages(data.messages || [])
      } catch { /* ignore */ }
    }
    fetchMessages()
    const interval = setInterval(fetchMessages, 15_000) // refresh every 15s
    return () => clearInterval(interval)
  }, [])

  return messages
}

// ── Team config ────────────────────────────────────────────
const TEAMS = [
  { id: 'content',      label: 'Content',      color: '#f59e0b', icon: '📝', agents: ['pixel','quill','buzz','canvas','radar','showcase'],            pipeline: '/api/cron/content' },
  { id: 'dev',          label: 'Dev',          color: '#6366f1', icon: '💻', agents: ['minion','lint','xalt','probe','spark','flux','cipher'],         pipeline: '/api/cron/dev' },
  { id: 'research',     label: 'Research',     color: '#10b981', icon: '🔭', agents: ['scout','sage','nexus'],                                         pipeline: '/api/cron/research' },
  { id: 'business',     label: 'Business',     color: '#ec4899', icon: '💼', agents: ['forge','ledger','hunter','aide'],                               pipeline: '/api/cron/business' },
  { id: 'growth',       label: 'Growth',       color: '#f43f5e', icon: '📈', agents: ['pulse','orbit','vibe','reel','rank'],                           pipeline: '/api/cron/outreach' },
  { id: 'intelligence', label: 'Intelligence', color: '#22d3ee', icon: '🔍', agents: ['phantom','echo','rival','oracle','herald'],                     pipeline: '/api/cron/research' },
  { id: 'ops',          label: 'Ops',          color: '#8b5cf6', icon: '⚙️', agents: ['hivemind','sentinel','tempo'],                                  pipeline: '/api/cron/ops' },
]

const PLATFORMS = [
  { id: 'telegram',  label: 'Telegram',  color: '#229ED9', icon: '📨' },
  { id: 'bluesky',   label: 'Bluesky',   color: '#0085ff', icon: '🦋' },
  { id: 'discord',   label: 'Discord',   color: '#5865F2', icon: '💬' },
  { id: 'devto',     label: 'Dev.to',    color: '#08090a', icon: '📰' },
  { id: 'mastodon',  label: 'Mastodon',  color: '#563acc', icon: '🐘' },
  { id: 'hashnode',  label: 'Hashnode',  color: '#2563eb', icon: '✍️'  },
]

// ── Types ──────────────────────────────────────────────────
interface Task {
  id: string
  agent_id: string
  title: string
  status: string
  created_at: string
  output?: { result?: string; images?: string[] } | null
}

interface StatusData {
  social: Record<string, boolean>
  ai: Record<string, boolean>
  summary: { activeSocial: number; totalSocial: number; activeAI: number; totalAI: number }
}

// ── Sub-components ─────────────────────────────────────────

function StatCard({ label, value, sub, color, icon }: { label: string; value: string | number; sub?: string; color: string; icon: string }) {
  return (
    <div className="rounded-xl border p-4 flex flex-col gap-1 relative overflow-hidden"
         style={{ borderColor: color + '30', background: color + '08' }}>
      <div className="absolute top-2 right-3 text-2xl opacity-20">{icon}</div>
      <div className="text-3xl font-black tabular-nums" style={{ color }}>{value}</div>
      <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">{label}</div>
      {sub && <div className="text-[9px] text-white/25 mt-0.5">{sub}</div>}
    </div>
  )
}

function HealthBadge({ label, status }: { label: string; status: 'green' | 'yellow' | 'red' }) {
  const colors = { green: '#22c55e', yellow: '#f59e0b', red: '#ef4444' }
  const labels = { green: 'OK', yellow: 'WARN', red: 'DOWN' }
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
      <span className="text-[11px] text-white/50">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: colors[status], boxShadow: `0 0 4px ${colors[status]}` }} />
        <span className="text-[10px] font-bold" style={{ color: colors[status] }}>{labels[status]}</span>
      </div>
    </div>
  )
}

// ── A2A Message Feed Component ─────────────────────────────────────────────────
const MSG_TYPE_COLOR: Record<string, string> = {
  delegate_task:  '#6366f1',
  task_complete:  '#22c55e',
  request_help:   '#f59e0b',
  data_share:     '#0ea5e9',
  spawn_request:  '#ef4444',
  coordination:   '#a78bfa',
  escalate:       '#f97316',
  broadcast:      '#ec4899',
  ping:           '#94a3b8',
  load_alert:     '#ef4444',
}

function AgentMeshFeed() {
  const messages = useAgentMessages()
  return (
    <div className="rounded-xl border border-purple-500/20 bg-purple-500/[0.03] p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400/70">
          ⬡ Agent Mesh — AI-to-AI
        </h3>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          <span className="text-[9px] text-purple-400/50 font-bold">LIVE</span>
        </div>
      </div>
      <div className="space-y-1.5 max-h-40 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {messages.length === 0 ? (
          <div className="text-[10px] text-white/20 font-mono">
            No messages yet — agents communicate here as they work
          </div>
        ) : messages.map(m => (
          <div key={m.id} className="flex items-start gap-2 font-mono text-[9px]">
            <span className="text-white/30 shrink-0 w-12 truncate">{m.from_agent}</span>
            <span className="text-white/20">→</span>
            <span className="text-white/40 shrink-0 w-14 truncate">{m.to_agent.replace('team:', '')}</span>
            <span className="px-1 rounded text-[8px] font-bold shrink-0"
              style={{ background: (MSG_TYPE_COLOR[m.type] || '#6366f1') + '25', color: MSG_TYPE_COLOR[m.type] || '#6366f1' }}>
              {m.type.replace('_', ' ')}
            </span>
            <span className="text-white/25 truncate">
              {String(m.payload?.action || m.payload?.message || '').slice(0, 40)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 pt-2 border-t border-white/5 flex gap-2">
        <button
          onClick={() => fetch('/api/agent/spawn').then(r => r.json()).then(d => alert(JSON.stringify(d.teams, null, 2)))}
          className="text-[9px] text-purple-400/40 hover:text-purple-400/70 transition-colors"
        >
          Check Load →
        </button>
        <span className="text-[9px] text-white/10">{messages.length} messages</span>
      </div>
    </div>
  )
}

function TeamCard({ team, agentMap, onRunPipeline, running }: {
  team: typeof TEAMS[0]
  agentMap: Record<string, { status: string; tasksCompleted: number }>
  onRunPipeline: (team: string) => void
  running: string | null
}) {
  const activeCount = team.agents.filter(id => {
    const s = agentMap[id]?.status
    return s === 'working' || s === 'thinking'
  }).length
  const totalDone = team.agents.reduce((s, id) => s + (agentMap[id]?.tasksCompleted ?? 0), 0)
  const isRunning = running === team.id

  return (
    <div className="rounded-xl border p-4 flex flex-col gap-3"
         style={{
           borderColor: activeCount > 0 ? team.color + '50' : team.color + '20',
           background: team.color + '06',
           boxShadow: activeCount > 0 ? `0 0 20px ${team.color}10` : 'none',
         }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span>{team.icon}</span>
          <span className="text-xs font-black uppercase tracking-wider" style={{ color: team.color }}>{team.label}</span>
          {activeCount > 0 && (
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: team.color }} />
          )}
        </div>
        <span className="text-[10px] text-white/30">{totalDone} tasks</span>
      </div>

      {/* Agents */}
      <div className="grid grid-cols-3 gap-1">
        {team.agents.map(id => {
          const agent = agentMap[id]
          const status = agent?.status ?? 'idle'
          const isActive = status === 'working' || status === 'thinking'
          return (
            <div key={id} className="flex items-center gap-1 px-1.5 py-1 rounded"
                 style={{ background: isActive ? team.color + '20' : '#ffffff08' }}>
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                   style={{
                     background: status === 'working' ? '#22c55e' : status === 'thinking' ? '#f59e0b' : '#374151',
                     animation: isActive ? 'pulse 1s infinite' : 'none',
                   }} />
              <span className="text-[9px] text-white/50 truncate">{id}</span>
            </div>
          )
        })}
      </div>

      {/* Run button */}
      <button
        onClick={() => onRunPipeline(team.id)}
        disabled={isRunning}
        className="w-full py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all"
        style={{
          background: isRunning ? team.color + '40' : team.color + '20',
          color: team.color,
          border: `1px solid ${team.color}40`,
          cursor: isRunning ? 'not-allowed' : 'pointer',
        }}>
        {isRunning ? '⟳ Running...' : `▶ Run ${team.label}`}
      </button>
    </div>
  )
}

function SignalFeed({ signals }: { signals: any[] }) {
  const agentColors: Record<string, string> = {
    // Content team
    pixel: '#f59e0b', quill: '#f59e0b', buzz: '#f59e0b', canvas: '#f59e0b', radar: '#f59e0b', showcase: '#f59e0b',
    // Dev team
    minion: '#6366f1', lint: '#6366f1', xalt: '#6366f1', probe: '#6366f1', spark: '#6366f1', flux: '#6366f1', cipher: '#34d399',
    // Research team
    scout: '#10b981', sage: '#10b981', nexus: '#10b981',
    // Business team
    forge: '#ec4899', ledger: '#ec4899', hunter: '#ec4899', aide: '#93c5fd',
    // Growth team
    pulse: '#f43f5e', orbit: '#0ea5e9', vibe: '#a78bfa', reel: '#fb923c', rank: '#4ade80',
    // Intelligence team
    phantom: '#64748b', echo: '#22d3ee', rival: '#f87171', oracle: '#c084fc', herald: '#fbbf24',
    // Ops team
    hivemind: '#8b5cf6', sentinel: '#6366f1', tempo: '#38bdf8',
  }
  return (
    <div className="max-h-[280px] overflow-y-auto space-y-0" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
      {signals.slice(0, 50).map((sig, i) => {
        const color = agentColors[sig.agent_id] ?? '#6366f1'
        return (
          <div key={sig.id ?? i} className="flex items-start gap-2 py-1.5 border-b border-white/[0.04] last:border-0">
            <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold mr-1.5" style={{ color }}>{sig.agent_id}</span>
              <span className="text-[10px] text-white/40 break-words">{sig.message}</span>
            </div>
            <span className="text-[9px] text-white/20 flex-shrink-0">
              {sig.created_at ? new Date(sig.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </span>
          </div>
        )
      })}
      {signals.length === 0 && (
        <div className="text-center py-8 text-white/20 text-xs">No signals yet — run a pipeline to start</div>
      )}
    </div>
  )
}

function RecentOutput({ task }: { task: Task }) {
  const agentColors: Record<string, string> = {
    pixel: '#f59e0b', quill: '#f59e0b', buzz: '#f59e0b', canvas: '#f59e0b', radar: '#f59e0b', showcase: '#f59e0b',
    minion: '#6366f1', lint: '#6366f1', xalt: '#6366f1', probe: '#6366f1', spark: '#6366f1', flux: '#6366f1', cipher: '#34d399',
    scout: '#10b981', sage: '#10b981', nexus: '#10b981',
    forge: '#ec4899', ledger: '#ec4899', hunter: '#ec4899', aide: '#93c5fd',
    pulse: '#f43f5e', orbit: '#0ea5e9', vibe: '#a78bfa', reel: '#fb923c', rank: '#4ade80',
    phantom: '#64748b', echo: '#22d3ee', rival: '#f87171', oracle: '#c084fc', herald: '#fbbf24',
    hivemind: '#8b5cf6', sentinel: '#6366f1', tempo: '#38bdf8',
  }
  const color = agentColors[task.agent_id] ?? '#6366f1'
  const hasImage = task.output?.images && task.output.images.length > 0
  const preview = task.output?.result?.slice(0, 120) ?? task.title

  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.04] last:border-0">
      {hasImage && (
        <img src={task.output!.images![0]} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0 opacity-80" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[10px] font-bold" style={{ color }}>{task.agent_id}</span>
          <span className="text-[9px] text-white/20">
            {new Date(task.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-[9px] px-1 py-0.5 rounded font-bold"
                style={{ background: task.status === 'completed' ? '#22c55e20' : '#f59e0b20',
                         color: task.status === 'completed' ? '#22c55e' : '#f59e0b' }}>
            {task.status}
          </span>
        </div>
        <div className="text-[10px] text-white/50 truncate">{preview}</div>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────
export default function HQPage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  const [now, setNow]           = useState(new Date())
  const [status, setStatus]     = useState<StatusData | null>(null)
  const [tasks, setTasks]       = useState<Task[]>([])
  const [running, setRunning]   = useState<string | null>(null)
  const [runLog, setRunLog]     = useState<string[]>([])
  const [taskInput, setTaskInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Build agent map
  const agentMap: Record<string, { status: string; tasksCompleted: number }> = {}
  agents.forEach(a => {
    agentMap[a.id ?? a.name?.toLowerCase() ?? ''] = {
      status: a.status ?? 'idle',
      tasksCompleted: a.tasksCompleted ?? 0,
    }
  })

  const activeAgents = agents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const totalTasks   = agents.reduce((s, a) => s + (a.tasksCompleted ?? 0), 0)

  // Clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Fetch status
  const fetchStatus = useCallback(async () => {
    try {
      const r = await fetch('/api/status')
      const d = await r.json()
      setStatus({ social: d.status.social, ai: d.status.ai, summary: d.summary })
    } catch { /* ignore */ }
  }, [])

  // Fetch recent tasks
  const fetchTasks = useCallback(async () => {
    try {
      const r = await fetch('/api/tasks?limit=20')
      const d = await r.json()
      if (d.tasks) setTasks(d.tasks)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    fetchStatus()
    fetchTasks()
    const t = setInterval(() => { fetchStatus(); fetchTasks() }, 15000)
    return () => clearInterval(t)
  }, [fetchStatus, fetchTasks])

  // Run one team's pipeline
  const runPipeline = async (teamId: string) => {
    setRunning(teamId)
    setRunLog(prev => [`[${new Date().toLocaleTimeString()}] Starting ${teamId} pipeline...`, ...prev])
    try {
      const r = await fetch('/api/engine/autopilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ team: teamId }),
      })
      const d = await r.json()
      setRunLog(prev => [`[${new Date().toLocaleTimeString()}] ${teamId} done — ${d.completed ?? 0} tasks`, ...prev])
      fetchTasks()
    } catch (e) {
      setRunLog(prev => [`[${new Date().toLocaleTimeString()}] ${teamId} error`, ...prev])
    } finally {
      setRunning(null)
    }
  }

  // Run ALL pipelines
  const runAll = async () => {
    setRunLog(prev => [`[${new Date().toLocaleTimeString()}] 🚀 Running ALL 7 pipelines...`, ...prev])
    for (const team of TEAMS) {
      await runPipeline(team.id)
      await new Promise(r => setTimeout(r, 2000))
    }
  }

  // Submit task
  const submitTask = async () => {
    if (!taskInput.trim()) return
    setSubmitting(true)
    try {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: taskInput, description: taskInput }),
      })
      setTaskInput('')
      setRunLog(prev => [`[${new Date().toLocaleTimeString()}] Task submitted: ${taskInput.slice(0, 40)}`, ...prev])
      setTimeout(fetchTasks, 3000)
    } finally {
      setSubmitting(false)
    }
  }

  const completedToday = tasks.filter(t => {
    const d = new Date(t.created_at)
    const today = new Date()
    return d.toDateString() === today.toDateString() && t.status === 'completed'
  }).length

  return (
    <div className="min-h-screen bg-[#050508] text-white">
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes slide-in { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* ── NAV ── */}
      <nav className="sticky top-0 z-40 border-b border-white/5 bg-[#050508]/95 backdrop-blur-xl">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-yellow-400 rounded flex items-center justify-center text-black font-black text-sm">⬡</div>
            <span className="font-black">THE HIVE</span>
            <span className="text-white/20">—</span>
            <span className="text-yellow-400 font-bold text-sm">COMPANY HQ</span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-[10px] font-bold">LIVE</span>
            </div>
          </div>

          <div className="text-[11px] text-white/30 font-mono">{now.toLocaleString()}</div>

          <div className="flex items-center gap-1 flex-wrap">
            {[
              ['/', '🏠'],
              ['/workspace', '⚡ Workspace'],
              ['/live', '🔴 Live'],
              ['/content', 'Content'],
              ['/research', 'Research'],
              ['/intelligence', '🔍 Intel'],
              ['/revenue', '💰 Revenue'],
              ['/gallery', 'Gallery'],
              ['/jobs', 'Jobs'],
              ['/clients', 'Clients'],
              ['/packages', '🛍 Packages'],
              ['/analyze', '🔎 Audit'],
              ['/portal', 'Portal'],
              ['/results', 'Outputs'],
            ].map(([h, l]) => (
              <Link key={h} href={h} className="text-[11px] text-white/40 hover:text-white/80 transition-colors px-2">{l}</Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-[1800px] mx-auto px-4 py-6 space-y-5">

        {/* ── ROW 1: STATS ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3">
          <StatCard label="Agents Active" value={activeAgents} sub={`of 33 total`} color="#22c55e" icon="🟢" />
          <StatCard label="Tasks Completed" value={totalTasks} sub="all time" color="#f59e0b" icon="✅" />
          <StatCard label="Completed Today" value={completedToday} sub="24h window" color="#6366f1" icon="📊" />
          <StatCard label="Live Signals" value={signals.length} sub="realtime stream" color="#ec4899" icon="📡" />
          <StatCard label="Platforms" value={status?.summary.activeSocial ?? '…'} sub={`of ${status?.summary.totalSocial ?? 10} connected`} color="#10b981" icon="🌐" />
          <StatCard label="AI Models" value={status?.summary.activeAI ?? '…'} sub={`of ${status?.summary.totalAI ?? 6} active`} color="#8b5cf6" icon="🧠" />
        </div>

        {/* ── ROW 2: TEAMS + CONTROLS ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">

          {/* Teams */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">7 Teams · 33 Agents</h2>
              <button
                onClick={runAll}
                disabled={!!running}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black bg-yellow-400 text-black hover:bg-yellow-300 transition-all disabled:opacity-50">
                {running ? '⟳ Running...' : '🚀 RUN ALL PIPELINES'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
              {TEAMS.map(team => (
                <TeamCard key={team.id} team={team} agentMap={agentMap} onRunPipeline={runPipeline} running={running} />
              ))}
            </div>
          </div>

          {/* Right panel: Health + Quick Submit */}
          <div className="space-y-4">

            {/* System Health */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">System Health</h3>
              <div>
                <div className="text-[9px] font-bold uppercase tracking-wider text-white/20 mb-1">AI Models</div>
                {status ? Object.entries(status.ai).map(([k, v]) => (
                  <HealthBadge key={k} label={k} status={v ? 'green' : 'red'} />
                )) : <div className="text-white/20 text-[10px]">Loading...</div>}
              </div>
              <div className="mt-3">
                <div className="text-[9px] font-bold uppercase tracking-wider text-white/20 mb-1">Social Platforms</div>
                {PLATFORMS.map(p => (
                  <HealthBadge key={p.id} label={`${p.icon} ${p.label}`}
                    status={status?.social[p.id] ? 'green' : 'yellow'} />
                ))}
              </div>
            </div>

            {/* Quick Task Submit */}
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Submit Task</h3>
              <textarea
                value={taskInput}
                onChange={e => setTaskInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) submitTask() }}
                placeholder="Write a thread about AI agents in 2026..."
                rows={3}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white/80 placeholder-white/20 resize-none outline-none focus:border-yellow-400/40"
              />
              <button
                onClick={submitTask}
                disabled={submitting || !taskInput.trim()}
                className="mt-2 w-full py-2 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/15 transition-all disabled:opacity-40">
                {submitting ? 'Submitting...' : 'Submit → Auto-route to best agent'}
              </button>
            </div>
          </div>
        </div>

        {/* ── ROW 3: SIGNALS + OUTPUTS ── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {/* Live Signal Feed */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Live Signal Feed</h3>
              <span className="ml-auto text-[9px] text-white/20">{signals.length} total</span>
            </div>
            <SignalFeed signals={signals} />
          </div>

          {/* Recent Outputs */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Recent Outputs</h3>
              <Link href="/results" className="text-[10px] text-yellow-400/60 hover:text-yellow-400">View all →</Link>
            </div>
            <div className="max-h-[280px] overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
              {tasks.filter(t => t.status === 'completed').slice(0, 15).map(t => (
                <RecentOutput key={t.id} task={t} />
              ))}
              {tasks.filter(t => t.status === 'completed').length === 0 && (
                <div className="text-center py-8 text-white/20 text-xs">No outputs yet</div>
              )}
            </div>
          </div>
        </div>

        {/* ── ROW 3b: KANBAN TASK BOARD (mission-control style) ── */}
        {tasks.length > 0 && (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Task Board</h3>
              <span className="text-[9px] text-white/20">{tasks.length} tasks</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { id: 'pending',   label: '📋 Queued',   color: '#6366f1' },
                { id: 'working',   label: '⚡ Working',  color: '#f59e0b' },
                { id: 'thinking',  label: '🧠 Thinking', color: '#22d3ee' },
                { id: 'completed', label: '✅ Done',     color: '#22c55e' },
              ].map(col => {
                const colTasks = tasks.filter(t => t.status === col.id).slice(0, 6)
                return (
                  <div key={col.id} className="rounded-lg p-2.5"
                    style={{ background: col.color + '08', border: `1px solid ${col.color}20` }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: col.color }}>{col.label}</span>
                      <span className="text-[8px] text-white/30 font-mono">{tasks.filter(t => t.status === col.id).length}</span>
                    </div>
                    <div className="space-y-1">
                      {colTasks.length === 0 ? (
                        <div className="text-[9px] text-white/15 py-2 text-center">empty</div>
                      ) : colTasks.map(t => (
                        <div key={t.id} className="px-2 py-1 rounded text-[9px] text-white/50 truncate"
                          style={{ background: '#ffffff06', border: '1px solid #ffffff08' }}
                          title={t.title}>
                          <span className="text-[8px] text-white/20 mr-1">{t.agent_id}</span>
                          {t.title.slice(0, 40)}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── ROW 4: PIPELINE LOG + PLATFORMS ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">

          {/* A2A Message Feed */}
          <AgentMeshFeed />

          {/* Pipeline Run Log */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Pipeline Run Log</h3>
            <div className="font-mono text-[10px] space-y-1 max-h-32 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {runLog.length === 0 ? (
                <div className="text-white/20">No pipeline runs yet. Click "RUN ALL PIPELINES" to start.</div>
              ) : runLog.map((line, i) => (
                <div key={i} className="text-green-400/70">{line}</div>
              ))}
            </div>
          </div>

          {/* Platform Status */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">
              Posting Platforms ({status?.summary.activeSocial ?? '…'}/10)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORMS.map(p => {
                const active = status?.social[p.id] ?? false
                return (
                  <div key={p.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                       style={{ background: active ? p.color + '15' : '#ffffff08', border: `1px solid ${active ? p.color + '40' : '#ffffff10'}` }}>
                    <span className="text-sm">{p.icon}</span>
                    <span className="text-[10px] font-medium" style={{ color: active ? p.color : '#ffffff40' }}>{p.label}</span>
                    <div className="ml-auto w-1.5 h-1.5 rounded-full"
                         style={{ background: active ? '#22c55e' : '#374151' }} />
                  </div>
                )
              })}
            </div>
            <Link href="/settings" className="mt-3 block text-center text-[10px] text-white/20 hover:text-white/40">
              + Connect more platforms →
            </Link>
          </div>
        </div>

        {/* ── FOOTER: QUICK LINKS ── */}
        <div className="flex flex-wrap gap-2 justify-center pt-2">
          {[
            { href: '/pixel',    label: '🕹 Agent World' },
            { href: '/gallery',  label: '🖼 Gallery' },
            { href: '/research', label: '🔭 Research' },
            { href: '/content',  label: '📝 Content' },
            { href: '/jobs',     label: '💼 Jobs' },
            { href: '/revenue',  label: '💰 Revenue' },
            { href: '/results',  label: '📊 All Outputs' },
            { href: '/pipeline', label: '⚙ Pipeline' },
            { href: '/settings',    label: '⚙ Settings' },
            { href: '/founders',    label: '🚀 Founders' },
            { href: '/hive-agents', label: '🤖 Sovereign' },
            { href: '/phase9',      label: '⚡ Phase 9' },
            { href: '/office',      label: '🏢 Office' },
            { href: '/tools',       label: '🔧 Tools' },
            { href: '/arsenal',     label: '🗡 Arsenal' },
          ].map(({ href, label }) => (
            <Link key={href} href={href}
              className="px-3 py-1.5 rounded-lg border border-white/5 text-[10px] text-white/30 hover:text-white/60 hover:border-white/20 transition-all">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

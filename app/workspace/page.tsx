'use client'

/**
 * /workspace — The Hive Command Center
 * Real stats. Real controls. Everything in one place.
 *
 * Stats from Supabase (live):
 *   posts today, emails sent, prospects found, revenue
 * Pipeline controls: one click fires real cron endpoints
 * Health: pulls from /api/health (all services)
 * Agents: all 33 live from DB
 * Signals: realtime activity feed
 */

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'
export const dynamic = "force-dynamic";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface Stats {
  postsToday: number
  postsTotal: number
  prospectsTotal: number
  prospectsEmailed: number
  agentsActive: number
  agentsTotal: number
  tasksToday: number
}

interface HealthCheck {
  name: string
  status: 'ok' | 'error' | 'not_configured'
  detail?: string
}

interface Signal {
  id: string
  agent_id: string
  type: string
  message: string
  created_at: string
}

interface Agent {
  id: string
  name: string
  role: string
  team: string
  status: 'idle' | 'working' | 'error'
  tasks_completed: number
  color: string
  icon: string
}

interface PipelineResult {
  name: string
  status: 'idle' | 'running' | 'done' | 'error'
  detail?: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Pipeline definitions
// ─────────────────────────────────────────────────────────────────────────────
const PIPELINES = [
  { id: 'content',   label: 'Generate Content',  icon: '📝', path: '/api/cron/content',   desc: 'AI writes + posts to all platforms',   color: '#f59e0b' },
  { id: 'outreach',  label: 'Email Prospects',   icon: '📨', path: '/api/cron/outreach',  desc: 'Send cold emails to un-contacted leads', color: '#10b981' },
  { id: 'business',  label: 'Hunt Clients',      icon: '🎯', path: '/api/cron/business',  desc: 'Hunter finds leads + Forge writes proposals', color: '#ec4899' },
  { id: 'briefing',  label: 'Send Briefing',     icon: '☀️', path: '/api/cron/briefing',  desc: 'Morning summary to Telegram',          color: '#6366f1' },
  { id: 'research',  label: 'Run Research',      icon: '🔭', path: '/api/cron/research',  desc: 'Scout scans + Sage analyzes trends',   color: '#8b5cf6' },
  { id: 'buildlog',  label: 'Build-in-Public',   icon: '🏗️', path: '/api/cron/buildlog',  desc: 'Post today\'s progress update',         color: '#0ea5e9' },
  { id: 'followup',  label: 'Drip Follow-ups',   icon: '💌', path: '/api/cron/followup',  desc: 'Send next email in drip sequence',     color: '#f97316' },
  { id: 'health',    label: 'Health Check',      icon: '🩺', path: '/api/health',          desc: 'Check all services status',            color: '#22c55e' },
]

const TEAM_COLORS: Record<string, string> = {
  content:  '#f59e0b',
  dev:      '#6366f1',
  research: '#10b981',
  business: '#ec4899',
  growth:   '#0ea5e9',
  intelligence: '#8b5cf6',
  ops:      '#94a3b8',
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  if (diff < 60000)  return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color, icon }: { label: string; value: string | number; sub?: string; color: string; icon: string }) {
  return (
    <div className="rounded-xl border p-4 flex flex-col gap-1 relative overflow-hidden"
         style={{ borderColor: color + '30', background: color + '08' }}>
      <div className="absolute top-2 right-3 text-2xl opacity-20">{icon}</div>
      <div className="text-3xl font-black tabular-nums" style={{ color }}>{value}</div>
      <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">{label}</div>
      {sub && <div className="text-[9px] text-white/25">{sub}</div>}
    </div>
  )
}

function PipelineBtn({ p, result, onFire }: {
  p: typeof PIPELINES[0]
  result: PipelineResult | undefined
  onFire: (id: string, path: string, label: string) => void
}) {
  const status = result?.status ?? 'idle'
  const isRunning = status === 'running'
  const isDone    = status === 'done'
  const isError   = status === 'error'

  return (
    <div className="rounded-xl border p-4 flex flex-col gap-3"
         style={{ borderColor: p.color + '25', background: p.color + '06' }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-lg">{p.icon}</div>
          <div className="text-sm font-bold mt-1 text-white/90">{p.label}</div>
          <div className="text-[10px] text-white/35 mt-0.5">{p.desc}</div>
        </div>
        {isDone && <div className="text-green-400 text-xs font-bold">✓ Done</div>}
        {isError && <div className="text-red-400 text-xs font-bold">✗ Error</div>}
      </div>
      {result?.detail && (
        <div className="text-[9px] font-mono text-white/30 bg-white/5 rounded px-2 py-1 truncate">
          {result.detail}
        </div>
      )}
      <button
        onClick={() => onFire(p.id, p.path, p.label)}
        disabled={isRunning}
        className="py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
        style={{
          background: isRunning ? '#ffffff10' : p.color + '25',
          color: isRunning ? '#ffffff40' : p.color,
          border: `1px solid ${p.color}30`,
        }}>
        {isRunning ? '⟳ Running...' : `▶ Run Now`}
      </button>
    </div>
  )
}

function AgentRow({ agent }: { agent: Agent }) {
  const color = TEAM_COLORS[agent.team] || '#94a3b8'
  const statusColor = agent.status === 'working' ? '#22c55e' : agent.status === 'error' ? '#ef4444' : '#374151'
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-white/5 transition-colors">
      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: statusColor }} />
      <span className="text-sm">{agent.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold capitalize text-white/80 truncate">{agent.name}</div>
        <div className="text-[9px] text-white/30 truncate">{agent.role}</div>
      </div>
      <div className="flex-shrink-0 text-right">
        <div className="text-[9px] font-bold" style={{ color }}>{agent.team}</div>
        <div className="text-[9px] text-white/25">{agent.tasks_completed} done</div>
      </div>
    </div>
  )
}

function HealthRow({ check }: { check: HealthCheck }) {
  const color = check.status === 'ok' ? '#22c55e' : check.status === 'error' ? '#ef4444' : '#94a3b8'
  const icon  = check.status === 'ok' ? '✓' : check.status === 'error' ? '✗' : '–'
  return (
    <div className="flex items-center gap-2 py-1">
      <span className="text-xs font-bold w-4 text-center" style={{ color }}>{icon}</span>
      <span className="text-[11px] text-white/60 flex-1">{check.name}</span>
      <span className="text-[9px] text-white/25 truncate max-w-[140px]">{check.detail}</span>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────
export default function WorkspacePage() {
  const [stats,        setStats]        = useState<Stats | null>(null)
  const [agents,       setAgents]       = useState<Agent[]>([])
  const [signals,      setSignals]      = useState<Signal[]>([])
  const [health,       setHealth]       = useState<HealthCheck[]>([])
  const [healthLoading, setHealthLoading] = useState(false)
  const [results,      setResults]      = useState<Record<string, PipelineResult>>({})
  const [now,          setNow]          = useState(new Date())

  // ── Clock ────────────────────────────────────────────────────────────────
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])

  // ── Load stats from Supabase ────────────────────────────────────────────
  const loadStats = useCallback(async () => {
    const since = new Date(Date.now() - 86400000).toISOString()

    const [
      { count: postsToday },
      { count: postsTotal },
      { count: prospectsTotal },
      { count: prospectsEmailed },
      { data: agentsData },
      { count: tasksToday },
    ] = await Promise.all([
      supabase.from('posts').select('*', { count: 'exact', head: true }).gte('published_at', since),
      supabase.from('posts').select('*', { count: 'exact', head: true }),
      supabase.from('prospects').select('*', { count: 'exact', head: true }),
      supabase.from('prospects').select('*', { count: 'exact', head: true }).eq('status', 'emailed'),
      supabase.from('agents').select('id,name,role,team,status,tasks_completed,color,icon').order('team'),
      supabase.from('tasks').select('*', { count: 'exact', head: true }).gte('created_at', since).eq('status', 'completed'),
    ])

    const agents = (agentsData || []) as Agent[]
    setAgents(agents)
    setStats({
      postsToday:       postsToday ?? 0,
      postsTotal:       postsTotal ?? 0,
      prospectsTotal:   prospectsTotal ?? 0,
      prospectsEmailed: prospectsEmailed ?? 0,
      agentsActive:     agents.filter(a => a.status === 'working').length,
      agentsTotal:      agents.length,
      tasksToday:       tasksToday ?? 0,
    })
  }, [])

  // ── Load signals ─────────────────────────────────────────────────────────
  const loadSignals = useCallback(async () => {
    const { data } = await supabase
      .from('signals')
      .select('id,agent_id,type,message,created_at')
      .order('created_at', { ascending: false })
      .limit(50)
    setSignals((data || []) as Signal[])
  }, [])

  // ── Load health ──────────────────────────────────────────────────────────
  const loadHealth = useCallback(async () => {
    setHealthLoading(true)
    try {
      const res = await fetch('/api/health')
      const data = await res.json()
      setHealth(data.checks || [])
    } catch {
      setHealth([])
    } finally {
      setHealthLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
    loadSignals()
    loadHealth()
    const t = setInterval(() => { loadStats(); loadSignals() }, 30_000)
    return () => clearInterval(t)
  }, [loadStats, loadSignals, loadHealth])

  // ── Realtime signals ─────────────────────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel('workspace-signals')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'signals' }, payload => {
        setSignals(prev => [payload.new as Signal, ...prev].slice(0, 50))
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'agents' }, payload => {
        setAgents(prev => prev.map(a => a.id === (payload.new as Agent).id ? { ...a, ...(payload.new as Agent) } : a))
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  // ── Fire pipeline ─────────────────────────────────────────────────────────
  const firePipeline = useCallback(async (id: string, path: string, label: string) => {
    setResults(prev => ({ ...prev, [id]: { name: label, status: 'running' } }))
    try {
      const res = await fetch(path, { signal: AbortSignal.timeout(300_000) })
      const text = await res.text().catch(() => '')
      setResults(prev => ({
        ...prev,
        [id]: { name: label, status: res.ok ? 'done' : 'error', detail: text.slice(0, 120) },
      }))
      // Refresh stats after any pipeline run
      setTimeout(() => { loadStats(); loadSignals() }, 5000)
    } catch (e) {
      setResults(prev => ({
        ...prev,
        [id]: { name: label, status: 'error', detail: String(e).slice(0, 80) },
      }))
    }
  }, [loadStats, loadSignals])

  const fireAll = useCallback(async () => {
    for (const p of PIPELINES.filter(x => x.id !== 'health')) {
      firePipeline(p.id, p.path, p.label)
      await new Promise(r => setTimeout(r, 500))
    }
  }, [firePipeline])

  const healthOk  = health.filter(h => h.status === 'ok').length
  const healthErr = health.filter(h => h.status === 'error').length

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#050508] text-white">
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        ::-webkit-scrollbar { width:4px; height:4px }
        ::-webkit-scrollbar-track { background:transparent }
        ::-webkit-scrollbar-thumb { background:#333; border-radius:2px }
      `}</style>

      {/* NAV */}
      <nav className="sticky top-0 z-40 border-b border-white/5 bg-[#050508]/95 backdrop-blur-xl">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-yellow-400 rounded flex items-center justify-center text-black font-black text-sm">⬡</div>
            <span className="font-black text-sm">THE HIVE</span>
          </Link>
          <span className="text-white/20">—</span>
          <span className="text-yellow-400 font-bold text-sm">WORKSPACE</span>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/30 bg-green-500/5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-[10px] font-bold">LIVE</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span className="text-[11px] text-white/30 font-mono hidden sm:block">{now.toLocaleTimeString()}</span>
            {[
              ['/hq',     'HQ'],
              ['/hire',   'Hire'],
              ['/portal', 'Portal'],
              ['/jobs',   'Jobs'],
              ['/blog',   'Blog'],
            ].map(([h, l]) => (
              <Link key={h} href={h} className="text-[11px] text-white/40 hover:text-white/80 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-[1800px] mx-auto px-4 py-6 space-y-6">

        {/* ── STATS ROW ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
          <StatCard label="Posts Today"      value={stats?.postsToday ?? '…'}       sub="generated + published"         color="#f59e0b" icon="📝" />
          <StatCard label="Posts Total"      value={stats?.postsTotal ?? '…'}       sub="all time in DB"                color="#f59e0b" icon="📚" />
          <StatCard label="Prospects"        value={stats?.prospectsTotal ?? '…'}   sub="leads in pipeline"             color="#ec4899" icon="🎯" />
          <StatCard label="Emails Sent"      value={stats?.prospectsEmailed ?? '…'} sub="cold outreach delivered"       color="#10b981" icon="📨" />
          <StatCard label="Tasks Today"      value={stats?.tasksToday ?? '…'}       sub="completed in last 24h"         color="#6366f1" icon="✅" />
          <StatCard label="Agents Active"    value={stats?.agentsActive ?? '…'}     sub={`of ${stats?.agentsTotal ?? 33} total`} color="#22c55e" icon="🤖" />
          <StatCard label="Health"           value={health.length ? `${healthOk}/${health.length}` : '…'} sub={healthErr > 0 ? `${healthErr} errors` : 'all systems go'} color={healthErr > 0 ? '#ef4444' : '#22c55e'} icon="🩺" />
        </div>

        {/* ── PIPELINES + AGENTS ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-6">

          {/* Pipelines */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">
                Pipeline Controls — fire any pipeline instantly
              </h2>
              <button
                onClick={fireAll}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black bg-yellow-400 text-black hover:bg-yellow-300 transition-all">
                🚀 Fire All Pipelines
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PIPELINES.map(p => (
                <PipelineBtn key={p.id} p={p} result={results[p.id]} onFire={firePipeline} />
              ))}
            </div>
          </div>

          {/* Agent roster */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                {agents.length} Agents
              </h3>
              <span className="text-[9px] text-green-400">
                {agents.filter(a => a.status === 'working').length} working
              </span>
            </div>
            <div className="space-y-0.5 max-h-[420px] overflow-y-auto">
              {agents.length === 0 && (
                <div className="text-center py-6 text-white/20 text-xs">Loading agents…</div>
              )}
              {agents.map(a => <AgentRow key={a.id} agent={a} />)}
            </div>
          </div>
        </div>

        {/* ── SIGNALS + HEALTH ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">

          {/* Live signals */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                Live Activity Feed
              </h3>
              <span className="ml-auto text-[9px] text-white/20">{signals.length} signals</span>
            </div>
            <div className="space-y-1 max-h-[360px] overflow-y-auto">
              {signals.length === 0 && (
                <div className="text-center py-8 text-white/20 text-xs">No signals yet — run a pipeline to see activity</div>
              )}
              {signals.map(s => (
                <div key={s.id} className="flex items-start gap-2 py-1.5 px-2 rounded-lg hover:bg-white/5 transition-colors">
                  <div className="flex-shrink-0 w-14 text-[9px] text-white/25 pt-0.5 tabular-nums">
                    {timeAgo(s.created_at)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] px-1.5 py-0.5 rounded text-yellow-400 bg-yellow-400/10 font-mono mr-2">
                      {s.agent_id}
                    </span>
                    <span className="text-[11px] text-white/60">{s.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Health */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                System Health
              </h3>
              <button
                onClick={loadHealth}
                disabled={healthLoading}
                className="text-[10px] text-white/30 hover:text-white/60 transition-colors disabled:opacity-40">
                {healthLoading ? '⟳ Checking…' : '↺ Refresh'}
              </button>
            </div>
            {health.length === 0 ? (
              <div className="text-center py-6 text-white/20 text-xs">
                {healthLoading ? 'Checking all services…' : 'Click Refresh to check'}
              </div>
            ) : (
              <div className="space-y-0.5 divide-y divide-white/5">
                {health.map(h => <HealthRow key={h.name} check={h} />)}
              </div>
            )}
            {health.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/5 flex gap-4 text-[10px]">
                <span className="text-green-400 font-bold">{healthOk} OK</span>
                <span className="text-red-400 font-bold">{healthErr} Error</span>
                <span className="text-white/30">{health.filter(h => h.status === 'not_configured').length} Not set</span>
              </div>
            )}
          </div>
        </div>

        {/* ── QUICK LINKS ── */}
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Quick Links</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/hq',         label: '🏢 Company HQ',     desc: 'Agent teams & pipeline log' },
              { href: '/portal',     label: '🔐 Client Portal',  desc: 'Login as client, view deliverables' },
              { href: '/hire',       label: '💼 Hire Page',      desc: 'Public-facing hire form' },
              { href: '/acquire',    label: '🎯 Acquire',        desc: 'Prospects & outreach CRM' },
              { href: '/content',    label: '📝 Content',        desc: 'Published blog posts & social' },
              { href: '/jobs',       label: '🤝 Jobs',           desc: 'Freelance gigs Hunter found' },
              { href: '/research',   label: '🔭 Research',       desc: 'Scout & Sage reports' },
              { href: '/revenue',    label: '💰 Revenue',        desc: 'Income tracker' },
              { href: '/gallery',    label: '🖼 Gallery',        desc: 'Dev team projects' },
              { href: '/pixel',      label: '🕹 Agent World',    desc: 'Interactive agent map' },
              { href: '/dashboard',  label: '📊 Dashboard',     desc: 'Stats & metrics' },
              { href: '/settings',   label: '⚙ Settings',       desc: 'Env vars & config' },
            ].map(({ href, label, desc }) => (
              <Link key={href} href={href}
                className="flex flex-col px-3 py-2 rounded-lg border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all group">
                <span className="text-[11px] font-bold text-white/60 group-hover:text-white/90">{label}</span>
                <span className="text-[9px] text-white/25 group-hover:text-white/40">{desc}</span>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

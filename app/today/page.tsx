'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
export const dynamic = "force-dynamic";

// ── Types ──────────────────────────────────────────────────────────────────────

interface Post {
  id: string; title: string; slug: string; excerpt?: string
  image_url?: string; platform_urls?: Record<string, string>; published_at: string
}
interface Prospect {
  id: string; company_name?: string; email?: string; platform?: string
  score?: number; job_title?: string; website?: string; created_at: string
}
interface OutreachItem {
  id: string; to_email?: string; to_name?: string; subject?: string
  status?: string; sent_at?: string; opened_at?: string; replied_at?: string
}
interface Signal { id: string; agent_id?: string; type?: string; message: string; created_at: string }
interface Task   { id: string; title: string; status: string; agent_id?: string; updated_at: string }
interface Script {
  id: string; agent_id?: string; output_type?: string; title?: string
  content?: string; platform?: string; created_at?: string; derived?: boolean
}
interface IntelReport { id: string; title?: string; summary?: string; source_url?: string; created_at: string }

interface TodayData {
  date: string; since: string
  stats: {
    postsToday: number; prospectsToday: number; emailsSent: number
    emailsOpened: number; emailsReplied: number; tasksCompleted: number
    signalsToday: number; totalPosts: number; totalProspects: number; emailedProspects: number
  }
  posts: Post[]; prospects: Prospect[]; outreach: OutreachItem[]
  instagramScripts: Script[]; youtubeScripts: Script[]
  agentOutputs: Script[]; intelReports: IntelReport[]
  signals: Signal[]; tasks: Task[]; tasksByAgent: Record<string, number>
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const AGENT_COLORS: Record<string, string> = {
  quill: '#a78bfa', pixel: '#f59e0b', buzz: '#34d399', canvas: '#60a5fa',
  hunter: '#f43f5e', forge: '#fb923c', scout: '#22d3ee', sage: '#10b981',
  spark: '#facc15', minion: '#818cf8', hivemind: '#f59e0b',
  radar: '#e879f9', showcase: '#4ade80', nexus: '#38bdf8',
  phantom: '#94a3b8', herald: '#fbbf24', oracle: '#c084fc',
}

function agentColor(id?: string) { return id ? (AGENT_COLORS[id.toLowerCase()] ?? '#64748b') : '#64748b' }
function agentInitial(id?: string) { return id ? id[0].toUpperCase() : '?' }

function timeAgo(iso?: string) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function platformBadge(p: string) {
  const map: Record<string, string> = {
    telegram: 'bg-sky-500/20 text-sky-300', bluesky: 'bg-blue-500/20 text-blue-300',
    twitter: 'bg-slate-500/20 text-slate-300', instagram: 'bg-pink-500/20 text-pink-300',
    youtube: 'bg-red-500/20 text-red-300', linkedin: 'bg-blue-700/20 text-blue-400',
  }
  return map[p.toLowerCase()] ?? 'bg-white/10 text-white/60'
}

// ── Sub-sections ───────────────────────────────────────────────────────────────

function StatPill({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-5 py-3 rounded-xl border border-white/10 bg-white/5">
      <div className="text-2xl font-black tabular-nums" style={{ color }}>{value}</div>
      <div className="text-[10px] text-white/40 uppercase tracking-widest whitespace-nowrap">{label}</div>
    </div>
  )
}

function SectionHeader({ emoji, title, count }: { emoji: string; title: string; count?: number }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xl">{emoji}</span>
      <h2 className="font-bold text-white text-base uppercase tracking-widest">{title}</h2>
      {count !== undefined && (
        <span className="ml-auto text-xs text-white/30 font-mono">{count} item{count !== 1 ? 's' : ''}</span>
      )}
    </div>
  )
}

function EmptyState({ msg }: { msg: string }) {
  return (
    <div className="border border-dashed border-white/10 rounded-xl p-6 text-center text-white/30 text-sm">
      {msg}
    </div>
  )
}

function ScriptCard({ script, type }: { script: Script; type: 'instagram' | 'youtube' }) {
  const [open, setOpen] = useState(false)
  const preview = script.content?.slice(0, 200) ?? ''
  const color = type === 'instagram' ? '#e879f9' : '#f87171'
  const icon  = type === 'instagram' ? '📸' : '🎬'

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2.5">
      <div className="flex items-start gap-2">
        <span className="text-lg mt-0.5">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-white truncate">{script.title ?? 'Script'}</div>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold text-black"
              style={{ background: agentColor(script.agent_id) }}>
              {agentInitial(script.agent_id)}
            </div>
            <span className="text-[11px] text-white/40 capitalize">{script.agent_id ?? 'agent'}</span>
            {script.derived && <span className="text-[10px] text-yellow-500/70 border border-yellow-500/20 rounded px-1">derived from blog</span>}
            <span className="text-[11px] text-white/30 ml-auto">{timeAgo(script.created_at)}</span>
          </div>
        </div>
      </div>

      {script.content && (
        <div>
          <div className="text-xs text-white/60 leading-relaxed font-mono bg-black/30 rounded-lg p-3 whitespace-pre-wrap">
            {open ? script.content : preview}{!open && (script.content?.length ?? 0) > 200 ? '...' : ''}
          </div>
          {(script.content?.length ?? 0) > 200 && (
            <button onClick={() => setOpen(o => !o)}
              className="text-[11px] mt-1.5 font-semibold" style={{ color }}>
              {open ? 'Show less' : 'Read full script'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  const platforms = Object.keys(post.platform_urls ?? {})
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex gap-3">
      {post.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image_url} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0 border border-white/10" />
      )}
      <div className="flex-1 min-w-0 space-y-1.5">
        <Link href={`/blog/${post.slug}`} target="_blank"
          className="font-semibold text-sm text-white hover:text-yellow-400 transition-colors line-clamp-2">
          {post.title}
        </Link>
        {post.excerpt && <p className="text-xs text-white/50 line-clamp-2">{post.excerpt}</p>}
        <div className="flex items-center gap-1.5 flex-wrap">
          {platforms.map(p => (
            <span key={p} className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wide ${platformBadge(p)}`}>{p}</span>
          ))}
          <span className="text-[11px] text-white/30 ml-auto">{timeAgo(post.published_at)}</span>
        </div>
      </div>
    </div>
  )
}

function ProspectCard({ p }: { p: Prospect }) {
  const hasEmail = !!(p.email && p.email.length > 2)
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-sm text-white">{p.company_name ?? 'Unknown company'}</div>
          {p.job_title && <div className="text-[11px] text-white/50">{p.job_title}</div>}
        </div>
        {p.score !== undefined && (
          <div className="text-xs font-bold px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shrink-0">
            {p.score}%
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {hasEmail
          ? <span className="text-[11px] text-green-400 font-mono bg-green-500/10 px-2 py-0.5 rounded">{p.email}</span>
          : <span className="text-[11px] text-red-400/70 bg-red-500/10 px-2 py-0.5 rounded">no email yet</span>
        }
        {p.platform && <span className="text-[10px] text-white/30 uppercase">{p.platform}</span>}
        <span className="text-[11px] text-white/30 ml-auto">{timeAgo(p.created_at)}</span>
      </div>
    </div>
  )
}

function OutreachCard({ e }: { e: OutreachItem }) {
  const statusColor = e.replied_at ? '#34d399' : e.opened_at ? '#60a5fa' : e.status === 'sent' ? '#a78bfa' : '#64748b'
  const statusLabel = e.replied_at ? 'REPLIED' : e.opened_at ? 'OPENED' : e.status === 'sent' ? 'SENT' : e.status?.toUpperCase() ?? 'PENDING'
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex items-start gap-3">
      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: statusColor }} />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-white/80 truncate">{e.to_name ?? e.to_email ?? 'Unknown'}</div>
        <div className="text-[11px] text-white/50 truncate">{e.subject}</div>
      </div>
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0" style={{ color: statusColor, background: `${statusColor}15` }}>
        {statusLabel}
      </span>
    </div>
  )
}

function SignalRow({ s }: { s: Signal }) {
  const typeIcons: Record<string, string> = {
    content: '✍️', research: '🔍', business: '💼', outreach: '📧',
    posting: '📣', error: '❌', task_complete: '✅', info: 'ℹ️',
  }
  const icon = s.type ? (typeIcons[s.type] ?? '📡') : '📡'
  return (
    <div className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0">
      <span className="text-sm shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-[11px] text-white/70 leading-relaxed">{s.message}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {s.agent_id && (
          <div className="w-4 h-4 rounded-full text-[8px] flex items-center justify-center font-bold text-black"
            style={{ background: agentColor(s.agent_id) }}>
            {agentInitial(s.agent_id)}
          </div>
        )}
        <span className="text-[10px] text-white/25">{timeAgo(s.created_at)}</span>
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function TodayPage() {
  const [data, setData]       = useState<TodayData | null>(null)
  const [loading, setLoading] = useState(true)
  const [triggering, setTriggering] = useState<string | null>(null)
  const [toastMsg, setToastMsg]     = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/today')
      const json = await res.json()
      setData(json)
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const trigger = async (path: string, label: string) => {
    setTriggering(label)
    try {
      await fetch(path, { method: 'GET' })
      setToastMsg(`${label} triggered! Refreshing in 5s...`)
      setTimeout(() => { load(); setToastMsg(null) }, 5000)
    } catch {
      setToastMsg('Trigger failed — check Vercel logs')
    }
    setTriggering(null)
  }

  const s = data?.stats

  return (
    <div className="min-h-screen bg-[#030303] text-white">

      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-green-500 text-black font-bold text-sm shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-white/5 bg-black/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-black text-lg">
              <span className="text-yellow-400">⬡</span> THE HIVE
            </Link>
            <span className="hidden sm:block text-white/20">|</span>
            <span className="hidden sm:block text-white/50 text-sm font-medium">Daily Deliverables</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={load}
              className="text-xs text-white/40 hover:text-white/70 border border-white/10 rounded-lg px-3 py-1.5 transition-colors">
              Refresh
            </button>
            <Link href="/dashboard"
              className="text-xs text-white/40 hover:text-white/70 border border-white/10 rounded-lg px-3 py-1.5 transition-colors">
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-10">

        {/* Header */}
        <div>
          <div className="text-white/30 text-xs uppercase tracking-widest mb-1">
            {data?.date ?? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <h1 className="text-2xl font-black text-white">Today&apos;s Deliverables</h1>
          <p className="text-sm text-white/40 mt-1">Everything The Hive produced today. All agents. All teams.</p>
        </div>

        {loading && !data && (
          <div className="flex items-center justify-center h-40">
            <div className="text-white/30 text-sm animate-pulse">Loading today&apos;s work...</div>
          </div>
        )}

        {s && (
          <>
            {/* ── Stats row ── */}
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
              <StatPill value={s.postsToday}        label="Posts today"    color="#f59e0b" />
              <StatPill value={s.prospectsToday}    label="Leads today"    color="#34d399" />
              <StatPill value={s.emailsSent}        label="Emails sent"    color="#60a5fa" />
              <StatPill value={s.emailsOpened}      label="Opened"         color="#a78bfa" />
              <StatPill value={s.emailsReplied}     label="Replied"        color="#f43f5e" />
              <StatPill value={s.tasksCompleted}    label="Tasks done"     color="#22d3ee" />
              <StatPill value={s.signalsToday}      label="Signals"        color="#94a3b8" />
              <StatPill value={s.totalPosts}        label="Total posts"    color="#f59e0b" />
              <StatPill value={s.totalProspects}    label="Total leads"    color="#34d399" />
            </div>

            {/* ── Quick triggers ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="⚡" title="Run Now" />
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'New Blog Post',     path: '/api/cron/content',      color: '#f59e0b' },
                  { label: 'Find Clients',      path: '/api/cron/find-clients', color: '#34d399' },
                  { label: 'Send Outreach',     path: '/api/cron/outreach',     color: '#60a5fa' },
                  { label: 'Generate Scripts',  path: '/api/cron/scripts',      color: '#e879f9' },
                  { label: 'Morning Briefing',  path: '/api/cron/briefing',     color: '#fbbf24' },
                  { label: 'V1 Pipeline',       path: '/api/v1/run',            color: '#a78bfa' },
                ].map(({ label, path, color }) => (
                  <button key={label}
                    disabled={triggering === label}
                    onClick={() => trigger(path, label)}
                    className="px-4 py-2 rounded-lg text-xs font-bold border transition-all disabled:opacity-50"
                    style={{ color, borderColor: `${color}40`, background: `${color}12` }}>
                    {triggering === label ? 'Running...' : `▶ ${label}`}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Instagram Scripts ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="📸" title="Instagram Scripts" count={data?.instagramScripts.length} />
              {data?.instagramScripts.length === 0
                ? <EmptyState msg="No Instagram scripts yet today. Click 'Generate Scripts' above." />
                : <div className="space-y-3">
                    {data?.instagramScripts.map(s => <ScriptCard key={s.id} script={s} type="instagram" />)}
                  </div>
              }
            </div>

            {/* ── YouTube Scripts ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="🎬" title="YouTube Scripts" count={data?.youtubeScripts.length} />
              {data?.youtubeScripts.length === 0
                ? <EmptyState msg="No YouTube scripts yet today. Click 'Generate Scripts' above." />
                : <div className="space-y-3">
                    {data?.youtubeScripts.map(s => <ScriptCard key={s.id} script={s} type="youtube" />)}
                  </div>
              }
            </div>

            {/* ── Blog Posts ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="✍️" title="Posts Published Today" count={data?.posts.length} />
              {data?.posts.length === 0
                ? <EmptyState msg="No posts published today. Last publish was earlier this week." />
                : <div className="space-y-3">
                    {data?.posts.map(p => <PostCard key={p.id} post={p} />)}
                  </div>
              }
            </div>

            {/* ── Leads ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="🎯" title="Leads Found Today" count={data?.prospects.length} />
              <div className="mb-3 text-xs text-white/40">
                {s.emailedProspects} of {s.totalProspects} all-time leads have emails (enriched via Apollo + Hunter.io)
              </div>
              {data?.prospects.length === 0
                ? <EmptyState msg="No new leads today yet. Click 'Find Clients' to trigger a search." />
                : <div className="grid sm:grid-cols-2 gap-3">
                    {data?.prospects.map(p => <ProspectCard key={p.id} p={p} />)}
                  </div>
              }
            </div>

            {/* ── Email Outreach ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="📧" title="Email Outreach" count={data?.outreach.length} />
              {data?.outreach.length === 0
                ? <EmptyState msg="No outreach activity yet today. Click 'Send Outreach' to fire the pipeline." />
                : <div className="space-y-2">
                    {data?.outreach.map(e => <OutreachCard key={e.id} e={e} />)}
                  </div>
              }
            </div>

            {/* ── Intel Reports ── */}
            {(data?.intelReports.length ?? 0) > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <SectionHeader emoji="🔍" title="Research & Intel" count={data?.intelReports.length} />
                <div className="space-y-3">
                  {data?.intelReports.map(r => (
                    <div key={r.id} className="rounded-xl border border-white/10 bg-black/20 p-3.5 space-y-1">
                      <div className="font-semibold text-sm text-white">{r.title ?? 'Intel report'}</div>
                      {r.summary && <p className="text-xs text-white/55 leading-relaxed">{r.summary.slice(0, 280)}{r.summary.length > 280 ? '...' : ''}</p>}
                      {r.source_url && (
                        <a href={r.source_url} target="_blank" rel="noreferrer"
                          className="text-[11px] text-cyan-400/70 hover:text-cyan-400">
                          {r.source_url.slice(0, 60)}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Tasks by agent ── */}
            {Object.keys(data?.tasksByAgent ?? {}).length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <SectionHeader emoji="✅" title="Tasks Completed by Agent" count={s.tasksCompleted} />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {Object.entries(data?.tasksByAgent ?? {}).sort(([,a],[,b]) => b - a).map(([agent, count]) => (
                    <div key={agent} className="rounded-lg border border-white/10 bg-black/20 p-3 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full text-[11px] flex items-center justify-center font-black text-black shrink-0"
                        style={{ background: agentColor(agent) }}>
                        {agentInitial(agent)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white capitalize">{agent}</div>
                        <div className="text-[11px] text-white/40">{count} task{count !== 1 ? 's' : ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Live signals ── */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <SectionHeader emoji="📡" title="Agent Activity Today" count={data?.signals.length} />
              {data?.signals.length === 0
                ? <EmptyState msg="No signals today yet." />
                : <div className="max-h-72 overflow-y-auto pr-1">
                    {data?.signals.map(s => <SignalRow key={s.id} s={s} />)}
                  </div>
              }
            </div>
          </>
        )}
      </main>
    </div>
  )
}

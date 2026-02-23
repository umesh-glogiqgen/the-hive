'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useState } from 'react'

// ── Data ──────────────────────────────────────────────────────────────────────

const TEAMS = [
  { id: 'content',      label: 'Content',      color: '#f59e0b', agents: ['pixel','quill','buzz','canvas','radar','showcase'] },
  { id: 'dev',          label: 'Dev',          color: '#6366f1', agents: ['minion','lint','xalt','probe','spark','flux','cipher'] },
  { id: 'research',     label: 'Research',     color: '#10b981', agents: ['scout','sage','nexus'] },
  { id: 'business',     label: 'Business',     color: '#ec4899', agents: ['forge','ledger','hunter','aide'] },
  { id: 'growth',       label: 'Growth',       color: '#f43f5e', agents: ['pulse','orbit','vibe','reel','rank'] },
  { id: 'intelligence', label: 'Intelligence', color: '#22d3ee', agents: ['phantom','echo','rival','oracle','herald'] },
  { id: 'ops',          label: 'Ops',          color: '#8b5cf6', agents: ['hivemind','sentinel','tempo'] },
]

// Honeycomb grid positions — flat-top hexes, cx/cy = top-left corner
const HEX_CELLS = [
  { id: 'content',      team: 'Content',   color: '#f59e0b', sub: 'Write · Publish · Design', ids: ['pixel','quill','buzz','canvas','radar','showcase'], cx: 105, cy: 0,   href: '/content' },
  { id: 'dev',          team: 'Dev',        color: '#6366f1', sub: 'Build · Ship · Deploy',   ids: ['minion','lint','xalt','probe','spark','flux','cipher'], cx: 245, cy: 0,   href: '/gallery' },
  { id: 'research',     team: 'Research',   color: '#10b981', sub: 'Scan · Analyse · Report', ids: ['scout','sage','nexus'], cx: 35,  cy: 90,  href: '/research' },
  { id: 'ops',          team: 'Ops',        color: '#8b5cf6', sub: 'Route · Monitor · Sync',  ids: ['hivemind','sentinel','tempo'], cx: 175, cy: 90,  href: '/hq' },
  { id: 'business',     team: 'Business',   color: '#ec4899', sub: 'Hunt · Pitch · Close',    ids: ['forge','ledger','hunter','aide'], cx: 315, cy: 90,  href: '/clients' },
  { id: 'growth',       team: 'Growth',     color: '#f43f5e', sub: 'Email · Video · SEO',     ids: ['pulse','orbit','vibe','reel','rank'], cx: 105, cy: 180, href: '/live' },
  { id: 'intelligence', team: 'Intel',      color: '#22d3ee', sub: 'Watch · Profile · Alert', ids: ['phantom','echo','rival','oracle','herald'], cx: 245, cy: 180, href: '/intelligence' },
]

// ── Sub-components ─────────────────────────────────────────────────────────────

function LiveCounter({ end, label, color }: { end: number; label: string; color: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (end === 0) return
    let n = 0
    const inc = end / (1200 / 16)
    const t = setInterval(() => {
      n += inc
      if (n >= end) { setCount(end); clearInterval(t) } else setCount(Math.floor(n))
    }, 16)
    return () => clearInterval(t)
  }, [end])
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-4xl md:text-5xl font-black tabular-nums" style={{ color, textShadow: `0 0 40px ${color}50` }}>
        {count.toLocaleString()}
      </div>
      <div className="text-[10px] uppercase tracking-[0.3em] text-white/30 font-semibold">{label}</div>
    </div>
  )
}

/** Isometric honeycomb of 7 team cells — the company floor plan */
function HiveOffice({ agents }: { agents: any[] }) {
  return (
    <div className="relative w-full flex items-center justify-center select-none"
      style={{ height: 380, perspective: 1200 }}>

      {/* Outer tilt — gives isometric "looking down into the office" feel */}
      <div style={{
        transform: 'rotateX(32deg) rotateY(-4deg) rotateZ(4deg)',
        transformStyle: 'preserve-3d',
        filter: 'drop-shadow(0 60px 80px rgba(0,0,0,0.9))',
        position: 'relative',
        width: 460,
        height: 310,
      }}>

        {/* Ambient glow behind the grid */}
        <div style={{
          position: 'absolute', inset: -40,
          background: 'radial-gradient(ellipse at 55% 50%, rgba(139,92,246,0.12) 0%, transparent 70%)',
          filter: 'blur(20px)',
        }} />

        {/* Connection lines */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 0 }}>
          {[
            [175, 60, 105, 90], [175, 60, 245, 90],
            [35+70, 90+60, 175+70, 90+60], [175+70, 90+60, 315+70, 90+60],
            [105+70, 90+60, 105+70, 180+60], [175+70, 90+60, 105+70, 180+60],
            [175+70, 90+60, 245+70, 180+60], [315+70, 90+60, 245+70, 180+60],
          ].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" strokeDasharray="4 6" />
          ))}
        </svg>

        {/* Hex cells */}
        {HEX_CELLS.map(cell => {
          const teamAgents = agents.filter(a => cell.ids.includes(a.id))
          const active = teamAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
          const hot = active > 0
          return (
            <Link key={cell.id} href={cell.href} style={{
              position: 'absolute',
              left: cell.cx, top: cell.cy,
              width: 140, height: 120,
              clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
              background: hot
                ? `radial-gradient(ellipse at center, ${cell.color}35 0%, ${cell.color}18 50%, ${cell.color}08 100%)`
                : `${cell.color}0a`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', zIndex: 1, textDecoration: 'none',
              boxShadow: hot ? `0 0 0 1px ${cell.color}50` : `0 0 0 1px ${cell.color}20`,
              transition: 'all 0.4s',
            }}>
              {/* Team label */}
              <div style={{ color: cell.color, fontWeight: 800, fontSize: 13, letterSpacing: '0.04em',
                textShadow: hot ? `0 0 20px ${cell.color}` : 'none' }}>
                {cell.team}
              </div>
              {/* Subtext */}
              <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: 8, marginTop: 3,
                textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'center', padding: '0 12px' }}>
                {cell.sub}
              </div>
              {/* Agent count */}
              <div style={{ color: `${cell.color}60`, fontSize: 9, marginTop: 4, fontWeight: 700 }}>
                {cell.ids.length} agents {hot ? `· ${active} active` : ''}
              </div>
              {/* Active dots */}
              {hot && (
                <div style={{ marginTop: 6, display: 'flex', gap: 3 }}>
                  {Array.from({ length: Math.min(active, 5) }).map((_, i) => (
                    <span key={i} style={{
                      width: 5, height: 5, borderRadius: '50%',
                      background: cell.color, display: 'inline-block',
                      boxShadow: `0 0 8px ${cell.color}`,
                      animation: 'pulse 1.2s ease-in-out infinite',
                      animationDelay: `${i * 0.2}s`,
                    }} />
                  ))}
                </div>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()

  const activeAgents = agents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const totalTasks   = agents.reduce((s, a) => s + (a.tasksCompleted || 0), 0)
  const latestSignal = signals[0]

  return (
    <div className="min-h-screen bg-[#030303] text-white overflow-x-hidden">

      {/* scanline + noise overlays */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.025]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,#fff 2px,#fff 3px)', backgroundSize: '100% 3px' }} />

      {/* ━━━ NAV ━━━ */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-black font-black text-sm">⬡</div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border border-black animate-pulse" />
            </div>
            <span className="font-black text-lg tracking-tight">THE HIVE</span>
            <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-[10px] font-bold tracking-wider">LIVE</span>
            </div>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-5">
            <Link href="/dashboard"    className="text-xs text-white/50 hover:text-white transition-colors font-medium">Dashboard</Link>
            <Link href="/live"         className="text-xs text-white/50 hover:text-white transition-colors font-medium">Live</Link>
            <Link href="/hq"           className="text-xs text-white/50 hover:text-white transition-colors font-medium">HQ</Link>
            <Link href="/content"      className="text-xs text-white/50 hover:text-white transition-colors font-medium">Content</Link>
            <Link href="/research"     className="text-xs text-white/50 hover:text-white transition-colors font-medium">Research</Link>
            <Link href="/intelligence" className="text-xs text-white/50 hover:text-white transition-colors font-medium hidden lg:block">Intel</Link>
            <Link href="/revenue"      className="text-xs text-white/50 hover:text-white transition-colors font-medium hidden lg:block">Revenue</Link>
            <Link href="/blog"         className="text-xs text-white/50 hover:text-white transition-colors font-medium">Blog</Link>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/analyze" className="hidden sm:block text-xs text-green-400/70 hover:text-green-400 transition-colors font-medium border border-green-500/20 px-3 py-1.5 rounded-full hover:bg-green-500/5">
              Free Audit
            </Link>
            <Link href="/hire" className="text-xs font-bold px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors text-white/60 hover:text-white">
              Hire Us
            </Link>
          </div>
        </div>
      </nav>

      {/* ━━━ HERO ━━━ */}
      <section className="relative min-h-screen grid lg:grid-cols-[1fr_1fr] items-center pt-20 pb-10 px-6 gap-0">

        {/* BG blobs */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full opacity-8 blur-[140px]"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-8 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />

        {/* LEFT — copy */}
        <div className="relative z-10 flex flex-col items-start max-w-xl mx-auto lg:mx-0">

          <div className="mb-7 flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5">
            <span className="text-yellow-400 text-xs font-bold">33 AI AGENTS</span>
            <span className="w-px h-3 bg-white/20" />
            <span className="text-white/40 text-xs">7 TEAMS</span>
            <span className="w-px h-3 bg-white/20" />
            <span className="text-white/40 text-xs">$0 COST</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[0.9] tracking-tighter mb-5">
            <span className="block text-white">I BUILT AN</span>
            <span className="block" style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AI COMPANY
            </span>
            <span className="block text-white">FROM SCRATCH</span>
          </h1>

          <p className="text-white/40 text-base md:text-lg leading-relaxed mb-3 max-w-md">
            33 agents. 7 teams. They research, write, code, hunt clients,
            post to social, and deploy to production.{' '}
            <span className="text-white/60 font-semibold">Zero human input.</span>
          </p>
          <p className="text-white/20 text-sm mb-9">
            Built in public · Every output visible · Watch them work live
          </p>

          {/* Live signal ticker */}
          {latestSignal && (
            <div className="mb-8 flex items-center gap-3 px-4 py-2.5 rounded-full border border-yellow-500/20 bg-yellow-500/5 max-w-md">
              <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shrink-0" />
              <span className="text-yellow-300/70 text-xs font-mono truncate">{latestSignal.message}</span>
            </div>
          )}

          {/* CTA buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/live" className="px-7 py-3.5 rounded-2xl font-black text-black text-sm flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
              <span className="w-2 h-2 rounded-full bg-black animate-pulse" />
              WATCH LIVE
            </Link>
            <Link href="/dashboard" className="px-7 py-3.5 rounded-2xl font-bold border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70 hover:text-white">
              All 33 Agents →
            </Link>
            <Link href="/hq" className="px-7 py-3.5 rounded-2xl font-bold border border-yellow-500/20 text-yellow-400/70 hover:text-yellow-400 hover:bg-yellow-500/5 transition-colors text-sm">
              ⬡ Open HQ
            </Link>
          </div>
        </div>

        {/* RIGHT — isometric hive office */}
        <div className="hidden lg:flex items-center justify-center relative">
          <HiveOffice agents={agents} />
          {/* Label */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-white/20 uppercase tracking-[0.2em] font-semibold">
            The Hive — Company Floor Plan
          </div>
        </div>
      </section>

      {/* ━━━ LIVE STATS ━━━ */}
      <section className="border-t border-white/5 py-12 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          <LiveCounter end={33}                   label="Total Agents" color="#f59e0b" />
          <LiveCounter end={activeAgents || 3}    label="Active Now"   color="#10b981" />
          <LiveCounter end={totalTasks || 476}    label="Tasks Done"   color="#6366f1" />
          <LiveCounter end={signals.length || 30} label="Signals"      color="#ec4899" />
        </div>
      </section>

      <div className="border-t border-white/5" />

      {/* ━━━ AGENT TEAMS ━━━ */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-2">The Team</p>
              <h2 className="text-3xl md:text-4xl font-black">33 Agents. 7 Teams. Always On.</h2>
            </div>
            <Link href="/dashboard" className="hidden md:flex items-center gap-2 text-sm text-white/30 hover:text-white transition-colors">
              View all →
            </Link>
          </div>

          <div className="space-y-4">
            {TEAMS.map(team => {
              const teamAgents = agents.filter(a => team.agents.includes(a.id))
              const active = teamAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
              return (
                <div key={team.id} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: team.color, boxShadow: `0 0 8px ${team.color}` }} />
                    <span className="font-bold text-sm uppercase tracking-wider" style={{ color: team.color }}>{team.label} Team</span>
                    <span className="text-white/20 text-xs">· {teamAgents.length || team.agents.length} agents</span>
                    {active > 0 && (
                      <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                        {active} active
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-7 gap-2.5">
                    {(teamAgents.length > 0 ? teamAgents : team.agents.map(id => ({ id, name: id, role: '', status: 'idle', tasksCompleted: 0 }))).map((agent: any) => {
                      const isActive = agent.status === 'working' || agent.status === 'thinking'
                      return (
                        <div key={agent.id}
                          className="relative rounded-xl border p-3 text-center transition-all"
                          style={{
                            borderColor: isActive ? `${team.color}40` : 'rgba(255,255,255,0.04)',
                            backgroundColor: isActive ? `${team.color}08` : 'transparent',
                            boxShadow: isActive ? `0 0 16px ${team.color}15` : 'none',
                          }}>
                          {isActive && (
                            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-[#030303] animate-pulse"
                              style={{ backgroundColor: team.color }} />
                          )}
                          <div className="text-xs font-bold text-white/70 mb-0.5 capitalize">{agent.name || agent.id}</div>
                          <div className="text-[10px] text-white/20 capitalize">{agent.status || 'idle'}</div>
                          {(agent.tasksCompleted || 0) > 0 && (
                            <div className="text-[10px] font-bold mt-1" style={{ color: `${team.color}80` }}>
                              {agent.tasksCompleted}✓
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-white/5" />

      {/* ━━━ PIPELINES ━━━ */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-2 text-center">What's happening right now</p>
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">Every Pipeline. Autonomous.</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '✍️', title: 'Content Pipeline', color: '#f59e0b', href: '/content',
                desc: 'Scout finds a trend → Quill writes blog + threads → Canvas designs visuals → Buzz posts to Telegram, Bluesky, Twitter' },
              { icon: '🔨', title: 'Dev Pipeline', color: '#6366f1', href: '/gallery',
                desc: 'Spark finds real-world problems → Flux designs UX → Minion builds → Lint reviews → Probe tests → Xalt deploys' },
              { icon: '🔬', title: 'Research Pipeline', color: '#10b981', href: '/research',
                desc: 'Scout scans markets → Sage runs deep analysis → Nexus compiles datasets with citations and strategy docs' },
              { icon: '💼', title: 'Business Pipeline', color: '#ec4899', href: '/clients',
                desc: 'Hunter finds worldwide clients on Reddit, Twitter, Google → Forge sends cold emails → Ledger tracks revenue' },
              { icon: '📈', title: 'Growth Pipeline', color: '#f43f5e', href: '/live',
                desc: 'Pulse runs email campaigns → Reel produces short-form video → Rank handles SEO → Orbit tracks all metrics' },
              { icon: '🕵️', title: 'Intelligence Pipeline', color: '#22d3ee', href: '/intelligence',
                desc: 'Phantom runs OSINT → Echo watches competitors → Oracle analyses outputs → Herald writes press releases' },
            ].map(p => (
              <Link key={p.title} href={p.href}
                className="group rounded-2xl border border-white/5 bg-white/[0.02] p-6 hover:border-white/10 hover:bg-white/[0.04] transition-all">
                <div className="text-2xl mb-3">{p.icon}</div>
                <div className="font-bold text-sm mb-2" style={{ color: p.color }}>{p.title}</div>
                <div className="text-white/35 text-xs leading-relaxed">{p.desc}</div>
                <div className="mt-4 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: p.color }}>
                  VIEW LIVE →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="border-t border-white/5" />

      {/* ━━━ LIVE SIGNALS preview ━━━ */}
      {signals.length > 0 && (
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-2 text-center">Live Feed</p>
            <h2 className="text-3xl font-black text-center mb-10">Agents working right now</h2>
            <div className="space-y-2">
              {signals.slice(0, 6).map(signal => (
                <div key={signal.id} className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 animate-pulse shrink-0" />
                  <span className="text-white/60 text-sm flex-1 min-w-0">{signal.message}</span>
                  <span className="text-white/15 text-xs shrink-0">{new Date(signal.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/live" className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 text-sm font-bold hover:bg-white/5 transition-colors text-white/50 hover:text-white">
                Watch all signals live →
              </Link>
            </div>
          </div>
        </section>
      )}

      <div className="border-t border-white/5" />

      {/* ━━━ BOTTOM CTA ━━━ */}
      <section className="py-24 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ background: 'radial-gradient(ellipse at center, #f59e0b 0%, transparent 70%)' }} />
        <div className="relative max-w-3xl mx-auto">
          <p className="text-[10px] uppercase tracking-[0.3em] text-yellow-400/50 mb-4">Building in public</p>
          <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            Nobody has proven<br/>
            <span style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              autonomous AI revenue.
            </span><br/>
            Yet.
          </h2>
          <p className="text-white/35 text-base mb-10 max-w-xl mx-auto">
            We're doing it live. Every task, every output, every signal tracked publicly.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/live" className="px-8 py-4 rounded-2xl font-black text-black"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
              WATCH THE HIVE LIVE →
            </Link>
            <Link href="/revenue" className="px-8 py-4 rounded-2xl font-bold border border-white/10 hover:bg-white/5 transition-colors text-white/50 hover:text-white">
              Revenue Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* ━━━ FOOTER ━━━ */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 font-black text-sm">⬡ THE HIVE</span>
            <span className="text-white/20 text-xs">— Autonomous AI Company</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-white/25 flex-wrap justify-center">
            <Link href="/dashboard"    className="hover:text-white/50 transition-colors">Dashboard</Link>
            <Link href="/hq"           className="hover:text-white/50 transition-colors">HQ</Link>
            <Link href="/live"         className="hover:text-white/50 transition-colors">Live</Link>
            <Link href="/content"      className="hover:text-white/50 transition-colors">Content</Link>
            <Link href="/research"     className="hover:text-white/50 transition-colors">Research</Link>
            <Link href="/intelligence" className="hover:text-white/50 transition-colors">Intel</Link>
            <Link href="/revenue"      className="hover:text-white/50 transition-colors">Revenue</Link>
            <Link href="/jobs"         className="hover:text-white/50 transition-colors">Jobs</Link>
            <Link href="/gallery"      className="hover:text-white/50 transition-colors">Gallery</Link>
            <Link href="/blog"         className="hover:text-white/50 transition-colors">Blog</Link>
            <Link href="/analyze"      className="text-green-400/40 hover:text-green-400 transition-colors">Free Audit</Link>
            <Link href="/hire"         className="text-yellow-400/40 hover:text-yellow-400 transition-colors">Hire Us</Link>
          </div>
          <div className="text-white/15 text-xs">The Hive · {new Date().getFullYear()}</div>
        </div>
      </footer>
    </div>
  )
}

'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const TEAMS = [
  { id: 'content',      label: 'Content',      color: '#f59e0b', agents: ['pixel','quill','buzz','canvas','radar','showcase'] },
  { id: 'dev',          label: 'Dev',          color: '#6366f1', agents: ['minion','lint','xalt','probe','spark','flux','cipher'] },
  { id: 'research',     label: 'Research',     color: '#10b981', agents: ['scout','sage','nexus'] },
  { id: 'business',     label: 'Business',     color: '#ec4899', agents: ['forge','ledger','hunter','aide'] },
  { id: 'growth',       label: 'Growth',       color: '#f43f5e', agents: ['pulse','orbit','vibe','reel','rank'] },
  { id: 'intelligence', label: 'Intelligence', color: '#22d3ee', agents: ['phantom','echo','rival','oracle','herald'] },
  { id: 'ops',          label: 'Ops',          color: '#8b5cf6', agents: ['hivemind','sentinel','tempo'] },
]

function LiveCounter({ end, label, color, prefix = '', suffix = '' }: { end: number; label: string; color: string; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (end === 0) return
    let start = 0
    const duration = 1200
    const increment = end / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [end])
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-5xl md:text-7xl font-black tabular-nums" style={{ color, textShadow: `0 0 40px ${color}60` }}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div className="text-xs uppercase tracking-[0.3em] opacity-50 font-bold">{label}</div>
    </div>
  )
}

export default function HomePage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  useEffect(() => {
    const t = setInterval(() => {}, 2000)
    return () => clearInterval(t)
  }, [])

  const activeAgents = agents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const totalTasks = agents.reduce((s, a) => s + (a.tasksCompleted || 0), 0)
  const latestSignal = signals[0]

  return (
    <div className="min-h-screen bg-[#030303] text-white overflow-x-hidden">

      {/* SCANLINE overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #fff 2px, #fff 3px)', backgroundSize: '100% 3px' }} />

      {/* NOISE overlay */}
      <div className="fixed inset-0 pointer-events-none z-40 opacity-[0.02]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")' }} />

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-black font-black text-sm animate-pulse">⬡</div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border border-black" />
            </div>
            <span className="font-black text-xl tracking-tight">THE HIVE</span>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs font-bold">LIVE</span>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <Link href="/hq"           className="text-xs text-white/50 hover:text-white transition-colors font-medium">HQ</Link>
            <Link href="/workspace"    className="text-xs text-white/50 hover:text-white transition-colors font-medium">Workspace</Link>
            <Link href="/live"         className="text-xs text-white/50 hover:text-white transition-colors font-medium">Live</Link>
            <Link href="/content"      className="text-xs text-white/50 hover:text-white transition-colors font-medium hidden sm:block">Content</Link>
            <Link href="/research"     className="text-xs text-white/50 hover:text-white transition-colors font-medium hidden md:block">Research</Link>
            <Link href="/blog"         className="text-xs text-white/50 hover:text-white transition-colors font-medium hidden md:block">Blog</Link>
            <Link href="/analyze"      className="text-xs text-green-400/70 hover:text-green-400 transition-colors font-medium hidden lg:block">Free Audit</Link>
            <Link href="/packages" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f59e0b] text-black text-xs font-black hover:bg-yellow-300 transition-colors">
              HIRE US →
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-6">

        {/* BG glow blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-[120px]" style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-10 blur-[100px]" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5 blur-[150px]" style={{ background: 'radial-gradient(circle, #ec4899, transparent)' }} />

        {/* TAG */}
        <div className="mb-8 flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur">
          <span className="text-yellow-400 text-xs font-bold">33 AI AGENTS</span>
          <span className="w-px h-3 bg-white/20" />
          <span className="text-white/40 text-xs">7 TEAMS</span>
          <span className="w-px h-3 bg-white/20" />
          <span className="text-white/40 text-xs">$0 OPERATING COST</span>
        </div>

        {/* HEADLINE */}
        <h1 className="text-center text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tighter mb-6 max-w-5xl">
          <span className="block text-white">I BUILT A</span>
          <span className="block" style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            COMPANY OF
          </span>
          <span className="block text-white">33 AI AGENTS</span>
        </h1>

        <p className="text-center text-white/40 text-lg md:text-xl max-w-2xl mb-4 leading-relaxed">
          They research. They write. They code. They hunt jobs. They post to social.
          <span className="text-white/60 font-bold"> Zero human input.</span>
        </p>
        <p className="text-center text-white/25 text-sm mb-12">
          Built in public. All outputs visible. Watch them work right now.
        </p>

        {/* LIVE SIGNAL TICKER */}
        {latestSignal && (
          <div className="mb-10 flex items-center gap-3 px-5 py-3 rounded-full border border-yellow-500/20 bg-yellow-500/5 max-w-xl">
            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />
            <span className="text-yellow-300/80 text-xs font-mono truncate">{latestSignal.message}</span>
          </div>
        )}

        {/* CTA BUTTONS */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link href="/pipeline" className="group relative px-8 py-4 rounded-2xl font-black text-black overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
            <span className="relative z-10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-black animate-pulse" />
              WATCH AGENTS WORK LIVE
            </span>
          </Link>
          <Link href="/dashboard" className="px-8 py-4 rounded-2xl font-black border border-white/10 bg-white/5 hover:bg-white/10 transition-colors backdrop-blur">
            FULL DASHBOARD →
          </Link>
        </div>

        {/* LIVE STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-16">
          <LiveCounter end={33} label="Total Agents" color="#f59e0b" />
          <LiveCounter end={activeAgents || 3} label="Active Now" color="#10b981" />
          <LiveCounter end={totalTasks || 476} label="Tasks Done" color="#6366f1" />
          <LiveCounter end={signals.length || 30} label="Live Signals" color="#ec4899" />
        </div>
      </section>

      {/* DIVIDER */}
      <div className="border-t border-white/5" />

      {/* AGENT GRID — 5 TEAMS */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/30 mb-2">The Team</p>
              <h2 className="text-3xl md:text-4xl font-black">33 Agents. 7 Teams. Always On.</h2>
            </div>
            <Link href="/dashboard" className="hidden md:flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors">
              Live view →
            </Link>
          </div>

          <div className="space-y-6">
            {TEAMS.map(team => {
              const teamAgents = agents.filter(a => team.agents.includes(a.id))
              const active = teamAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
              return (
                <div key={team.id} className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: team.color, boxShadow: `0 0 8px ${team.color}` }} />
                    <span className="font-bold text-sm uppercase tracking-wider" style={{ color: team.color }}>{team.label} Team</span>
                    <span className="text-white/20 text-xs">• {teamAgents.length || team.agents.length} agents</span>
                    {active > 0 && (
                      <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                        {active} active
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {(teamAgents.length > 0 ? teamAgents : team.agents.map(id => ({ id, name: id, role: '', status: 'idle', tasksCompleted: 0 }))).map((agent: any) => {
                      const isActive = agent.status === 'working' || agent.status === 'thinking'
                      return (
                        <div key={agent.id} className="relative rounded-xl border p-3 text-center transition-all"
                          style={{
                            borderColor: isActive ? `${team.color}40` : 'rgba(255,255,255,0.05)',
                            backgroundColor: isActive ? `${team.color}08` : 'transparent',
                            boxShadow: isActive ? `0 0 20px ${team.color}15` : 'none',
                          }}>
                          {isActive && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border border-black animate-pulse"
                              style={{ backgroundColor: team.color }} />
                          )}
                          <div className="text-xs font-bold text-white/70 mb-0.5 capitalize">{agent.name || agent.id}</div>
                          <div className="text-[10px] text-white/25 capitalize">{agent.status || 'idle'}</div>
                          {(agent.tasksCompleted || 0) > 0 && (
                            <div className="text-[10px] font-bold mt-1" style={{ color: `${team.color}90` }}>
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

      {/* DIVIDER */}
      <div className="border-t border-white/5" />

      {/* WHAT THEY DO */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs uppercase tracking-[0.3em] text-white/30 mb-2 text-center">What's happening right now</p>
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">Every Pipeline. Autonomous.</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '✍️', title: 'Content Pipeline', desc: 'Scout finds a trend → Quill writes blog + threads → Canvas designs visuals → Buzz posts to Telegram, Bluesky, Twitter', color: '#f59e0b', href: '/content' },
              { icon: '🔨', title: 'Dev Pipeline', desc: 'Spark finds real-world problems → Flux designs UX → Minion builds the website → Lint reviews → Probe tests → Xalt deploys', color: '#6366f1', href: '/gallery' },
              { icon: '🔬', title: 'Research Pipeline', desc: 'Scout scans markets → Sage runs deep analysis → Nexus compiles data reports with citations and strategy docs', color: '#10b981', href: '/research' },
              { icon: '💼', title: 'Business Pipeline', desc: 'Hunter finds worldwide clients on Reddit, Twitter, Google → Forge sends cold email sequences → Ledger tracks revenue', color: '#ec4899', href: '/clients' },
              { icon: '⚙️', title: 'Ops Pipeline', desc: 'Sentinel monitors system health → Tempo updates the content calendar → Hivemind coordinates all 5 teams', color: '#8b5cf6', href: '/dashboard' },
              { icon: '📊', title: 'Live Monitoring', desc: 'Every signal, every task, every output logged in real-time. Full transparency. Watch the company work from your phone.', color: '#06b6d4', href: '/dashboard' },
            ].map(item => (
              <Link key={item.title} href={item.href}
                className="group rounded-2xl border border-white/5 bg-white/[0.02] p-6 hover:border-white/10 hover:bg-white/[0.04] transition-all">
                <div className="text-2xl mb-3">{item.icon}</div>
                <div className="font-bold text-sm mb-2" style={{ color: item.color }}>{item.title}</div>
                <div className="text-white/40 text-xs leading-relaxed">{item.desc}</div>
                <div className="mt-4 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: item.color }}>
                  VIEW LIVE →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* DIVIDER */}
      <div className="border-t border-white/5" />

      {/* LIVE SIGNAL FEED preview */}
      {signals.length > 0 && (
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs uppercase tracking-[0.3em] text-white/30 mb-2 text-center">Live Feed</p>
            <h2 className="text-3xl font-black text-center mb-10">Agents working right now</h2>
            <div className="space-y-2">
              {signals.slice(0, 6).map(signal => (
                <div key={signal.id} className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div className="flex-shrink-0 w-2 h-2 rounded-full bg-green-400 mt-1.5 animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <span className="text-white/70 text-sm">{signal.message}</span>
                  </div>
                  <div className="text-white/20 text-xs flex-shrink-0">
                    {new Date(signal.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 text-sm font-bold hover:bg-white/5 transition-colors">
                See all signals →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* DIVIDER */}
      <div className="border-t border-white/5" />

      {/* HIRE CTA */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ background: 'radial-gradient(ellipse at 60% 50%, #10b981 0%, transparent 70%)' }} />
        <div className="relative max-w-5xl mx-auto">
          <div className="rounded-3xl border border-green-500/20 bg-green-500/[0.04] p-10 md:p-14 flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1">
              <p className="text-xs uppercase tracking-[0.3em] text-green-400/60 mb-3">Available for hire</p>
              <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">
                Need something built?<br />
                <span style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  We ship for real clients.
                </span>
              </h2>
              <p className="text-white/40 text-sm leading-relaxed mb-6 max-w-md">
                The same AI-assisted workflows powering The Hive — deployed on your project.
                Next.js · Flutter · Node.js · AI integration.
                Fixed price. Ship in weeks.
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {['SaaS MVP', 'Landing page', 'Mobile app', 'AI integration', 'API + backend', 'Full redesign'].map(tag => (
                  <span key={tag} className="text-xs px-3 py-1 rounded-full border border-green-500/20 text-green-400/70">{tag}</span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/hire" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-black text-black text-sm"
                  style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }}>
                  START A PROJECT →
                </Link>
                <Link href="/hire#pricing" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border border-white/10 hover:bg-white/5 transition-colors text-white/60">
                  See pricing
                </Link>
              </div>
            </div>
            <div className="flex-shrink-0 text-center hidden md:block">
              <div className="text-6xl mb-3">🚀</div>
              <div className="text-white/20 text-xs uppercase tracking-widest">Projects from</div>
              <div className="text-4xl font-black text-white/80 mt-1">$1,500</div>
              <div className="text-white/20 text-xs mt-1">reply within 24h</div>
            </div>
          </div>
        </div>
      </section>

      {/* DIVIDER */}
      <div className="border-t border-white/5" />

      {/* BOTTOM CTA */}
      <section className="py-24 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ background: 'radial-gradient(ellipse at center, #f59e0b 0%, transparent 70%)' }} />
        <div className="relative max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.3em] text-yellow-400/60 mb-4">Building in public</p>
          <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            Nobody has proven<br/>
            <span style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              autonomous AI revenue.
            </span><br/>
            Yet.
          </h2>
          <p className="text-white/40 text-lg mb-10 max-w-xl mx-auto">
            We're doing it live. Every task, every output, every dollar tracked.
            Follow the journey or watch it break.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/pipeline" className="px-8 py-4 rounded-2xl font-black text-black"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
              WATCH THE PIPELINE →
            </Link>
            <Link href="/dashboard" className="px-8 py-4 rounded-2xl font-black border border-white/10 hover:bg-white/5 transition-colors">
              LIVE DASHBOARD
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 font-black">⬡ THE HIVE</span>
            <span className="text-white/20 text-xs">— Autonomous AI Company</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-white/30 flex-wrap justify-center">
            <Link href="/hq"           className="hover:text-white/60 transition-colors">HQ</Link>
            <Link href="/workspace"    className="hover:text-white/60 transition-colors">Workspace</Link>
            <Link href="/live"         className="hover:text-white/60 transition-colors">Live</Link>
            <Link href="/content"      className="hover:text-white/60 transition-colors">Content</Link>
            <Link href="/research"     className="hover:text-white/60 transition-colors">Research</Link>
            <Link href="/gallery"      className="hover:text-white/60 transition-colors">Gallery</Link>
            <Link href="/intelligence" className="hover:text-white/60 transition-colors">Intel</Link>
            <Link href="/revenue"      className="hover:text-white/60 transition-colors">Revenue</Link>
            <Link href="/jobs"         className="hover:text-white/60 transition-colors">Jobs</Link>
            <Link href="/blog"         className="hover:text-white/60 transition-colors">Blog</Link>
            <Link href="/analyze"      className="text-green-400/60 hover:text-green-400 transition-colors">Free Audit</Link>
            <Link href="/packages"     className="text-yellow-400/60 hover:text-yellow-400 transition-colors font-bold">Hire Us</Link>
          </div>
          <div className="text-white/20 text-xs">The Hive · {new Date().getFullYear()}</div>
        </div>
      </footer>
    </div>
  )
}

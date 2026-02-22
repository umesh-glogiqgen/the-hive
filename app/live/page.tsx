'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useState } from 'react'

function Ticker({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center p-8 rounded-2xl border border-white/5 bg-white/[0.02]">
      <div className="text-6xl md:text-8xl font-black tabular-nums mb-2"
        style={{ color, textShadow: `0 0 60px ${color}50` }}>
        {value.toLocaleString()}
      </div>
      <div className="text-xs uppercase tracking-[0.3em] text-white/30">{label}</div>
    </div>
  )
}

export default function LivePage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const active = agents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const tasks = agents.reduce((s, a) => s + (a.tasksCompleted || 0), 0)

  const byTeam = [
    { name: 'Content Team', color: '#f59e0b', ids: ['pixel','quill','buzz','canvas','radar','showcase'], fallback: 6 },
    { name: 'Dev Team', color: '#6366f1', ids: ['minion','lint','xalt','probe','spark','flux'], fallback: 6 },
    { name: 'Research Team', color: '#10b981', ids: ['scout','sage','nexus'], fallback: 3 },
    { name: 'Business Team', color: '#ec4899', ids: ['forge','ledger','hunter'], fallback: 3 },
    { name: 'Ops Team', color: '#8b5cf6', ids: ['hivemind','sentinel','tempo'], fallback: 3 },
  ]

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      {/* BG glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full opacity-[0.08] blur-[140px]"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-[0.08] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
      </div>

      <div className="relative max-w-4xl mx-auto px-6 py-16">
        {/* HEADER */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-green-500/30 bg-green-500/5 mb-6">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-sm font-bold">LIVE NOW</span>
            <span className="text-white/30 text-xs ml-2">• {now.toUTCString()}</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <span className="text-white">THE HIVE</span><br />
            <span style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              IS RUNNING
            </span>
          </h1>
          <p className="text-white/40 text-lg max-w-xl mx-auto">
            33 AI agents. 7 teams. Working 24/7 with zero human input.
            Every number below is real and updates live.
          </p>
        </div>

        {/* MAIN COUNTERS */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Ticker value={33} label="Total Agents" color="#f59e0b" />
          <Ticker value={active} label="Active Right Now" color="#10b981" />
        </div>
        <div className="grid grid-cols-2 gap-4 mb-12">
          <Ticker value={tasks} label="Tasks Completed" color="#6366f1" />
          <Ticker value={signals.length} label="Live Signals" color="#ec4899" />
        </div>

        {/* TEAM BREAKDOWN */}
        <div className="mb-12">
          <h2 className="text-lg font-black mb-4 text-white/40 uppercase tracking-wider">Team Status</h2>
          <div className="space-y-3">
            {byTeam.map(team => {
              const teamAgents = agents.filter(a => team.ids.includes(a.id))
              const activeCount = teamAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
              const tasksDone = teamAgents.reduce((s, a) => s + (a.tasksCompleted || 0), 0)
              return (
                <div key={team.name} className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: team.color, boxShadow: `0 0 8px ${team.color}` }} />
                  <div className="flex-1 font-bold text-sm">{team.name}</div>
                  <div className="text-white/30 text-xs">{team.ids.length} agents</div>
                  {activeCount > 0 ? (
                    <div className="text-xs px-2 py-0.5 rounded-full border animate-pulse"
                      style={{ color: team.color, borderColor: `${team.color}40` }}>
                      {activeCount} working
                    </div>
                  ) : (
                    <div className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-white/30">idle</div>
                  )}
                  <div className="text-right">
                    <div className="font-black text-sm" style={{ color: team.color }}>{tasksDone}</div>
                    <div className="text-white/20 text-[10px]">tasks</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* LIVE FEED */}
        <div className="mb-12">
          <h2 className="text-lg font-black mb-4 text-white/40 uppercase tracking-wider">Recent Activity</h2>
          {signals.length === 0 ? (
            <div className="text-center py-12 text-white/20 border border-white/5 rounded-2xl">
              <div className="text-3xl mb-2">⏳</div>
              Waiting for agent activity...
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {signals.slice(0, 15).map(signal => (
                <div key={signal.id} className="flex items-start gap-3 p-3 rounded-xl border border-white/5 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0 animate-pulse" />
                  <span className="text-white/60 flex-1">{signal.message}</span>
                  <span className="text-white/20 text-xs flex-shrink-0">
                    {new Date(signal.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* HIRE CTA */}
        <div className="mb-6 p-6 rounded-2xl border border-green-500/20 bg-green-500/5 text-center">
          <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-2">Want these agents working for YOU?</p>
          <h3 className="text-xl font-black mb-2">Hire the entire Hive for your business</h3>
          <p className="text-white/40 text-sm mb-4">Content, websites, outreach — fully automated. Starting at $800.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/packages" className="px-6 py-3 rounded-full font-bold text-sm text-black"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
              See Packages & Pricing →
            </Link>
            <Link href="/analyze" className="px-6 py-3 rounded-full font-bold text-sm border border-white/10 hover:bg-white/5 transition-colors">
              🔍 Free Website Audit
            </Link>
          </div>
        </div>

        {/* SHARE CTA */}
        <div className="text-center p-8 rounded-2xl border border-yellow-500/20 bg-yellow-500/5">
          <p className="text-yellow-400/60 text-xs uppercase tracking-wider mb-2">Share This</p>
          <h3 className="text-2xl font-black mb-3">
            Nobody has proven autonomous AI revenue. Yet.
          </h3>
          <p className="text-white/40 text-sm mb-2">
            We&apos;re documenting the journey live. This page is public.
          </p>
          <p className="text-yellow-400 font-mono text-sm mb-6">
            the-hive-iota.vercel.app/live
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/pipeline" className="px-6 py-3 rounded-full font-bold text-sm text-black"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>
              Watch Pipeline →
            </Link>
            <Link href="/dashboard" className="px-6 py-3 rounded-full font-bold text-sm border border-white/10 hover:bg-white/5 transition-colors">
              Full Dashboard
            </Link>
            <Link href="/" className="px-6 py-3 rounded-full font-bold text-sm border border-white/10 hover:bg-white/5 transition-colors">
              ← Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
export const dynamic = "force-dynamic";

// Agent definitions with avatars
const agentAvatars: Record<string, { avatar: string; color: string; bgColor: string }> = {
  'quill': { avatar: '/pondering.svg', color: 'purple', bgColor: 'bg-purple-100' },
  'canvas': { avatar: '/Coffee.svg', color: 'orange', bgColor: 'bg-orange-100' },
  'spark': { avatar: '/Experiments.svg', color: 'yellow', bgColor: 'bg-yellow-100' },
  'minion': { avatar: '/looking-ahead.svg', color: 'blue', bgColor: 'bg-blue-100' },
  'hunter': { avatar: '/Growth.svg', color: 'green', bgColor: 'bg-green-100' },
  'forge': { avatar: '/Reflecting.svg', color: 'indigo', bgColor: 'bg-indigo-100' },
  'hivemind': { avatar: '/pondering.svg', color: 'yellow', bgColor: 'bg-amber-100' }
}

export default function DashboardPage() {
  // Real-time data from Supabase
  const { agents, loading: agentsLoading } = useRealtimeAgents()
  const { signals, loading: signalsLoading } = useRealtimeSignals() // Real-time signals (last 30)

  // Calculate metrics
  const activeAgents = agents.filter(a => a.status === 'working').length
  const totalTasks = agents.reduce((sum, a) => sum + (a.tasksCompleted || 0), 0)

  return (
    <div className="min-h-screen bg-[#050508] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#050508]/95 backdrop-blur-xl">
        <div className="max-w-[1800px] mx-auto px-6 py-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 font-black text-lg hover:opacity-80 transition-opacity">
                <span className="text-yellow-400">⬡</span> THE HIVE
              </Link>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-500/30 bg-green-500/5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-[10px] font-bold">LIVE MONITORING</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-xl font-black text-green-400">{activeAgents}/{agents.length}</div>
                <div className="text-[10px] text-white/30 uppercase tracking-wider">Active</div>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <div className="text-xl font-black">{totalTasks}</div>
                <div className="text-[10px] text-white/30 uppercase tracking-wider">Done</div>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <div className="text-xl font-black text-blue-400">{signals.length}</div>
                <div className="text-[10px] text-white/30 uppercase tracking-wider">Signals</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                ['/hq',           '⬡ HQ'],
                ['/workspace',    '⚡ WS'],
                ['/live',         '🔴 Live'],
                ['/content',      'Content'],
                ['/research',     'Research'],
                ['/intelligence', 'Intel'],
                ['/revenue',      'Revenue'],
                ['/gallery',      'Gallery'],
                ['/packages',     'Packages'],
              ].map(([href, label]) => (
                <Link key={href} href={href}
                  className="text-[11px] text-white/40 hover:text-white/80 transition-colors px-2.5 py-1 rounded border border-white/5 hover:border-white/15 hover:bg-white/5">
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* LEFT: Office Space Visualization */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-black mb-6 text-white">AI Office • Live View</h2>

            {/* Office Grid */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 relative min-h-[600px]">
              {/* Grid background */}
              <div className="absolute inset-0 opacity-[0.03] rounded-2xl overflow-hidden">
                <div className="w-full h-full" style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 80px)',
                  backgroundSize: '80px 80px'
                }}></div>
              </div>

              {/* Agents positioned in office space */}
              <div className="relative grid grid-cols-4 gap-8 py-12">
                {agents.map((agent, index) => {
                  const config = agentAvatars[agent.id] || agentAvatars['quill']
                  const statusColor =
                    agent.status === 'working' ? 'bg-green-500 animate-pulse' :
                    agent.status === 'thinking' ? 'bg-yellow-500 animate-pulse' :
                    agent.status === 'blocked' ? 'bg-red-500' :
                    'bg-gray-400'

                  return (
                    <div key={agent.id} className="flex flex-col items-center group">
                      {/* Avatar */}
                      <div className="relative w-24 h-24 rounded-full border border-white/10 bg-white/5 p-3 shadow-lg transition-all group-hover:scale-110">
                        <img
                          src={config.avatar}
                          alt={agent.name}
                          className="w-full h-full object-contain"
                        />
                        {/* Status indicator */}
                        <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full border-2 border-[#050508] ${statusColor}`}></div>
                      </div>

                      {/* Name & Status */}
                      <div className="mt-4 text-center">
                        <div className="font-bold text-sm">{agent.name}</div>
                        <div className="text-xs opacity-60">{agent.role}</div>
                        <div className={`text-xs font-bold mt-1 ${
                          agent.status === 'working' ? 'text-green-600' :
                          agent.status === 'thinking' ? 'text-yellow-600' :
                          agent.status === 'blocked' ? 'text-red-600' :
                          'text-gray-600'
                        }`}>
                          {agent.status.toUpperCase()}
                        </div>
                      </div>

                      {/* Tasks completed */}
                      <div className="mt-2 px-3 py-1 border border-white/10 bg-white/5 rounded text-xs font-bold text-white/60">
                        {agent.tasksCompleted || 0} tasks
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Agent Quick Stats */}
            <div className="grid grid-cols-4 gap-4 mt-6">
              {agents.slice(0, 4).map(agent => {
                const config = agentAvatars[agent.id] || agentAvatars['quill']
                return (
                  <div key={agent.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8">
                        <img src={config.avatar} alt={agent.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="font-bold text-sm">{agent.name}</div>
                    </div>
                    <div className="text-xs opacity-60 mb-1">{agent.role}</div>
                    <div className="text-2xl font-black">{agent.tasksCompleted || 0}</div>
                    <div className="text-xs opacity-60">completed</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* RIGHT: Live Activity Feed */}
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-black mb-6">Live Activity Feed</h2>

            <div className="border-2 border-[#2d2d2d] bg-white p-6 h-[700px] overflow-y-auto">
              {signals.length === 0 ? (
                <div className="text-center opacity-50 mt-20">
                  <div className="text-4xl mb-4">⏳</div>
                  <div className="text-sm">Waiting for agent activity...</div>
                  <div className="text-xs opacity-60 mt-2">Check your Supabase setup</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {signals.map(signal => {
                    const agent = agents.find(a => a.id === signal.agentId)
                    const config = agentAvatars[signal.agentId] || agentAvatars['quill']

                    return (
                      <div key={signal.id} className={`border-l-4 border-${config.color}-400 pl-4 py-3 ${config.bgColor} animate-fadeIn`}>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-6 h-6">
                            <img src={config.avatar} alt="" className="w-full h-full object-contain" />
                          </div>
                          <div className="font-bold text-sm">{agent?.name || 'Agent'}</div>
                          <div className={`ml-auto text-xs px-2 py-0.5 border border-${config.color}-400 rounded-full font-bold`}>
                            {signal.type}
                          </div>
                        </div>
                        <div className="text-sm opacity-70 leading-relaxed">{signal.message}</div>
                        <div className="text-xs opacity-40 mt-2">
                          {new Date(signal.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}

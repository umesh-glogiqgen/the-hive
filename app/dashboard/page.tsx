'use client'

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'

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
  const totalTasks = agents.reduce((sum, a) => sum + (a.tasks_completed || 0), 0)

  return (
    <div className="min-h-screen bg-[#fefdf8] text-[#2d2d2d]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b-2 border-dashed border-[#2d2d2d] bg-white/90 backdrop-blur">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-2xl font-black hover:opacity-70 transition-opacity">
                THE HIVE
              </Link>
              <div className="px-3 py-1 border-2 border-dashed border-green-500 bg-green-50 rounded-full animate-pulse">
                <span className="text-sm font-bold text-green-700">● LIVE MONITORING</span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-xs opacity-60">Active Now</div>
                <div className="text-2xl font-black text-green-600">{activeAgents}/{agents.length}</div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-60">Tasks Done</div>
                <div className="text-2xl font-black">{totalTasks}</div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-60">Signals Today</div>
                <div className="text-2xl font-black text-blue-600">{signals.length}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* LEFT: Office Space Visualization */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-black mb-6">AI Office • Live View</h2>

            {/* Office Grid */}
            <div className="border-2 border-[#2d2d2d] bg-white p-8 relative min-h-[600px]">
              {/* Grid background */}
              <div className="absolute inset-0 opacity-5">
                <div className="w-full h-full" style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, #2d2d2d 0px, #2d2d2d 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, #2d2d2d 0px, #2d2d2d 1px, transparent 1px, transparent 80px)',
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
                      <div className={`relative w-24 h-24 rounded-full border-4 ${config.bgColor} border-current p-3 shadow-lg transition-all group-hover:scale-110`}>
                        <img
                          src={config.avatar}
                          alt={agent.name}
                          className="w-full h-full object-contain"
                        />
                        {/* Status indicator */}
                        <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${statusColor}`}></div>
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
                      <div className="mt-2 px-3 py-1 border border-[#2d2d2d] bg-white rounded text-xs font-bold">
                        {agent.tasks_completed || 0} tasks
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
                  <div key={agent.id} className={`border-2 border-[#2d2d2d] ${config.bgColor} p-4`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8">
                        <img src={config.avatar} alt={agent.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="font-bold text-sm">{agent.name}</div>
                    </div>
                    <div className="text-xs opacity-60 mb-1">{agent.role}</div>
                    <div className="text-2xl font-black">{agent.tasks_completed || 0}</div>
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
                    const agent = agents.find(a => a.id === signal.agent_id)
                    const config = agentAvatars[signal.agent_id] || agentAvatars['quill']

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
                          {new Date(signal.created_at).toLocaleTimeString()}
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

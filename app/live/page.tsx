'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'

// 7 Agent definitions for v1
const AGENTS = [
  { id: 'quill', name: 'Quill', role: 'Content Writer', avatar: '/pondering.svg', color: 'purple', bgColor: 'bg-purple-100' },
  { id: 'canvas', name: 'Canvas', role: 'Designer', avatar: '/Coffee.svg', color: 'orange', bgColor: 'bg-orange-100' },
  { id: 'spark', name: 'Spark', role: 'Innovator', avatar: '/Experiments.svg', color: 'yellow', bgColor: 'bg-yellow-100' },
  { id: 'minion', name: 'Minion', role: 'Worker', avatar: '/looking-ahead.svg', color: 'blue', bgColor: 'bg-blue-100' },
  { id: 'hunter', name: 'Hunter', role: 'Business Dev', avatar: '/Growth.svg', color: 'green', bgColor: 'bg-green-100' },
  { id: 'forge', name: 'Forge', role: 'Strategist', avatar: '/Reflecting.svg', color: 'indigo', bgColor: 'bg-indigo-100' },
  { id: 'scout', name: 'Scout', role: 'Researcher', avatar: '/pondering.svg', color: 'teal', bgColor: 'bg-teal-100' }
]

// Sample tasks for demo
const TASK_TEMPLATES = [
  { agent: 'quill', title: 'Write blog post', description: 'Creating article about AI trends' },
  { agent: 'canvas', title: 'Design social post', description: 'Creating Instagram design' },
  { agent: 'spark', title: 'Ideate new feature', description: 'Brainstorming product ideas' },
  { agent: 'minion', title: 'Fix bug #234', description: 'Resolving authentication issue' },
  { agent: 'hunter', title: 'Find leads', description: 'Searching for business opportunities' },
  { agent: 'forge', title: 'Plan Q1 strategy', description: 'Analyzing market trends' },
  { agent: 'scout', title: 'Research competitors', description: 'Gathering market intelligence' }
]

interface AgentState {
  id: string
  name: string
  role: string
  avatar: string
  color: string
  bgColor: string
  status: 'idle' | 'working' | 'thinking'
  currentTask: string | null
  tasksCompleted: number
}

interface Activity {
  id: string
  agentId: string
  agentName: string
  message: string
  type: 'started' | 'completed' | 'thinking'
  timestamp: number
  avatar: string
  color: string
  bgColor: string
}

interface AgentOutput {
  id: string
  agent_id: string
  agent_name: string
  type: 'content' | 'image' | 'job' | 'analysis'
  title: string
  description?: string
  content: any
  url?: string
  created_at: string
}

interface AgentConnection {
  from: string
  to: string
  type: 'feeds' | 'builds_on' | 'reviews' | 'deploys'
}

// Agent workflow connections (Rowboat-inspired knowledge graph)
const AGENT_CONNECTIONS: AgentConnection[] = [
  { from: 'scout', to: 'quill', type: 'feeds' },
  { from: 'quill', to: 'canvas', type: 'feeds' },
  { from: 'canvas', to: 'spark', type: 'feeds' },
  { from: 'spark', to: 'minion', type: 'feeds' },
  { from: 'minion', to: 'forge', type: 'reviews' },
  { from: 'hunter', to: 'forge', type: 'feeds' },
]

export default function LiveDashboard() {
  const [agents, setAgents] = useState<AgentState[]>(
    AGENTS.map(a => ({ ...a, status: 'idle', currentTask: null, tasksCompleted: 0 }))
  )
  const [activities, setActivities] = useState<Activity[]>([])
  const [isRunning, setIsRunning] = useState(false) // Controlled by daemon now
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal')
  const [countdown, setCountdown] = useState(30)
  const [totalSignals, setTotalSignals] = useState(0)
  const [outputs, setOutputs] = useState<AgentOutput[]>([])
  const [daemonRunning, setDaemonRunning] = useState(false)
  const [thinkingAgents, setThinkingAgents] = useState<string[]>([])

  // Speed multipliers
  const speeds = { slow: 2, normal: 1, fast: 0.5 }

  // Fetch latest outputs from Supabase
  useEffect(() => {
    async function fetchOutputs() {
      const { data, error } = await supabase
        .from('agent_outputs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (!error && data) {
        setOutputs(data as AgentOutput[])
      }
    }

    fetchOutputs()

    // Real-time subscription for new outputs
    const channel = supabase
      .channel('live-outputs')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'agent_outputs' },
        (payload) => {
          if (payload.new) {
            setOutputs(prev => [payload.new as AgentOutput, ...prev].slice(0, 10))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Check daemon status and show welcome message
  useEffect(() => {
    // Check if daemon is running by looking at recent outputs
    if (outputs.length > 0) {
      const latestOutput = outputs[0]
      const timeSinceLastOutput = Date.now() - new Date(latestOutput.created_at).getTime()

      // If last output was within 2 minutes, daemon is probably running
      if (timeSinceLastOutput < 120000) {
        setDaemonRunning(true)
        addActivity({
          agentId: 'hivemind',
          agentName: 'System',
          message: '✅ Daemon is running! Agents are working continuously.',
          type: 'completed',
          avatar: '/pondering.svg',
          color: 'green',
          bgColor: 'bg-green-100'
        })
      } else {
        setDaemonRunning(false)
        addActivity({
          agentId: 'hivemind',
          agentName: 'System',
          message: '⚠️ Daemon not detected. Start it with: node scripts/daemon.js',
          type: 'started',
          avatar: '/pondering.svg',
          color: 'amber',
          bgColor: 'bg-amber-100'
        })
      }
    } else {
      addActivity({
        agentId: 'hivemind',
        agentName: 'System',
        message: '📡 Waiting for daemon... Start with: node scripts/daemon.js',
        type: 'started',
        avatar: '/pondering.svg',
        color: 'blue',
        bgColor: 'bg-blue-100'
      })
    }
  }, [outputs])

  // Auto-pilot engine
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          // Reset and trigger new task
          assignRandomTask()
          return getSpeedDuration()
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, speed])

  const getSpeedDuration = () => {
    const base = 30
    return Math.floor(base * speeds[speed])
  }

  const assignRandomTask = async () => {
    // Call REAL engine API
    try {
      // Show agents working
      setAgents(prev => prev.map(a => ({ ...a, status: 'working', currentTask: 'Processing...' })))

      addActivity({
        agentId: 'hivemind',
        agentName: 'Engine',
        message: '🚀 Starting auto-pilot: Running all agents...',
        type: 'started',
        avatar: '/pondering.svg',
        color: 'purple',
        bgColor: 'bg-purple-100'
      })

      // Call the REAL API
      const response = await fetch('/api/engine/auto', {
        method: 'POST'
      })

      const result = await response.json()

      // Show results
      if (result.success) {
        // Update agent counts
        setAgents(prev => prev.map(a => ({
          ...a,
          status: 'idle',
          currentTask: null,
          tasksCompleted: a.tasksCompleted + 1
        })))

        // Add success activities
        if (result.results.scout?.success) {
          addActivity({
            agentId: 'scout',
            agentName: 'Scout',
            message: `Found ${result.results.scout.found} trending topics`,
            type: 'completed',
            avatar: '/pondering.svg',
            color: 'teal',
            bgColor: 'bg-teal-100'
          })
        }

        if (result.results.quill?.success) {
          addActivity({
            agentId: 'quill',
            agentName: 'Quill',
            message: `Wrote ${result.results.quill.wordCount} word blog post`,
            type: 'completed',
            avatar: '/pondering.svg',
            color: 'purple',
            bgColor: 'bg-purple-100'
          })
        }

        if (result.results.canvas?.success) {
          addActivity({
            agentId: 'canvas',
            agentName: 'Canvas',
            message: `Generated featured image`,
            type: 'completed',
            avatar: '/Coffee.svg',
            color: 'orange',
            bgColor: 'bg-orange-100'
          })
        }

        if (result.results.hunter?.success) {
          addActivity({
            agentId: 'hunter',
            agentName: 'Hunter',
            message: `Found ${result.results.hunter.jobsFound} new jobs`,
            type: 'completed',
            avatar: '/Growth.svg',
            color: 'green',
            bgColor: 'bg-green-100'
          })
        }

        addActivity({
          agentId: 'hivemind',
          agentName: 'Engine',
          message: '✅ Auto-pilot complete! Check /pipeline for outputs',
          type: 'completed',
          avatar: '/pondering.svg',
          color: 'purple',
          bgColor: 'bg-purple-100'
        })
      }
    } catch (error) {
      console.error('Engine error:', error)
      addActivity({
        agentId: 'hivemind',
        agentName: 'Engine',
        message: `❌ Error: ${error}`,
        type: 'started',
        avatar: '/pondering.svg',
        color: 'red',
        bgColor: 'bg-red-100'
      })

      // Reset agents
      setAgents(prev => prev.map(a => ({ ...a, status: 'idle', currentTask: null })))
    }
  }

  const addActivity = (activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 50))
    setTotalSignals(prev => prev + 1)
  }

  const toggleRunning = () => {
    if (!isRunning) {
      setCountdown(getSpeedDuration())
    }
    setIsRunning(!isRunning)
  }

  const activeCount = agents.filter(a => a.status !== 'idle').length
  const totalTasks = agents.reduce((sum, a) => sum + a.tasksCompleted, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 text-black font-['Impact',_sans-serif]">
      {/* Header - COMIC STYLE */}
      <header className="sticky top-0 z-50 border-b-8 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="max-w-[1800px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-3xl font-black hover:scale-105 transition-transform tracking-wider">
                ⚡ THE HIVE • LIVE ⚡
              </Link>
              {daemonRunning ? (
                <div className="px-4 py-2 border-4 border-black bg-green-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
                  <span className="text-sm font-black tracking-wide">● DAEMON ACTIVE</span>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 border-2 border-black rounded-full animate-pulse"></div>
                </div>
              ) : (
                <div className="px-4 py-2 border-4 border-black bg-orange-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <span className="text-sm font-black tracking-wide">○ DAEMON OFFLINE</span>
                </div>
              )}
              <div className="px-3 py-2 border-4 border-black bg-cyan-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-xs font-black tracking-wide">UPDATES EVERY 30s</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Daemon Control Hint - COMIC STYLE */}
              {!daemonRunning && (
                <div className="px-4 py-3 border-4 border-black bg-yellow-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
                  <div className="text-xs font-black tracking-wide">
                    START: <code className="bg-white px-2 py-1 border-2 border-black">node scripts/daemon.js</code>
                  </div>
                  <div className="absolute -top-3 -right-3 px-2 py-1 bg-red-500 border-2 border-black text-white text-xs font-black rotate-12">
                    ACTIVATE!
                  </div>
                </div>
              )}

              {/* Stats - COMIC PANELS */}
              <div className="px-4 py-3 border-4 border-black bg-green-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="text-xs font-black tracking-widest">ACTIVE</div>
                <div className="text-3xl font-black">{activeCount}/7</div>
              </div>
              <div className="px-4 py-3 border-4 border-black bg-purple-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="text-xs font-black tracking-widest">TASKS</div>
                <div className="text-3xl font-black">{totalTasks}</div>
              </div>
              <div className="px-4 py-3 border-4 border-black bg-cyan-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="text-xs font-black tracking-widest">SIGNALS</div>
                <div className="text-3xl font-black">{totalSignals}</div>
              </div>
              <Link
                href="/results"
                className="px-6 py-4 bg-blue-400 border-4 border-black text-black font-black tracking-wide shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                ✅ VIEW RESULTS
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Latest Outputs Preview Bar - COMIC STYLE */}
      {outputs.length > 0 && (
        <div className="border-b-8 border-black bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 py-8 relative overflow-hidden">
          {/* Comic halftone pattern */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle, black 1px, transparent 1px)',
            backgroundSize: '8px 8px'
          }}></div>

          <div className="max-w-[1800px] mx-auto px-6 relative">
            <div className="flex items-center gap-4 mb-6">
              <h3 className="text-2xl font-black tracking-wider">🔥 LATEST DISCOVERIES</h3>
              <div className="px-3 py-1 bg-red-500 border-2 border-black text-white font-black text-xs rotate-2">
                HOT!
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {outputs.slice(0, 4).map(output => (
                <div key={output.id} className="border-4 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-3 py-1 text-xs font-black border-2 border-black ${
                      output.type === 'content' ? 'bg-purple-300' :
                      output.type === 'job' ? 'bg-green-300' :
                      output.type === 'image' ? 'bg-orange-300' :
                      'bg-blue-300'
                    }`}>
                      {output.type.toUpperCase()}
                    </span>
                    <span className="text-xs font-black">{output.agent_name}</span>
                  </div>
                  <h4 className="font-black text-sm mb-2 line-clamp-2 tracking-wide">{output.title}</h4>
                  {output.description && (
                    <p className="text-xs mb-2 line-clamp-2 font-sans">{output.description}</p>
                  )}
                  {output.type === 'job' && output.content?.company && (
                    <div className="mt-2 text-xs border-t-2 border-black pt-2">
                      <span className="font-black">{output.content.company}</span>
                      {output.content.salary && <span className="ml-2 text-green-600 font-black">{output.content.salary}</span>}
                    </div>
                  )}
                  {output.type === 'content' && output.content?.wordCount && (
                    <div className="mt-2 text-xs font-black">{output.content.wordCount} WORDS</div>
                  )}
                  {output.type === 'image' && output.url && (
                    <img src={output.url} alt={output.title} className="mt-2 w-full h-24 object-cover border-2 border-black" />
                  )}
                  {output.type === 'analysis' && output.content?.topics && (
                    <div className="mt-2 text-xs font-black">{output.content.topics.length} TOPICS</div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Link href="/pipeline" className="inline-block px-6 py-3 bg-yellow-300 border-4 border-black font-black tracking-wide shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
                VIEW ALL OUTPUTS →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating "Agent Brain" Panel - Rowboat Inspired Transparency */}
      {agents.some(a => a.status !== 'idle') && (
        <div className="fixed bottom-8 right-8 z-50 w-80">
          <div className="border-6 border-black bg-purple-200 p-5 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <h3 className="font-black text-sm tracking-wide">AGENT THINKING...</h3>
            </div>

            {agents.filter(a => a.status !== 'idle').map(agent => (
              <div key={agent.id} className="mb-3 border-l-4 border-black pl-3">
                <div className="font-black text-xs mb-1">{agent.name}</div>
                <div className="text-xs font-sans leading-relaxed opacity-80">
                  {agent.status === 'working' ? '🔨 Executing task...' : '💭 Processing...'}
                </div>
                {agent.currentTask && (
                  <div className="text-[10px] font-sans mt-1 opacity-60 italic">
                    "{agent.currentTask}"
                  </div>
                )}
              </div>
            ))}

            {/* Close button */}
            <button
              onClick={() => setThinkingAgents([])}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 border-2 border-black text-white font-black text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Agent Knowledge Graph - Rowboat Inspired */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-4xl font-black tracking-wider">🧠 AGENT NETWORK</h2>
            <div className="px-3 py-1 bg-purple-300 border-2 border-black text-xs font-black">
              KNOWLEDGE GRAPH
            </div>
          </div>

          <div className="border-8 border-black bg-gradient-to-br from-blue-50 to-purple-50 p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
            {/* Comic grid */}
            <div className="absolute inset-0 opacity-5" style={{
              backgroundImage: 'repeating-linear-gradient(0deg, black 0px, black 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, black 0px, black 1px, transparent 1px, transparent 40px)',
              backgroundSize: '40px 40px'
            }}></div>

            <div className="relative">
              <p className="text-sm font-sans mb-6 max-w-2xl">
                <span className="font-black">Task flow pipeline:</span> Agents work together autonomously — Scout discovers trends → Quill writes content → Canvas designs visuals → Spark innovates → Minion builds → Forge strategizes. Hunter finds business opportunities.
              </p>

              {/* Workflow visualization */}
              <div className="flex items-center gap-4 flex-wrap">
                {AGENTS.map((agent, idx) => {
                  const connection = AGENT_CONNECTIONS.find(c => c.from === agent.id)
                  const isActive = agents.find(a => a.id === agent.id)?.status !== 'idle'

                  return (
                    <div key={agent.id} className="flex items-center">
                      {/* Agent node */}
                      <div className={`px-4 py-3 border-4 border-black ${agent.bgColor} shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-3 ${isActive ? 'animate-pulse' : ''}`}>
                        <div className="w-8 h-8">
                          <img src={agent.avatar} alt={agent.name} className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <div className="font-black text-xs tracking-wide">{agent.name}</div>
                          <div className="text-[10px] font-sans opacity-70">{agent.role}</div>
                        </div>
                      </div>

                      {/* Connection arrow */}
                      {connection && (
                        <div className="mx-3 flex items-center gap-2">
                          <div className="font-black text-xs px-2 py-1 bg-white border-2 border-black">
                            {connection.type === 'feeds' ? '→' : connection.type === 'reviews' ? '⚡' : '🚀'}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Real-time stats */}
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="text-xs font-black tracking-widest mb-1">TASK FLOW</div>
                  <div className="text-2xl font-black">{AGENT_CONNECTIONS.length} connections</div>
                </div>
                <div className="border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="text-xs font-black tracking-widest mb-1">MEMORY</div>
                  <div className="text-2xl font-black">{outputs.length} outputs</div>
                </div>
                <div className="border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="text-xs font-black tracking-widest mb-1">AUTONOMY</div>
                  <div className="text-2xl font-black">100%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* LEFT: Office Space - COMIC STYLE */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-4xl font-black tracking-wider">⚡ AI OFFICE</h2>
              <div className="px-3 py-1 bg-yellow-300 border-2 border-black text-xs font-black rotate-2">
                LIVE!
              </div>
            </div>

            <div className="border-8 border-black bg-white p-8 relative min-h-[600px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              {/* Comic Grid Background */}
              <div className="absolute inset-0 opacity-5">
                <div className="w-full h-full" style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, black 0px, black 2px, transparent 2px, transparent 80px), repeating-linear-gradient(90deg, black 0px, black 2px, transparent 2px, transparent 80px)',
                  backgroundSize: '80px 80px'
                }}></div>
              </div>

              {/* Action bursts when agents work */}
              {agents.some(a => a.status !== 'idle') && (
                <>
                  <div className="absolute top-4 right-4 text-6xl font-black text-red-500 opacity-30 animate-pulse" style={{ textShadow: '4px 4px 0px yellow' }}>
                    POW!
                  </div>
                  <div className="absolute bottom-4 left-4 text-5xl font-black text-blue-500 opacity-20 rotate-12" style={{ textShadow: '3px 3px 0px cyan' }}>
                    ZAP!
                  </div>
                </>
              )}

              {/* Agents - COMIC PANELS */}
              <div className="relative grid grid-cols-4 gap-8 py-12">
                {agents.map((agent) => {
                  const isActive = agent.status !== 'idle'
                  const statusBg =
                    agent.status === 'working' ? 'bg-green-400' :
                    agent.status === 'thinking' ? 'bg-yellow-400' :
                    'bg-gray-300'

                  return (
                    <div key={agent.id} className="flex flex-col items-center group relative">
                      {/* Speech bubble when working */}
                      {agent.currentTask && (
                        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 z-10">
                          <div className="relative bg-white border-4 border-black p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <p className="text-[10px] font-sans font-bold leading-tight">{agent.currentTask}</p>
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[12px] border-t-black"></div>
                            <div className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[9px] border-t-white"></div>
                          </div>
                        </div>
                      )}

                      {/* Avatar - COMIC PANEL */}
                      <div className={`relative w-24 h-24 border-4 border-black bg-gradient-to-br ${agent.bgColor} p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all ${
                        isActive ? 'scale-110 animate-bounce' : ''
                      }`}>
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="w-full h-full object-contain"
                        />
                        <div className={`absolute -top-2 -right-2 w-8 h-8 ${statusBg} border-4 border-black ${isActive ? 'animate-pulse' : ''}`}></div>
                      </div>

                      {/* Name & Role */}
                      <div className="mt-4 text-center">
                        <div className="font-black text-sm tracking-wide">{agent.name}</div>
                        <div className="text-xs font-sans opacity-70">{agent.role}</div>
                        <div className={`text-xs font-black mt-2 px-2 py-1 border-2 border-black ${statusBg}`}>
                          {agent.status.toUpperCase()}
                        </div>
                      </div>

                      {/* Tasks Badge */}
                      <div className="mt-3 px-3 py-1 border-2 border-black bg-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-xs font-black">
                        {agent.tasksCompleted} DONE
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Activity Feed - COMIC STYLE */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-4xl font-black tracking-wider">📡 SIGNALS</h2>
              <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse border-2 border-black"></div>
            </div>

            <div className="border-8 border-black bg-white p-6 h-[700px] overflow-y-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative">
              {/* Comic halftone pattern background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{
                backgroundImage: 'radial-gradient(circle, black 1.5px, transparent 1.5px)',
                backgroundSize: '12px 12px'
              }}></div>

              {activities.length === 0 ? (
                <div className="text-center mt-32 relative">
                  <div className="text-6xl mb-4">🤖</div>
                  <div className="relative inline-block">
                    <div className="px-6 py-3 bg-yellow-200 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                      <div className="font-black text-lg">INITIALIZING...</div>
                      <div className="text-xs font-sans mt-1">Agents warming up</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 relative">
                  {activities.map(activity => {
                    const bgClass =
                      activity.type === 'completed' ? 'bg-green-100' :
                      activity.type === 'started' ? 'bg-blue-100' :
                      'bg-yellow-100'

                    return (
                      <div key={activity.id} className={`border-4 border-black ${bgClass} p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] animate-fadeIn relative`}>
                        {/* Agent icon and name */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 border-2 border-black bg-white p-1">
                            <img src={activity.avatar} alt="" className="w-full h-full object-contain" />
                          </div>
                          <div className="font-black text-sm tracking-wide">{activity.agentName}</div>
                          <div className={`ml-auto text-[10px] px-2 py-1 border-2 border-black font-black ${
                            activity.type === 'completed' ? 'bg-green-300' :
                            activity.type === 'started' ? 'bg-blue-300' :
                            'bg-yellow-300'
                          }`}>
                            {activity.type.toUpperCase()}
                          </div>
                        </div>

                        {/* Message */}
                        <div className="text-sm font-sans leading-relaxed mb-2">{activity.message}</div>

                        {/* Timestamp */}
                        <div className="text-[10px] font-mono opacity-60">
                          {new Date(activity.timestamp).toLocaleTimeString()}
                        </div>

                        {/* Action burst for completed tasks */}
                        {activity.type === 'completed' && (
                          <div className="absolute -top-2 -right-2 px-2 py-1 bg-yellow-400 border-2 border-black text-xs font-black rotate-12">
                            ✓
                          </div>
                        )}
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

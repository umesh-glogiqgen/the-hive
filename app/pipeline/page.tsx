'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
export const dynamic = "force-dynamic";

interface Output {
  id: string
  agent_id: string
  agent_name: string
  type: 'content' | 'image' | 'code' | 'job' | 'analysis'
  title: string
  description: string
  content: any
  status: 'draft' | 'published'
  created_at: string
  url?: string
}

export default function PipelinePage() {
  const [outputs, setOutputs] = useState<Output[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'content' | 'image' | 'code' | 'job'>('all')

  // Fetch real outputs from Supabase
  useEffect(() => {
    async function fetchOutputs() {
      const { data, error } = await supabase
        .from('agent_outputs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (!error && data) {
        setOutputs(data as Output[])
      }
      setLoading(false)
    }

    fetchOutputs()

    // Real-time subscription
    const channel = supabase
      .channel('outputs-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'agent_outputs' },
        (payload) => {
          if (payload.new) {
            setOutputs(prev => [payload.new as Output, ...prev])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const filtered = filter === 'all'
    ? outputs
    : outputs.filter(o => o.type === filter)

  // Group by type
  const byType = {
    content: outputs.filter(o => o.type === 'content'),
    image: outputs.filter(o => o.type === 'image'),
    code: outputs.filter(o => o.type === 'code'),
    job: outputs.filter(o => o.type === 'job'),
    analysis: outputs.filter(o => o.type === 'analysis')
  }

  return (
    <div className="min-h-screen bg-[#fefdf8] text-[#2d2d2d] pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b-2 border-dashed border-[#2d2d2d] bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-black hover:opacity-70 transition-opacity">
              THE HIVE • OUTPUTS
            </Link>
            <div className="flex gap-3">
              <Link href="/live" className="px-4 py-2 border-2 border-[#2d2d2d] font-bold text-sm hover:bg-[#2d2d2d] hover:text-white transition-all">
                Watch Live
              </Link>
              <Link href="/dashboard" className="px-4 py-2 border-2 border-[#2d2d2d] font-bold text-sm hover:bg-[#2d2d2d] hover:text-white transition-all">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="mb-12">
          <div className="inline-block px-3 py-1 bg-purple-50 border-2 border-purple-300 rounded-full mb-4">
            <span className="text-sm font-bold text-purple-700">📊 Real Agent Outputs</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-2">What Agents Built</h1>
          <p className="text-lg opacity-60 max-w-2xl">
            Everything our AI agents create appears here automatically. Real work, real outputs.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4 mb-12">
          <StatCard icon="✍️" count={byType.content.length} label="Content" />
          <StatCard icon="🎨" count={byType.image.length} label="Images" />
          <StatCard icon="💻" count={byType.code.length} label="Code" />
          <StatCard icon="🎯" count={byType.job.length} label="Jobs" />
          <StatCard icon="📈" count={byType.analysis.length} label="Analysis" />
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8">
          <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>All</FilterButton>
          <FilterButton active={filter === 'content'} onClick={() => setFilter('content')}>Content</FilterButton>
          <FilterButton active={filter === 'image'} onClick={() => setFilter('image')}>Images</FilterButton>
          <FilterButton active={filter === 'code'} onClick={() => setFilter('code')}>Code</FilterButton>
          <FilterButton active={filter === 'job'} onClick={() => setFilter('job')}>Jobs</FilterButton>
        </div>

        {/* Outputs Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-lg opacity-60">Loading agent outputs...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-[#2d2d2d] rounded-lg bg-white">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-2xl font-black mb-2">No outputs yet</h3>
            <p className="text-lg opacity-60 mb-6">
              Agents haven't created anything yet. Start the engine to see outputs!
            </p>
            <Link
              href="/live"
              className="inline-block px-6 py-3 bg-green-600 text-white font-bold border-2 border-green-600 hover:bg-green-700 transition-all"
            >
              ▶ Start Agents
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(output => (
              <OutputCard key={output.id} output={output} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon, count, label }: { icon: string; count: number; label: string }) {
  return (
    <div className="border-2 border-[#2d2d2d] bg-white p-4 text-center">
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-2xl font-black">{count}</div>
      <div className="text-xs font-bold uppercase opacity-60">{label}</div>
    </div>
  )
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-bold border-2 border-[#2d2d2d] rounded-full transition-all ${
        active ? 'bg-[#2d2d2d] text-white' : 'bg-white hover:bg-gray-50'
      }`}
    >
      {children}
    </button>
  )
}

function OutputCard({ output }: { output: Output }) {
  const typeColors = {
    content: { bg: 'bg-blue-50', border: 'border-blue-300', badge: 'bg-blue-400' },
    image: { bg: 'bg-purple-50', border: 'border-purple-300', badge: 'bg-purple-400' },
    code: { bg: 'bg-green-50', border: 'border-green-300', badge: 'bg-green-400' },
    job: { bg: 'bg-orange-50', border: 'border-orange-300', badge: 'bg-orange-400' },
    analysis: { bg: 'bg-gray-50', border: 'border-gray-300', badge: 'bg-gray-400' }
  }

  const colors = typeColors[output.type]

  const typeIcons = {
    content: '✍️',
    image: '🎨',
    code: '💻',
    job: '🎯',
    analysis: '📈'
  }

  return (
    <div className={`border-2 ${colors.border} ${colors.bg} overflow-hidden`}>
      {/* Preview */}
      {output.type === 'image' && output.url ? (
        <div className="relative w-full aspect-[16/10] bg-gray-200">
          <img src={output.url} alt={output.title} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="relative w-full aspect-[16/10] bg-gray-200 border-b-2 border-[#2d2d2d] flex items-center justify-center">
          <div className="text-6xl opacity-30">{typeIcons[output.type]}</div>
        </div>
      )}

      <div className="p-4">
        {/* Type Badge */}
        <div className="flex items-center justify-between mb-2">
          <span className={`px-2 py-1 ${colors.badge} text-white text-xs font-bold border-2 border-[#2d2d2d] rounded-full`}>
            {typeIcons[output.type]} {output.type.toUpperCase()}
          </span>
          <span className="text-xs opacity-40">
            {new Date(output.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* Agent */}
        <div className="text-xs opacity-60 mb-2">by {output.agent_name}</div>

        {/* Title */}
        <h3 className="font-bold text-sm mb-2 line-clamp-2">{output.title}</h3>

        {/* Description */}
        <p className="text-xs opacity-60 line-clamp-3 mb-3">{output.description}</p>

        {/* Actions */}
        <div className="flex gap-2">
          {output.url && (
            <a
              href={output.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-3 py-2 bg-purple-600 text-white text-xs font-bold text-center border-2 border-[#2d2d2d] hover:bg-purple-700 transition-colors"
            >
              View
            </a>
          )}
          <button className="flex-1 px-3 py-2 bg-white border-2 border-[#2d2d2d] text-xs font-bold hover:bg-gray-50 transition-colors">
            Details
          </button>
        </div>
      </div>
    </div>
  )
}

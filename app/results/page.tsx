'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import Link from 'next/link'
export const dynamic = "force-dynamic";

interface Output {
  id: string
  agent_id: string
  agent_name: string
  type: 'content' | 'image' | 'job' | 'analysis' | 'code' | 'social_post' | 'application'
  title: string
  description?: string
  content: any
  url?: string
  status: string
  created_at: string
}

export default function ResultsPage() {
  const [outputs, setOutputs] = useState<Output[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'content' | 'code' | 'social' | 'jobs'>('all')

  useEffect(() => {
    fetchOutputs()

    // Real-time subscription
    const channel = supabase
      .channel('results-realtime')
      .on('postgres_changes',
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

  async function fetchOutputs() {
    const { data, error } = await supabase
      .from('agent_outputs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    if (!error && data) {
      setOutputs(data as Output[])
    }
    setLoading(false)
  }

  // Filter outputs
  const filteredOutputs = outputs.filter(output => {
    if (filter === 'all') return true
    if (filter === 'content') return ['content', 'image', 'analysis'].includes(output.type)
    if (filter === 'code') return ['code', 'application'].includes(output.type)
    if (filter === 'social') return output.type === 'social_post' || output.content?.platform
    if (filter === 'jobs') return output.type === 'job'
    return true
  })

  // Stats
  const stats = {
    total: outputs.length,
    content: outputs.filter(o => ['content', 'image', 'analysis'].includes(o.type)).length,
    applications: outputs.filter(o => ['code', 'application'].includes(o.type)).length,
    socialPosts: outputs.filter(o => o.type === 'social_post' || o.content?.posted || o.content?.platform).length,
    jobs: outputs.filter(o => o.type === 'job').length
  }

  return (
    <div className="min-h-screen bg-[#fefdf8] text-[#2d2d2d]">
      {/* Header */}
      <header className="border-b-2 border-dashed border-[#2d2d2d] bg-white">
        <div className="max-w-[1800px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <Link href="/" className="text-sm opacity-60 hover:opacity-100">← Back</Link>
              <h1 className="text-4xl font-black mt-2">📊 Results Dashboard</h1>
              <p className="text-sm opacity-60 mt-1">Everything agents have successfully completed</p>
            </div>
            <div className="flex gap-4">
              <Link
                href="/live"
                className="px-4 py-2 border-2 border-[#2d2d2d] bg-white hover:bg-gray-50 font-bold rounded-lg"
              >
                Watch Live
              </Link>
              <Link
                href="/pipeline"
                className="px-4 py-2 border-2 border-[#2d2d2d] bg-white hover:bg-gray-50 font-bold rounded-lg"
              >
                View Pipeline
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="border-b-2 border-dashed border-[#2d2d2d] bg-gradient-to-r from-green-50 to-blue-50">
        <div className="max-w-[1800px] mx-auto px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-white border-2 border-[#2d2d2d] rounded-lg">
              <div className="text-3xl font-black text-blue-600">{stats.total}</div>
              <div className="text-xs font-bold opacity-60 mt-1">TOTAL OUTPUTS</div>
            </div>
            <div className="text-center p-4 bg-white border-2 border-[#2d2d2d] rounded-lg">
              <div className="text-3xl font-black text-purple-600">{stats.content}</div>
              <div className="text-xs font-bold opacity-60 mt-1">CONTENT PIECES</div>
            </div>
            <div className="text-center p-4 bg-white border-2 border-[#2d2d2d] rounded-lg">
              <div className="text-3xl font-black text-orange-600">{stats.applications}</div>
              <div className="text-xs font-bold opacity-60 mt-1">APPS BUILT</div>
            </div>
            <div className="text-center p-4 bg-white border-2 border-[#2d2d2d] rounded-lg">
              <div className="text-3xl font-black text-pink-600">{stats.socialPosts}</div>
              <div className="text-xs font-bold opacity-60 mt-1">SOCIAL POSTS</div>
            </div>
            <div className="text-center p-4 bg-white border-2 border-[#2d2d2d] rounded-lg">
              <div className="text-3xl font-black text-green-600">{stats.jobs}</div>
              <div className="text-xs font-bold opacity-60 mt-1">JOBS FOUND</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-[#2d2d2d] bg-white sticky top-0 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { key: 'all', label: '🌐 All', count: stats.total },
              { key: 'content', label: '📝 Content', count: stats.content },
              { key: 'code', label: '💻 Applications', count: stats.applications },
              { key: 'social', label: '📱 Social Posts', count: stats.socialPosts },
              { key: 'jobs', label: '💼 Jobs', count: stats.jobs }
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${
                  filter === key
                    ? 'bg-[#2d2d2d] text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">⏳</div>
            <div className="text-lg font-bold opacity-60">Loading results...</div>
          </div>
        ) : filteredOutputs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">🤖</div>
            <div className="text-lg font-bold opacity-60">No results yet</div>
            <div className="text-sm opacity-40 mt-2">Start the daemon to see agent outputs</div>
            <Link
              href="/live"
              className="inline-block mt-4 px-4 py-2 bg-[#2d2d2d] text-white font-bold rounded-lg hover:opacity-80"
            >
              Watch Live
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOutputs.map(output => (
              <div
                key={output.id}
                className="border-2 border-[#2d2d2d] bg-white p-6 hover:shadow-xl transition-shadow rounded-lg"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 text-xs font-bold rounded ${
                        output.type === 'content' ? 'bg-purple-100 text-purple-700' :
                        output.type === 'image' ? 'bg-orange-100 text-orange-700' :
                        output.type === 'job' ? 'bg-green-100 text-green-700' :
                        output.type === 'code' ? 'bg-blue-100 text-blue-700' :
                        output.type === 'application' ? 'bg-indigo-100 text-indigo-700' :
                        output.type === 'social_post' ? 'bg-pink-100 text-pink-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {output.type.toUpperCase().replace('_', ' ')}
                      </span>
                      <span className="text-xs font-bold opacity-60">{output.agent_name}</span>
                    </div>
                    <h3 className="font-black text-lg leading-tight mb-1">{output.title}</h3>
                    {output.description && (
                      <p className="text-sm opacity-60 line-clamp-2">{output.description}</p>
                    )}
                  </div>
                  <div className="ml-4">
                    <span className="text-2xl">✅</span>
                  </div>
                </div>

                {/* Content Preview */}
                <div className="space-y-3 mb-4">
                  {/* Image */}
                  {output.type === 'image' && output.url && (
                    <img
                      src={output.url}
                      alt={output.title}
                      className="w-full h-48 object-cover rounded border border-[#2d2d2d]"
                    />
                  )}

                  {/* Content Word Count */}
                  {output.type === 'content' && output.content?.wordCount && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold">📝</span>
                      <span className="opacity-60">{output.content.wordCount} words written</span>
                    </div>
                  )}

                  {/* Job Details */}
                  {output.type === 'job' && (
                    <div className="space-y-2">
                      {output.content?.company && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold">🏢</span>
                          <span className="font-bold">{output.content.company}</span>
                        </div>
                      )}
                      {output.content?.salary && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold">💰</span>
                          <span className="text-green-600 font-bold">{output.content.salary}</span>
                        </div>
                      )}
                      {output.content?.location && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold">📍</span>
                          <span className="opacity-60">{output.content.location}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Social Post */}
                  {(output.type === 'social_post' || output.content?.platform || output.content?.posted) && (
                    <div className="space-y-2">
                      {output.content?.platform && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold">
                            {output.content.platform === 'telegram' ? '💬' :
                             output.content.platform === 'instagram' ? '📸' :
                             output.content.platform === 'twitter' ? '🐦' :
                             output.content.platform === 'bluesky' ? '🦋' : '📱'}
                          </span>
                          <span className="font-bold capitalize">{output.content.platform}</span>
                          {output.content.posted && (
                            <span className="text-green-600 font-bold">✓ Posted</span>
                          )}
                        </div>
                      )}
                      {output.content?.text && (
                        <p className="text-sm opacity-60 line-clamp-3 bg-gray-50 p-2 rounded border border-gray-200">
                          {output.content.text}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Application/Code */}
                  {(output.type === 'code' || output.type === 'application') && (
                    <div className="space-y-2">
                      {output.content?.technologies && (
                        <div className="flex flex-wrap gap-1">
                          {output.content.technologies.map((tech: string, i: number) => (
                            <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      {output.content?.deployed && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold">🚀</span>
                          <span className="text-green-600 font-bold">Deployed Successfully</span>
                        </div>
                      )}
                      {output.content?.github && (
                        <a
                          href={output.content.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <span className="font-bold">💻</span>
                          <span>View Code</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Analysis Topics */}
                  {output.type === 'analysis' && output.content?.topics && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold">🔍</span>
                      <span className="opacity-60">{output.content.topics.length} topics analyzed</span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                  <span className="opacity-40">
                    {new Date(output.created_at).toLocaleString()}
                  </span>
                  {output.url && (
                    <a
                      href={output.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-bold"
                    >
                      View →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
export const dynamic = "force-dynamic";

const AGENTS = [
  { id: 'scout', name: 'Scout', icon: '🔍', role: 'Researcher' },
  { id: 'quill', name: 'Quill', icon: '✍️', role: 'Writer' },
  { id: 'canvas', name: 'Canvas', icon: '🎨', role: 'Designer' },
  { id: 'spark', name: 'Spark', icon: '💡', role: 'Innovator' },
  { id: 'minion', name: 'Minion', icon: '⚙️', role: 'Coder' },
  { id: 'hunter', name: 'Hunter', icon: '🎯', role: 'Job Hunter' },
  { id: 'forge', name: 'Forge', icon: '🔨', role: 'Strategist' }
]

export default function SimpleLive() {
  const [allResults, setAllResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [runCount, setRunCount] = useState(0)
  const [nextRunIn, setNextRunIn] = useState(120)

  // AUTO-RUN on page load + every 2 minutes
  useEffect(() => {
    runAgents()

    const interval = setInterval(() => {
      runAgents()
    }, 120000) // 2 minutes

    return () => clearInterval(interval)
  }, [])

  // Countdown timer
  useEffect(() => {
    if (!loading) {
      const timer = setInterval(() => {
        setNextRunIn(prev => {
          if (prev <= 1) return 120
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [loading])

  async function runAgents() {
    setLoading(true)
    setError('')
    setNextRunIn(120)
    setRunCount(prev => prev + 1)

    try {
      const response = await fetch('/api/agents/run', {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error(`Failed: ${response.status}`)
      }

      const data = await response.json()

      if (data.success) {
        // Add new results with timestamp
        const newResults = data.agents.map((agent: any) => ({
          ...agent,
          timestamp: new Date().toISOString(),
          runNumber: runCount + 1
        }))

        // Keep last 20 results
        setAllResults(prev => [...newResults, ...prev].slice(0, 20))
      } else {
        setError(data.error || 'Failed to run agents')
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black">THE HIVE • 7 AGENTS</h1>
              <p className="text-gray-600 mt-2">Autonomous AI agents working continuously</p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
                  <span className="text-sm font-bold">
                    {loading ? 'Running...' : `Next run in ${Math.floor(nextRunIn / 60)}m ${nextRunIn % 60}s`}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  Total runs: <span className="font-bold">{runCount}</span>
                </div>
                <div className="text-sm text-gray-500">
                  Results: <span className="font-bold">{allResults.length}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <Link href="/" className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700">
                ← Home
              </Link>
              <button
                onClick={runAgents}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? '⏳ Running...' : '▶ Run Now'}
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 mb-8">
            <div className="text-red-800 font-bold">❌ Error:</div>
            <div className="text-red-600 mt-2">{error}</div>
            <div className="text-red-500 text-sm mt-2">
              Make sure dev server is running: npm run dev
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-12 text-center mb-8">
            <div className="text-6xl mb-4 animate-bounce">🤖</div>
            <div className="text-xl font-bold text-blue-800">Running 33 agents...</div>
            <div className="text-blue-600 mt-2">This takes ~10 seconds</div>
          </div>
        )}

        {/* Results */}
        {allResults.length > 0 && (
          <div>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
              <div className="font-bold text-blue-900">📊 Latest Results (showing last 20)</div>
              <div className="text-sm text-blue-700 mt-1">Agents run every 2 minutes automatically</div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {allResults.map((result, i) => (
              <div
                key={i}
                className={`bg-white rounded-lg shadow-lg p-6 border-l-4 ${
                  result.status === 'completed' ? 'border-green-500' : 'border-red-500'
                }`}
              >
                {/* Agent Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{result.icon}</div>
                    <div>
                      <div className="font-black text-xl">{result.agent}</div>
                      <div className={`text-sm font-bold ${
                        result.status === 'completed' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {result.status === 'completed' ? '✅ COMPLETED' : '❌ ERROR'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <div>Run #{result.runNumber}</div>
                    <div>{new Date(result.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>

                {/* Result Message */}
                <div className="bg-gray-50 rounded p-4 mb-4">
                  <div className="font-bold text-gray-700 mb-2">{result.message}</div>
                </div>

                {/* Result Data */}
                {result.status === 'completed' && result.data && (
                  <div className="bg-blue-50 rounded p-4">
                    {/* Scout - Topics */}
                    {result.agent === 'Scout' && Array.isArray(result.data) && (
                      <div>
                        <div className="font-bold mb-2">📰 Topics Found:</div>
                        <ul className="text-sm space-y-1">
                          {result.data.map((topic: string, j: number) => (
                            <li key={j} className="truncate">• {topic}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Quill - Text */}
                    {result.agent === 'Quill' && typeof result.data === 'string' && (
                      <div>
                        <div className="font-bold mb-2">📝 Content:</div>
                        <div className="text-sm leading-relaxed bg-white p-3 rounded border border-gray-200">
                          {result.data}
                        </div>
                        {result.posted && result.posted.length > 0 && (
                          <div className="mt-3 flex gap-2 flex-wrap">
                            {result.posted.map((platform: string) => (
                              <span key={platform} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded font-bold">
                                ✓ {platform}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Canvas - Image */}
                    {result.agent === 'Canvas' && (
                      <div>
                        <div className="font-bold mb-2">🖼️ Generated Image:</div>
                        <img
                          src={result.data}
                          alt="AI Generated"
                          className="w-full rounded mt-2 border border-gray-200"
                          loading="lazy"
                          onError={(e) => {
                            console.error('Image failed:', result.data)
                            e.currentTarget.src = 'https://via.placeholder.com/800x400/4299e1/ffffff?text=AI+Image+Generated'
                          }}
                        />
                        <div className="text-xs text-gray-500 mt-1">
                          <a href={result.data} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            View full size →
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Spark - Ideas */}
                    {result.agent === 'Spark' && (
                      <div>
                        <div className="font-bold mb-2">💡 Product Ideas:</div>
                        <div className="text-sm whitespace-pre-wrap">{result.data}</div>
                      </div>
                    )}

                    {/* Minion - Code */}
                    {result.agent === 'Minion' && (
                      <div>
                        <div className="font-bold mb-2">⚙️ Generated Code:</div>
                        <pre className="text-xs bg-gray-800 text-green-400 p-3 rounded overflow-x-auto">
                          {result.data}
                        </pre>
                      </div>
                    )}

                    {/* Hunter - Jobs */}
                    {result.agent === 'Hunter' && Array.isArray(result.data) && (
                      <div>
                        <div className="font-bold mb-2">💼 Jobs Found:</div>
                        {result.data.map((job: any, j: number) => (
                          <div key={j} className="text-sm mb-2">
                            <div className="font-bold">{job.title}</div>
                            <div className="text-gray-600">{job.company}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Forge - Strategy */}
                    {result.agent === 'Forge' && (
                      <div>
                        <div className="font-bold mb-2">🎯 Strategy:</div>
                        <div className="text-sm">{result.data}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

        {/* Empty State */}
        {!loading && allResults.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🐝</div>
            <div className="text-xl font-bold mb-2">Agents starting...</div>
            <div className="text-gray-600">First run in progress</div>
          </div>
        )}
      </div>
    </div>
  )
}

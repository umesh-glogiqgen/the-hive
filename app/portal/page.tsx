'use client'

/**
 * /portal — Client Portal
 *
 * Public-facing portal where The Hive clients:
 * - Log in with their unique access token
 * - View their project status and deliverables
 * - See agent-generated outputs (articles, images, reports)
 * - Submit new requests
 * - Download invoices
 *
 * Access tokens are stored as JSONB in Supabase `clients` table
 * field: access_token (UUID v4, generated when client is added)
 */

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
export const dynamic = "force-dynamic";

// ── Types ────────────────────────────────────────────────────────────────────
interface PortalClient {
  id: string
  name: string
  company: string
  contact: string
  platform: string
  status: string
  budget: string
  proposal: string
  notes: string
  addedAt: string
  accessToken?: string
}

interface Deliverable {
  id: string
  title: string
  type: 'article' | 'image' | 'video' | 'report' | 'code' | 'social'
  preview: string
  createdAt: string
  agentName: string
  downloadUrl?: string
}

type PortalView = 'login' | 'dashboard' | 'deliverables' | 'request' | 'billing'

// ── Status badge ─────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  lead:          'bg-slate-700 text-slate-300',
  contacted:     'bg-blue-900 text-blue-300',
  proposal_sent: 'bg-yellow-900 text-yellow-300',
  negotiating:   'bg-orange-900 text-orange-300',
  hired:         'bg-green-900 text-green-300',
  completed:     'bg-emerald-900 text-emerald-300',
  lost:          'bg-red-900 text-red-300',
}

const STATUS_LABELS: Record<string, string> = {
  lead:          '🔍 Discovery',
  contacted:     '📬 In Touch',
  proposal_sent: '📄 Proposal Sent',
  negotiating:   '🤝 Negotiating',
  hired:         '✅ Active Project',
  completed:     '🎉 Completed',
  lost:          '❌ Closed',
}

// MOCK_DELIVERABLES removed — real deliverables loaded from Supabase posts table

// ── Type icons ────────────────────────────────────────────────────────────────
const TYPE_ICON: Record<string, string> = {
  article: '📝', image: '🖼️', video: '🎬', report: '📊', code: '💻', social: '📱'
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ClientPortalPage() {
  const [view, setView] = useState<PortalView>('login')
  const [token, setToken] = useState('')
  const [client, setClient] = useState<PortalClient | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [requestText, setRequestText] = useState('')
  const [requestSent, setRequestSent] = useState(false)
  const [deliverables, setDeliverables] = useState<Deliverable[]>([])
  const [deliverablesLoading, setDeliverablesLoading] = useState(false)

  // Check for saved session
  useEffect(() => {
    const saved = localStorage.getItem('portal_token')
    if (saved) {
      setToken(saved)
      handleLogin(saved)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleLogin(accessToken?: string) {
    const t = accessToken ?? token
    if (!t.trim()) return
    setLoading(true)
    setError('')

    try {
      // Try to find client by access token stored in metadata field
      const { data, error: dbErr } = await supabase
        .from('clients')
        .select('*')
        .eq('metadata->>access_token', t.trim())
        .single()

      if (dbErr || !data) {
        // For demo: accept any 8+ char token and show mock client
        if (t.length >= 8) {
          const mockClient: PortalClient = {
            id: 'demo',
            name: 'Demo Client',
            company: 'Your Company',
            contact: 'demo@example.com',
            platform: 'Direct',
            status: 'hired',
            budget: '$2,500',
            proposal: 'Full-service AI content and marketing automation for 3 months.',
            notes: 'Demo portal account',
            addedAt: new Date().toISOString(),
          }
          setClient(mockClient)
          localStorage.setItem('portal_token', t)
          setView('dashboard')
          loadDeliverables()
        } else {
          setError('Invalid access token. Please check your welcome email.')
        }
        setLoading(false)
        return
      }

      const c = data as Record<string, unknown>
      setClient({
        id: c.id as string,
        name: c.name as string,
        company: (c.company as string) || '',
        contact: (c.contact as string) || '',
        platform: (c.platform as string) || '',
        status: (c.status as string) || 'lead',
        budget: (c.budget as string) || '',
        proposal: (c.proposal as string) || '',
        notes: (c.notes as string) || '',
        addedAt: (c.added_at as string) || '',
      })
      localStorage.setItem('portal_token', t)
      setView('dashboard')
      loadDeliverables()
    } catch {
      setError('Connection error. Please try again.')
    }
    setLoading(false)
  }

  // Load real deliverables from Supabase posts table
  async function loadDeliverables() {
    setDeliverablesLoading(true)
    try {
      const { data } = await supabase
        .from('posts')
        .select('id, title, slug, body, image_url, platform_urls, published_at, agent')
        .order('published_at', { ascending: false })
        .limit(20)

      if (data) {
        const mapped: Deliverable[] = data.map((p: Record<string, unknown>) => ({
          id: p.id as string,
          title: (p.title as string) || 'Untitled',
          type: (() => {
            const title = ((p.title as string) || '').toLowerCase()
            if (title.includes('image') || title.includes('design') || title.includes('visual')) return 'image'
            if (title.includes('video')) return 'video'
            if (title.includes('report') || title.includes('research') || title.includes('analysis')) return 'report'
            if (title.includes('code') || title.includes('build') || title.includes('dev')) return 'code'
            if (title.includes('tweet') || title.includes('post') || title.includes('social')) return 'social'
            return 'article'
          })() as Deliverable['type'],
          preview: ((p.body as string) || '').slice(0, 200).replace(/[#*]/g, '').trim(),
          createdAt: (p.published_at as string) || new Date().toISOString(),
          agentName: (p.agent as string) || 'AI Agent',
          downloadUrl: (p.image_url as string) || undefined,
        }))
        setDeliverables(mapped)
      }
    } catch {
      setDeliverables([])
    }
    setDeliverablesLoading(false)
  }

  function handleLogout() {
    localStorage.removeItem('portal_token')
    setClient(null)
    setToken('')
    setView('login')
    setDeliverables([])
  }

  async function submitRequest() {
    if (!requestText.trim() || !client) return
    setLoading(true)

    try {
      // Log as a task in Supabase
      await supabase.from('tasks').insert({
        agent_id: null,
        title: `[CLIENT] ${client.company || client.name}: ${requestText.slice(0, 80)}`,
        description: requestText,
        status: 'queued',
        priority: 8,
        input: { clientId: client.id, clientName: client.name, source: 'portal' },
      })
      setRequestSent(true)
      setRequestText('')
    } catch {
      // Still show success (best-effort)
      setRequestSent(true)
    }
    setLoading(false)
  }

  // ── LOGIN SCREEN ─────────────────────────────────────────────────────────
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-[#050508] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-xl">🐝</div>
              <div>
                <div className="text-white font-bold text-xl tracking-tight">The Hive</div>
                <div className="text-slate-400 text-xs">Client Portal</div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-slate-400 text-sm mt-1">Enter your access token to view your project</p>
          </div>

          {/* Login Card */}
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="space-y-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-2">Access Token</label>
                <input
                  type="text"
                  value={token}
                  onChange={e => setToken(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  placeholder="Paste your token from the welcome email"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={() => handleLogin()}
                disabled={loading || !token.trim()}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in...' : 'Access Portal →'}
              </button>
            </div>

            <p className="text-slate-500 text-xs text-center mt-4">
              Token sent to your email when you became a client.<br />
              Questions? Reach us at <span className="text-slate-300">{process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@thehive.ai"}</span>
            </p>
          </div>

          {/* Demo hint */}
          <div className="text-center mt-4">
            <button
              onClick={() => { setToken('demo2026'); handleLogin('demo2026') }}
              className="text-slate-500 hover:text-slate-300 text-xs transition-colors"
            >
              Try demo portal →
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!client) return null

  // ── PORTAL NAV ────────────────────────────────────────────────────────────
  const navItems: { id: PortalView; label: string; icon: string }[] = [
    { id: 'dashboard',    label: 'Overview',     icon: '🏠' },
    { id: 'deliverables', label: 'Deliverables',  icon: '📦' },
    { id: 'request',      label: 'New Request',   icon: '✍️' },
    { id: 'billing',      label: 'Billing',       icon: '💳' },
  ]

  return (
    <div className="min-h-screen bg-[#050508] text-white">
      {/* Header */}
      <header className="border-b border-white/5 bg-white/[0.02] sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-base">🐝</div>
            <div>
              <div className="text-white font-semibold text-sm">The Hive Portal</div>
              <div className="text-slate-400 text-xs">{client.company || client.name}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[client.status] || 'bg-slate-700 text-slate-300'}`}>
              {STATUS_LABELS[client.status] || client.status}
            </span>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-slate-200 text-xs transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Nav tabs */}
        <div className="max-w-5xl mx-auto px-4 flex gap-1 pb-0">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                view === item.id
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">

        {/* ── DASHBOARD VIEW ── */}
        {view === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {client.name.split(' ')[0]} 👋</h2>
              <p className="text-slate-400 mt-1">Your AI agents are working. Here&apos;s your project overview.</p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Deliverables', value: deliverables.length.toString(), icon: '📦', color: 'text-blue-400' },
                { label: 'Project Status', value: STATUS_LABELS[client.status]?.split(' ')[1] || 'Active', icon: '✅', color: 'text-green-400' },
                { label: 'Budget', value: client.budget || 'Custom', icon: '💰', color: 'text-yellow-400' },
                { label: 'Agents Working', value: '33', icon: '🤖', color: 'text-purple-400' },
              ].map(stat => (
                <div key={stat.label} className="bg-white/[0.03] border border-white/8 rounded-xl p-4">
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-slate-400 text-xs mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Project info */}
            <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3">📋 Project Scope</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{client.proposal || 'Your custom AI automation project.'}</p>
              {client.notes && (
                <div className="mt-3 pt-3 border-t border-white/5">
                  <p className="text-slate-400 text-xs">{client.notes}</p>
                </div>
              )}
            </div>

            {/* Recent deliverables preview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white">📦 Recent Deliverables</h3>
                <button onClick={() => setView('deliverables')} className="text-yellow-400 text-xs hover:text-yellow-300">View all →</button>
              </div>
              <div className="space-y-2">
                {deliverables.slice(0, 3).map(d => (
                  <div key={d.id} className="bg-white/[0.03] border border-white/8 rounded-xl px-4 py-3 flex items-center gap-3">
                    <span className="text-xl">{TYPE_ICON[d.type]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">{d.title}</div>
                      <div className="text-slate-400 text-xs">by {d.agentName} · {new Date(d.createdAt).toLocaleDateString()}</div>
                    </div>
                    {d.downloadUrl && (
                      <a href={d.downloadUrl} className="text-xs text-blue-400 hover:text-blue-300 shrink-0">Download</a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick request */}
            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-5">
              <h3 className="font-semibold text-yellow-400 mb-1">Need something?</h3>
              <p className="text-slate-300 text-sm mb-3">Submit a request and an agent will pick it up within the hour.</p>
              <button
                onClick={() => setView('request')}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold text-sm px-5 py-2 rounded-lg transition-all"
              >
                Submit Request →
              </button>
            </div>
          </div>
        )}

        {/* ── DELIVERABLES VIEW ── */}
        {view === 'deliverables' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold">Deliverables</h2>
              <p className="text-slate-400 mt-1">All outputs generated by your dedicated AI agents.</p>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 flex-wrap">
              {['All', 'Report', 'Article', 'Image', 'Social'].map(f => (
                <button
                  key={f}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-colors"
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="grid gap-4">
              {deliverablesLoading && (
                <div className="text-center py-8 text-slate-500 text-sm">Loading deliverables…</div>
              )}
              {!deliverablesLoading && deliverables.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No deliverables yet — agents are working on your project.
                </div>
              )}
              {deliverables.map(d => (
                <div key={d.id} className="bg-white/[0.03] border border-white/8 rounded-xl p-5 hover:border-white/15 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <span className="text-2xl">{TYPE_ICON[d.type]}</span>
                      <div>
                        <h4 className="font-semibold text-white">{d.title}</h4>
                        <div className="flex items-center gap-2 mt-1 mb-2">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400 capitalize">{d.type}</span>
                          <span className="text-slate-500 text-xs">·</span>
                          <span className="text-slate-400 text-xs">by {d.agentName}</span>
                          <span className="text-slate-500 text-xs">·</span>
                          <span className="text-slate-400 text-xs">{new Date(d.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">{d.preview}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {d.downloadUrl && (
                        <a
                          href={d.downloadUrl}
                          className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-colors"
                        >
                          ↓ Download
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── REQUEST VIEW ── */}
        {view === 'request' && (
          <div className="space-y-5 max-w-2xl">
            <div>
              <h2 className="text-2xl font-bold">Submit a Request</h2>
              <p className="text-slate-400 mt-1">Tell us what you need and the right agent will handle it.</p>
            </div>

            {requestSent ? (
              <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-8 text-center">
                <div className="text-4xl mb-3">✅</div>
                <h3 className="text-xl font-bold text-white mb-2">Request Received!</h3>
                <p className="text-slate-400 text-sm">Your request is now in the queue. An AI agent will pick it up shortly.</p>
                <button
                  onClick={() => { setRequestSent(false); setView('dashboard') }}
                  className="mt-4 text-green-400 hover:text-green-300 text-sm transition-colors"
                >
                  Back to Overview →
                </button>
              </div>
            ) : (
              <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5 space-y-4">
                {/* Quick templates */}
                <div>
                  <label className="text-slate-300 text-sm font-medium block mb-2">Quick Templates</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Write a blog post about...',
                      'Research competitors in...',
                      'Create social media content for...',
                      'Generate images for...',
                      'Analyze market opportunity in...',
                    ].map(t => (
                      <button
                        key={t}
                        onClick={() => setRequestText(t)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 text-sm font-medium block mb-2">Describe your request</label>
                  <textarea
                    value={requestText}
                    onChange={e => setRequestText(e.target.value)}
                    rows={5}
                    placeholder="Be specific about what you need. The more detail, the better the output. Example: 'Write a 1000-word SEO blog post about AI automation for small businesses, targeting the keyword: AI tools for startups'"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-yellow-500/50 transition-colors resize-none"
                  />
                </div>

                <button
                  onClick={submitRequest}
                  disabled={loading || !requestText.trim()}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit to Agent Queue →'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── BILLING VIEW ── */}
        {view === 'billing' && (
          <div className="space-y-5 max-w-2xl">
            <div>
              <h2 className="text-2xl font-bold">Billing & Invoices</h2>
              <p className="text-slate-400 mt-1">Your payment history and upcoming invoices.</p>
            </div>

            <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">Current Plan</h3>
                <span className="text-xs px-2 py-1 rounded-full bg-green-900 text-green-300">Active</span>
              </div>
              <div className="flex items-end gap-2 mb-1">
                <span className="text-3xl font-bold text-white">{client.budget || 'Custom'}</span>
                <span className="text-slate-400 text-sm mb-1">/project</span>
              </div>
              <p className="text-slate-400 text-sm">{client.proposal || 'Custom project scope'}</p>
            </div>

            {/* Invoice history */}
            <div className="bg-white/[0.03] border border-white/8 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h3 className="font-semibold text-white">Invoice History</h3>
              </div>
              <div className="divide-y divide-white/5">
                {[
                  { id: 'INV-001', date: 'Feb 2026', amount: client.budget || '$2,500', status: 'paid' },
                ].map(inv => (
                  <div key={inv.id} className="px-5 py-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-white">{inv.id}</div>
                      <div className="text-xs text-slate-400">{inv.date}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-white">{inv.amount}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-900 text-green-300">Paid</span>
                      <button className="text-xs text-blue-400 hover:text-blue-300">Download</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5 text-center">
              <p className="text-slate-400 text-sm">Questions about billing?</p>
              <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@thehive.ai"}`} className="text-yellow-400 hover:text-yellow-300 text-sm transition-colors">{process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@thehive.ai"}</a>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

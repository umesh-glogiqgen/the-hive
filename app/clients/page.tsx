'use client'

/**
 * /clients — Private Client CRM
 * ONLY visible to you. Password-protected (set NEXT_PUBLIC_CLIENTS_KEY in .env.local).
 * Shows: pipeline, proposals, revenue, client notes.
 * Auto-populates with Hunter/Forge proposals via Supabase realtime.
 */

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
export const dynamic = "force-dynamic";

const ACCESS_KEY = process.env.NEXT_PUBLIC_CLIENTS_KEY || 'hive2026'

// ── Types ────────────────────────────────────────────────────────────
type ClientStatus = 'lead' | 'contacted' | 'proposal_sent' | 'negotiating' | 'hired' | 'completed' | 'lost'

interface Client {
  id: string
  name: string
  company: string
  contact: string        // email or Telegram
  platform: string       // Upwork / LinkedIn / Direct / Email
  status: ClientStatus
  budget: string
  proposal: string
  notes: string
  addedAt: string
  updatedAt: string
}

const STATUS_META: Record<ClientStatus, { label: string; color: string; bg: string }> = {
  lead:          { label: 'Lead',          color: '#94a3b8', bg: '#94a3b810' },
  contacted:     { label: 'Contacted',     color: '#60a5fa', bg: '#60a5fa10' },
  proposal_sent: { label: 'Proposal Sent', color: '#f59e0b', bg: '#f59e0b10' },
  negotiating:   { label: 'Negotiating',   color: '#a78bfa', bg: '#a78bfa10' },
  hired:         { label: '🎉 Hired',      color: '#22c55e', bg: '#22c55e15' },
  completed:     { label: '✅ Done',       color: '#10b981', bg: '#10b98115' },
  lost:          { label: 'Lost',          color: '#ef4444', bg: '#ef444410' },
}

const STORAGE_KEY = 'hive_clients_v1'
const SESSIONS_KEY = 'hive_clients_auth'

function loadClients(): Client[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveClients(c: Client[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(c))
}

// ── Password gate ─────────────────────────────────────────────────────
function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (pw === ACCESS_KEY) {
      sessionStorage.setItem(SESSIONS_KEY, '1')
      onUnlock()
    } else {
      setErr(true)
      setTimeout(() => setErr(false), 1500)
    }
  }

  return (
    <div className="min-h-screen bg-[#060609] flex items-center justify-center">
      <div className="w-full max-w-sm mx-4">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-yellow-400/10 border border-yellow-400/30 flex items-center justify-center text-2xl mx-auto mb-4">🔐</div>
          <h1 className="text-xl font-black text-white tracking-tight">Private Dashboard</h1>
          <p className="text-white/30 text-sm mt-1">Client pipeline — access restricted</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            placeholder="Enter access key"
            autoFocus
            className={`w-full px-4 py-3 rounded-xl border bg-white/5 text-white placeholder-white/20 outline-none transition-all text-sm
              ${err ? 'border-red-500/60 bg-red-500/5' : 'border-white/10 focus:border-yellow-400/40'}`}
          />
          <button type="submit"
            className="w-full py-3 rounded-xl bg-yellow-400 text-black font-black text-sm hover:bg-yellow-300 transition-colors">
            Unlock
          </button>
          {err && <p className="text-red-400 text-xs text-center">Wrong key. Try again.</p>}
        </form>
        <p className="text-white/15 text-xs text-center mt-6">Set NEXT_PUBLIC_CLIENTS_KEY in .env.local</p>
      </div>
    </div>
  )
}

// ── Add / Edit Client modal ───────────────────────────────────────────
function ClientModal({
  client, onSave, onClose
}: {
  client: Partial<Client> | null
  onSave: (c: Client) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<Partial<Client>>(client ?? {
    status: 'lead', platform: 'Upwork', budget: '', addedAt: new Date().toISOString(),
  })

  function set(k: keyof Client, v: string) { setForm(f => ({ ...f, [k]: v })) }

  function save() {
    if (!form.name?.trim()) return
    onSave({
      id:        form.id || Date.now().toString(),
      name:      form.name || '',
      company:   form.company || '',
      contact:   form.contact || '',
      platform:  form.platform || 'Direct',
      status:    form.status as ClientStatus || 'lead',
      budget:    form.budget || '',
      proposal:  form.proposal || '',
      notes:     form.notes || '',
      addedAt:   form.addedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#0d0d14] border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-black">{form.id ? 'Edit Client' : 'Add Client'}</h2>
          <button onClick={onClose} className="text-white/30 hover:text-white text-xl">×</button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {([
            ['name',    'Name *',   'text', 'col-span-2'],
            ['company', 'Company',  'text', ''],
            ['contact', 'Email / Telegram', 'text', ''],
            ['platform','Platform (Upwork/LinkedIn/Direct)', 'text', ''],
            ['budget',  'Budget ($)', 'text', ''],
          ] as const).map(([k, label, type, cls]) => (
            <div key={k} className={cls || ''}>
              <label className="text-[10px] text-white/30 uppercase tracking-wider block mb-1">{label}</label>
              <input
                type={type} value={(form as any)[k] || ''}
                onChange={e => set(k as keyof Client, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-white text-sm outline-none focus:border-yellow-400/40"
              />
            </div>
          ))}

          <div className="col-span-2">
            <label className="text-[10px] text-white/30 uppercase tracking-wider block mb-1">Status</label>
            <select
              value={form.status || 'lead'}
              onChange={e => set('status', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-white/10 bg-[#0d0d14] text-white text-sm outline-none">
              {Object.entries(STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label className="text-[10px] text-white/30 uppercase tracking-wider block mb-1">Proposal Sent</label>
            <textarea
              value={form.proposal || ''} rows={3}
              onChange={e => set('proposal', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-white text-sm outline-none focus:border-yellow-400/40 resize-none"
              placeholder="Paste the proposal you sent..."
            />
          </div>

          <div className="col-span-2">
            <label className="text-[10px] text-white/30 uppercase tracking-wider block mb-1">Notes</label>
            <textarea
              value={form.notes || ''} rows={2}
              onChange={e => set('notes', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-white text-sm outline-none focus:border-yellow-400/40 resize-none"
              placeholder="Client replied, next steps, follow-up date..."
            />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button onClick={save}
            className="flex-1 py-2.5 rounded-xl bg-yellow-400 text-black font-black text-sm hover:bg-yellow-300 transition-colors">
            Save Client
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Kanban column ─────────────────────────────────────────────────────
function KanbanColumn({
  status, clients, onEdit, onDelete
}: {
  status: ClientStatus
  clients: Client[]
  onEdit: (c: Client) => void
  onDelete: (id: string) => void
}) {
  const meta = STATUS_META[status]
  const revenue = clients
    .filter(c => c.status === 'hired' || c.status === 'completed')
    .reduce((s, c) => s + (parseInt(c.budget.replace(/[^0-9]/g, '')) || 0), 0)

  return (
    <div className="flex-1 min-w-[200px]">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: meta.color }} />
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: meta.color }}>
            {meta.label}
          </span>
        </div>
        <span className="text-[10px] text-white/30">{clients.length}</span>
      </div>

      <div className="space-y-2">
        {clients.map(c => (
          <div key={c.id}
            className="rounded-xl border p-3 cursor-pointer group transition-all hover:border-white/20"
            style={{ borderColor: meta.color + '30', background: meta.bg }}
            onClick={() => onEdit(c)}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <div className="text-white text-[12px] font-bold truncate">{c.name}</div>
                  {c.id.startsWith('auto_') && (
                    <span className="shrink-0 px-1 py-px rounded text-[8px] font-black bg-yellow-400/15 text-yellow-400 border border-yellow-400/30">AI</span>
                  )}
                </div>
                {c.company && <div className="text-white/40 text-[10px] truncate">{c.company}</div>}
              </div>
              <button
                onClick={e => { e.stopPropagation(); onDelete(c.id) }}
                className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 text-xs transition-all flex-shrink-0">
                ×
              </button>
            </div>
            {c.budget && (
              <div className="mt-1.5 text-[10px] font-bold" style={{ color: meta.color }}>
                {c.budget}
              </div>
            )}
            {c.platform && (
              <div className="mt-1 text-[9px] text-white/25 uppercase tracking-wider">{c.platform}</div>
            )}
            {c.notes && (
              <div className="mt-2 text-[9px] text-white/35 line-clamp-2 border-t border-white/5 pt-1.5">
                {c.notes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Convert a signals row to a Client entry ───────────────────────────
function signalToClient(row: Record<string, unknown>): Client {
  const m = (row.metadata ?? {}) as Record<string, string>
  return {
    id:        `auto_${row.id}`,
    name:      m.job_title || String(row.message || '').replace(/^(Hunter|Forge) applied:\s*/i, ''),
    company:   m.platform || 'Unknown',
    contact:   m.link || '',
    platform:  m.platform || 'Direct',
    status:    'proposal_sent' as ClientStatus,
    budget:    m.budget || '',
    proposal:  m.proposal || '',
    notes:     m.skills ? `Skills required: ${m.skills}\nAuto-applied by AI agent` : 'Auto-applied by AI agent',
    addedAt:   String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.created_at || new Date().toISOString()),
  }
}

// ── Main dashboard ────────────────────────────────────────────────────
function Dashboard() {
  const [clients, setClients]       = useState<Client[]>([])
  const [autoClients, setAutoClients] = useState<Client[]>([])
  const [modal, setModal]           = useState<Partial<Client> | null | false>(false)
  const [search, setSearch]         = useState('')
  const [filter, setFilter]         = useState<ClientStatus | 'all'>('all')

  useEffect(() => { setClients(loadClients()) }, [])

  // Load AI-sourced proposals from Supabase
  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('signals')
        .select('*')
        .eq('type', 'client_proposal')
        .order('created_at', { ascending: false })
        .limit(100)
      if (data) setAutoClients(data.map(signalToClient))
    }
    load()
  }, [])

  // Subscribe to new AI proposals in realtime
  useEffect(() => {
    const channel = supabase
      .channel('client-proposals-realtime')
      .on('postgres_changes', {
        event:  'INSERT',
        schema: 'public',
        table:  'signals',
      }, (payload) => {
        const row = payload.new as Record<string, unknown>
        if (row.type === 'client_proposal') {
          setAutoClients(prev => [signalToClient(row), ...prev])
        }
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  function save(c: Client) {
    const updated = clients.find(x => x.id === c.id)
      ? clients.map(x => x.id === c.id ? c : x)
      : [...clients, c]
    setClients(updated); saveClients(updated); setModal(false)
  }
  function del(id: string) {
    if (!confirm('Remove this client?')) return
    if (id.startsWith('auto_')) {
      // Remove AI-sourced from local view only (signal stays in Supabase)
      setAutoClients(prev => prev.filter(c => c.id !== id))
    } else {
      const updated = clients.filter(c => c.id !== id)
      setClients(updated); saveClients(updated)
    }
  }

  // Merge: manual entries + AI-sourced (deduplicate by job title + platform)
  const allClients = [
    ...clients,
    ...autoClients.filter(ac =>
      !clients.some(c =>
        c.name.toLowerCase() === ac.name.toLowerCase() &&
        c.platform.toLowerCase() === ac.platform.toLowerCase()
      )
    ),
  ]

  const filtered = allClients.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || c.status === filter
    return matchSearch && matchFilter
  })

  const totalRevenue = allClients
    .filter(c => c.status === 'hired' || c.status === 'completed')
    .reduce((s, c) => s + (parseInt(c.budget.replace(/[^0-9]/g, '')) || 0), 0)
  const pipeline = allClients
    .filter(c => c.status === 'negotiating' || c.status === 'proposal_sent')
    .reduce((s, c) => s + (parseInt(c.budget.replace(/[^0-9]/g, '')) || 0), 0)

  const statusOrder: ClientStatus[] = ['lead', 'contacted', 'proposal_sent', 'negotiating', 'hired', 'completed', 'lost']

  return (
    <div className="min-h-screen bg-[#060609] text-white">
      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#060609]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-yellow-400 flex items-center justify-center text-black font-black text-sm">⬡</div>
            <span className="font-black tracking-tight">THE HIVE</span>
            <div className="px-2 py-0.5 rounded border border-yellow-400/30 bg-yellow-400/5">
              <span className="text-yellow-400 text-[10px] font-bold">CLIENT CRM</span>
            </div>
            <span className="text-[10px] text-white/20">🔒 Private</span>
          </div>
          <button
            onClick={() => setModal({})}
            className="px-4 py-2 rounded-xl bg-yellow-400 text-black font-black text-sm hover:bg-yellow-300 transition-colors">
            + Add Client
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Clients',   value: allClients.length,         color: '#60a5fa' },
            { label: 'Active Pipeline', value: `$${pipeline.toLocaleString()}`, color: '#f59e0b' },
            { label: 'Revenue Earned',  value: `$${totalRevenue.toLocaleString()}`, color: '#22c55e' },
            { label: 'Hired / Done',    value: allClients.filter(c => c.status === 'hired' || c.status === 'completed').length, color: '#10b981' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
              <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[10px] text-white/30 mt-1 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search + Filter */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="px-3 py-2 rounded-xl border border-white/10 bg-white/5 text-white text-sm outline-none focus:border-yellow-400/40 w-48"
          />
          <div className="flex gap-1 flex-wrap">
            {(['all', ...statusOrder] as const).map(s => (
              <button key={s} onClick={() => setFilter(s as any)}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all"
                style={{
                  background: filter === s ? (s === 'all' ? '#ffffff20' : STATUS_META[s as ClientStatus]?.color + '20') : 'transparent',
                  color: filter === s ? (s === 'all' ? '#fff' : STATUS_META[s as ClientStatus]?.color) : '#ffffff30',
                  border: `1px solid ${filter === s ? (s === 'all' ? '#ffffff30' : STATUS_META[s as ClientStatus]?.color + '50') : '#ffffff10'}`,
                }}>
                {s === 'all' ? 'All' : STATUS_META[s as ClientStatus].label}
              </button>
            ))}
          </div>
          <span className="text-white/20 text-xs ml-auto">
            {filtered.length} clients
            {autoClients.length > 0 && <span className="text-yellow-400/50 ml-1">({autoClients.length} AI)</span>}
          </span>
        </div>

        {/* Kanban board */}
        {filter === 'all' ? (
          <div className="flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: 'thin', scrollbarColor: '#222 transparent' }}>
            {statusOrder.map(s => (
              <KanbanColumn
                key={s} status={s}
                clients={filtered.filter(c => c.status === s)}
                onEdit={c => setModal(c)}
                onDelete={del}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map(c => (
              <div key={c.id}
                className="rounded-xl border p-4 cursor-pointer group hover:border-white/20 transition-all"
                style={{ borderColor: STATUS_META[c.status].color + '30', background: STATUS_META[c.status].bg }}
                onClick={() => setModal(c)}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <div className="font-bold text-white">{c.name}</div>
                      {c.id.startsWith('auto_') && (
                        <span className="px-1 py-px rounded text-[8px] font-black bg-yellow-400/15 text-yellow-400 border border-yellow-400/30">AI</span>
                      )}
                    </div>
                    <div className="text-white/40 text-xs">{c.company}</div>
                  </div>
                  <div className="text-[10px] px-2 py-0.5 rounded font-bold"
                    style={{ background: STATUS_META[c.status].color + '20', color: STATUS_META[c.status].color }}>
                    {STATUS_META[c.status].label}
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-white/40">
                  {c.budget && <span className="font-bold text-white/60">{c.budget}</span>}
                  {c.platform && <span>{c.platform}</span>}
                </div>
                {c.notes && <p className="mt-2 text-xs text-white/35 line-clamp-2">{c.notes}</p>}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-12 text-white/20">No clients yet — add your first one</div>
            )}
          </div>
        )}

        {/* Empty state */}
        {allClients.length === 0 && (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">🎯</div>
            <div className="text-white/40 text-sm mb-6">No clients yet. Hunter is looking for leads.</div>
            <button onClick={() => setModal({})}
              className="px-6 py-3 rounded-xl bg-yellow-400 text-black font-black hover:bg-yellow-300 transition-colors">
              Add First Client
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal !== false && (
        <ClientModal
          client={modal as Partial<Client>}
          onSave={save}
          onClose={() => setModal(false)}
        />
      )}
    </div>
  )
}

// ── Root: auth gate ───────────────────────────────────────────────────
export default function ClientsPage() {
  const [auth, setAuth] = useState<boolean | null>(null)

  useEffect(() => {
    setAuth(sessionStorage.getItem(SESSIONS_KEY) === '1')
  }, [])

  if (auth === null) return null   // hydration guard
  if (!auth) return <PasswordGate onUnlock={() => setAuth(true)} />
  return <Dashboard />
}

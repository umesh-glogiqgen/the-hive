'use client'

/**
 * /pixel — Live Canvas 2D Agent Office
 * Agents WALK to desks when working, wander when idle.
 * Driven by Supabase Realtime — updates instantly when any agent changes state.
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

// ── Canvas internal resolution ─────────────────────────────────────────
const CW = 920
const CH = 500

// ── 5 Team rooms (absolute positions on canvas) ────────────────────────
const ROOMS = [
  { id: 'content',  label: 'CONTENT',  color: '#f59e0b', x: 8,   y: 8,   w: 270, h: 236 },
  { id: 'dev',      label: 'DEV',      color: '#6366f1', x: 288, y: 8,   w: 270, h: 236 },
  { id: 'research', label: 'RESEARCH', color: '#10b981', x: 568, y: 8,   w: 186, h: 236 },
  { id: 'business', label: 'BUSINESS', color: '#ec4899', x: 8,   y: 254, w: 270, h: 238 },
  { id: 'ops',      label: 'OPS',      color: '#8b5cf6', x: 288, y: 254, w: 186, h: 238 },
] as const

type RoomId = typeof ROOMS[number]['id']

// ── Desk position for each slot (0-5) within a room ──────────────────
function deskPos(teamId: RoomId, slot: number) {
  const r = ROOMS.find(r => r.id === teamId)!
  const col = slot % 3
  const row = Math.floor(slot / 3)
  return { x: r.x + 38 + col * 70, y: r.y + 68 + row * 90 }
}

// ── Idle "lounge" position — near the bottom of each room ────────────
function idlePos(teamId: RoomId, slot: number) {
  const r = ROOMS.find(r => r.id === teamId)!
  const col = slot % 6
  return { x: r.x + 20 + col * 36, y: r.y + r.h - 38 }
}

// ── 21 agent definitions ──────────────────────────────────────────────
const AGENTS_DEF = [
  { id: 'pixel',    team: 'content'  as RoomId, icon: '🎨', slot: 0 },
  { id: 'quill',    team: 'content'  as RoomId, icon: '✍️',  slot: 1 },
  { id: 'buzz',     team: 'content'  as RoomId, icon: '📢', slot: 2 },
  { id: 'canvas',   team: 'content'  as RoomId, icon: '🖼️',  slot: 3 },
  { id: 'radar',    team: 'content'  as RoomId, icon: '📡', slot: 4 },
  { id: 'showcase', team: 'content'  as RoomId, icon: '🌟', slot: 5 },
  { id: 'minion',   team: 'dev'      as RoomId, icon: '💻', slot: 0 },
  { id: 'lint',     team: 'dev'      as RoomId, icon: '🔍', slot: 1 },
  { id: 'xalt',     team: 'dev'      as RoomId, icon: '🚀', slot: 2 },
  { id: 'probe',    team: 'dev'      as RoomId, icon: '🧪', slot: 3 },
  { id: 'spark',    team: 'dev'      as RoomId, icon: '💡', slot: 4 },
  { id: 'flux',     team: 'dev'      as RoomId, icon: '🎭', slot: 5 },
  { id: 'scout',    team: 'research' as RoomId, icon: '🔭', slot: 0 },
  { id: 'sage',     team: 'research' as RoomId, icon: '🧠', slot: 1 },
  { id: 'nexus',    team: 'research' as RoomId, icon: '🕸️',  slot: 2 },
  { id: 'forge',    team: 'business' as RoomId, icon: '🔨', slot: 0 },
  { id: 'ledger',   team: 'business' as RoomId, icon: '💰', slot: 1 },
  { id: 'hunter',   team: 'business' as RoomId, icon: '🎯', slot: 2 },
  { id: 'hivemind', team: 'ops'      as RoomId, icon: '👁️',  slot: 0 },
  { id: 'sentinel', team: 'ops'      as RoomId, icon: '🛡️',  slot: 1 },
  { id: 'tempo',    team: 'ops'      as RoomId, icon: '⏱️',  slot: 2 },
]

interface AgentState {
  id: string
  team: RoomId
  icon: string
  slot: number
  cx: number          // current drawn x
  cy: number          // current drawn y
  tx: number          // target x
  ty: number          // target y
  status: string
  task: string
  bobPhase: number    // idle bobbing offset
  prevStatus: string
  frame: number       // animation frame counter (like CodeMap)
  isMoving: boolean   // true while walking toward target
}

interface Particle {
  x: number; y: number
  vx: number; vy: number
  life: number; maxLife: number
  color: string; size: number
}

// ── Tiny roundRect polyfill for older Safari ──────────────────────────
function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

// ── Team color lookup ─────────────────────────────────────────────────
const TEAM_COLOR: Record<string, string> = {}
const AGENT_TEAM: Record<string, RoomId> = {}
ROOMS.forEach(r => {
  AGENTS_DEF.filter(a => a.team === r.id).forEach(a => {
    TEAM_COLOR[a.id] = r.color
    AGENT_TEAM[a.id] = r.id
  })
})

// ─────────────────────────────────────────────────────────────────────
export default function PixelPage() {
  const { agents: dbAgents } = useRealtimeAgents()
  const { signals }          = useRealtimeSignals()

  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const stateRef     = useRef<AgentState[]>([])
  const particlesRef = useRef<Particle[]>([])
  const rafRef       = useRef<number>(0)
  const tickRef      = useRef(0)

  const [now, setNow] = useState(new Date())

  // ── Init agent runtime state ──────────────────────────────────────
  useEffect(() => {
    stateRef.current = AGENTS_DEF.map(def => {
      const idle = idlePos(def.team, def.slot)
      return {
        ...def,
        cx: idle.x, cy: idle.y,
        tx: idle.x, ty: idle.y,
        status: 'idle',
        task: '',
        bobPhase: Math.random() * Math.PI * 2,
        prevStatus: 'idle',
        frame: 0,
        isMoving: false,
      }
    })
  }, [])

  // ── Sync Supabase → agent target positions ────────────────────────
  useEffect(() => {
    if (!dbAgents.length) return
    stateRef.current.forEach(agent => {
      const db = dbAgents.find(d =>
        d.id === agent.id || d.name?.toLowerCase() === agent.id
      )
      if (!db) return

      const newStatus = db.status ?? 'idle'
      const isActive  = newStatus === 'working' || newStatus === 'thinking'
      const wasWorking = agent.prevStatus === 'working'

      // Spawn completion particles
      if (wasWorking && newStatus === 'idle') {
        const room = ROOMS.find(r => r.id === agent.team)!
        for (let i = 0; i < 10; i++) {
          particlesRef.current.push({
            x: agent.cx, y: agent.cy,
            vx: (Math.random() - 0.5) * 4,
            vy: -Math.random() * 4 - 1,
            life: 50, maxLife: 50,
            color: room.color,
            size: Math.random() * 3 + 1,
          })
        }
      }

      // Update target
      const target = isActive
        ? deskPos(agent.team, agent.slot)
        : idlePos(agent.team, agent.slot)

      agent.status     = newStatus
      agent.task       = db.current_task_id ?? ''
      agent.tx         = target.x
      agent.ty         = target.y
      agent.prevStatus = newStatus
    })
  }, [dbAgents])

  // ── Canvas draw loop (60fps) ──────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    function draw() {
      const t = ++tickRef.current
      ctx.clearRect(0, 0, CW, CH)

      // Background
      ctx.fillStyle = '#060609'
      ctx.fillRect(0, 0, CW, CH)

      // Corridor separator line
      ctx.strokeStyle = '#ffffff05'
      ctx.lineWidth = 1
      ctx.setLineDash([6, 10])
      ctx.beginPath(); ctx.moveTo(8, 250); ctx.lineTo(760, 250); ctx.stroke()
      ctx.setLineDash([])

      // ── Draw rooms ────────────────────────────────────────────────
      ROOMS.forEach(room => {
        const active = stateRef.current.filter(
          a => a.team === room.id && (a.status === 'working' || a.status === 'thinking')
        ).length

        // Room glow
        if (active > 0) {
          ctx.shadowColor = room.color
          ctx.shadowBlur  = 24
        }

        // Room fill
        ctx.fillStyle = room.color + '0a'
        rrect(ctx, room.x, room.y, room.w, room.h, 6)
        ctx.fill()

        // Room border
        ctx.strokeStyle = active > 0 ? room.color + 'aa' : room.color + '28'
        ctx.lineWidth = active > 0 ? 1.5 : 1
        rrect(ctx, room.x, room.y, room.w, room.h, 6)
        ctx.stroke()
        ctx.shadowBlur = 0

        // Room label
        ctx.fillStyle = room.color + 'cc'
        ctx.font = 'bold 8px monospace'
        ctx.fillText(room.label, room.x + 8, room.y + 16)

        // Active badge
        if (active > 0) {
          ctx.fillStyle = room.color + '30'
          rrect(ctx, room.x + room.w - 46, room.y + 5, 40, 14, 3)
          ctx.fill()
          ctx.fillStyle = room.color
          ctx.font = 'bold 7px monospace'
          ctx.fillText(`${active} active`, room.x + room.w - 43, room.y + 15)
        }

        // Header underline
        ctx.strokeStyle = room.color + '25'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(room.x + 6, room.y + 22)
        ctx.lineTo(room.x + room.w - 6, room.y + 22)
        ctx.stroke()

        // Desks
        AGENTS_DEF.filter(a => a.team === room.id).forEach(def => {
          const dp = deskPos(def.team, def.slot)
          const agent = stateRef.current.find(a => a.id === def.id)
          const atDesk = agent?.status === 'working' || agent?.status === 'thinking'

          // Desk surface
          ctx.fillStyle = atDesk ? room.color + '22' : '#ffffff07'
          rrect(ctx, dp.x - 13, dp.y + 14, 30, 7, 2)
          ctx.fill()

          ctx.strokeStyle = atDesk ? room.color + '55' : '#ffffff12'
          ctx.lineWidth = 1
          rrect(ctx, dp.x - 13, dp.y + 14, 30, 7, 2)
          ctx.stroke()

          // Monitor glow when working
          if (atDesk && agent?.status === 'working') {
            const blink = Math.sin(t * 0.12) > 0
            ctx.fillStyle = blink ? room.color + '99' : room.color + '33'
            ctx.fillRect(dp.x - 10, dp.y + 15, 10, 4)
          }

          // Agent name tag under desk
          ctx.fillStyle = '#ffffff18'
          ctx.font = '6px monospace'
          ctx.fillText(def.id.slice(0, 5), dp.x - 12, dp.y + 28)
        })
      })

      // ── Move + draw agents (CodeMap exact movement system) ───────────
      const MOVE_SPEED = 6  // px per frame — same as CodeMap
      stateRef.current.forEach(agent => {
        // Tick frame counter
        agent.frame++

        const dx = agent.tx - agent.cx
        const dy = agent.ty - agent.cy

        // CodeMap exact: axis-aligned, constant speed, snap when close
        agent.isMoving = false
        if (Math.abs(dx) > MOVE_SPEED || Math.abs(dy) > MOVE_SPEED) {
          agent.isMoving = true
          if (Math.abs(dx) > MOVE_SPEED) {
            agent.cx += dx > 0 ? MOVE_SPEED : -MOVE_SPEED
          } else if (Math.abs(dy) > MOVE_SPEED) {
            agent.cy += dy > 0 ? MOVE_SPEED : -MOVE_SPEED
          }
        } else {
          // Snap to exact target when close enough
          agent.cx = agent.tx
          agent.cy = agent.ty
        }

        // Idle wander: drift target slightly every 2.5s
        if (agent.status === 'idle' && t % 150 === (agent.slot * 23 + ROOMS.findIndex(r => r.id === agent.team) * 7) % 150) {
          const base = idlePos(agent.team, agent.slot)
          const r    = ROOMS.find(r => r.id === agent.team)!
          agent.tx = Math.max(r.x + 10, Math.min(r.x + r.w - 20, base.x + (Math.random() - 0.5) * 28))
          agent.ty = Math.max(r.y + r.h - 55, Math.min(r.y + r.h - 18, base.y + (Math.random() - 0.5) * 12))
        }

        const room       = ROOMS.find(r => r.id === agent.team)!
        const isMoving   = agent.isMoving
        const isWorking  = agent.status === 'working'
        const isThinking = agent.status === 'thinking'
        const isActive   = isWorking || isThinking
        // CodeMap: jumping when waiting — we use bob for idle
        const bob        = isActive ? 0 : Math.sin(agent.frame * 0.035 + agent.bobPhase) * 1.8
        const drawX      = agent.cx
        const drawY      = agent.cy + bob
        const S          = 20 // sprite size

        // Agent glow
        if (isActive) {
          ctx.shadowColor = room.color
          ctx.shadowBlur  = isWorking ? 14 : 7
        }

        // Agent body
        ctx.fillStyle = isActive ? room.color + 'dd' : '#ffffff15'
        rrect(ctx, drawX - S / 2, drawY - S / 2, S, S, 4)
        ctx.fill()

        ctx.strokeStyle = isActive ? room.color : '#ffffff20'
        ctx.lineWidth   = isActive ? 1.5 : 1
        rrect(ctx, drawX - S / 2, drawY - S / 2, S, S, 4)
        ctx.stroke()
        ctx.shadowBlur = 0

        // Emoji
        ctx.font          = '12px serif'
        ctx.textAlign     = 'center'
        ctx.textBaseline  = 'middle'
        ctx.fillText(agent.icon, drawX, drawY + 0.5)
        ctx.textAlign     = 'left'
        ctx.textBaseline  = 'alphabetic'

        // Walking legs — CodeMap: Math.sin(char.frame * 0.3) for leg offset
        if (isMoving) {
          ctx.strokeStyle = isActive ? room.color + '70' : '#ffffff25'
          ctx.lineWidth   = 1.5
          const legSwing  = Math.sin(agent.frame * 0.3) * 5
          ctx.beginPath(); ctx.moveTo(drawX - 3, drawY + S / 2); ctx.lineTo(drawX - 3 + legSwing, drawY + S / 2 + 6); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(drawX + 3, drawY + S / 2); ctx.lineTo(drawX + 3 - legSwing, drawY + S / 2 + 6); ctx.stroke()
        }

        // Thinking dots above head
        if (isThinking) {
          for (let i = 0; i < 3; i++) {
            const alpha = (Math.sin(t * 0.1 + i * 0.9) + 1) / 2
            ctx.fillStyle = room.color + Math.round(alpha * 220).toString(16).padStart(2, '0')
            ctx.beginPath(); ctx.arc(drawX - 5 + i * 5, drawY - S / 2 - 6, 2, 0, Math.PI * 2); ctx.fill()
          }
        }

        // Typing cursor when working at desk
        if (isWorking && dist < 3) {
          if (Math.sin(t * 0.18) > 0) {
            ctx.fillStyle = room.color
            ctx.fillRect(drawX + S / 2 + 2, drawY - 4, 2, 8)
          }
        }

        // Status dot (top-right corner)
        const dotColor = isWorking ? '#22c55e' : isThinking ? '#f59e0b' : '#374151'
        if (isActive) { ctx.shadowColor = dotColor; ctx.shadowBlur = 5 }
        ctx.fillStyle = dotColor
        ctx.beginPath(); ctx.arc(drawX + S / 2 - 3, drawY - S / 2 + 3, 3, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0

        // Speech bubble with task text
        if (isActive && agent.task && agent.task.length > 0) {
          const txt    = agent.task.slice(0, 20) + (agent.task.length > 20 ? '…' : '')
          const bW     = txt.length * 4.8 + 14
          const bX     = drawX - bW / 2
          const bY     = drawY - S / 2 - 22

          ctx.fillStyle = '#000000e0'
          rrect(ctx, bX, bY, bW, 14, 3)
          ctx.fill()

          ctx.strokeStyle = room.color + '55'
          ctx.lineWidth = 1
          rrect(ctx, bX, bY, bW, 14, 3)
          ctx.stroke()

          ctx.fillStyle    = room.color
          ctx.font         = '6.5px monospace'
          ctx.textAlign    = 'center'
          ctx.fillText(txt, drawX, bY + 9.5)
          ctx.textAlign    = 'left'

          // Tail line
          ctx.strokeStyle = room.color + '40'
          ctx.lineWidth   = 1
          ctx.beginPath(); ctx.moveTo(drawX, bY + 14); ctx.lineTo(drawX, drawY - S / 2); ctx.stroke()
        }
      })

      // ── Particles (task completion burst) ────────────────────────
      particlesRef.current = particlesRef.current.filter(p => p.life > 0)
      particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life / p.maxLife
        ctx.fillStyle   = p.color
        ctx.fillRect(p.x, p.y, p.size, p.size)
        p.x  += p.vx
        p.y  += p.vy
        p.vy += 0.12
        p.life--
      })
      ctx.globalAlpha = 1

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Stats
  const totalActive = dbAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
  const totalTasks  = dbAgents.reduce((s, a) => s + (a.tasks_completed ?? 0), 0)

  return (
    <div className="min-h-screen bg-[#060609] text-white">
      <style>{`
        @keyframes sig-in {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* ── NAV ────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-40 border-b border-white/5 bg-[#060609]/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-yellow-400 text-black font-black text-sm">⬡</div>
            <span className="font-black tracking-tight">THE HIVE</span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] font-bold text-green-400">LIVE OFFICE</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-white/40">
            <span>{now.toLocaleTimeString()}</span>
            <span className="text-green-400 font-semibold">{totalActive} working</span>
            <span>{totalTasks} tasks done</span>
          </div>
          <div className="flex gap-3">
            {([['/', 'Home'], ['/hq', 'HQ'], ['/gallery', 'Gallery']] as const).map(([h, l]) => (
              <Link key={h} href={h} className="text-[11px] text-white/40 hover:text-white/80 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </nav>

      {/* ── BODY ───────────────────────────────────────────────── */}
      <div className="pt-16 pb-10 px-4 max-w-6xl mx-auto">

        <div className="text-center py-5">
          <h1 className="text-2xl font-black tracking-tight">
            AGENT <span className="text-yellow-400">OFFICE</span>
          </h1>
          <p className="text-white/25 text-[10px] uppercase tracking-[0.35em] mt-1">
            agents walk to desks when working · powered by supabase realtime
          </p>
        </div>

        {/* ── CANVAS ── */}
        <div className="overflow-x-auto rounded-xl border border-white/8">
          <canvas
            ref={canvasRef}
            width={CW}
            height={CH}
            style={{ display: 'block', imageRendering: 'pixelated', minWidth: CW }}
          />
        </div>

        {/* ── LEGEND ── */}
        <div className="flex flex-wrap items-center justify-center gap-5 mt-4 text-[10px] font-mono">
          {[
            { c: '#22c55e', l: '● working — at desk, typing' },
            { c: '#f59e0b', l: '● thinking — planning at desk' },
            { c: '#374151', l: '● idle — wandering the room' },
          ].map(({ c, l }) => (
            <span key={l} style={{ color: c }}>{l}</span>
          ))}
          <span className="text-white/15">· particles = task completed</span>
        </div>

        {/* ── PER-TEAM STATS ── */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-5">
          {ROOMS.map(room => {
            const roomDefs = AGENTS_DEF.filter(a => a.team === room.id)
            const active   = dbAgents.filter(d =>
              roomDefs.some(a => a.id === d.id || d.name?.toLowerCase() === a.id) &&
              (d.status === 'working' || d.status === 'thinking')
            ).length
            const done = dbAgents
              .filter(d => roomDefs.some(a => a.id === d.id || d.name?.toLowerCase() === a.id))
              .reduce((s, d) => s + (d.tasks_completed ?? 0), 0)
            return (
              <div key={room.id} className="rounded-lg border p-3 text-center"
                style={{ borderColor: room.color + '28', background: room.color + '07' }}>
                <div className="text-xl font-black" style={{ color: room.color }}>{done}</div>
                <div className="text-[8px] uppercase tracking-wider text-white/30 mt-0.5">{room.label}</div>
                <div className="text-[8px] mt-0.5" style={{ color: active > 0 ? room.color : '#374151' }}>
                  {active > 0 ? `${active} active` : `${roomDefs.length} idle`}
                </div>
              </div>
            )
          })}
        </div>

        {/* ── WHO IS DOING WHAT ── */}
        <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">
            Current Activity
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {dbAgents
              .filter(a => a.status === 'working' || a.status === 'thinking')
              .map(agent => {
                const def   = AGENTS_DEF.find(d => d.id === agent.id || d.id === agent.name?.toLowerCase())
                const color = TEAM_COLOR[agent.id] ?? '#6366f1'
                return (
                  <div key={agent.id}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                    style={{ borderColor: color + '30', background: color + '08' }}>
                    <span className="text-base">{def?.icon ?? '🤖'}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase" style={{ color }}>{agent.id ?? agent.name}</div>
                      <div className="text-[9px] text-white/40 truncate">{agent.current_task_id || 'Working...'}</div>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{
                        background: agent.status === 'working' ? '#22c55e' : '#f59e0b',
                        boxShadow: `0 0 5px ${agent.status === 'working' ? '#22c55e' : '#f59e0b'}`,
                      }} />
                  </div>
                )
              })}
            {dbAgents.filter(a => a.status === 'working' || a.status === 'thinking').length === 0 && (
              <div className="col-span-3 text-center py-4 text-white/20 text-xs">
                All agents idle — run a pipeline to see them work
              </div>
            )}
          </div>
        </div>

        {/* ── LIVE SIGNAL FEED ── */}
        <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Live Signal Feed</span>
            <span className="ml-auto text-[10px] text-white/20">{signals.length} total</span>
          </div>
          <div className="max-h-44 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#222 transparent' }}>
            {signals.slice(0, 50).map((sig, i) => {
              const color = TEAM_COLOR[sig.agent_id ?? ''] ?? '#6366f1'
              return (
                <div key={sig.id ?? i}
                  className="flex items-start gap-2 py-1.5 border-b border-white/[0.04] last:border-0"
                  style={{ animation: `sig-in 0.25s ease ${i * 0.015}s both` }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase mr-1.5" style={{ color }}>
                      {sig.agent_id}
                    </span>
                    <span className="text-[10px] text-white/35 break-words">{sig.message}</span>
                  </div>
                </div>
              )
            })}
            {signals.length === 0 && (
              <div className="text-center py-6 text-white/15 text-xs">
                No signals yet — trigger a pipeline at /hq
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

'use client'

/**
 * /pixel — Isometric Agent Society
 * Inspired by "An Envisioned Agent Society" (Jenqyang/Awesome-AI-Agents)
 *
 * 7 team zones in a living isometric world:
 *  - Content Studio, Dev Workshop, Research Lab, Business Hub,
 *    Hive HQ (Ops), Growth Garden, Intel Den
 *  - Agents walk their zones, show speech bubbles with live task status
 *  - Autumn trees, 3D buildings, stone paths, water tiles
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

// ── Canvas ─────────────────────────────────────────────────────────────
const CW = 1400
const CH = 700

// ── Isometric constants ────────────────────────────────────────────────
const TW = 28     // tile half-width (diamond)
const TH = 14     // tile half-height
const OX = 700    // screen origin x
const OY = 118    // screen origin y
const SPEED = 1.4 // tiles per second at 60fps (per-frame)

function isoXY(tx: number, ty: number, tz = 0): [number, number] {
  return [OX + (tx - ty) * TW, OY + (tx + ty) * TH - tz * TH * 2]
}

// ── Zone definitions ───────────────────────────────────────────────────
const ZONES = {
  content:      { x: 0,  y: 0,  w: 6, h: 6, label: 'Content Studio',  floor: '#D4A070', wall: '#A86838', roof: '#EC4899', accent: '#F472B6', dark: '#883060' },
  dev:          { x: 7,  y: 0,  w: 6, h: 6, label: 'Dev Workshop',    floor: '#C8A87A', wall: '#A08858', roof: '#D4AC10', accent: '#FDE047', dark: '#906800' },
  research:     { x: 14, y: 0,  w: 6, h: 6, label: 'Research Lab',    floor: '#90C880', wall: '#60A850', roof: '#16A34A', accent: '#4ADE80', dark: '#156030' },
  business:     { x: 0,  y: 7,  w: 6, h: 6, label: 'Business Hub',    floor: '#D89068', wall: '#B87048', roof: '#EA6500', accent: '#FB923C', dark: '#904000' },
  ops:          { x: 7,  y: 7,  w: 6, h: 6, label: 'Hive HQ',         floor: '#9898CC', wall: '#5858A8', roof: '#4F46E5', accent: '#818CF8', dark: '#2E27A0' },
  growth:       { x: 14, y: 7,  w: 6, h: 6, label: 'Growth Garden',   floor: '#98C090', wall: '#689868', roof: '#DC1040', accent: '#FB7185', dark: '#900030' },
  intelligence: { x: 7,  y: 14, w: 6, h: 6, label: 'Intel Den',       floor: '#6888A0', wall: '#486880', roof: '#475569', accent: '#94A3B8', dark: '#1E3048' },
} as const
type ZoneId = keyof typeof ZONES

// ── Agents per team ────────────────────────────────────────────────────
const TEAM_AGENTS: Record<string, string[]> = {
  content:      ['pixel', 'quill', 'buzz', 'canvas', 'radar', 'showcase'],
  dev:          ['minion', 'lint', 'xalt', 'probe', 'spark', 'flux'],
  research:     ['scout', 'sage', 'nexus'],
  business:     ['forge', 'ledger', 'hunter'],
  ops:          ['hivemind', 'sentinel', 'tempo'],
  growth:       ['pulse', 'orbit', 'vibe'],
  intelligence: ['phantom', 'echo'],
}

// ── Agent colors by id ─────────────────────────────────────────────────
const AGENT_COLORS: Record<string, string> = {
  pixel: '#ec4899', quill: '#3b82f6', buzz: '#f59e0b', canvas: '#06b6d4', radar: '#84cc16', showcase: '#f472b6',
  minion: '#facc15', lint: '#ef4444', xalt: '#f97316', probe: '#8b5cf6', spark: '#fbbf24', flux: '#06d6a0',
  scout: '#22c55e', sage: '#a855f7', nexus: '#14b8a6',
  forge: '#f97316', ledger: '#10b981', hunter: '#e879f9',
  hivemind: '#ffffff', sentinel: '#6366f1', tempo: '#38bdf8',
  pulse: '#f43f5e', orbit: '#0ea5e9', vibe: '#a78bfa',
  phantom: '#94a3b8', echo: '#22d3ee',
}

// ── Darkness helper ────────────────────────────────────────────────────
function dk(hex: string, amt: number): string {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amt)
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amt)
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amt)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}
function lt(hex: string, amt: number): string {
  const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amt)
  const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amt)
  const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amt)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

// ── Map data: buildings & trees ────────────────────────────────────────
type BuildingCell = { h: number; zoneId: ZoneId }
const BUILDING_MAP = new Map<string, BuildingCell>()
const TREE_SET = new Set<string>()

function initMapData() {
  // Buildings: back-left corner of each zone (low tx+ty = visually "behind")
  for (const [id, z] of Object.entries(ZONES) as [ZoneId, typeof ZONES[ZoneId]][]) {
    const blocks: { tx: number; ty: number; h: number }[] = [
      { tx: z.x,     ty: z.y,     h: 4 }, // main corner (tallest)
      { tx: z.x,     ty: z.y + 1, h: 3 }, // left wing
      { tx: z.x + 1, ty: z.y,     h: 3 }, // front wing
      { tx: z.x,     ty: z.y + 2, h: 2 }, // extension
      { tx: z.x + 2, ty: z.y,     h: 2 }, // extension
    ]
    for (const b of blocks) {
      BUILDING_MAP.set(`${b.tx},${b.ty}`, { h: b.h, zoneId: id })
    }
  }

  // Autumn trees in gap/path columns and rows
  const treeX = [6, 13]
  const treeY = [6, 13]
  for (const x of treeX) {
    for (let y = 0; y <= 19; y += 2) TREE_SET.add(`${x},${y}`)
  }
  for (const y of treeY) {
    for (let x = 0; x <= 19; x += 2) {
      if (!treeX.includes(x)) TREE_SET.add(`${x},${y}`)
    }
  }
  // Extra trees at outer edges
  for (let i = 0; i <= 19; i += 3) {
    TREE_SET.add(`${i},20`)
    TREE_SET.add(`20,${i}`)
  }
}
initMapData()

// ── Floor color ────────────────────────────────────────────────────────
function getFloorColor(tx: number, ty: number): string | null {
  // Skip if building covers this tile
  if (BUILDING_MAP.has(`${tx},${ty}`)) return null
  // Skip if tree stands here
  if (TREE_SET.has(`${tx},${ty}`)) return '#7a6540' // path under tree
  for (const [, z] of Object.entries(ZONES)) {
    if (tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h) {
      // Checkerboard pattern within zone
      const even = (tx + ty) % 2 === 0
      return even ? z.floor : lt(z.floor, 12)
    }
  }
  // Water for intelligence approach
  if (tx >= 7 && tx <= 12 && ty === 13) return '#2060a0'
  // Stone path
  const even = (tx + ty) % 2 === 0
  return even ? '#9a8870' : '#8a7860'
}

// ── Draw functions ──────────────────────────────────────────────────────

function drawIsoTile(ctx: CanvasRenderingContext2D, tx: number, ty: number, color: string) {
  const [sx, sy] = isoXY(tx, ty)
  ctx.beginPath()
  ctx.moveTo(sx,      sy)
  ctx.lineTo(sx + TW, sy + TH)
  ctx.lineTo(sx,      sy + TH * 2)
  ctx.lineTo(sx - TW, sy + TH)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'
  ctx.lineWidth = 0.5
  ctx.stroke()
}

function drawWaterTile(ctx: CanvasRenderingContext2D, tx: number, ty: number, frame: number) {
  const [sx, sy] = isoXY(tx, ty)
  const shimmer = Math.sin(frame * 0.05 + tx * 0.8 + ty * 0.5) * 0.15
  const col = `rgba(32,${Math.floor(110 + shimmer * 40)},${Math.floor(200 + shimmer * 30)},0.9)`
  ctx.beginPath()
  ctx.moveTo(sx,      sy)
  ctx.lineTo(sx + TW, sy + TH)
  ctx.lineTo(sx,      sy + TH * 2)
  ctx.lineTo(sx - TW, sy + TH)
  ctx.closePath()
  ctx.fillStyle = col
  ctx.fill()
  // Wave lines
  ctx.strokeStyle = `rgba(120,200,255,${0.25 + shimmer * 0.2})`
  ctx.lineWidth = 0.8
  const wy = sy + TH + Math.sin(frame * 0.04 + tx) * 2
  ctx.beginPath()
  ctx.moveTo(sx - TW * 0.5, wy)
  ctx.bezierCurveTo(sx - TW * 0.2, wy - 3, sx + TW * 0.2, wy - 3, sx + TW * 0.5, wy)
  ctx.stroke()
}

function drawIsoBlock(
  ctx: CanvasRenderingContext2D,
  tx: number, ty: number,
  h: number, top: string, left: string, right: string
) {
  const [sx, sy] = isoXY(tx, ty)
  const H = h * TH * 2

  // Left wall face
  ctx.beginPath()
  ctx.moveTo(sx - TW, sy + TH)
  ctx.lineTo(sx,      sy + TH * 2)
  ctx.lineTo(sx,      sy + TH * 2 - H)
  ctx.lineTo(sx - TW, sy + TH - H)
  ctx.closePath()
  ctx.fillStyle = left
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'
  ctx.lineWidth = 0.6
  ctx.stroke()

  // Right wall face
  ctx.beginPath()
  ctx.moveTo(sx + TW, sy + TH)
  ctx.lineTo(sx,      sy + TH * 2)
  ctx.lineTo(sx,      sy + TH * 2 - H)
  ctx.lineTo(sx + TW, sy + TH - H)
  ctx.closePath()
  ctx.fillStyle = right
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'
  ctx.lineWidth = 0.6
  ctx.stroke()

  // Top face
  ctx.beginPath()
  ctx.moveTo(sx,      sy - H)
  ctx.lineTo(sx + TW, sy + TH - H)
  ctx.lineTo(sx,      sy + TH * 2 - H)
  ctx.lineTo(sx - TW, sy + TH - H)
  ctx.closePath()
  ctx.fillStyle = top
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'
  ctx.lineWidth = 0.4
  ctx.stroke()

  // Window on left wall (if tall enough)
  if (h >= 3) {
    const wy = sy + TH * 2 - H + H * 0.4
    const wh = H * 0.3
    const wx = sx - TW * 0.65
    ctx.fillStyle = `rgba(180,220,255,0.7)`
    ctx.beginPath()
    ctx.rect(wx - 4, wy, 8, wh)
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'
    ctx.lineWidth = 0.5
    ctx.stroke()
  }
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  tx: number, ty: number,
  frame: number, variant: number
) {
  const [sx, sy] = isoXY(tx, ty)
  const bx = sx
  const by = sy + TH  // base of tile

  // Subtle sway
  const sway = Math.sin(frame * 0.018 + variant * 1.3) * 1.8

  // Trunk
  ctx.fillStyle = '#7B5228'
  ctx.beginPath()
  ctx.moveTo(bx - 2.5, by)
  ctx.lineTo(bx + 2.5, by)
  ctx.lineTo(bx + 2.5 + sway * 0.3, by - 13)
  ctx.lineTo(bx - 2.5 + sway * 0.3, by - 13)
  ctx.closePath()
  ctx.fill()

  const cx = bx + sway
  const cy = by - 22

  // Autumn leaf palette variants
  const LEAF_PALETTES = [
    ['#E07020', '#C85010', '#F09040'],  // deep orange
    ['#E8C018', '#C8A008', '#F0D040'],  // golden yellow
    ['#D04018', '#B02808', '#E06030'],  // red-orange
    ['#58A830', '#389010', '#78C850'],  // green (some still)
    ['#C83838', '#A82020', '#E05050'],  // crimson
  ]
  const [mid, drk, lgt] = LEAF_PALETTES[variant % 5]

  // Bottom layer (wide, darkest)
  ctx.beginPath()
  ctx.ellipse(cx, cy + 5, 16, 8, 0, 0, Math.PI * 2)
  ctx.fillStyle = drk; ctx.fill()

  // Middle layer
  ctx.beginPath()
  ctx.ellipse(cx, cy, 13, 7, 0, 0, Math.PI * 2)
  ctx.fillStyle = mid; ctx.fill()

  // Top layer (narrow, lightest)
  ctx.beginPath()
  ctx.ellipse(cx, cy - 6, 9, 6, 0, 0, Math.PI * 2)
  ctx.fillStyle = lgt; ctx.fill()

  // Falling leaf dots
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + frame * 0.012
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * 14, cy + Math.sin(a) * 7, 2.5, 0, Math.PI * 2)
    ctx.fillStyle = lgt + 'BB'; ctx.fill()
  }
}

function drawZoneLabel(ctx: CanvasRenderingContext2D, zoneId: ZoneId, frame: number) {
  const z = ZONES[zoneId]
  // Center of zone
  const cx = z.x + z.w / 2 - 0.5
  const cy = z.y + z.h / 2 - 0.5
  const [sx, sy] = isoXY(cx, cy)

  const label = z.label
  ctx.font = 'bold 10px sans-serif'
  const tw = ctx.measureText(label).width
  const bw = tw + 12, bh = 16
  const bx = sx - bw / 2, by = sy + TH - 6

  ctx.fillStyle = z.dark + 'CC'
  ctx.beginPath()
  ctx.roundRect(bx, by, bw, bh, 4)
  ctx.fill()
  ctx.fillStyle = z.accent
  ctx.fillText(label, bx + 6, by + 11)
}

// ── Agent drawing ──────────────────────────────────────────────────────

function drawAgent(
  ctx: CanvasRenderingContext2D,
  sx: number, sy: number,
  color: string, frame: number,
  moving: boolean, dir: number
) {
  // Ground shadow
  ctx.save(); ctx.globalAlpha = 0.22
  ctx.beginPath()
  ctx.ellipse(sx, sy + 1, 9, 5, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#000'; ctx.fill()
  ctx.restore()

  const walk = moving ? Math.sin(frame * 0.28) * 2.8 : 0

  // Feet
  ctx.fillStyle = '#2a2a2a'
  ctx.fillRect(sx - 5 + walk * 0.5, sy - 4, 4, 3)
  ctx.fillRect(sx + 1 - walk * 0.5, sy - 4, 4, 3)

  // Legs
  ctx.fillStyle = '#1e2035'
  ctx.fillRect(sx - 5, sy - 11 + Math.abs(walk) * 0.2,  4, 8)
  ctx.fillRect(sx + 1, sy - 11 - Math.abs(walk) * 0.2, 4, 8)

  // Body
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(sx - 6, sy - 20, 12, 10, 2)
  ctx.fill()
  // Shirt detail line
  ctx.strokeStyle = dk(color, 30)
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(sx, sy - 20); ctx.lineTo(sx, sy - 10)
  ctx.stroke()

  // Arms
  const armSwing = moving ? walk * 0.35 : 0
  ctx.fillStyle = color
  ctx.fillRect(sx - 9, sy - 20 + armSwing, 3, 7)
  ctx.fillRect(sx + 6, sy - 20 - armSwing, 3, 7)

  // Neck
  ctx.fillStyle = '#F0C8A0'
  ctx.fillRect(sx - 2, sy - 23, 4, 4)

  // Head
  ctx.fillStyle = '#F0C8A0'
  ctx.beginPath()
  ctx.roundRect(sx - 5, sy - 33, 10, 11, 3)
  ctx.fill()

  // Eyes (blink every 200 frames)
  if (frame % 200 >= 5) {
    ctx.fillStyle = '#303038'
    ctx.fillRect(sx - 3, sy - 29, 2, 2)
    ctx.fillRect(sx + 1, sy - 29, 2, 2)
    // Highlights
    ctx.fillStyle = '#ffffff88'
    ctx.fillRect(sx - 3, sy - 29, 1, 1)
    ctx.fillRect(sx + 1, sy - 29, 1, 1)
  }

  // Hair
  ctx.fillStyle = '#4A2C10'
  ctx.beginPath()
  ctx.arc(sx, sy - 30, 5.5, Math.PI, 0)
  ctx.fill()
  // Hair side tufts
  ctx.beginPath()
  ctx.arc(sx - 5, sy - 28, 3, 0.8 * Math.PI, 1.5 * Math.PI)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(sx + 5, sy - 28, 3, 1.5 * Math.PI, 0.2 * Math.PI)
  ctx.fill()
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  sx: number, sy: number,
  text: string, color: string,
  isWorking: boolean
) {
  const maxLen = 22
  const display = text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text
  ctx.font = '8.5px monospace'
  const tw = ctx.measureText(display).width
  const bw = Math.max(tw + 12, 40), bh = 15
  const bx = sx - bw / 2
  const by = sy - 52

  // Bubble background
  const bgColor = isWorking ? '#ffffee' : '#f0f4ff'
  ctx.fillStyle = bgColor
  ctx.beginPath()
  ctx.roundRect(bx, by, bw, bh, 4)
  ctx.fill()

  // Bubble border (team color)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Tail
  ctx.beginPath()
  ctx.moveTo(sx - 3, by + bh)
  ctx.lineTo(sx, by + bh + 5)
  ctx.lineTo(sx + 3, by + bh)
  ctx.closePath()
  ctx.fillStyle = bgColor; ctx.fill()
  ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.stroke()

  // Working pulse dot
  if (isWorking) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(bx + 5, by + bh / 2, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Text
  ctx.fillStyle = '#1a1a2e'
  ctx.font = isWorking ? 'bold 8px monospace' : '8px monospace'
  ctx.fillText(display, bx + (isWorking ? 11 : 6), by + bh - 4)
}

// ── Agent walk state ───────────────────────────────────────────────────
interface AgentWalk {
  id: string
  team: string
  tx: number; ty: number   // current (float)
  targetTx: number; targetTy: number
  moving: boolean
  dir: number   // 0=right, 1=left, 2=up, 3=down
  bubbleTimer: number   // frames left showing bubble
}

function pickTarget(team: string): { tx: number; ty: number } {
  const z = ZONES[team as ZoneId]
  if (!z) return { tx: 10, ty: 10 }
  // Pick a floor tile inside the zone, avoiding building tiles
  let attempts = 0
  while (attempts < 20) {
    const tx = z.x + 2 + Math.floor(Math.random() * (z.w - 2))
    const ty = z.y + 2 + Math.floor(Math.random() * (z.h - 2))
    if (!BUILDING_MAP.has(`${tx},${ty}`) && !TREE_SET.has(`${tx},${ty}`)) {
      return { tx, ty }
    }
    attempts++
  }
  return { tx: z.x + 3, ty: z.y + 3 }
}

// ── Main component ─────────────────────────────────────────────────────
export default function PixelPage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<AgentWalk[]>([])
  const frameRef = useRef(0)
  const [tooltip, setTooltip] = useState<string | null>(null)

  // Init walk states for all known agents
  useEffect(() => {
    if (stateRef.current.length > 0) return
    const walks: AgentWalk[] = []
    for (const [team, ids] of Object.entries(TEAM_AGENTS)) {
      const z = ZONES[team as ZoneId]
      if (!z) continue
      ids.forEach((id, i) => {
        // Spread agents across the zone interior
        const row = Math.floor(i / 3)
        const col = i % 3
        const tx = z.x + 3 + col
        const ty = z.y + 3 + row
        walks.push({
          id, team,
          tx, ty,
          targetTx: tx, targetTy: ty,
          moving: false, dir: 0,
          bubbleTimer: Math.floor(Math.random() * 300),
        })
      })
    }
    stateRef.current = walks
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf: number

    function render() {
      if (!ctx) return
      frameRef.current++
      const frame = frameRef.current

      ctx.clearRect(0, 0, CW, CH)

      // ── Sky gradient ───────────────────────────────────────────
      const sky = ctx.createLinearGradient(0, 0, 0, CH)
      sky.addColorStop(0, '#1a2840')
      sky.addColorStop(0.4, '#2d4a70')
      sky.addColorStop(1, '#3a5a80')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, CW, CH)

      // ── Distant hills ──────────────────────────────────────────
      ctx.fillStyle = '#2a4060'
      ctx.beginPath()
      ctx.moveTo(0, CH * 0.35)
      for (let x = 0; x <= CW; x += 80) {
        const h = Math.sin(x * 0.02) * 40 + Math.sin(x * 0.007) * 30
        ctx.lineTo(x, CH * 0.35 - h)
      }
      ctx.lineTo(CW, CH); ctx.lineTo(0, CH); ctx.closePath()
      ctx.fill()

      // ── Build render list (painter's algorithm: depth = tx+ty) ──
      // We render diagonals from back to front
      const MAX_D = 44 // max(tx+ty) for our 20x20 grid + some trees
      for (let d = 0; d <= MAX_D; d++) {
        for (let tx = 0; tx <= 22; tx++) {
          const ty = d - tx
          if (ty < 0 || ty > 22) continue

          // ── Water tiles ──────────────────────────────────────
          if (tx >= 7 && tx <= 12 && ty === 13) {
            drawWaterTile(ctx, tx, ty, frame)
            continue
          }

          // ── Floor tile ───────────────────────────────────────
          const floorCol = getFloorColor(tx, ty)
          if (floorCol) drawIsoTile(ctx, tx, ty, floorCol)

          // ── Path details (pebbles on stone tiles) ───────────
          const isPath = !Object.values(ZONES).some(z =>
            tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h
          ) && !TREE_SET.has(`${tx},${ty}`) && floorCol
          if (isPath && (tx + ty * 3) % 7 === 0) {
            const [px, py] = isoXY(tx, ty)
            ctx.fillStyle = '#88786488'
            ctx.beginPath()
            ctx.arc(px + TW * 0.2, py + TH * 1.4, 1.5, 0, Math.PI * 2)
            ctx.fill()
          }

          // ── Building block ───────────────────────────────────
          const bld = BUILDING_MAP.get(`${tx},${ty}`)
          if (bld) {
            const z = ZONES[bld.zoneId]
            drawIsoBlock(ctx, tx, ty, bld.h, z.roof, z.wall, dk(z.wall, 25))
          }

          // ── Tree ─────────────────────────────────────────────
          if (TREE_SET.has(`${tx},${ty}`)) {
            const v = (tx * 3 + ty * 7) % 5
            drawTree(ctx, tx, ty, frame, v)
          }
        }
      }

      // ── Zone labels (after tiles, before agents) ──────────────
      if (frame % 2 === 0) {  // only update every other frame
        for (const zId of Object.keys(ZONES) as ZoneId[]) {
          drawZoneLabel(ctx, zId, frame)
        }
      }

      // ── Update & draw agents ──────────────────────────────────
      // Update walk state
      const walks = stateRef.current
      for (const w of walks) {
        const dx = w.targetTx - w.tx
        const dy = w.targetTy - w.ty
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 0.3) {
          w.moving = false
          // Arrived — wait, then pick new target
          if (frame % 180 === (walks.indexOf(w) * 12) % 180) {
            const t = pickTarget(w.team)
            w.targetTx = t.tx; w.targetTy = t.ty
          }
        } else {
          w.moving = true
          // Larger-axis priority (CodeMap moveTowardsTarget)
          const step = SPEED / 60
          if (Math.abs(dx) > Math.abs(dy)) {
            const move = Math.sign(dx) * Math.min(step, Math.abs(dx))
            w.tx += move
            w.dir = move > 0 ? 0 : 1
          } else {
            const move = Math.sign(dy) * Math.min(step, Math.abs(dy))
            w.ty += move
            w.dir = move > 0 ? 3 : 2
          }
        }
        w.bubbleTimer = Math.max(0, w.bubbleTimer - 1)
        if (w.bubbleTimer === 0) {
          w.bubbleTimer = 300 + Math.floor(Math.random() * 300)
        }
      }

      // Sort agents by screen depth (back to front)
      const sorted = [...walks].sort((a, b) => (a.tx + a.ty) - (b.tx + b.ty))

      // Draw agents
      for (const w of sorted) {
        const [sx, sy] = isoXY(w.tx, w.ty)
        const agentDef = agents.find(a => a.id === w.id)
        const color = AGENT_COLORS[w.id] ?? '#888'
        const isActive = agentDef?.status === 'working' || agentDef?.status === 'thinking'

        // Glow for active agents
        if (isActive) {
          ctx.save()
          ctx.shadowColor = color
          ctx.shadowBlur = 14
          drawAgent(ctx, sx, sy + TH, color, frame, w.moving, w.dir)
          ctx.restore()
        } else {
          drawAgent(ctx, sx, sy + TH, color, frame, w.moving, w.dir)
        }

        // Status indicator dot
        ctx.fillStyle = isActive ? color : '#444'
        ctx.beginPath()
        ctx.arc(sx + 8, sy + TH - 26, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw speech bubbles (on top of everything)
      for (const w of sorted) {
        const agentDef = agents.find(a => a.id === w.id)
        if (!agentDef) continue
        const color = AGENT_COLORS[w.id] ?? '#888'
        const isActive = agentDef.status === 'working' || agentDef.status === 'thinking'
        const showBubble = isActive || w.bubbleTimer > 240

        if (!showBubble) continue

        const [sx, sy] = isoXY(w.tx, w.ty)
        // Get latest signal for this agent
        const sig = signals.find(s => s.agentId === w.id)
        let bubbleText = agentDef.name
        if (isActive && sig) {
          bubbleText = sig.message.length > 24 ? sig.message.slice(0, 23) + '…' : sig.message
        } else if (agentDef.status === 'thinking') {
          bubbleText = `${agentDef.name}: thinking…`
        } else {
          bubbleText = agentDef.role
        }
        drawSpeechBubble(ctx, sx, sy + TH, bubbleText, color, isActive)
      }

      // ── Ambient fireflies / particles ─────────────────────────
      ctx.save(); ctx.globalAlpha = 0.6
      for (let i = 0; i < 12; i++) {
        const t = (frame * 0.008 + i * 0.52) % 1
        const px = 200 + i * 90 + Math.sin(frame * 0.01 + i) * 20
        const py = 300 + Math.sin(frame * 0.015 + i * 1.3) * 60
        const alpha = Math.sin(frame * 0.05 + i * 2.1) * 0.5 + 0.5
        ctx.globalAlpha = alpha * 0.5
        ctx.fillStyle = ['#ffd700', '#90ee90', '#87ceeb', '#ffb6c1'][i % 4]
        ctx.beginPath()
        ctx.arc(px, py, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => cancelAnimationFrame(raf)
  }, [agents, signals])

  const activeCount = agents.filter(a => a.status === 'working' || a.status === 'thinking').length

  return (
    <div className="min-h-screen bg-[#0a0c14] flex flex-col">
      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#0a0c14]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4">
          <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">← Dashboard</Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-yellow-400 flex items-center justify-center text-black font-black text-xs">⬡</div>
            <span className="text-white font-black text-sm tracking-tight">THE HIVE</span>
            <span className="text-white/30 text-xs">/ Agent Society</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[10px] text-yellow-400/70 font-mono">
              {activeCount} agents working · {agents.length} total
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-400/40 bg-red-400/10">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-red-400 text-[10px] font-bold">LIVE</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Canvas */}
      <div className="flex-1 flex flex-col items-center justify-start pt-2 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="max-w-full"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Zone legend */}
        <div className="flex flex-wrap gap-2 justify-center mt-3 mb-4 px-4">
          {(Object.entries(ZONES) as [ZoneId, typeof ZONES[ZoneId]][]).map(([id, z]) => {
            const count = TEAM_AGENTS[id]?.length ?? 0
            const active = agents.filter(a =>
              TEAM_AGENTS[id]?.includes(a.id) &&
              (a.status === 'working' || a.status === 'thinking')
            ).length
            return (
              <div key={id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/8">
                <div className="w-2 h-2 rounded-sm" style={{ background: z.accent }} />
                <span className="text-[10px] font-semibold" style={{ color: z.accent }}>{z.label}</span>
                <span className="text-[9px] text-white/30">
                  {active > 0 ? `${active}/${count} active` : `${count} agents`}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

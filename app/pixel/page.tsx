'use client'

/**
 * /pixel — 3-Floor Isometric Building (Dollhouse Cutaway)
 *
 * Architecture: 3-story building rendered as a dollhouse cutaway so all
 * floors are visible simultaneously. Uses painter's algorithm per floor.
 *
 * Floor 0 (Ground):  Content Studio | Dev Workshop | Research Lab
 * Floor 1 (2nd):     Business Hub   | Growth Garden | Intel Den
 * Floor 2 (Rooftop): Hive HQ (open-air, hologram center)
 *
 * iso(tx, ty, tz) where tz = floor offset in tiles (0 / 4 / 8)
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
export const dynamic = "force-dynamic";

// ── Canvas ────────────────────────────────────────────────────────────
const CW = 1400
const CH = 900
const TW = 24      // iso tile half-width
const TH = 12      // iso tile half-height
const OX = 700     // screen origin x
const OY = 500     // screen origin y (lower to show all 3 floors)

// Floor height offsets in tiles
const FLOOR_TZ: Record<number, number> = { 0: 0, 1: 4, 2: 8 }

// Convert tile (tx, ty, tz) → screen (sx, sy)
function iso(tx: number, ty: number, tz = 0): [number, number] {
  return [OX + (tx - ty) * TW, OY + (tx + ty) * TH - tz * TH * 2]
}

// ── Room definitions ──────────────────────────────────────────────────
interface Room {
  x: number; y: number   // top-left tile (within floor's local grid)
  w: number; h: number   // size in tiles
  floor: number          // 0, 1, or 2
  label: string
  wall: string
  floorA: string
  floorB: string
  accent: string
  trim: string
  dark: boolean
}

// Each floor's rooms use local coordinates (x=0..16, y=0..6)
// All rooms are placed on a 17-tile-wide grid (3 rooms of w=5, corridors at x=5,x=11)
const ROOMS: Record<string, Room> = {
  // Floor 0 — Ground
  content: { x: 0, y: 0, w: 5, h: 5, floor: 0, label: 'Content Studio', wall: '#EDE0D4', floorA: '#C8A87A', floorB: '#D4B48A', accent: '#EC4899', trim: '#D8C8B8', dark: false },
  dev: { x: 6, y: 0, w: 5, h: 5, floor: 0, label: 'Dev Workshop', wall: '#22222E', floorA: '#303040', floorB: '#282838', accent: '#FACC15', trim: '#1A1A28', dark: true },
  research: { x: 12, y: 0, w: 5, h: 5, floor: 0, label: 'Research Lab', wall: '#D8EDD8', floorA: '#90C880', floorB: '#A0D890', accent: '#22C55E', trim: '#C8DCC8', dark: false },
  // Floor 1 — 2nd Floor
  business: { x: 0, y: 0, w: 5, h: 5, floor: 1, label: 'Business Hub', wall: '#EDE0D0', floorA: '#C87848', floorB: '#D88858', accent: '#F97316', trim: '#DCCFC0', dark: false },
  growth: { x: 6, y: 0, w: 5, h: 5, floor: 1, label: 'Growth Garden', wall: '#D0EACA', floorA: '#80C070', floorB: '#90D080', accent: '#F43F5E', trim: '#C0DCBA', dark: false },
  intel: { x: 12, y: 0, w: 5, h: 5, floor: 1, label: 'Intel Den', wall: '#101828', floorA: '#182030', floorB: '#101828', accent: '#94A3B8', trim: '#080C14', dark: true },
  // Floor 2 — Rooftop HQ
  ops: { x: 3, y: 0, w: 11, h: 5, floor: 2, label: 'Hive HQ', wall: '#181828', floorA: '#4848A0', floorB: '#404098', accent: '#6366F1', trim: '#101020', dark: true },
}
type RoomId = keyof typeof ROOMS

// ── Agents ────────────────────────────────────────────────────────────
const TEAM_AGENTS: Record<RoomId, string[]> = {
  content: ['pixel', 'quill', 'buzz', 'canvas', 'radar', 'showcase'],
  dev: ['minion', 'lint', 'xalt', 'probe', 'spark', 'flux', 'cipher'],
  research: ['scout', 'sage', 'nexus'],
  business: ['forge', 'ledger', 'hunter', 'aide'],
  growth: ['pulse', 'orbit', 'vibe', 'reel', 'rank'],
  intel: ['phantom', 'echo', 'rival', 'oracle', 'herald'],
  ops: ['hivemind', 'sentinel', 'tempo'],
}
const AC: Record<string, string> = {
  pixel: '#ec4899', quill: '#3b82f6', buzz: '#f59e0b', canvas: '#06b6d4', radar: '#84cc16', showcase: '#f472b6',
  minion: '#facc15', lint: '#ef4444', xalt: '#f97316', probe: '#8b5cf6', spark: '#fbbf24', flux: '#06d6a0',
  cipher: '#34d399',
  scout: '#22c55e', sage: '#a855f7', nexus: '#14b8a6',
  forge: '#f97316', ledger: '#10b981', hunter: '#e879f9', aide: '#93c5fd',
  hivemind: '#e2e8f0', sentinel: '#6366f1', tempo: '#38bdf8',
  pulse: '#f43f5e', orbit: '#0ea5e9', vibe: '#a78bfa', reel: '#fb923c', rank: '#4ade80',
  phantom: '#94a3b8', echo: '#22d3ee', rival: '#f87171', oracle: '#c084fc', herald: '#fbbf24',
}

// Agent color index (for unique hair/skin per character)
const AGENT_COLOR_IDX: Record<string, number> = {}
let _cidx = 0
for (const ids of Object.values(TEAM_AGENTS)) {
  for (const id of ids) { AGENT_COLOR_IDX[id] = _cidx++ }
}

// ── Color helpers ──────────────────────────────────────────────────────
const dk = (h: string, a: number) => {
  const r = Math.max(0, parseInt(h.slice(1, 3), 16) - a), g = Math.max(0, parseInt(h.slice(3, 5), 16) - a), b = Math.max(0, parseInt(h.slice(5, 7), 16) - a)
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}
const lt = (h: string, a: number) => {
  const r = Math.min(255, parseInt(h.slice(1, 3), 16) + a), g = Math.min(255, parseInt(h.slice(3, 5), 16) + a), b = Math.min(255, parseInt(h.slice(5, 7), 16) + a)
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

// ── Draw primitives ────────────────────────────────────────────────────

// Flat iso diamond tile (with tz floor offset)
function dTile(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TW, sy + TH)
  ctx.lineTo(sx, sy + TH * 2)
  ctx.lineTo(sx - TW, sy + TH)
  ctx.closePath()
  ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 0.4; ctx.stroke()
}

// Iso block (left+right+top faces), at tz floor height
function dBlock(ctx: CanvasRenderingContext2D, tx: number, ty: number, h: number,
  top: string, left: string, right: string, tz = 0, outline = 'rgba(0,0,0,0.3)') {
  const [sx, sy] = iso(tx, ty, tz)
  const H = h * TH * 2
  // Left face
  ctx.beginPath()
  ctx.moveTo(sx - TW, sy + TH)
  ctx.lineTo(sx, sy + TH * 2)
  ctx.lineTo(sx, sy + TH * 2 - H)
  ctx.lineTo(sx - TW, sy + TH - H)
  ctx.closePath(); ctx.fillStyle = left; ctx.fill()
  ctx.strokeStyle = outline; ctx.lineWidth = 0.5; ctx.stroke()
  // Right face
  ctx.beginPath()
  ctx.moveTo(sx + TW, sy + TH)
  ctx.lineTo(sx, sy + TH * 2)
  ctx.lineTo(sx, sy + TH * 2 - H)
  ctx.lineTo(sx + TW, sy + TH - H)
  ctx.closePath(); ctx.fillStyle = right; ctx.fill()
  ctx.strokeStyle = outline; ctx.lineWidth = 0.5; ctx.stroke()
  // Top face
  ctx.beginPath()
  ctx.moveTo(sx, sy - H)
  ctx.lineTo(sx + TW, sy + TH - H)
  ctx.lineTo(sx, sy + TH * 2 - H)
  ctx.lineTo(sx - TW, sy + TH - H)
  ctx.closePath(); ctx.fillStyle = top; ctx.fill()
  ctx.strokeStyle = outline; ctx.lineWidth = 0.3; ctx.stroke()
}

// Floor tile with wood-plank grain
function dFloor(ctx: CanvasRenderingContext2D, tx: number, ty: number, colA: string, colB: string, tz = 0) {
  const col = (tx + ty) % 2 === 0 ? colA : colB
  dTile(ctx, tx, ty, col, tz)
  const [sx, sy] = iso(tx, ty, tz)
  ctx.strokeStyle = dk(col, 15) + '88'; ctx.lineWidth = 0.5
  for (let i = 1; i < 3; i++) {
    const t = i / 3
    ctx.beginPath()
    ctx.moveTo(sx - TW + TW * t, sy + TH * t)
    ctx.lineTo(sx + TW * t, sy + TH * 2 * t)
    ctx.stroke()
  }
}

// Wall block with optional window, at tz floor height
function dWall(ctx: CanvasRenderingContext2D, tx: number, ty: number,
  wall: string, trim: string, face: 'left' | 'right', hasWin = false, frame = 0, tz = 0) {
  const H = 3
  const [sx, sy] = iso(tx, ty, tz)
  const hPx = H * TH * 2
  const wCol = face === 'left' ? dk(wall, 10) : lt(wall, 8)
  const wColD = face === 'left' ? dk(wall, 25) : wall

  if (face === 'left') {
    ctx.beginPath()
    ctx.moveTo(sx - TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 - hPx)
    ctx.lineTo(sx - TW, sy + TH - hPx)
    ctx.closePath(); ctx.fillStyle = wCol; ctx.fill()
    // Baseboard
    ctx.beginPath()
    ctx.moveTo(sx - TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 - 5)
    ctx.lineTo(sx - TW, sy + TH - 5)
    ctx.closePath(); ctx.fillStyle = trim; ctx.fill()
    // Crown molding
    ctx.beginPath()
    ctx.moveTo(sx - TW, sy + TH - hPx)
    ctx.lineTo(sx, sy + TH * 2 - hPx)
    ctx.lineTo(sx, sy + TH * 2 - hPx + 4)
    ctx.lineTo(sx - TW, sy + TH - hPx + 4)
    ctx.closePath(); ctx.fillStyle = lt(trim, 20); ctx.fill()
    if (hasWin) {
      const wy = sy + TH * 2 - hPx * 0.65
      const winH = hPx * 0.3
      const shimmer = 0.7 + Math.sin(frame * 0.03) * 0.1
      ctx.fillStyle = `rgba(140,200,255,${shimmer})`
      ctx.beginPath()
      ctx.moveTo(sx - TW * 0.8, wy)
      ctx.lineTo(sx - TW * 0.2, wy + TH * 0.6)
      ctx.lineTo(sx - TW * 0.2, wy + TH * 0.6 + winH)
      ctx.lineTo(sx - TW * 0.8, wy + winH)
      ctx.closePath(); ctx.fill()
      ctx.strokeStyle = lt(trim, 10); ctx.lineWidth = 1; ctx.stroke()
    }
  } else {
    ctx.beginPath()
    ctx.moveTo(sx + TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 - hPx)
    ctx.lineTo(sx + TW, sy + TH - hPx)
    ctx.closePath(); ctx.fillStyle = wColD; ctx.fill()
    // Baseboard
    ctx.beginPath()
    ctx.moveTo(sx + TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 - 5)
    ctx.lineTo(sx + TW, sy + TH - 5)
    ctx.closePath(); ctx.fillStyle = dk(trim, 8); ctx.fill()
    // Crown molding
    ctx.beginPath()
    ctx.moveTo(sx + TW, sy + TH - hPx)
    ctx.lineTo(sx, sy + TH * 2 - hPx)
    ctx.lineTo(sx, sy + TH * 2 - hPx + 4)
    ctx.lineTo(sx + TW, sy + TH - hPx + 4)
    ctx.closePath(); ctx.fillStyle = lt(dk(trim, 8), 15); ctx.fill()
    if (hasWin) {
      const wy = sy + TH * 2 - hPx * 0.65
      const winH = hPx * 0.3
      const shimmer = 0.65 + Math.sin(frame * 0.03 + 1) * 0.1
      ctx.fillStyle = `rgba(140,200,255,${shimmer})`
      ctx.beginPath()
      ctx.moveTo(sx + TW * 0.2, wy)
      ctx.lineTo(sx + TW * 0.8, wy - TH * 0.6)
      ctx.lineTo(sx + TW * 0.8, wy - TH * 0.6 + winH)
      ctx.lineTo(sx + TW * 0.2, wy + winH)
      ctx.closePath(); ctx.fill()
      ctx.strokeStyle = lt(dk(trim, 8), 10); ctx.lineWidth = 1; ctx.stroke()
    }
  }
  dBlock(ctx, tx, ty, H, lt(wall, 30), lt(wCol, 0), wColD, tz)
}

// ── Floor slab between levels ─────────────────────────────────────────
// Draws a thick concrete platform edge (parallelogram) at the base of a floor
function dFloorSlab(ctx: CanvasRenderingContext2D, floorTz: number) {
  // The slab spans the full building width (x: 0..16, y: 0..5)
  const slabColor = '#2A2A3A'
  const slabEdgeL = '#1E1E2E'
  const slabEdgeR = '#242434'
  const slabH = 1.2 // slab thickness in tiles

  // Draw the top surface of the slab for each tile in the building footprint
  for (let tx = 0; tx <= 16; tx++) {
    for (let ty = 0; ty <= 5; ty++) {
      const col = (tx + ty) % 2 === 0 ? slabColor : '#28283A'
      dTile(ctx, tx, ty, col, floorTz)
    }
  }

  // Draw front-left edge (along tx=0 edge, varying ty)
  for (let ty = 0; ty <= 5; ty++) {
    const [sx, sy] = iso(0, ty, floorTz)
    const H = slabH * TH * 2
    ctx.beginPath()
    ctx.moveTo(sx - TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 + H)
    ctx.lineTo(sx - TW, sy + TH + H)
    ctx.closePath()
    ctx.fillStyle = slabEdgeL; ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.5; ctx.stroke()
  }

  // Draw front-right edge (along ty=5 edge, varying tx)
  for (let tx = 0; tx <= 16; tx++) {
    const [sx, sy] = iso(tx, 5, floorTz)
    const H = slabH * TH * 2
    ctx.beginPath()
    ctx.moveTo(sx + TW, sy + TH)
    ctx.lineTo(sx, sy + TH * 2)
    ctx.lineTo(sx, sy + TH * 2 + H)
    ctx.lineTo(sx + TW, sy + TH + H)
    ctx.closePath()
    ctx.fillStyle = slabEdgeR; ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.5; ctx.stroke()
  }
}

// ── Staircase between floors ───────────────────────────────────────────
// Draws 4 stepped iso blocks from fromTz to toTz at given corridor tile position
function dStair(ctx: CanvasRenderingContext2D, tx: number, ty: number, fromTz: number, toTz: number) {
  const steps = 4
  const stepColor = '#3A3A4A'
  const stepLeft = '#2E2E3E'
  const stepRight = '#323242'
  for (let i = 0; i < steps; i++) {
    const stepTz = fromTz + (i / steps) * (toTz - fromTz)
    const stx = tx
    const sty = ty + (steps - 1 - i) * 0.25
    dBlock(ctx, stx, sty, 0.5, stepColor, stepLeft, stepRight, stepTz)
  }
  // Handrail posts
  const [sx, sy] = iso(tx, ty, fromTz + (toTz - fromTz) * 0.5)
  ctx.strokeStyle = '#5A5A6A'; ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(sx - TW * 0.3, sy - 8)
  ctx.lineTo(sx - TW * 0.3, sy - 22)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(sx + TW * 0.3, sy + TH - 8)
  ctx.lineTo(sx + TW * 0.3, sy + TH - 22)
  ctx.stroke()
  // Rail
  ctx.beginPath()
  ctx.moveTo(sx - TW * 0.3, sy - 22)
  ctx.lineTo(sx + TW * 0.3, sy + TH - 22)
  ctx.stroke()
}

// ── Real 4D Tesseract (Hypercube) Hologram ────────────────────────────
// Math from Crispher/4D (github.com/Crispher/4D):
// 4D perspective projection: scale = focalLength / dot(relPos, viewDir)
// then project onto 3 remaining basis axes to get 3D, then iso 2D
//
// A tesseract has 16 vertices: all combinations of (±1, ±1, ±1, ±1)
// and 32 edges connecting vertices that differ in exactly 1 coordinate.

// Rotate a 4D point in the XW plane (mixes x and w — the "4D" rotation)
function rot4XW(v: [number, number, number, number], a: number): [number, number, number, number] {
  const c = Math.cos(a), s = Math.sin(a)
  return [c * v[0] - s * v[3], v[1], v[2], s * v[0] + c * v[3]]
}
// Rotate in the YZ plane (standard 3D-visible rotation)
function rot4YZ(v: [number, number, number, number], a: number): [number, number, number, number] {
  const c = Math.cos(a), s = Math.sin(a)
  return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2], v[3]]
}
// Rotate in the ZW plane (Clifford double rotation component)
function rot4ZW(v: [number, number, number, number], a: number): [number, number, number, number] {
  const c = Math.cos(a), s = Math.sin(a)
  return [v[0], v[1], c * v[2] - s * v[3], s * v[2] + c * v[3]]
}

// 4D → 2D perspective projection (iso-aware)
// Camera at (0,0,0,3.5), focal length 2.5
// Projects 4D point → 3D by perspective divide on w-axis
// Then maps 3D → iso screen coords
function project4D(v4: [number, number, number, number], cx: number, cy: number, scale: number): [number, number] {
  const focalLen = 2.5
  const camW = 3.5
  const wDist = camW - v4[3]
  const perspScale = focalLen / Math.max(wDist, 0.5)
  // 3D coords after 4D perspective
  const x3 = v4[0] * perspScale
  const y3 = v4[1] * perspScale
  const z3 = v4[2] * perspScale
  // 3D → iso 2D (x3=left/right, z3=depth, y3=up)
  const screenX = cx + (x3 - z3) * scale * 0.7
  const screenY = cy + (x3 + z3) * scale * 0.35 - y3 * scale * 0.9
  return [screenX, screenY]
}

function dHologram(ctx: CanvasRenderingContext2D, tx: number, ty: number, tz: number, frame: number) {
  const [sx, sy] = iso(tx, ty, tz)
  const cx = sx
  const cy = sy + TH - 18
  const scale = 18  // pixels per unit
  const alpha = 0.55 + Math.sin(frame * 0.035) * 0.2

  // Base glow on floor
  const grd = ctx.createRadialGradient(cx, cy + 22, 0, cx, cy + 22, 40)
  grd.addColorStop(0, `rgba(99,102,241,0.3)`)
  grd.addColorStop(1, 'transparent')
  ctx.fillStyle = grd
  ctx.beginPath(); ctx.ellipse(cx, cy + 22, 40, 16, 0, 0, Math.PI * 2); ctx.fill()

  // Vertical light beam
  const beamAlpha = 0.12 + Math.sin(frame * 0.05) * 0.06
  const beamGrd = ctx.createLinearGradient(cx, cy - 55, cx, cy + 30)
  beamGrd.addColorStop(0, 'transparent')
  beamGrd.addColorStop(0.3, `rgba(99,102,241,${beamAlpha})`)
  beamGrd.addColorStop(0.7, `rgba(139,92,246,${beamAlpha})`)
  beamGrd.addColorStop(1, 'transparent')
  ctx.fillStyle = beamGrd
  ctx.beginPath(); ctx.ellipse(cx, cy - 12, 7, 42, 0, 0, Math.PI * 2); ctx.fill()

  // ── Tesseract: 16 vertices, all (±1, ±1, ±1, ±1) ──
  const verts4D: [number, number, number, number][] = []
  for (let x = -1; x <= 1; x += 2)
    for (let y = -1; y <= 1; y += 2)
      for (let z = -1; z <= 1; z += 2)
        for (let w = -1; w <= 1; w += 2)
          verts4D.push([x, y, z, w])

  // 32 edges: pairs that differ in exactly 1 coordinate
  const edges: [number, number][] = []
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const diffs = verts4D[i].filter((c, k) => c !== verts4D[j][k]).length
      if (diffs === 1) edges.push([i, j])
    }
  }

  // Dual rotation: XW (the pure 4D rotation) + YZ (standard 3D)
  // Clifford-style double rotation: different speeds on each plane
  const tXW = frame * 0.018   // 4D rotation speed
  const tYZ = frame * 0.011   // 3D rotation speed
  const tZW = frame * 0.007   // second 4D plane

  // Project all vertices
  const projected: [number, number][] = verts4D.map(v => {
    let r = rot4XW(v, tXW)
    r = rot4YZ(r, tYZ)
    r = rot4ZW(r, tZW)
    return project4D(r, cx, cy - 10, scale)
  })

  // Draw edges — color by w-coordinate depth (inner cube vs outer)
  // Inner cube (w=-1 originally) → indigo, outer cube (w=+1) → cyan
  for (const [i, j] of edges) {
    const wAvg = (verts4D[i][3] + verts4D[j][3]) / 2
    const isInner = wAvg < 0
    const edgeAlpha = alpha * (isInner ? 0.6 : 0.95)
    const r1 = isInner ? 56 : 99
    const g1 = isInner ? 189 : 102
    const b1 = isInner ? 248 : 241

    const [ax, ay] = projected[i]
    const [bx, by] = projected[j]

    // Distance-based line weight (edges closer to viewer are thicker)
    const rotI = rot4ZW(rot4YZ(rot4XW(verts4D[i], tXW), tYZ), tZW)
    const wDist = Math.abs(3.5 - rotI[3])
    const lw = Math.min(1.8, 2.5 / wDist)

    ctx.strokeStyle = `rgba(${r1},${g1},${b1},${edgeAlpha})`
    ctx.lineWidth = lw
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke()
  }

  // Vertex dots at projected positions
  for (let i = 0; i < 16; i++) {
    const [px2, py2] = projected[i]
    const wOrig = verts4D[i][3]
    const dotR = wOrig > 0 ? 2.2 : 1.4
    const dotAlpha = alpha * (wOrig > 0 ? 0.9 : 0.5)
    ctx.fillStyle = wOrig > 0
      ? `rgba(56,189,248,${dotAlpha})`
      : `rgba(139,92,246,${dotAlpha})`
    ctx.beginPath(); ctx.arc(px2, py2, dotR, 0, Math.PI * 2); ctx.fill()
  }

  // Center pulsing orb
  const orbR = 3.5 + Math.sin(frame * 0.09) * 1.2
  const orbGrd = ctx.createRadialGradient(cx, cy - 10, 0, cx, cy - 10, orbR * 2)
  orbGrd.addColorStop(0, `rgba(255,255,255,${0.95 * alpha})`)
  orbGrd.addColorStop(0.4, `rgba(139,92,246,${0.8 * alpha})`)
  orbGrd.addColorStop(1, 'transparent')
  ctx.fillStyle = orbGrd
  ctx.beginPath(); ctx.arc(cx, cy - 10, orbR * 2, 0, Math.PI * 2); ctx.fill()

  // Label
  ctx.font = 'bold 7px monospace'
  ctx.fillStyle = `rgba(99,102,241,${alpha * 0.8})`
  ctx.textAlign = 'center'
  ctx.fillText('4D TESSERACT', cx, cy + 34)

  // Floating orbit rings
  for (let r = 0; r < 2; r++) {
    const ringT = frame * 0.012 * (r === 0 ? 1 : -1.4) + r * Math.PI * 0.7
    const ringR = 18 + r * 11
    const ringAlpha = 0.18 + Math.sin(frame * 0.04 + r) * 0.07
    ctx.strokeStyle = `rgba(99,102,241,${ringAlpha})`
    ctx.lineWidth = 0.6
    ctx.save(); ctx.translate(cx, cy - 5); ctx.scale(1, 0.32); ctx.rotate(ringT)
    ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke()
    ctx.restore()
  }
}

// ── Ceiling light ──────────────────────────────────────────────────────
function dCeilingLight(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, frame: number, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const lY = sy + TH
  const grd = ctx.createRadialGradient(sx, lY, 0, sx, lY, 28)
  grd.addColorStop(0, col + '22')
  grd.addColorStop(1, 'transparent')
  ctx.fillStyle = grd
  ctx.beginPath(); ctx.ellipse(sx, lY + 10, 28, 14, 0, 0, Math.PI * 2); ctx.fill()
}

// ── Furniture drawing ──────────────────────────────────────────────────

function dDesk(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const h = TH * 1.2
  const DW = TW * 0.8, DH = TH * 0.8
  ctx.beginPath()
  ctx.moveTo(sx, sy + TH * 0.4)
  ctx.lineTo(sx + DW, sy + TH * 0.4 + DH)
  ctx.lineTo(sx, sy + TH * 0.4 + DH * 2)
  ctx.lineTo(sx - DW, sy + TH * 0.4 + DH)
  ctx.closePath(); ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.6; ctx.stroke()
  ctx.fillStyle = dk(col, 30)
  ctx.fillRect(sx - DW + 2, sy + TH * 0.4 + DH * 2 - 1, 4, h)
  ctx.fillRect(sx + DW - 6, sy + TH * 0.4 + DH - 1, 4, h)
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.beginPath()
  ctx.moveTo(sx - DW + 4, sy + TH * 0.4 + DH * 2 + h - 2)
  ctx.lineTo(sx + DW - 3, sy + TH * 0.4 + DH + h - 2)
  ctx.lineTo(sx + DW - 3, sy + TH * 0.4 + DH)
  ctx.lineTo(sx - DW + 4, sy + TH * 0.4 + DH * 2)
  ctx.closePath(); ctx.fill()
}

function dMonitor(ctx: CanvasRenderingContext2D, tx: number, ty: number,
  on: boolean, frame: number, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const bY = sy + TH * 0.4 + TH * 0.8
  const mH = 18, mW = 14
  const mX = sx - 2
  const mY = bY - mH - TH * 1.2
  ctx.fillStyle = '#333338'
  ctx.fillRect(mX + mW / 2 - 2, mY + mH, 4, 8)
  ctx.fillRect(mX + mW / 2 - 5, mY + mH + 8, 10, 3)
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath(); ctx.roundRect(mX, mY, mW, mH, 2); ctx.fill()
  if (on) {
    const glow = 0.7 + Math.sin(frame * 0.05) * 0.15
    ctx.fillStyle = `rgba(60,${Math.floor(120 + Math.sin(frame * 0.03) * 20)},200,${glow})`
    ctx.beginPath(); ctx.roundRect(mX + 2, mY + 2, mW - 4, mH - 4, 1); ctx.fill()
    const scanY = mY + 2 + ((frame * 0.8) % (mH - 4))
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(mX + 2, scanY, mW - 4, 2)
    ctx.fillStyle = '#00ff88'
    ctx.beginPath(); ctx.arc(mX + mW - 3, mY + mH - 3, 1.5, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = '#111118'
    ctx.beginPath(); ctx.roundRect(mX + 2, mY + 2, mW - 4, mH - 4, 1); ctx.fill()
  }
}

function dChair(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const cY = sy + TH * 1.6
  ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(sx, cY + 6)
    ctx.lineTo(sx + Math.cos(a) * 7, cY + 6 + Math.sin(a) * 3)
    ctx.stroke()
  }
  ctx.fillStyle = '#555'; ctx.fillRect(sx - 2, cY - 2, 4, 10)
  ctx.fillStyle = col
  ctx.beginPath(); ctx.ellipse(sx, cY - 4, 8, 5, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.5; ctx.stroke()
  ctx.fillStyle = col
  ctx.beginPath(); ctx.roundRect(sx - 6, cY - 18, 12, 12, 3); ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.5; ctx.stroke()
  ctx.fillStyle = dk(col, 30)
  ctx.fillRect(sx - 8, cY - 12, 2, 8)
  ctx.fillRect(sx + 6, cY - 12, 2, 8)
}

function dWhiteboard(ctx: CanvasRenderingContext2D, sx: number, sy: number, col: string, frame: number) {
  const w = 28, h = 16
  const bx = sx - w / 2, by = sy - h - 2
  ctx.fillStyle = '#F0F0EE'
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 2); ctx.fill()
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke()
  ctx.strokeStyle = '#33333388'; ctx.lineWidth = 0.8
  for (let i = 0; i < 3; i++) {
    const lx = bx + 3 + (i * 7)
    ctx.beginPath(); ctx.moveTo(lx, by + 4); ctx.lineTo(lx + 5 + i * 2, by + 4); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(lx, by + 8); ctx.lineTo(lx + 4, by + 8); ctx.stroke()
  }
  ctx.fillStyle = '#DDD'; ctx.fillRect(bx + 2, by + h, w - 4, 3)
  ctx.fillStyle = col; ctx.fillRect(bx + 4, by + h, 3, 3)
  ctx.fillStyle = '#e879f9'; ctx.fillRect(bx + 9, by + h, 3, 3)
  void frame // suppress unused warning
}

function dPlant(ctx: CanvasRenderingContext2D, tx: number, ty: number, size: number, frame: number, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const bx = sx, by = sy + TH * 1.5
  const sway = Math.sin(frame * 0.02) * 1.5
  ctx.fillStyle = '#B86A30'
  ctx.beginPath()
  ctx.moveTo(bx - size * 0.5, by)
  ctx.lineTo(bx + size * 0.5, by)
  ctx.lineTo(bx + size * 0.4, by + size * 0.7)
  ctx.lineTo(bx - size * 0.4, by + size * 0.7)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = dk('#B86A30', 20); ctx.lineWidth = 0.5; ctx.stroke()
  ctx.fillStyle = '#3A2010'
  ctx.beginPath(); ctx.ellipse(bx, by, size * 0.5, size * 0.2, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#4A8020'; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + sway * 0.3, by - size); ctx.stroke()
  const leafColors = ['#2A8A30', '#3AAA40', '#4ABB50']
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.ellipse(bx + sway * (0.3 + i * 0.1), by - size - i * size * 0.3,
      size * (0.8 - i * 0.15), size * (0.5 - i * 0.1), 0, 0, Math.PI * 2)
    ctx.fillStyle = leafColors[i]; ctx.fill()
  }
}

function dServer(ctx: CanvasRenderingContext2D, tx: number, ty: number, frame: number, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  dBlock(ctx, tx, ty, 2, '#1a1a24', '#252530', '#1e1e2a', tz)
  const lx = sx - TW * 0.8
  const ly = sy + TH - 15
  const leds = ['#00ff44', '#0088ff', '#ff4400', '#00ff44', '#0088ff']
  leds.forEach((c, i) => {
    const blink = (frame + i * 20) % 60 < 35
    ctx.fillStyle = blink ? c : dk(c, 60)
    ctx.beginPath(); ctx.arc(lx + i * 5, ly, 1.5, 0, Math.PI * 2); ctx.fill()
  })
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#333344'; ctx.fillRect(lx, ly + 4 + i * 5, 18, 3)
    ctx.fillStyle = '#2a2a38'; ctx.fillRect(lx + 1, ly + 5 + i * 5, 16, 1)
  }
}

function dCoffee(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  ctx.fillStyle = '#303038'
  ctx.beginPath(); ctx.roundRect(sx - 7, sy - 18, 14, 18, 2); ctx.fill()
  ctx.fillStyle = '#00aa66'
  ctx.beginPath(); ctx.roundRect(sx - 4, sy - 16, 8, 5, 1); ctx.fill()
  ctx.fillStyle = '#EEE'
  ctx.beginPath(); ctx.roundRect(sx - 3, sy - 3, 6, 3, 1); ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.quadraticCurveTo(sx + 3, sy - 9, sx, sy - 13); ctx.stroke()
}

function dTable(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, tz = 0) {
  const [sx, sy] = iso(tx, ty, tz)
  const TW2 = TW * 1.6, TH2 = TH * 1.6
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TW2, sy + TH2)
  ctx.lineTo(sx, sy + TH2 * 2)
  ctx.lineTo(sx - TW2, sy + TH2)
  ctx.closePath()
  ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = dk(col, 25); ctx.lineWidth = 0.8; ctx.stroke()
  ctx.fillStyle = '#F0E8D8'
  ctx.beginPath(); ctx.roundRect(sx - 8, sy + TH2 - 4, 16, 10, 1); ctx.fill()
  ctx.fillStyle = dk(col, 40)
  ctx.fillRect(sx - TW2 + 3, sy + TH2 * 2, 4, 6)
  ctx.fillRect(sx + TW2 - 7, sy + TH2, 4, 6)
}

function dShelf(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  const sw = 22, sh = 20
  const bx = sx - sw / 2, by = sy - sh - 2
  ctx.fillStyle = '#B89060'
  ctx.beginPath(); ctx.roundRect(bx, by, sw, sh, 1); ctx.fill()
  ctx.strokeStyle = dk('#B89060', 20); ctx.lineWidth = 0.6; ctx.stroke()
  const bookColors = ['#E84040', '#4080E8', '#40C060', '#C0A020', '#8040C0', '#E06020']
  const bw = 3
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = bookColors[i]
    ctx.fillRect(bx + 2 + i * (bw + 1), by + 3, bw, sh - 6)
  }
  ctx.fillStyle = '#C8A070'; ctx.fillRect(bx, by + sh / 2, sw, 2)
}

function dSurveillance(ctx: CanvasRenderingContext2D, sx: number, sy: number, frame: number) {
  const w = 26, h = 16
  const bx = sx - w / 2, by = sy - h - 2
  ctx.fillStyle = '#0A0A12'
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 2); ctx.fill()
  const noise = Math.random() * 0.1
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const fx = bx + 2 + c * (w / 2 - 2), fy = by + 2 + r * (h / 2 - 1)
      const brightness = 0.3 + noise + Math.sin(frame * 0.04 + r * 2 + c) * 0.05
      ctx.fillStyle = `rgba(0,${Math.floor(brightness * 180)},0,0.9)`
      ctx.fillRect(fx, fy, w / 2 - 3, h / 2 - 2)
    }
  }
  ctx.strokeStyle = '#1a1a28'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(bx + w / 2, by + 2); ctx.lineTo(bx + w / 2, by + h - 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(bx + 2, by + h / 2); ctx.lineTo(bx + w - 2, by + h / 2); ctx.stroke()
  ctx.fillStyle = `rgba(255,0,0,${(frame % 60 < 30) ? 0.9 : 0.3})`
  ctx.beginPath(); ctx.arc(bx + 3, by + 3, 2, 0, Math.PI * 2); ctx.fill()
}

// ── Room furniture (adapted for per-floor tz) ─────────────────────────
function drawRoomFurniture(ctx: CanvasRenderingContext2D, room: Room, roomId: string,
  tx: number, ty: number, frame: number, signals: any[]) {
  const tz = FLOOR_TZ[room.floor]
  const [sx, sy] = iso(tx, ty, tz)
  const relX = tx - room.x
  const relY = ty - room.y

  // === CONTENT STUDIO ===
  if (roomId === 'content') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#D4B480', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#EC4899', tz)
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#D4B480', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#06b6d4', tz)
    if (relX === 0 && relY === 3) dPlant(ctx, tx, ty, 8, frame, tz)
    if (relX === 4 && relY === 3) dPlant(ctx, tx, ty, 6, frame, tz)
    if (relX === 2 && relY === 1) {
      ctx.fillStyle = '#444'
      ctx.fillRect(sx - 1, sy - 20, 2, 18)
      ctx.fillRect(sx - 6, sy - 2, 12, 2)
      ctx.fillStyle = '#222'
      ctx.beginPath(); ctx.roundRect(sx - 5, sy - 26, 10, 7, 1); ctx.fill()
      ctx.fillStyle = '#4488FF44'
      ctx.beginPath(); ctx.arc(sx + 3, sy - 22, 2.5, 0, Math.PI * 2); ctx.fill()
    }
    if (relX === 0 && relY === 1) {
      const glow = 0.6 + Math.sin(frame * 0.04) * 0.2
      ctx.fillStyle = `rgba(236,72,153,${glow * 0.3})`
      ctx.beginPath(); ctx.ellipse(sx - TW * 0.5, sy, TW * 0.6, TH * 2, 0, 0, Math.PI * 2); ctx.fill()
    }
    if (relX === 0 && relY === 2) dWhiteboard(ctx, sx - TW * 0.6, sy - TH, room.accent, frame)

    // VerseCrafter 4D Render Node (in Content Studio)
    if (roomId === 'content' && relX === 0 && relY === 0) {
      dServer(ctx, tx, ty, frame, tz)
      // Pulsing 4D Glow if VerseCrafter is active
      const isVCActive = signals && signals.some((s: any) => s.agentId === 'pixel' && (s.type === 'working' || s.type === 'thinking'))
      if (isVCActive) {
        const pulse = Math.sin(frame * 0.1) * 0.5 + 0.5
        ctx.save()
        ctx.shadowColor = '#EC4899'; ctx.shadowBlur = 20 * pulse
        dBlock(ctx, tx, ty, 0.4, '#EC4899', '#DB2777', '#BE185D', tz, 'transparent')
        ctx.restore()
      }
    }
  }

  // === DEV WORKSHOP ===
  if (roomId === 'dev') {
    if (relX === 0 && relY === 2) dServer(ctx, tx, ty, frame, tz)
    if (relX === 0 && relY === 3) dServer(ctx, tx, ty, frame, tz)
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A4A', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#FACC15', tz)
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A4A', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#8b5cf6', tz)
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
    if (relX === 2 && relY === 3) {
      const g2 = ctx.createRadialGradient(sx, sy + TH, 0, sx, sy + TH, 20)
      g2.addColorStop(0, '#FACC1522'); g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(sx, sy + TH, 20, 10, 0, 0, Math.PI * 2); ctx.fill()
    }
  }

  // === RESEARCH LAB ===
  if (roomId === 'research') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#B8A870', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#22C55E', tz)
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#B8A870', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#a855f7', tz)
    if (relX === 0 && relY === 2) { dShelf(ctx, sx - TW * 0.7, sy - TH) }
    if (relX === 0 && relY === 4) dPlant(ctx, tx, ty, 10, frame, tz)
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 8, frame, tz)
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
  }

  // === BUSINESS HUB ===
  if (roomId === 'business') {
    if (relX === 2 && relY === 2) dTable(ctx, tx, ty, '#C89060', tz)
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#F97316', tz)
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#10b981', tz)
    if (relX === 1 && relY === 1) dChair(ctx, tx, ty, '#e879f9', tz)
    if (relX === 0 && relY === 3) { dCoffee(ctx, sx - TW * 0.4, sy - TH * 0.6) }
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 8, frame, tz)
    if (relX === 0 && relY === 2) {
      const pw = 20, ph = 12
      ctx.fillStyle = '#FFFDE8'
      ctx.beginPath(); ctx.roundRect(sx - TW * 0.8, sy - ph - 12, pw, ph, 2); ctx.fill()
      ctx.strokeStyle = '#F97316'; ctx.lineWidth = 1.5; ctx.stroke()
    }
  }

  // === GROWTH GARDEN ===
  if (roomId === 'growth') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#90A870', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#F43F5E', tz)
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#90A870', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#0ea5e9', tz)
    if (relX === 0 && relY === 1) dPlant(ctx, tx, ty, 12, frame, tz)
    if (relX === 4 && relY === 1) dPlant(ctx, tx, ty, 10, frame, tz)
    if (relX === 0 && relY === 4) dPlant(ctx, tx, ty, 8, frame, tz)
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 9, frame, tz)
    if (relX === 2 && relY === 4) dPlant(ctx, tx, ty, 7, frame, tz)
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
  }

  // === INTEL DEN ===
  if (roomId === 'intel') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#202838', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#475569', tz)
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#202838', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#64748b', tz)
    if (relX === 0 && relY === 1) dSurveillance(ctx, sx - TW * 0.6, sy - TH, frame)
    if (relX === 0 && relY === 3) dSurveillance(ctx, sx - TW * 0.6, sy - TH * 0.5, frame)
    if (relX === 1 && relY === 1) dServer(ctx, tx, ty, frame, tz)
    if (relX === 3 && relY === 1) dServer(ctx, tx, ty, frame, tz)
  }

  // === HIVE HQ (ROOFTOP OPS) ===
  if (roomId === 'ops') {
    if (relX === 2 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A6A', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 2 && relY === 3) dChair(ctx, tx, ty, '#818CF8', tz)
    if (relX === 7 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A6A', tz); dMonitor(ctx, tx, ty, true, frame, tz) }
    if (relX === 7 && relY === 3) dChair(ctx, tx, ty, '#38bdf8', tz)

    if (relX === 9 && relY === 0) dServer(ctx, tx, ty, frame, tz)
    if (relX === 0 && relY === 1) {
      const scol = `rgba(99,102,241,${0.5 + Math.sin(frame * 0.04) * 0.15})`
      ctx.fillStyle = scol
      ctx.beginPath(); ctx.ellipse(sx - TW * 0.5, sy - TH, TW * 0.7, TH * 2.5, 0, 0, Math.PI * 2); ctx.fill()
    }
    if (relX === 0 && relY === 2) dWhiteboard(ctx, sx - TW * 0.6, sy - TH, '#818CF8', frame)
    // Central hologram at center of rooftop room
    if (relX === 5 && relY === 2) {
      dHologram(ctx, tx, ty, tz, frame)
    }
    // Rooftop plants
    if (relX === 1 && relY === 4) dPlant(ctx, tx, ty, 9, frame, tz)
    if (relX === 10 && relY === 4) dPlant(ctx, tx, ty, 9, frame, tz)
  }
}

// ── Agent drawing ──────────────────────────────────────────────────────

const HAIR_PALETTES = [
  { dark: '#2A1808', mid: '#3C200A', light: '#5A3010' },
  { dark: '#F5E0A0', mid: '#F8EC80', light: '#FFF8C0' },
  { dark: '#1A1A1A', mid: '#282828', light: '#404040' },
  { dark: '#8B4010', mid: '#A05020', light: '#C07030' },
  { dark: '#808080', mid: '#A0A0A0', light: '#C0C0C0' },
]
const SKIN_TONES = ['#F0C8A0', '#E0B880', '#C8955A', '#A06040', '#F5D5B5']

function dAgent(ctx: CanvasRenderingContext2D, sx: number, sy: number,
  col: string, frame: number, moving: boolean, colorIdx = 0, isIdle = false) {
  ctx.save(); ctx.globalAlpha = 0.2
  ctx.beginPath(); ctx.ellipse(sx, sy + 1, 9, 5, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#000'; ctx.fill(); ctx.restore()

  const walk = moving ? Math.sin(frame * 0.28) * 2.8 : 0
  const hair = HAIR_PALETTES[colorIdx % HAIR_PALETTES.length]
  const skin = SKIN_TONES[colorIdx % SKIN_TONES.length]
  const pantsCol = colorIdx % 2 === 0 ? '#1e2035' : '#252015'

  ctx.fillStyle = '#1a1a20'
  ctx.fillRect(sx - 5 + walk * 0.5, sy - 4, 4, 3)
  ctx.fillRect(sx + 1 - walk * 0.5, sy - 4, 4, 3)
  ctx.fillStyle = pantsCol
  ctx.fillRect(sx - 5, sy - 11 + walk * 0.6, 4, 8)
  ctx.fillRect(sx + 1, sy - 11 - walk * 0.6, 4, 8)
  ctx.fillStyle = col
  ctx.beginPath(); ctx.roundRect(sx - 6, sy - 20, 12, 10, 2); ctx.fill()
  ctx.fillStyle = lt(col, 30); ctx.fillRect(sx - 5, sy - 20, 4, 3)
  ctx.strokeStyle = dk(col, 30); ctx.lineWidth = 0.8
  ctx.beginPath(); ctx.moveTo(sx, sy - 20); ctx.lineTo(sx, sy - 10); ctx.stroke()
  const arm = moving ? walk * 0.35 : 0
  ctx.fillStyle = col
  ctx.fillRect(sx - 9, sy - 20 + arm, 3, 7)
  ctx.fillRect(sx + 6, sy - 20 - arm, 3, 7)
  ctx.fillStyle = skin
  ctx.fillRect(sx - 9, sy - 14 + arm, 3, 3)
  ctx.fillRect(sx + 6, sy - 14 - arm, 3, 3)
  ctx.fillStyle = skin; ctx.fillRect(sx - 2, sy - 23, 4, 4)
  ctx.fillStyle = skin
  ctx.beginPath(); ctx.roundRect(sx - 5, sy - 33, 10, 11, 3); ctx.fill()
  ctx.fillStyle = dk(skin, 20); ctx.fillRect(sx + 3, sy - 28, 2, 6)
  const blinkPhase = (frame + colorIdx * 37) % 200
  if (blinkPhase >= 5) {
    ctx.fillStyle = '#30303A'
    ctx.fillRect(sx - 3, sy - 29, 2, 2)
    ctx.fillRect(sx + 1, sy - 29, 2, 2)
    ctx.fillStyle = '#ffffff66'
    ctx.fillRect(sx - 3, sy - 29, 1, 1)
    ctx.fillRect(sx + 1, sy - 29, 1, 1)
  } else {
    ctx.fillStyle = '#30303A'
    ctx.fillRect(sx - 3, sy - 28, 2, 1)
    ctx.fillRect(sx + 1, sy - 28, 2, 1)
  }
  ctx.fillStyle = dk(skin, 30); ctx.fillRect(sx - 1, sy - 24, 2, 1)
  ctx.fillStyle = hair.dark
  ctx.beginPath(); ctx.arc(sx, sy - 30, 5.5, Math.PI, 0); ctx.fill()
  ctx.beginPath(); ctx.arc(sx - 5, sy - 28, 3, 0.8 * Math.PI, 1.5 * Math.PI); ctx.fill()
  ctx.beginPath(); ctx.arc(sx + 5, sy - 28, 3, 1.5 * Math.PI, 0.2 * Math.PI); ctx.fill()
  ctx.fillStyle = hair.mid
  ctx.beginPath(); ctx.arc(sx - 1, sy - 31, 3.5, Math.PI, 0); ctx.fill()
  ctx.fillStyle = hair.light; ctx.fillRect(sx - 3, sy - 33, 4, 2)

  if (isIdle) {
    const zPhase = (frame * 0.05) % 3
    for (let i = 0; i < 3; i++) {
      const offset = (zPhase + i) % 3
      const zx = sx + 12 + offset * 5
      const zy = sy - 38 - offset * 7
      const alpha = 0.3 + offset * 0.25
      const fSize = 7 + offset * 2
      ctx.font = `bold ${fSize}px monospace`
      ctx.fillStyle = `rgba(140,140,220,${alpha})`
      ctx.fillText('z', zx, zy)
    }
  }
}

function dBubble(ctx: CanvasRenderingContext2D, sx: number, sy: number,
  text: string, col: string, active: boolean) {
  const maxLen = 24
  const txt = text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text
  ctx.font = '8px monospace'
  const tw = ctx.measureText(txt).width
  const bw = Math.max(tw + 12, 38), bh = 15
  const bx = sx - bw / 2, by = sy - 52

  ctx.fillStyle = active ? '#fffce8' : '#f0f4ff'
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill()
  ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(sx - 3, by + bh); ctx.lineTo(sx, by + bh + 5); ctx.lineTo(sx + 3, by + bh)
  ctx.closePath(); ctx.fillStyle = active ? '#fffce8' : '#f0f4ff'; ctx.fill()
  ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke()

  if (active) {
    ctx.fillStyle = col
    ctx.beginPath(); ctx.arc(bx + 5, by + bh / 2, 2.5, 0, Math.PI * 2); ctx.fill()
  }
  ctx.fillStyle = '#1a1a2e'
  ctx.font = active ? 'bold 8px monospace' : '8px monospace'
  ctx.fillText(txt, bx + (active ? 11 : 6), by + bh - 4)
}

// ── Walk state ─────────────────────────────────────────────────────────
interface Walk {
  id: string; room: RoomId
  tx: number; ty: number
  targetTx: number; targetTy: number
  moving: boolean
  idleTimer: number
  talkTimer: number
}

// ── Movement Goals ───────────────────────────────────────────────────

function getDeskPos(rid: RoomId, idx: number): { tx: number; ty: number } {
  const r = ROOMS[rid]
  // Standard office layout: desks along back/sides
  const col = idx % 2
  const row = Math.floor(idx / 2)
  return { tx: r.x + 1 + col * 2, ty: r.y + 1 + row }
}

function getLeisurePos(rid: RoomId): { tx: number; ty: number } {
  const r = ROOMS[rid]
  // Leisure spots: water cooler, plants, etc.
  if (rid === 'content') return { tx: r.x + 0.5, ty: r.y + 1.5 } // water cooler
  if (rid === 'ops') return { tx: r.x + 5, ty: r.y + 4.5 } // near rooftop edge
  return { tx: r.x + 1, ty: r.y + r.h - 1.5 } // general corner
}

function pickTarget(id: string, room: RoomId, status?: string): { tx: number; ty: number } {
  const r = ROOMS[room]
  const agentsInRoom = TEAM_AGENTS[room] ?? []
  const idx = agentsInRoom.indexOf(id)

  if (status === 'working') {
    return getDeskPos(room, idx)
  }

  if (status === 'idle' && Math.random() > 0.6) {
    return getLeisurePos(room)
  }

  // Random pacing
  for (let tries = 0; tries < 15; tries++) {
    const tx = r.x + 1 + Math.random() * (r.w - 2.5)
    const ty = r.y + 1 + Math.random() * (r.h - 2.5)
    return { tx, ty }
  }
  return { tx: r.x + 1.5, ty: r.y + 1.5 }
}

// ── Main component ────────────────────────────────────────────────────
export default function PixelPage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const walksRef = useRef<Walk[]>([])
  const frameRef = useRef(0)

  // Init walk state
  useEffect(() => {
    if (walksRef.current.length > 0) return
    const walks: Walk[] = []
    for (const [room, ids] of Object.entries(TEAM_AGENTS) as [RoomId, string[]][]) {
      const r = ROOMS[room]
      ids.forEach((id, i) => {
        const row = Math.floor(i / 3), col = i % 3
        walks.push({
          id, room,
          tx: r.x + 2 + col,
          ty: r.y + 2 + row,
          targetTx: r.x + 2 + col,
          targetTy: r.y + 2 + row,
          moving: false,
          idleTimer: Math.floor(Math.random() * 200),
          talkTimer: Math.floor(Math.random() * 400),
        })
      })
    }
    walksRef.current = walks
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

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 0, CH)
      bg.addColorStop(0, '#0A1020'); bg.addColorStop(1, '#141C2C')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, CH)

      // Subtle grid in background
      ctx.strokeStyle = 'rgba(99,102,241,0.04)'; ctx.lineWidth = 0.5
      for (let gx = 0; gx < CW; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, CH); ctx.stroke()
      }
      for (let gy = 0; gy < CH; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CW, gy); ctx.stroke()
      }

      // ── Update agent walks ─────────────────────────────────
      const walks = walksRef.current
      for (const w of walks) {
        const agentDef = agents.find(a => a.id === w.id)
        const status = agentDef?.status || 'idle'

        const dx = w.targetTx - w.tx, dy = w.targetTy - w.ty
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 0.2) {
          w.moving = false
          w.idleTimer--

          if (w.idleTimer <= 0) {
            // Pick new target based on current work status
            const t = pickTarget(w.id, w.room, status)
            w.targetTx = t.tx; w.targetTy = t.ty

            // Working agents stay at desk longer
            const waitBase = status === 'working' ? 400 : 120
            w.idleTimer = waitBase + Math.floor(Math.random() * 240)
          }
        } else {
          w.moving = true
          // Speed: workers move faster/more direct
          const spd = (status === 'working' ? 1.8 : 1.4) / 60
          if (Math.abs(dx) > Math.abs(dy)) w.tx += Math.sign(dx) * Math.min(spd, Math.abs(dx))
          else w.ty += Math.sign(dy) * Math.min(spd, Math.abs(dy))
        }
        w.talkTimer = Math.max(0, w.talkTimer - 1)
        if (w.talkTimer === 0) w.talkTimer = 300 + Math.floor(Math.random() * 400)
      }

      // ── Building exterior base shadow ──────────────────────
      const shadowGrd = ctx.createRadialGradient(OX + 20, OY + 80, 0, OX + 20, OY + 80, 260)
      shadowGrd.addColorStop(0, 'rgba(0,0,0,0.35)')
      shadowGrd.addColorStop(1, 'transparent')
      ctx.fillStyle = shadowGrd
      ctx.beginPath(); ctx.ellipse(OX + 20, OY + 80, 260, 70, 0, 0, Math.PI * 2); ctx.fill()

      // ══════════════════════════════════════════════════════
      // RENDER ALL 3 FLOORS (painter's algorithm: floor 0 first, then 1, then 2)
      // ══════════════════════════════════════════════════════

      const floorOrder = [0, 1, 2]

      for (const floorIdx of floorOrder) {
        const tz = FLOOR_TZ[floorIdx]

        // Draw inter-floor concrete slab BELOW this floor (except ground)
        if (floorIdx > 0) {
          // The slab sits at tz - small offset so it appears between floors
          dFloorSlab(ctx, tz)
        }

        // Draw floor corridors (between rooms)
        const corridorColor = (tx: number, ty: number) => (tx + ty) % 2 === 0 ? '#888078' : '#807870'
        // Corridor columns: x=5, x=11 (the 1-tile gaps between rooms)
        for (let d = 0; d <= 21; d++) {
          for (let tx2 = 0; tx2 <= 16; tx2++) {
            const ty2 = d - tx2
            if (ty2 < 0 || ty2 > 5) continue
            // Check if this tile is a corridor (x=5 or x=11)
            if (tx2 === 5 || tx2 === 11) {
              dTile(ctx, tx2, ty2, corridorColor(tx2, ty2), tz)
            }
          }
        }

        // Draw staircases in corridors between floors (only between floor 0->1 and 1->2)
        if (floorIdx < 2) {
          const nextTz = FLOOR_TZ[floorIdx + 1]
          // Staircase 1: at x=5, y=2 (between content and dev)
          dStair(ctx, 5, 2, tz, nextTz)
          // Staircase 2: at x=11, y=2 (between dev and research)
          dStair(ctx, 11, 2, tz, nextTz)
        }

        // ── Per-diagonal render for this floor ──────────────
        const MAX_D = 21
        for (let d = 0; d <= MAX_D; d++) {
          for (let tx = 0; tx <= 16; tx++) {
            const ty = d - tx
            if (ty < 0 || ty > 5) continue

            // Skip corridor columns (already drawn above)
            if (tx === 5 || tx === 11) continue

            // Find which room this tile belongs to on this floor
            let tileRoom: [RoomId, Room] | null = null
            for (const [rid, r] of Object.entries(ROOMS) as [RoomId, Room][]) {
              if (r.floor !== floorIdx) continue
              if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) {
                tileRoom = [rid, r]; break
              }
            }

            if (tileRoom) {
              const [rid, r] = tileRoom

              // Floor tile
              dFloor(ctx, tx, ty, r.floorA, r.floorB, tz)

              // Ambient light
              if ((tx + ty) % 4 === 0) dCeilingLight(ctx, tx, ty, r.accent, frame, tz)

              // Left (west) wall: tx = r.x
              if (tx === r.x) {
                const hasWin = ty === r.y + 1 || ty === r.y + 3
                dWall(ctx, tx, ty, r.wall, r.trim, 'left', hasWin, frame, tz)
              }

              // Back (north) wall: ty = r.y
              if (ty === r.y) {
                const hasWin = tx === r.x + 1 || tx === r.x + 3
                dWall(ctx, tx, ty, r.wall, r.trim, 'right', hasWin, frame, tz)
              }

              // Furniture
              drawRoomFurniture(ctx, r, rid, tx, ty, frame, signals)

            }

            // ── Agents on this diagonal at this floor ──────
            const agentsHere = walks.filter(w => {
              const wr = ROOMS[w.room]
              if (wr.floor !== floorIdx) return false
              return Math.floor(w.tx + 0.5) === tx && Math.floor(w.ty + 0.5) === ty
            })
            for (const w of agentsHere) {
              const [sx2, sy2] = iso(w.tx, w.ty, tz)
              const agentDef = agents.find(a => a.id === w.id)
              const col = AC[w.id] ?? '#888'
              const isActive = agentDef?.status === 'working' || agentDef?.status === 'thinking'
              const isIdle = !agentDef || agentDef.status === 'idle'
              const colorIdx = AGENT_COLOR_IDX[w.id] ?? 0

              if (isActive) {
                ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 14
                dAgent(ctx, sx2, sy2 + TH, col, frame, w.moving, colorIdx, false)
                ctx.restore()
              } else {
                dAgent(ctx, sx2, sy2 + TH, col, frame, w.moving, colorIdx, isIdle)
              }
            }
          }
        }

        // Floor label badge (shown at right edge of floor)
        const floorLabels: Record<number, string> = {
          0: 'GROUND FLOOR',
          1: '2ND FLOOR',
          2: 'ROOFTOP HQ',
        }
        const [floorLX, floorLY] = iso(-1.5, 5, tz)
        ctx.font = 'bold 9px sans-serif'
        const floorTxt = floorLabels[floorIdx]
        const ftw = ctx.measureText(floorTxt).width
        ctx.fillStyle = 'rgba(10,16,32,0.8)'
        ctx.beginPath(); ctx.roundRect(floorLX - ftw - 8, floorLY - 6, ftw + 12, 14, 3); ctx.fill()
        ctx.strokeStyle = floorIdx === 2 ? '#6366F1' : floorIdx === 1 ? '#F97316' : '#EC4899'
        ctx.lineWidth = 1; ctx.stroke()
        ctx.fillStyle = floorIdx === 2 ? '#818CF8' : floorIdx === 1 ? '#FB923C' : '#F472B6'
        ctx.fillText(floorTxt, floorLX - ftw - 4, floorLY + 5)
      }

      // ── Name tags + speech bubbles (above everything) ──────
      for (const w of walks) {
        const agentDef = agents.find(a => a.id === w.id)
        const col = AC[w.id] ?? '#888'
        const tz = FLOOR_TZ[ROOMS[w.room].floor]
        const [sx, sy] = iso(w.tx, w.ty, tz)

        // Name tag
        const nameCapitalized = w.id.charAt(0).toUpperCase() + w.id.slice(1)
        ctx.font = 'bold 7px monospace'
        const ntw = ctx.measureText(nameCapitalized).width
        const ntx = sx - ntw / 2 - 3, nty = sy + TH - 40
        ctx.fillStyle = 'rgba(0,0,0,0.55)'
        ctx.beginPath(); ctx.roundRect(ntx, nty, ntw + 6, 10, 2); ctx.fill()
        ctx.fillStyle = col
        ctx.fillText(nameCapitalized, ntx + 3, nty + 8)

        // Speech bubble
        if (!agentDef) continue
        const isActive = agentDef.status === 'working' || agentDef.status === 'thinking'
        if (!isActive && w.talkTimer > 320) continue

        const sig = signals.find(s => s.agentId === w.id)
        const txt = isActive && sig ? sig.message : agentDef.role
        dBubble(ctx, sx, sy + TH, txt, col, isActive)
      }

      // ── HUD: room label overlays ────────────────────────────
      for (const [rid, r] of Object.entries(ROOMS) as [RoomId, Room][]) {
        const tz = FLOOR_TZ[r.floor]
        const cx = r.x + r.w / 2 - 0.5
        const cy = r.y + r.h / 2 - 0.5
        const [sx, sy] = iso(cx, cy, tz)
        ctx.font = 'bold 9px sans-serif'
        const tw2 = ctx.measureText(r.label).width
        ctx.fillStyle = r.dark ? 'rgba(10,10,20,0.75)' : 'rgba(240,235,225,0.75)'
        ctx.beginPath(); ctx.roundRect(sx - tw2 / 2 - 5, sy + TH - 3, tw2 + 10, 14, 3); ctx.fill()
        ctx.fillStyle = r.accent
        ctx.fillText(r.label, sx - tw2 / 2, sy + TH + 9)
      }

      // ── Ambient particles ───────────────────────────────────
      ctx.save()
      for (let i = 0; i < 10; i++) {
        const px = 180 + i * 110 + Math.sin(frame * 0.01 + i) * 20
        const py = 200 + Math.sin(frame * 0.013 + i * 1.4) * 60
        ctx.globalAlpha = (Math.sin(frame * 0.04 + i * 2) * 0.5 + 0.5) * 0.35
        ctx.fillStyle = ['#ffd700', '#88ff88', '#88ccff', '#ffaacc', '#aa88ff'][i % 5]
        ctx.beginPath(); ctx.arc(px, py, 1.5, 0, Math.PI * 2); ctx.fill()
      }
      ctx.restore()

      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => cancelAnimationFrame(raf)
  }, [agents, signals])

  const activeCount = agents.filter(a => a.status === 'working' || a.status === 'thinking').length

  return (
    <div className="min-h-screen bg-[#0A1020] flex flex-col">
      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#0A1020]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4">
          <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">← Dashboard</Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-yellow-400 flex items-center justify-center text-black font-black text-xs">⬡</div>
            <span className="text-white font-black text-sm tracking-tight">THE HIVE</span>
            <span className="text-white/30 text-xs">/ 3-Floor HQ</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[10px] text-yellow-400/70 font-mono">
              {activeCount} active · {agents.length} agents
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-400/40 bg-red-400/10">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-red-400 text-[10px] font-bold">LIVE</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Floor legend */}
      <div className="flex gap-3 justify-center pt-2 px-4">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-pink-400/20">
          <div className="w-2 h-2 rounded-sm bg-pink-400" />
          <span className="text-[10px] font-semibold text-pink-300">Ground Floor</span>
          <span className="text-[9px] text-white/30">Content · Dev · Research</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-orange-400/20">
          <div className="w-2 h-2 rounded-sm bg-orange-400" />
          <span className="text-[10px] font-semibold text-orange-300">2nd Floor</span>
          <span className="text-[9px] text-white/30">Business · Growth · Intel</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-indigo-400/20">
          <div className="w-2 h-2 rounded-sm bg-indigo-400" />
          <span className="text-[10px] font-semibold text-indigo-300">Rooftop HQ</span>
          <span className="text-[9px] text-white/30">Hivemind · Sentinel · Tempo</span>
        </div>
      </div>

      {/* VerseCrafter Progress HUD */}
      {signals.some(s => s.agentId === 'pixel' && (s.type === 'working' || s.type === 'thinking')) && (
        <div className="max-w-4xl mx-auto w-full px-4 mb-2 animate-in fade-in slide-in-from-top-4 duration-500">
          {(() => {
            const sig = [...signals].reverse().find(s => s.agentId === 'pixel' && (s.type === 'working' || s.type === 'thinking'))
            const progress = (sig?.metadata?.progress as number) || 0
            const stage = (sig?.metadata?.stage as string) || 'processing'
            return (
              <div className="bg-pink-500/10 border border-pink-500/30 rounded-xl p-3 flex items-center gap-4 backdrop-blur-md">
                <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center border border-pink-500/40">
                  <span className="text-xl animate-pulse">🎬</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-end mb-1.5">
                    <div>
                      <h3 className="text-pink-300 text-xs font-black tracking-widest uppercase">VerseCrafter 4D Render</h3>
                      <p className="text-white/60 text-[10px] font-mono">{sig?.message || 'Generating cinematic video...'}</p>
                    </div>
                    <span className="text-white font-mono text-xs">{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-1000 ease-out"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-[9px] font-mono text-pink-400/80 px-2 py-0.5 rounded bg-pink-400/10 border border-pink-400/20">GPU_LOAD: 88%</div>
                  <div className="text-[8px] text-white/30 uppercase tracking-tighter">Wan2.1-14B Base</div>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Canvas */}
      <div className="flex-1 flex flex-col items-center pt-1">
        <canvas
          ref={canvasRef}
          width={CW} height={CH}
          className="max-w-full"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Room legend */}
        <div className="flex flex-wrap gap-2 justify-center mt-2 mb-4 px-4">
          {(Object.entries(ROOMS) as [RoomId, Room][]).map(([rid, r]) => {
            const ids = TEAM_AGENTS[rid] ?? []
            const activeN = agents.filter(a => ids.includes(a.id) && (a.status === 'working' || a.status === 'thinking')).length
            return (
              <div key={rid} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/8">
                <div className="w-2 h-2 rounded-sm" style={{ background: r.accent }} />
                <span className="text-[10px] font-semibold" style={{ color: r.accent }}>{r.label}</span>
                <span className="text-[9px] text-white/30">{activeN > 0 ? `${activeN}/${ids.length} active` : `${ids.length} agents`}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

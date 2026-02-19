'use client'

/**
 * /pixel — Real Isometric Office World
 *
 * Architecture: CodeMap (JamsusMaximus/codemap) drawing system ported to
 * full-office isometric scene. 7 rooms with real furniture:
 *   Content Studio | Dev Workshop  | Research Lab
 *   Business Hub   | Hive HQ       | Growth Garden
 *                  | Intel Den     |
 *
 * Dollhouse cutaway view — back/side walls visible, front walls removed
 * so you can see inside every room. Agents walk between rooms.
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

// ── Canvas ────────────────────────────────────────────────────────────
const CW = 1400
const CH = 760
const TW = 28      // iso tile half-width (diamond width = TW*2)
const TH = 14      // iso tile half-height
const OX = 700     // screen origin x (tile 0,0 maps here)
const OY = 92      // screen origin y

// Convert tile (tx, ty, tz) → screen (sx, sy)
// tz is stacked-height in tiles (each tile = TH*2 px tall)
function iso(tx: number, ty: number, tz = 0): [number, number] {
  return [OX + (tx - ty) * TW, OY + (tx + ty) * TH - tz * TH * 2]
}

// ── Room definitions ──────────────────────────────────────────────────
interface Room {
  x: number; y: number  // top-left tile
  w: number; h: number  // size in tiles
  label: string
  wall: string          // back wall color
  floorA: string        // floor tile color A
  floorB: string        // floor tile color B (checkerboard)
  accent: string        // team accent color
  trim: string          // wall trim / molding color
  dark: boolean         // dark theme room?
}

const ROOMS: Record<string, Room> = {
  content:  { x:1,  y:1,  w:5, h:5, label:'Content Studio',  wall:'#EDE0D4', floorA:'#C8A87A', floorB:'#D4B48A', accent:'#EC4899', trim:'#D8C8B8', dark:false },
  dev:      { x:7,  y:1,  w:5, h:5, label:'Dev Workshop',    wall:'#22222E', floorA:'#303040', floorB:'#282838', accent:'#FACC15', trim:'#1A1A28', dark:true  },
  research: { x:13, y:1,  w:5, h:5, label:'Research Lab',    wall:'#D8EDD8', floorA:'#90C880', floorB:'#A0D890', accent:'#22C55E', trim:'#C8DCC8', dark:false },
  business: { x:1,  y:8,  w:5, h:5, label:'Business Hub',    wall:'#EDE0D0', floorA:'#C87848', floorB:'#D88858', accent:'#F97316', trim:'#DCCFC0', dark:false },
  ops:      { x:7,  y:8,  w:5, h:5, label:'Hive HQ',         wall:'#181828', floorA:'#4848A0', floorB:'#404098', accent:'#6366F1', trim:'#101020', dark:true  },
  growth:   { x:13, y:8,  w:5, h:5, label:'Growth Garden',   wall:'#D0EACA', floorA:'#80C070', floorB:'#90D080', accent:'#F43F5E', trim:'#C0DCBA', dark:false },
  intel:    { x:7,  y:15, w:5, h:5, label:'Intel Den',        wall:'#101828', floorA:'#182030', floorB:'#101828', accent:'#94A3B8', trim:'#080C14', dark:true  },
}
type RoomId = keyof typeof ROOMS

// ── Agents ────────────────────────────────────────────────────────────
const TEAM_AGENTS: Record<RoomId, string[]> = {
  content:  ['pixel','quill','buzz','canvas','radar','showcase'],
  dev:      ['minion','lint','xalt','probe','spark','flux'],
  research: ['scout','sage','nexus'],
  business: ['forge','ledger','hunter'],
  ops:      ['hivemind','sentinel','tempo'],
  growth:   ['pulse','orbit','vibe'],
  intel:    ['phantom','echo'],
}
const AC: Record<string, string> = {
  pixel:'#ec4899', quill:'#3b82f6', buzz:'#f59e0b', canvas:'#06b6d4', radar:'#84cc16', showcase:'#f472b6',
  minion:'#facc15', lint:'#ef4444', xalt:'#f97316', probe:'#8b5cf6', spark:'#fbbf24', flux:'#06d6a0',
  scout:'#22c55e', sage:'#a855f7', nexus:'#14b8a6',
  forge:'#f97316', ledger:'#10b981', hunter:'#e879f9',
  hivemind:'#e2e8f0', sentinel:'#6366f1', tempo:'#38bdf8',
  pulse:'#f43f5e', orbit:'#0ea5e9', vibe:'#a78bfa',
  phantom:'#94a3b8', echo:'#22d3ee',
}

// ── Agent color index (for unique hair/skin per character) ────────────
const AGENT_COLOR_IDX: Record<string, number> = {}
let _cidx = 0
for (const ids of Object.values(TEAM_AGENTS)) {
  for (const id of ids) { AGENT_COLOR_IDX[id] = _cidx++ }
}

// ── Color helpers ──────────────────────────────────────────────────────
const dk = (h: string, a: number) => {
  const r=Math.max(0,parseInt(h.slice(1,3),16)-a), g=Math.max(0,parseInt(h.slice(3,5),16)-a), b=Math.max(0,parseInt(h.slice(5,7),16)-a)
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')
}
const lt = (h: string, a: number) => {
  const r=Math.min(255,parseInt(h.slice(1,3),16)+a), g=Math.min(255,parseInt(h.slice(3,5),16)+a), b=Math.min(255,parseInt(h.slice(5,7),16)+a)
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')
}

// ── Draw primitives ────────────────────────────────────────────────────

// Flat iso diamond tile
function dTile(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string) {
  const [sx, sy] = iso(tx, ty)
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TW, sy + TH)
  ctx.lineTo(sx, sy + TH * 2)
  ctx.lineTo(sx - TW, sy + TH)
  ctx.closePath()
  ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 0.4; ctx.stroke()
}

// Iso block (left+right+top faces)
function dBlock(ctx: CanvasRenderingContext2D, tx: number, ty: number, h: number,
  top: string, left: string, right: string, outline = 'rgba(0,0,0,0.3)') {
  const [sx, sy] = iso(tx, ty)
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

// Floor tile with wood-plank grain (CodeMap style)
function dFloor(ctx: CanvasRenderingContext2D, tx: number, ty: number, colA: string, colB: string) {
  const col = (tx + ty) % 2 === 0 ? colA : colB
  dTile(ctx, tx, ty, col)
  // Plank grain lines
  const [sx, sy] = iso(tx, ty)
  ctx.strokeStyle = dk(col, 15) + '88'; ctx.lineWidth = 0.5
  for (let i = 1; i < 3; i++) {
    const t = i / 3
    ctx.beginPath()
    ctx.moveTo(sx - TW + TW * t, sy + TH * t)
    ctx.lineTo(sx + TW * t, sy + TH * 2 * t)
    ctx.stroke()
  }
}

// Wall block with optional window
function dWall(ctx: CanvasRenderingContext2D, tx: number, ty: number,
  wall: string, trim: string, face: 'left' | 'right', hasWin = false, frame = 0) {
  const H = 3   // wall height in tiles
  const [sx, sy] = iso(tx, ty)
  const hPx = H * TH * 2
  const wCol  = face === 'left' ? dk(wall, 10) : lt(wall, 8)
  const wColD = face === 'left' ? dk(wall, 25) : wall

  if (face === 'left') {
    // Left face (faces east/viewer-right)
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
    // Window cutout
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
      // Window frame
      ctx.strokeStyle = lt(trim, 10); ctx.lineWidth = 1
      ctx.stroke()
    }
  } else {
    // Right face (faces north/viewer-top)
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
    // Window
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
  // Top cap
  dBlock(ctx, tx, ty, H, lt(wall, 30), lt(wCol, 0), wColD)
}

// Ceiling (transparent glass-like top — rendered only at room edge)
// Actually we skip ceiling for dollhouse view

// ── Furniture drawing ──────────────────────────────────────────────────

// Iso desk (1 tile, sits in lower half of tile)
function dDesk(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string) {
  const [sx, sy] = iso(tx, ty)
  const h = TH * 1.2   // desk height in px
  const DW = TW * 0.8, DH = TH * 0.8
  // Desk surface (flat diamond, elevated)
  ctx.beginPath()
  ctx.moveTo(sx, sy + TH * 0.4)
  ctx.lineTo(sx + DW, sy + TH * 0.4 + DH)
  ctx.lineTo(sx, sy + TH * 0.4 + DH * 2)
  ctx.lineTo(sx - DW, sy + TH * 0.4 + DH)
  ctx.closePath(); ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.6; ctx.stroke()
  // Front legs
  ctx.fillStyle = dk(col, 30)
  ctx.fillRect(sx - DW + 2, sy + TH * 0.4 + DH * 2 - 1, 4, h)
  ctx.fillRect(sx + DW - 6, sy + TH * 0.4 + DH - 1, 4, h)
  // Under-desk dark
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.beginPath()
  ctx.moveTo(sx - DW + 4, sy + TH * 0.4 + DH * 2 + h - 2)
  ctx.lineTo(sx + DW - 3, sy + TH * 0.4 + DH + h - 2)
  ctx.lineTo(sx + DW - 3, sy + TH * 0.4 + DH)
  ctx.lineTo(sx - DW + 4, sy + TH * 0.4 + DH * 2)
  ctx.closePath(); ctx.fill()
}

// Monitor on desk
function dMonitor(ctx: CanvasRenderingContext2D, tx: number, ty: number,
  on: boolean, frame: number, screenContent?: string) {
  const [sx, sy] = iso(tx, ty)
  const bY = sy + TH * 0.4 + TH * 0.8  // top of desk surface
  const mH = 18, mW = 14
  const mX = sx - 2
  const mY = bY - mH - TH * 1.2

  // Stand
  ctx.fillStyle = '#333338'
  ctx.fillRect(mX + mW / 2 - 2, mY + mH, 4, 8)
  ctx.fillRect(mX + mW / 2 - 5, mY + mH + 8, 10, 3)

  // Screen bezel
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath(); ctx.roundRect(mX, mY, mW, mH, 2); ctx.fill()

  // Screen glow
  if (on) {
    const glow = 0.7 + Math.sin(frame * 0.05) * 0.15
    ctx.fillStyle = `rgba(60,${Math.floor(120 + Math.sin(frame * 0.03) * 20)},200,${glow})`
    ctx.beginPath(); ctx.roundRect(mX + 2, mY + 2, mW - 4, mH - 4, 1); ctx.fill()
    // Scan line
    const scanY = mY + 2 + ((frame * 0.8) % (mH - 4))
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(mX + 2, scanY, mW - 4, 2)
    // Power LED
    ctx.fillStyle = '#00ff88'
    ctx.beginPath(); ctx.arc(mX + mW - 3, mY + mH - 3, 1.5, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = '#111118'
    ctx.beginPath(); ctx.roundRect(mX + 2, mY + 2, mW - 4, mH - 4, 1); ctx.fill()
  }
}

// Office chair (ergonomic)
function dChair(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string) {
  const [sx, sy] = iso(tx, ty)
  const cY = sy + TH * 1.6
  // Base wheels (5 spokes)
  ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(sx, cY + 6)
    ctx.lineTo(sx + Math.cos(a) * 7, cY + 6 + Math.sin(a) * 3)
    ctx.stroke()
  }
  // Gas cylinder
  ctx.fillStyle = '#555'
  ctx.fillRect(sx - 2, cY - 2, 4, 10)
  // Seat cushion
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.ellipse(sx, cY - 4, 8, 5, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.5; ctx.stroke()
  // Back rest
  ctx.fillStyle = col
  ctx.beginPath(); ctx.roundRect(sx - 6, cY - 18, 12, 12, 3); ctx.fill()
  ctx.strokeStyle = dk(col, 20); ctx.lineWidth = 0.5; ctx.stroke()
  // Armrests
  ctx.fillStyle = dk(col, 30)
  ctx.fillRect(sx - 8, cY - 12, 2, 8)
  ctx.fillRect(sx + 6, cY - 12, 2, 8)
}

// Wall whiteboard
function dWhiteboard(ctx: CanvasRenderingContext2D, sx: number, sy: number, col: string, frame: number) {
  const w = 28, h = 16
  const bx = sx - w/2, by = sy - h - 2
  // Board body
  ctx.fillStyle = '#F0F0EE'
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 2); ctx.fill()
  // Frame
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke()
  // Writing lines (random but stable)
  ctx.strokeStyle = '#33333388'; ctx.lineWidth = 0.8
  for (let i = 0; i < 3; i++) {
    const lx = bx + 3 + (i * 7)
    ctx.beginPath(); ctx.moveTo(lx, by + 4); ctx.lineTo(lx + 5 + i*2, by + 4); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(lx, by + 8); ctx.lineTo(lx + 4, by + 8); ctx.stroke()
  }
  // Tray with markers
  ctx.fillStyle = '#DDD'
  ctx.fillRect(bx + 2, by + h, w - 4, 3)
  ctx.fillStyle = col
  ctx.fillRect(bx + 4, by + h, 3, 3)
  ctx.fillStyle = '#e879f9'
  ctx.fillRect(bx + 9, by + h, 3, 3)
}

// Potted plant (CodeMap style leaf sphere + pot)
function dPlant(ctx: CanvasRenderingContext2D, tx: number, ty: number, size: number, frame: number) {
  const [sx, sy] = iso(tx, ty)
  const bx = sx, by = sy + TH * 1.5
  const sway = Math.sin(frame * 0.02) * 1.5
  // Pot
  ctx.fillStyle = '#B86A30'
  ctx.beginPath()
  ctx.moveTo(bx - size * 0.5, by)
  ctx.lineTo(bx + size * 0.5, by)
  ctx.lineTo(bx + size * 0.4, by + size * 0.7)
  ctx.lineTo(bx - size * 0.4, by + size * 0.7)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = dk('#B86A30', 20); ctx.lineWidth = 0.5; ctx.stroke()
  // Soil
  ctx.fillStyle = '#3A2010'
  ctx.beginPath(); ctx.ellipse(bx, by, size * 0.5, size * 0.2, 0, 0, Math.PI * 2); ctx.fill()
  // Stem
  ctx.strokeStyle = '#4A8020'; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + sway * 0.3, by - size); ctx.stroke()
  // Leaves (3 layers)
  const leafColors = ['#2A8A30', '#3AAA40', '#4ABB50']
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.ellipse(bx + sway * (0.3 + i * 0.1), by - size - i * size * 0.3,
      size * (0.8 - i * 0.15), size * (0.5 - i * 0.1), 0, 0, Math.PI * 2)
    ctx.fillStyle = leafColors[i]; ctx.fill()
  }
}

// Server rack (for Dev/Intel rooms)
function dServer(ctx: CanvasRenderingContext2D, tx: number, ty: number, frame: number) {
  const [sx, sy] = iso(tx, ty)
  // Draw as an iso block
  dBlock(ctx, tx, ty, 2, '#1a1a24', '#252530', '#1e1e2a')
  // LED panel on left face
  const lx = sx - TW * 0.8
  const ly = sy + TH - 15
  const leds = ['#00ff44', '#0088ff', '#ff4400', '#00ff44', '#0088ff']
  leds.forEach((c, i) => {
    const blink = (frame + i * 20) % 60 < 35
    ctx.fillStyle = blink ? c : dk(c, 60)
    ctx.beginPath(); ctx.arc(lx + i * 5, ly, 1.5, 0, Math.PI * 2); ctx.fill()
  })
  // Drive slots
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#333344'
    ctx.fillRect(lx, ly + 4 + i * 5, 18, 3)
    ctx.fillStyle = '#2a2a38'
    ctx.fillRect(lx + 1, ly + 5 + i * 5, 16, 1)
  }
}

// Coffee machine (break area prop)
function dCoffee(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  // Body
  ctx.fillStyle = '#303038'
  ctx.beginPath(); ctx.roundRect(sx - 7, sy - 18, 14, 18, 2); ctx.fill()
  // Display
  ctx.fillStyle = '#00aa66'
  ctx.beginPath(); ctx.roundRect(sx - 4, sy - 16, 8, 5, 1); ctx.fill()
  // Cup
  ctx.fillStyle = '#EEE'
  ctx.beginPath(); ctx.roundRect(sx - 3, sy - 3, 6, 3, 1); ctx.fill()
  // Steam
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.quadraticCurveTo(sx + 3, sy - 9, sx, sy - 13); ctx.stroke()
}

// Meeting table (bigger, multi-tile centered)
function dTable(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string) {
  const [sx, sy] = iso(tx, ty)
  // Extended table surface (2 tiles wide)
  const TW2 = TW * 1.6, TH2 = TH * 1.6
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TW2, sy + TH2)
  ctx.lineTo(sx, sy + TH2 * 2)
  ctx.lineTo(sx - TW2, sy + TH2)
  ctx.closePath()
  ctx.fillStyle = col; ctx.fill()
  ctx.strokeStyle = dk(col, 25); ctx.lineWidth = 0.8; ctx.stroke()
  // Center item (notebook, laptop)
  ctx.fillStyle = '#F0E8D8'
  ctx.beginPath(); ctx.roundRect(sx - 8, sy + TH2 - 4, 16, 10, 1); ctx.fill()
  // Table legs (visible front ones)
  ctx.fillStyle = dk(col, 40)
  ctx.fillRect(sx - TW2 + 3, sy + TH2 * 2, 4, 6)
  ctx.fillRect(sx + TW2 - 7, sy + TH2, 4, 6)
}

// Bookshelf (back wall decoration)
function dShelf(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  const sw = 22, sh = 20
  const bx = sx - sw/2, by = sy - sh - 2
  // Shelf body
  ctx.fillStyle = '#B89060'
  ctx.beginPath(); ctx.roundRect(bx, by, sw, sh, 1); ctx.fill()
  ctx.strokeStyle = dk('#B89060', 20); ctx.lineWidth = 0.6; ctx.stroke()
  // Books (colored spines)
  const bookColors = ['#E84040','#4080E8','#40C060','#C0A020','#8040C0','#E06020']
  const bw = 3
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = bookColors[i]
    ctx.fillRect(bx + 2 + i * (bw + 1), by + 3, bw, sh - 6)
  }
  // Shelf divider
  ctx.fillStyle = '#C8A070'
  ctx.fillRect(bx, by + sh/2, sw, 2)
}

// Surveillance monitor (Intel Den)
function dSurveillance(ctx: CanvasRenderingContext2D, sx: number, sy: number, frame: number) {
  const w = 26, h = 16
  const bx = sx - w/2, by = sy - h - 2
  // Bezel
  ctx.fillStyle = '#0A0A12'
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 2); ctx.fill()
  // Grid of 4 camera feeds
  const noise = Math.random() * 0.1
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const fx = bx + 2 + c * (w/2 - 2), fy = by + 2 + r * (h/2 - 1)
      const brightness = 0.3 + noise + Math.sin(frame * 0.04 + r * 2 + c) * 0.05
      ctx.fillStyle = `rgba(0,${Math.floor(brightness * 180)},0,0.9)`
      ctx.fillRect(fx, fy, w/2 - 3, h/2 - 2)
    }
  }
  // Divider lines
  ctx.strokeStyle = '#1a1a28'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(bx + w/2, by + 2); ctx.lineTo(bx + w/2, by + h - 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(bx + 2, by + h/2); ctx.lineTo(bx + w - 2, by + h/2); ctx.stroke()
  // REC indicator
  ctx.fillStyle = `rgba(255,0,0,${(frame % 60 < 30) ? 0.9 : 0.3})`
  ctx.beginPath(); ctx.arc(bx + 3, by + 3, 2, 0, Math.PI * 2); ctx.fill()
}

// Ceiling light (recessed, casts glow)
function dCeilingLight(ctx: CanvasRenderingContext2D, tx: number, ty: number, col: string, frame: number) {
  const [sx, sy] = iso(tx, ty)
  const lY = sy + TH  // at tile center height
  // Glow cone on floor
  const grd = ctx.createRadialGradient(sx, lY, 0, sx, lY, 28)
  grd.addColorStop(0, col + '22')
  grd.addColorStop(1, 'transparent')
  ctx.fillStyle = grd
  ctx.beginPath(); ctx.ellipse(sx, lY + 10, 28, 14, 0, 0, Math.PI * 2); ctx.fill()
}

// ── Agent drawing (CodeMap style, ported) ────────────────────────────

// Hair palettes (dark, mid, light) — one per character slot
const HAIR_PALETTES = [
  { dark: '#2A1808', mid: '#3C200A', light: '#5A3010' },  // dark brown
  { dark: '#F5E0A0', mid: '#F8EC80', light: '#FFF8C0' },  // blonde
  { dark: '#1A1A1A', mid: '#282828', light: '#404040' },  // black
  { dark: '#8B4010', mid: '#A05020', light: '#C07030' },  // auburn
  { dark: '#808080', mid: '#A0A0A0', light: '#C0C0C0' },  // grey
]
// Skin tones
const SKIN_TONES = ['#F0C8A0','#E0B880','#C8955A','#A06040','#F5D5B5']

function dAgent(ctx: CanvasRenderingContext2D, sx: number, sy: number,
  col: string, frame: number, moving: boolean, colorIdx = 0, isIdle = false) {
  // Ground shadow
  ctx.save(); ctx.globalAlpha = 0.2
  ctx.beginPath(); ctx.ellipse(sx, sy + 1, 9, 5, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#000'; ctx.fill(); ctx.restore()

  const walk = moving ? Math.sin(frame * 0.28) * 2.8 : 0
  const hair = HAIR_PALETTES[colorIdx % HAIR_PALETTES.length]
  const skin = SKIN_TONES[colorIdx % SKIN_TONES.length]
  const pantsCol = colorIdx % 2 === 0 ? '#1e2035' : '#252015'

  // Shoes
  ctx.fillStyle = '#1a1a20'
  ctx.fillRect(sx - 5 + walk * 0.5, sy - 4, 4, 3)
  ctx.fillRect(sx + 1 - walk * 0.5, sy - 4, 4, 3)
  // Legs (alternating walk)
  ctx.fillStyle = pantsCol
  ctx.fillRect(sx - 5, sy - 11 + walk * 0.6, 4, 8)
  ctx.fillRect(sx + 1, sy - 11 - walk * 0.6, 4, 8)
  // Body (agent color shirt)
  ctx.fillStyle = col
  ctx.beginPath(); ctx.roundRect(sx - 6, sy - 20, 12, 10, 2); ctx.fill()
  // Shirt highlight
  ctx.fillStyle = lt(col, 30)
  ctx.fillRect(sx - 5, sy - 20, 4, 3)
  // Shirt shadow line (collar seam)
  ctx.strokeStyle = dk(col, 30); ctx.lineWidth = 0.8
  ctx.beginPath(); ctx.moveTo(sx, sy - 20); ctx.lineTo(sx, sy - 10); ctx.stroke()
  // Arms
  const arm = moving ? walk * 0.35 : 0
  ctx.fillStyle = col
  ctx.fillRect(sx - 9, sy - 20 + arm, 3, 7)
  ctx.fillRect(sx + 6, sy - 20 - arm, 3, 7)
  // Hands
  ctx.fillStyle = skin
  ctx.fillRect(sx - 9, sy - 14 + arm, 3, 3)
  ctx.fillRect(sx + 6, sy - 14 - arm, 3, 3)
  // Neck
  ctx.fillStyle = skin; ctx.fillRect(sx - 2, sy - 23, 4, 4)
  // Head
  ctx.fillStyle = skin
  ctx.beginPath(); ctx.roundRect(sx - 5, sy - 33, 10, 11, 3); ctx.fill()
  // Face shadow
  ctx.fillStyle = dk(skin, 20)
  ctx.fillRect(sx + 3, sy - 28, 2, 6)
  // Eyes (blink every 200 frames)
  const blinkPhase = (frame + colorIdx * 37) % 200
  if (blinkPhase >= 5) {
    ctx.fillStyle = '#30303A'
    ctx.fillRect(sx - 3, sy - 29, 2, 2)
    ctx.fillRect(sx + 1, sy - 29, 2, 2)
    ctx.fillStyle = '#ffffff66'
    ctx.fillRect(sx - 3, sy - 29, 1, 1)
    ctx.fillRect(sx + 1, sy - 29, 1, 1)
  } else {
    // Closed eyes
    ctx.fillStyle = '#30303A'
    ctx.fillRect(sx - 3, sy - 28, 2, 1)
    ctx.fillRect(sx + 1, sy - 28, 2, 1)
  }
  // Mouth
  ctx.fillStyle = dk(skin, 30)
  ctx.fillRect(sx - 1, sy - 24, 2, 1)
  // Hair (3 layers for depth)
  ctx.fillStyle = hair.dark
  ctx.beginPath(); ctx.arc(sx, sy - 30, 5.5, Math.PI, 0); ctx.fill()
  ctx.beginPath(); ctx.arc(sx - 5, sy - 28, 3, 0.8 * Math.PI, 1.5 * Math.PI); ctx.fill()
  ctx.beginPath(); ctx.arc(sx + 5, sy - 28, 3, 1.5 * Math.PI, 0.2 * Math.PI); ctx.fill()
  ctx.fillStyle = hair.mid
  ctx.beginPath(); ctx.arc(sx - 1, sy - 31, 3.5, Math.PI, 0); ctx.fill()
  ctx.fillStyle = hair.light
  ctx.fillRect(sx - 3, sy - 33, 4, 2)

  // ZZZ animation for idle agents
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

  // Tail
  ctx.beginPath()
  ctx.moveTo(sx - 3, by + bh); ctx.lineTo(sx, by + bh + 5); ctx.lineTo(sx + 3, by + bh)
  ctx.closePath(); ctx.fillStyle = active ? '#fffce8' : '#f0f4ff'; ctx.fill()
  ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke()

  // Active pulse dot
  if (active) {
    ctx.fillStyle = col
    ctx.beginPath(); ctx.arc(bx + 5, by + bh / 2, 2.5, 0, Math.PI * 2); ctx.fill()
  }
  ctx.fillStyle = '#1a1a2e'
  ctx.font = active ? 'bold 8px monospace' : '8px monospace'
  ctx.fillText(txt, bx + (active ? 11 : 6), by + bh - 4)
}

// ── Room interior drawing ──────────────────────────────────────────────

// Draws all furniture and decor for a room (called within diagonal iteration)
function drawRoomFurniture(ctx: CanvasRenderingContext2D, room: Room, roomId: string, tx: number, ty: number, frame: number) {
  const [sx, sy] = iso(tx, ty)
  const relX = tx - room.x
  const relY = ty - room.y

  // === CONTENT STUDIO ===
  if (roomId === 'content') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#D4B480'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#EC4899')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#D4B480'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#06b6d4')
    if (relX === 0 && relY === 3) dPlant(ctx, tx, ty, 8, frame)
    if (relX === 4 && relY === 3) dPlant(ctx, tx, ty, 6, frame)
    // Camera tripod
    if (relX === 2 && relY === 1) {
      ctx.fillStyle = '#444'
      ctx.fillRect(sx - 1, sy - 20, 2, 18)
      ctx.fillRect(sx - 6, sy - 2, 12, 2)
      ctx.fillStyle = '#222'
      ctx.beginPath(); ctx.roundRect(sx - 5, sy - 26, 10, 7, 1); ctx.fill()
      ctx.fillStyle = '#4488FF44'
      ctx.beginPath(); ctx.arc(sx + 3, sy - 22, 2.5, 0, Math.PI * 2); ctx.fill()
    }
    // Wall screen (at back wall)
    if (relX === 0 && relY === 1) {
      const glow = 0.6 + Math.sin(frame * 0.04) * 0.2
      ctx.fillStyle = `rgba(236,72,153,${glow * 0.3})`
      ctx.beginPath(); ctx.ellipse(sx - TW * 0.5, sy, TW * 0.6, TH * 2, 0, 0, Math.PI * 2); ctx.fill()
    }
    if (relX === 0 && relY === 2) dWhiteboard(ctx, sx - TW * 0.6, sy - TH, room.accent, frame)
  }

  // === DEV WORKSHOP ===
  if (roomId === 'dev') {
    if (relX === 0 && relY === 2) dServer(ctx, tx, ty, frame)
    if (relX === 0 && relY === 3) dServer(ctx, tx, ty, frame)
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A4A'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#FACC15')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A4A'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#8b5cf6')
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
    // Neon glow on floor
    if (relX === 2 && relY === 3) {
      const g2 = ctx.createRadialGradient(sx, sy+TH, 0, sx, sy+TH, 20)
      g2.addColorStop(0, '#FACC1522'); g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(sx, sy+TH, 20, 10, 0, 0, Math.PI*2); ctx.fill()
    }
  }

  // === RESEARCH LAB ===
  if (roomId === 'research') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#B8A870'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#22C55E')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#B8A870'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#a855f7')
    if (relX === 0 && relY === 2) { dShelf(ctx, sx - TW * 0.7, sy - TH); }
    if (relX === 0 && relY === 4) dPlant(ctx, tx, ty, 10, frame)
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 8, frame)
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
  }

  // === BUSINESS HUB ===
  if (roomId === 'business') {
    // Central meeting table
    if (relX === 2 && relY === 2) dTable(ctx, tx, ty, '#C89060')
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#F97316')
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#10b981')
    if (relX === 1 && relY === 1) dChair(ctx, tx, ty, '#e879f9')
    if (relX === 0 && relY === 3) { dCoffee(ctx, sx - TW * 0.4, sy - TH * 0.6) }
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 8, frame)
    // Presentation screen on back wall
    if (relX === 0 && relY === 2) {
      const pw = 20, ph = 12
      ctx.fillStyle = '#FFFDE8'
      ctx.beginPath(); ctx.roundRect(sx - TW * 0.8, sy - ph - 12, pw, ph, 2); ctx.fill()
      ctx.strokeStyle = '#F97316'; ctx.lineWidth = 1.5; ctx.stroke()
    }
  }

  // === HIVE HQ (OPS) ===
  if (roomId === 'ops') {
    // Executive desk
    if (relX === 1 && relY === 2) {
      dDesk(ctx, tx, ty, '#3A3A6A')
      dMonitor(ctx, tx, ty, true, frame)
    }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#818CF8')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#3A3A6A'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#38bdf8')
    // Large wall screen (command center)
    if (relX === 0 && relY === 1) {
      const scol = `rgba(99,102,241,${0.5 + Math.sin(frame * 0.04) * 0.15})`
      ctx.fillStyle = scol
      ctx.beginPath(); ctx.ellipse(sx - TW * 0.5, sy - TH, TW * 0.7, TH * 2.5, 0, 0, Math.PI * 2); ctx.fill()
    }
    if (relX === 0 && relY === 2) dWhiteboard(ctx, sx - TW * 0.6, sy - TH, '#818CF8', frame)
    if (relX === 4 && relY === 0) dServer(ctx, tx, ty, frame)
  }

  // === GROWTH GARDEN ===
  if (roomId === 'growth') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#90A870'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#F43F5E')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#90A870'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#0ea5e9')
    // Many plants (growth theme)
    if (relX === 0 && relY === 1) dPlant(ctx, tx, ty, 12, frame)
    if (relX === 4 && relY === 1) dPlant(ctx, tx, ty, 10, frame)
    if (relX === 0 && relY === 4) dPlant(ctx, tx, ty, 8, frame)
    if (relX === 4 && relY === 4) dPlant(ctx, tx, ty, 9, frame)
    if (relX === 2 && relY === 4) dPlant(ctx, tx, ty, 7, frame)
    if (relX === 2 && relY === 1) dWhiteboard(ctx, sx, sy - TH, room.accent, frame)
  }

  // === INTEL DEN ===
  if (roomId === 'intel') {
    if (relX === 1 && relY === 2) { dDesk(ctx, tx, ty, '#202838'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 1 && relY === 3) dChair(ctx, tx, ty, '#475569')
    if (relX === 3 && relY === 2) { dDesk(ctx, tx, ty, '#202838'); dMonitor(ctx, tx, ty, true, frame) }
    if (relX === 3 && relY === 3) dChair(ctx, tx, ty, '#64748b')
    // Surveillance screens on back walls
    if (relX === 0 && relY === 1) dSurveillance(ctx, sx - TW * 0.6, sy - TH, frame)
    if (relX === 0 && relY === 3) dSurveillance(ctx, sx - TW * 0.6, sy - TH * 0.5, frame)
    if (relX === 1 && relY === 1) dServer(ctx, tx, ty, frame)
    if (relX === 3 && relY === 1) dServer(ctx, tx, ty, frame)
  }
}

// ── Corridor & path tile ──────────────────────────────────────────────
function isCorridorTile(tx: number, ty: number): boolean {
  const inRow = (ty === 6 || ty === 7 || ty === 13 || ty === 14)
  const inCol = (tx === 6 || tx === 12)
  // Stairwell connecting Ops to Intel
  const isStair = tx >= 7 && tx <= 11 && (ty === 13 || ty === 14)
  return inRow || inCol || isStair
}

function dCorridor(ctx: CanvasRenderingContext2D, tx: number, ty: number, frame: number) {
  const col = (tx + ty) % 2 === 0 ? '#888078' : '#807870'
  dTile(ctx, tx, ty, col)
  // Tile grout
  const [sx, sy] = iso(tx, ty)
  ctx.strokeStyle = '#605850'; ctx.lineWidth = 0.5
  ctx.beginPath()
  ctx.moveTo(sx, sy); ctx.lineTo(sx - TW, sy + TH); ctx.lineTo(sx, sy + TH * 2); ctx.lineTo(sx + TW, sy + TH); ctx.closePath()
  ctx.stroke()
  // Stair markings
  if (tx >= 7 && tx <= 11 && ty === 13) {
    ctx.fillStyle = '#A08880'
    ctx.beginPath(); ctx.moveTo(sx - TW * 0.8, sy + TH * 0.8); ctx.lineTo(sx, sy + TH * 1.8); ctx.lineTo(sx + TW * 0.8, sy + TH * 0.8); ctx.lineTo(sx, sy + TH * -0.2); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = '#60504888'; ctx.lineWidth = 0.8; ctx.stroke()
  }
}

// ── Agent walk state ───────────────────────────────────────────────────
interface Walk {
  id: string; room: RoomId
  tx: number; ty: number
  targetTx: number; targetTy: number
  moving: boolean
  idleTimer: number
  talkTimer: number
}

function pickTarget(room: RoomId): { tx: number; ty: number } {
  const r = ROOMS[room]
  for (let tries = 0; tries < 15; tries++) {
    const tx = r.x + 1 + Math.floor(Math.random() * (r.w - 2))
    const ty = r.y + 1 + Math.floor(Math.random() * (r.h - 2))
    if (tx !== r.x && ty !== r.y) return { tx, ty }
  }
  return { tx: r.x + 2, ty: r.y + 2 }
}

// ── Main component ────────────────────────────────────────────────────
export default function PixelPage() {
  const { agents } = useRealtimeAgents()
  const { signals } = useRealtimeSignals()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const walksRef  = useRef<Walk[]>([])
  const frameRef  = useRef(0)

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

      // ── Background ─────────────────────────────────────────
      const bg = ctx.createLinearGradient(0, 0, 0, CH)
      bg.addColorStop(0, '#101828'); bg.addColorStop(1, '#182030')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, CH)

      // ── Update agent walks ─────────────────────────────────
      const walks = walksRef.current
      for (const w of walks) {
        const dx = w.targetTx - w.tx, dy = w.targetTy - w.ty
        const dist = Math.sqrt(dx*dx + dy*dy)
        if (dist < 0.3) {
          w.moving = false
          w.idleTimer--
          if (w.idleTimer <= 0) {
            const t = pickTarget(w.room)
            w.targetTx = t.tx; w.targetTy = t.ty
            w.idleTimer = 120 + Math.floor(Math.random() * 240)
          }
        } else {
          w.moving = true
          const spd = 1.4 / 60
          if (Math.abs(dx) > Math.abs(dy)) w.tx += Math.sign(dx) * Math.min(spd, Math.abs(dx))
          else                             w.ty += Math.sign(dy) * Math.min(spd, Math.abs(dy))
        }
        w.talkTimer = Math.max(0, w.talkTimer - 1)
        if (w.talkTimer === 0) w.talkTimer = 300 + Math.floor(Math.random() * 400)
      }

      // ── Render map (painter's algorithm: diagonal slices) ──
      const MAX_D = 46
      for (let d = 0; d <= MAX_D; d++) {
        for (let tx = 0; tx <= 22; tx++) {
          const ty = d - tx
          if (ty < 0 || ty > 22) continue

          // Determine which room this tile belongs to
          let tileRoom: [RoomId, Room] | null = null
          for (const [rid, r] of Object.entries(ROOMS) as [RoomId, Room][]) {
            if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) {
              tileRoom = [rid, r]; break
            }
          }

          if (tileRoom) {
            const [rid, r] = tileRoom

            // ── Floor tile ──────────────────────────────
            dFloor(ctx, tx, ty, r.floorA, r.floorB)

            // ── Ambient light pools ─────────────────────
            if ((tx + ty) % 4 === 0) dCeilingLight(ctx, tx, ty, r.accent, frame)

            // ── Left (west) wall: tx = r.x ──────────────
            if (tx === r.x) {
              const hasWin = ty === r.y + 1 || ty === r.y + 3
              dWall(ctx, tx, ty, r.wall, r.trim, 'left', hasWin, frame)
            }

            // ── Back (north) wall: ty = r.y ─────────────
            if (ty === r.y) {
              const hasWin = tx === r.x + 1 || tx === r.x + 3
              dWall(ctx, tx, ty, r.wall, r.trim, 'right', hasWin, frame)
            }

            // ── Furniture for this tile ──────────────────
            drawRoomFurniture(ctx, r, rid, tx, ty, frame)

          } else if (isCorridorTile(tx, ty)) {
            // ── Corridor ────────────────────────────────
            dCorridor(ctx, tx, ty, frame)
          }
          // else: outside map — no render

          // ── Agents on this diagonal ──────────────────
          const agentsHere = walks.filter(w =>
            Math.floor(w.tx + 0.5) === tx && Math.floor(w.ty + 0.5) === ty
          )
          for (const w of agentsHere) {
            const [sx, sy] = iso(w.tx, w.ty)
            const agentDef = agents.find(a => a.id === w.id)
            const col = AC[w.id] ?? '#888'
            const isActive = agentDef?.status === 'working' || agentDef?.status === 'thinking'
            const isIdle = !agentDef || agentDef.status === 'idle'
            const colorIdx = AGENT_COLOR_IDX[w.id] ?? 0

            if (isActive) {
              ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 14
              dAgent(ctx, sx, sy + TH, col, frame, w.moving, colorIdx, false)
              ctx.restore()
            } else {
              dAgent(ctx, sx, sy + TH, col, frame, w.moving, colorIdx, isIdle)
            }
          }
        }
      }

      // ── Name tags + speech bubbles (above everything) ─────
      for (const w of walks) {
        const agentDef = agents.find(a => a.id === w.id)
        const col = AC[w.id] ?? '#888'
        const [sx, sy] = iso(w.tx, w.ty)

        // Name tag (always visible, small)
        const nameCapitalized = w.id.charAt(0).toUpperCase() + w.id.slice(1)
        ctx.font = 'bold 7px monospace'
        const ntw = ctx.measureText(nameCapitalized).width
        const ntx = sx - ntw / 2 - 3, nty = sy + TH - 40
        ctx.fillStyle = 'rgba(0,0,0,0.55)'
        ctx.beginPath(); ctx.roundRect(ntx, nty, ntw + 6, 10, 2); ctx.fill()
        ctx.fillStyle = col
        ctx.fillText(nameCapitalized, ntx + 3, nty + 8)

        // Speech bubble (only for active or talkTimer)
        if (!agentDef) continue
        const isActive = agentDef.status === 'working' || agentDef.status === 'thinking'
        if (!isActive && w.talkTimer > 320) continue

        const sig = signals.find(s => s.agentId === w.id)
        const txt = isActive && sig ? sig.message : agentDef.role
        dBubble(ctx, sx, sy + TH, txt, col, isActive)
      }

      // ── HUD: room label overlays ───────────────────────────
      for (const [rid, r] of Object.entries(ROOMS) as [RoomId, Room][]) {
        const cx = r.x + r.w / 2 - 0.5
        const cy = r.y + r.h / 2 - 0.5
        const [sx, sy] = iso(cx, cy)
        ctx.font = 'bold 9px sans-serif'
        const tw2 = ctx.measureText(r.label).width
        ctx.fillStyle = r.dark ? 'rgba(10,10,20,0.75)' : 'rgba(240,235,225,0.75)'
        ctx.beginPath(); ctx.roundRect(sx - tw2/2 - 5, sy + TH - 3, tw2 + 10, 14, 3); ctx.fill()
        ctx.fillStyle = r.accent
        ctx.fillText(r.label, sx - tw2/2, sy + TH + 9)
      }

      // ── Ambient particles ──────────────────────────────────
      ctx.save(); ctx.globalAlpha = 0.5
      for (let i = 0; i < 8; i++) {
        const px = 200 + i * 120 + Math.sin(frame * 0.01 + i) * 15
        const py = 250 + Math.sin(frame * 0.013 + i * 1.4) * 50
        ctx.globalAlpha = (Math.sin(frame * 0.04 + i * 2) * 0.5 + 0.5) * 0.4
        ctx.fillStyle = ['#ffd700','#88ff88','#88ccff','#ffaacc'][i % 4]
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
    <div className="min-h-screen bg-[#101828] flex flex-col">
      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#101828]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4">
          <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">← Dashboard</Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-yellow-400 flex items-center justify-center text-black font-black text-xs">⬡</div>
            <span className="text-white font-black text-sm tracking-tight">THE HIVE</span>
            <span className="text-white/30 text-xs">/ Office World</span>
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

      {/* Canvas */}
      <div className="flex-1 flex flex-col items-center pt-2">
        <canvas
          ref={canvasRef}
          width={CW} height={CH}
          className="max-w-full"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Room legend */}
        <div className="flex flex-wrap gap-2 justify-center mt-3 mb-4 px-4">
          {(Object.entries(ROOMS) as [RoomId, Room][]).map(([rid, r]) => {
            const ids = TEAM_AGENTS[rid] ?? []
            const activeN = agents.filter(a => ids.includes(a.id) && (a.status==='working'||a.status==='thinking')).length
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

'use client'

/**
 * /pixel — Live Canvas 2D Agent Office
 * Visual style ported exactly from CodeMap (github.com/JamsusMaximus/codemap)
 *
 * Matches CodeMap:
 *  - Pixel art characters: hair / body / arms / legs / feet (agent.ts)
 *  - Wood & tile floors with planks/grout (room.ts)
 *  - Walls with crown molding + baseboards (room.ts)
 *  - Movement: larger-axis priority (agent-movement.ts moveTowardsTarget)
 *  - ZZZ idle animation, speech bubbles, ground shadow ellipse
 *  - Blink every 180 frames
 */

import { useRealtimeAgents } from '@/lib/hooks/useRealtimeAgents'
import { useRealtimeSignals } from '@/lib/hooks/useRealtimeSignals'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

// ── Canvas ─────────────────────────────────────────────────────────────
const TILE = 16   // CodeMap TILE_SIZE = 16
const CW   = 924
const CH   = 496

// ── Colour palettes (CodeMap CHARACTER_PALETTES) ─────────────────────
const SKIN    = { base: '#F0C8A0', shadow: '#D4A070' }
const OUTLINE = '#282018'
type Palette = { hair: { dark: string; mid: string; light: string }; shirt: { dark: string; mid: string; light: string }; pants: { base: string; shadow: string } }
const PALETTES: Palette[] = [
  { hair: { dark: '#2C1810', mid: '#5C3820', light: '#8C5838' }, shirt: { dark: '#1a3a6e', mid: '#2952a3', light: '#4a72c3' }, pants: { base: '#2a2a3a', shadow: '#1a1a28' } },
  { hair: { dark: '#1a1a1a', mid: '#333333', light: '#666666' }, shirt: { dark: '#2d6a2d', mid: '#3d8a3d', light: '#5aaa5a' }, pants: { base: '#3a2a1a', shadow: '#2a1a0a' } },
  { hair: { dark: '#8B4513', mid: '#CD853F', light: '#DEB887' }, shirt: { dark: '#8B0000', mid: '#CC0000', light: '#FF4444' }, pants: { base: '#2a2a2a', shadow: '#1a1a1a' } },
  { hair: { dark: '#B8860B', mid: '#DAA520', light: '#FFD700' }, shirt: { dark: '#800080', mid: '#AA00AA', light: '#CC44CC' }, pants: { base: '#333333', shadow: '#222222' } },
  { hair: { dark: '#4B0082', mid: '#6A0DAD', light: '#9B30FF' }, shirt: { dark: '#C04000', mid: '#E05000', light: '#FF7020' }, pants: { base: '#2a3a2a', shadow: '#1a2a1a' } },
  { hair: { dark: '#B8860B', mid: '#DAA520', light: '#FFD700' }, shirt: { dark: '#006060', mid: '#008080', light: '#00AAAA' }, pants: { base: '#3a3a2a', shadow: '#2a2a1a' } },
  { hair: { dark: '#1a1a3a', mid: '#3a3a6a', light: '#6a6aaa' }, shirt: { dark: '#4a0060', mid: '#7a00a0', light: '#aa00e0' }, pants: { base: '#2a2a4a', shadow: '#1a1a3a' } },
]

// ── Floor style ────────────────────────────────────────────────────────
type FloorStyle = 'wood' | 'green' | 'blue' | 'cream' | 'lavender' | 'peach'
const FLOOR_CLRS: Record<FloorStyle, { base: string; hi: string; dk: string; gap: string }> = {
  wood:     { base: '#C8A87A', hi: '#D8B88A', dk: '#A88858', gap: '#7A5830' },
  green:    { base: '#9EC890', hi: '#AED8A0', dk: '#8EB880', gap: '#5E7850' },
  blue:     { base: '#90A8C8', hi: '#A0B8D8', dk: '#8098B8', gap: '#506080' },
  cream:    { base: '#EAE0C8', hi: '#F4ECD4', dk: '#DACFC0', gap: '#A09070' },
  lavender: { base: '#C0B8DA', hi: '#D0C8EA', dk: '#B0A8CA', gap: '#807898' },
  peach:    { base: '#E8C8B0', hi: '#F0D0B8', dk: '#D8B8A0', gap: '#A07858' },
}
const WALL_CLRS: Record<FloorStyle, { light: string; mid: string; dark: string; board: string }> = {
  wood:     { light: '#F5F0E8', mid: '#E8E0D8', dark: '#DCD4CC', board: '#706050' },
  green:    { light: '#E8F0E8', mid: '#D8E4D8', dark: '#C8D8C8', board: '#5A6A5A' },
  blue:     { light: '#E8EDF2', mid: '#D8E0EA', dark: '#C8D4E0', board: '#5A6680' },
  cream:    { light: '#F5F0E8', mid: '#E8E0D8', dark: '#DCD4CC', board: '#706050' },
  lavender: { light: '#F0ECF4', mid: '#E4DEE8', dark: '#D8D0DC', board: '#685878' },
  peach:    { light: '#F8F0EC', mid: '#ECE0D8', dark: '#E0D4CC', board: '#806050' },
}

function br(hex: string, amt: number): string {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

// ── Room definitions (tiles) ───────────────────────────────────────────
// Row 1:  content(18w) | gap | dev(18w) | gap | research(12w)
// Row 2:  business(12w)| gap | ops(9w)  | gap | growth(9w) | gap | intel(9w)
const T = (n: number) => n * TILE
const ROOMS = [
  { id: 'content',      label: 'CONTENT',      color: '#f59e0b', tx: 2,  ty: 2,  tw: 18, th: 12, fs: 'wood'     as FloorStyle },
  { id: 'dev',          label: 'DEV',          color: '#6366f1', tx: 21, ty: 2,  tw: 18, th: 12, fs: 'blue'     as FloorStyle },
  { id: 'research',     label: 'RESEARCH',     color: '#10b981', tx: 40, ty: 2,  tw: 12, th: 12, fs: 'green'    as FloorStyle },
  { id: 'business',     label: 'BUSINESS',     color: '#ec4899', tx: 2,  ty: 16, tw: 12, th: 12, fs: 'peach'    as FloorStyle },
  { id: 'ops',          label: 'OPS',          color: '#8b5cf6', tx: 15, ty: 16, tw: 9,  th: 12, fs: 'lavender' as FloorStyle },
  { id: 'growth',       label: 'GROWTH',       color: '#f43f5e', tx: 25, ty: 16, tw: 9,  th: 12, fs: 'cream'    as FloorStyle },
  { id: 'intelligence', label: 'INTEL',        color: '#64748b', tx: 35, ty: 16, tw: 9,  th: 12, fs: 'wood'     as FloorStyle },
] as const
type RoomId = typeof ROOMS[number]['id']
const ROOM_MAP = Object.fromEntries(ROOMS.map(r => [r.id, r])) as Record<RoomId, typeof ROOMS[number]>

// ── All 26 agents ──────────────────────────────────────────────────────
const AGENTS_DEF = [
  { id: 'pixel',    team: 'content' as RoomId,      icon: '🎨', slot: 0, ci: 0 },
  { id: 'quill',    team: 'content' as RoomId,      icon: '✍️',  slot: 1, ci: 1 },
  { id: 'buzz',     team: 'content' as RoomId,      icon: '📢', slot: 2, ci: 2 },
  { id: 'canvas',   team: 'content' as RoomId,      icon: '🖼️',  slot: 3, ci: 3 },
  { id: 'radar',    team: 'content' as RoomId,      icon: '📡', slot: 4, ci: 4 },
  { id: 'showcase', team: 'content' as RoomId,      icon: '🌟', slot: 5, ci: 5 },
  { id: 'minion',   team: 'dev' as RoomId,          icon: '💻', slot: 0, ci: 1 },
  { id: 'lint',     team: 'dev' as RoomId,          icon: '🔍', slot: 1, ci: 2 },
  { id: 'xalt',     team: 'dev' as RoomId,          icon: '🚀', slot: 2, ci: 3 },
  { id: 'probe',    team: 'dev' as RoomId,          icon: '🧪', slot: 3, ci: 4 },
  { id: 'spark',    team: 'dev' as RoomId,          icon: '💡', slot: 4, ci: 5 },
  { id: 'flux',     team: 'dev' as RoomId,          icon: '🎭', slot: 5, ci: 6 },
  { id: 'scout',    team: 'research' as RoomId,     icon: '🔭', slot: 0, ci: 2 },
  { id: 'sage',     team: 'research' as RoomId,     icon: '🧠', slot: 1, ci: 3 },
  { id: 'nexus',    team: 'research' as RoomId,     icon: '🕸️',  slot: 2, ci: 4 },
  { id: 'forge',    team: 'business' as RoomId,     icon: '🔨', slot: 0, ci: 0 },
  { id: 'ledger',   team: 'business' as RoomId,     icon: '💰', slot: 1, ci: 1 },
  { id: 'hunter',   team: 'business' as RoomId,     icon: '🎯', slot: 2, ci: 2 },
  { id: 'hivemind', team: 'ops' as RoomId,          icon: '👁️',  slot: 0, ci: 5 },
  { id: 'sentinel', team: 'ops' as RoomId,          icon: '🛡️',  slot: 1, ci: 6 },
  { id: 'tempo',    team: 'ops' as RoomId,          icon: '⏱️',  slot: 2, ci: 0 },
  { id: 'pulse',    team: 'growth' as RoomId,       icon: '📧', slot: 0, ci: 2 },
  { id: 'orbit',    team: 'growth' as RoomId,       icon: '📊', slot: 1, ci: 3 },
  { id: 'vibe',     team: 'growth' as RoomId,       icon: '🎵', slot: 2, ci: 4 },
  { id: 'phantom',  team: 'intelligence' as RoomId, icon: '👻', slot: 0, ci: 1 },
  { id: 'echo',     team: 'intelligence' as RoomId, icon: '📻', slot: 1, ci: 6 },
]

const TEAM_COLOR: Record<string, string> = {}
AGENTS_DEF.forEach(a => { TEAM_COLOR[a.id] = ROOM_MAP[a.team]?.color ?? '#6366f1' })

// ── Desk positions within rooms (pixel coords) ─────────────────────────
function deskPos(teamId: RoomId, slot: number) {
  const r   = ROOM_MAP[teamId]
  const px  = T(r.tx)
  const py  = T(r.ty)
  const big = teamId === 'content' || teamId === 'dev'
  const cols = big ? 3 : 2
  const col  = slot % cols
  const row  = Math.floor(slot / cols)
  return { x: px + 38 + col * (big ? 72 : 60), y: py + 52 + row * 72 }
}

// ── Idle positions (bottom third of room, spread out) ─────────────────
function idlePos(teamId: RoomId, slot: number) {
  const r   = ROOM_MAP[teamId]
  const px  = T(r.tx)
  const py  = T(r.ty)
  const pw  = T(r.tw)
  const ph  = T(r.th)
  const total = AGENTS_DEF.filter(a => a.team === teamId).length
  const step  = Math.max(20, Math.floor((pw - 40) / Math.max(total - 1, 1)))
  return { x: px + 20 + slot * step, y: py + ph - 30 }
}

// ── Drawing: floor (ported CodeMap room.ts) ────────────────────────────
function drawFloor(ctx: CanvasRenderingContext2D, px: number, py: number, pw: number, ph: number, fs: FloorStyle) {
  const c = FLOOR_CLRS[fs]
  ctx.fillStyle = c.base
  ctx.fillRect(px, py, pw, ph)
  // Plank / grout lines
  ctx.fillStyle = c.gap
  for (let y = py; y <= py + ph; y += TILE) ctx.fillRect(px, y, pw, 1)
  // Staggered vertical joints
  for (let row = 0; row * TILE < ph; row++) {
    const stagger = row % 2 === 0 ? 0 : TILE
    for (let x = px + stagger; x < px + pw; x += TILE * 2) ctx.fillRect(x, py + row * TILE, 1, TILE)
  }
  // Top highlight on each plank
  ctx.fillStyle = c.hi; ctx.globalAlpha = 0.35
  for (let y = py + 1; y < py + ph; y += TILE) ctx.fillRect(px, y, pw, 1)
  ctx.globalAlpha = 1
}

// ── Drawing: walls (ported CodeMap room.ts) ───────────────────────────
function drawWalls(ctx: CanvasRenderingContext2D, px: number, py: number, pw: number, ph: number, fs: FloorStyle, roomColor: string) {
  const WH = 16
  const wc = WALL_CLRS[fs]
  // Top exterior wall
  ctx.fillStyle = wc.light; ctx.fillRect(px, py - WH, pw, WH)
  // Panel stitch lines
  ctx.strokeStyle = wc.mid; ctx.lineWidth = 1; ctx.globalAlpha = 0.2
  for (let i = 20; i < pw; i += 20) {
    ctx.beginPath(); ctx.moveTo(px + i, py - WH + 2); ctx.lineTo(px + i, py - 2); ctx.stroke()
  }
  ctx.globalAlpha = 1
  // Crown molding
  ctx.fillStyle = '#FAFAF8'; ctx.fillRect(px, py - WH, pw, 2)
  // Chair rail
  ctx.fillStyle = wc.mid;  ctx.fillRect(px, py - 4, pw, 4)
  ctx.fillStyle = wc.dark; ctx.fillRect(px, py - 2, pw, 2)
  // Baseboard top
  ctx.fillStyle = wc.board;      ctx.fillRect(px, py, pw, 5)
  ctx.fillStyle = br(wc.board, 0.2); ctx.fillRect(px, py, pw, 1)
  // Left exterior wall
  ctx.fillStyle = wc.mid;   ctx.fillRect(px - 12, py - WH, 12, ph + WH)
  ctx.fillStyle = wc.light; ctx.fillRect(px - 12, py - WH, 2, ph + WH)
  ctx.fillStyle = wc.dark;  ctx.fillRect(px - 2,  py - WH, 2, ph + WH)
  // Left baseboard
  ctx.fillStyle = wc.board;      ctx.fillRect(px, py, 5, ph)
  ctx.fillStyle = br(wc.board, 0.2); ctx.fillRect(px, py, 1, ph)
  // Coloured accent strip at top of wall (team colour)
  ctx.fillStyle = roomColor + '60'; ctx.fillRect(px, py - WH, pw, 3)
  ctx.fillStyle = roomColor + '99'; ctx.fillRect(px, py - WH, pw, 1)
}

// ── Drawing: desk (monitor + surface + chair) ─────────────────────────
function drawDesk(ctx: CanvasRenderingContext2D, px: number, py: number, active: boolean, color: string, tick: number) {
  // Desk surface
  ctx.fillStyle = active ? '#9A7A22' : '#5C4010'
  ctx.fillRect(px - 14, py + 8, 28, 10)
  ctx.fillStyle = active ? '#B08C2A' : '#6A5020'
  ctx.fillRect(px - 14, py + 8, 28, 2)
  // Monitor body
  ctx.fillStyle = '#181828'; ctx.fillRect(px - 7, py - 3, 15, 12)
  if (active) {
    ctx.fillStyle = color + 'bb'; ctx.fillRect(px - 6, py - 2, 13, 10)
    // Blinking cursor
    if (Math.sin(tick * 0.18) > 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 4, py + 1, 2, 6) }
  } else {
    ctx.fillStyle = '#1e1e2e'; ctx.fillRect(px - 6, py - 2, 13, 10)
  }
  // Monitor stand
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(px - 2, py + 9, 5, 2)
  // Chair
  ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px - 9, py + 19, 18, 3)
  ctx.fillStyle = '#303030'; ctx.fillRect(px - 7, py + 22, 14, 6)
}

// ── Drawing: pixel art agent (ported CodeMap agent.ts EXACTLY) ────────
function drawAgent(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  ci: number,
  name: string,
  isMoving: boolean,
  isIdleAnim: boolean,
  isWorking: boolean,
  isThinking: boolean,
  task: string,
  frame: number,
) {
  const palette     = PALETTES[ci % PALETTES.length]
  const scale       = 1.5
  const blinkCycle  = frame % 180
  const isBlinking  = blinkCycle > 168

  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)

  const headTop    = -32
  const bodyTop    = -16
  const legsTop    = -4
  const feetBottom =  4

  // Ground shadow (CodeMap exact)
  ctx.fillStyle = 'rgba(60,40,20,0.3)'
  ctx.beginPath(); ctx.ellipse(0, feetBottom + 2, 10, 3, 0, 0, Math.PI * 2); ctx.fill()

  // Walking legs (CodeMap exact)
  const walkCycle     = isMoving ? Math.sin(frame * 0.3) * 1.5 : 0
  const leftLegOff    =  walkCycle
  const rightLegOff   = -walkCycle

  ctx.fillStyle = palette.pants.shadow
  ctx.fillRect(-5, legsTop + leftLegOff, 4, 8)
  ctx.fillStyle = palette.pants.base
  ctx.fillRect(-5, legsTop + leftLegOff, 3, 7)
  ctx.fillStyle = palette.pants.shadow
  ctx.fillRect(1,  legsTop + rightLegOff, 4, 8)
  ctx.fillStyle = palette.pants.base
  ctx.fillRect(1,  legsTop + rightLegOff, 3, 7)

  // Feet
  ctx.fillStyle = OUTLINE
  ctx.fillRect(-6, feetBottom - 3 + leftLegOff,  5, 3)
  ctx.fillRect(1,  feetBottom - 3 + rightLegOff, 5, 3)

  // Body / torso
  ctx.fillStyle = palette.shirt.dark;  ctx.fillRect(-7, bodyTop, 14, 12)
  ctx.fillStyle = palette.shirt.mid;   ctx.fillRect(-6, bodyTop + 1, 12, 10)
  ctx.fillStyle = palette.shirt.light; ctx.fillRect(-5, bodyTop + 1,  4,  3)

  // Left arm
  ctx.fillStyle = palette.shirt.dark; ctx.fillRect(-10, bodyTop + 1, 4, 9)
  ctx.fillStyle = palette.shirt.mid;  ctx.fillRect(-10, bodyTop + 1, 3, 8)
  ctx.fillStyle = SKIN.shadow;        ctx.fillRect(-10, bodyTop + 9, 3, 3)
  ctx.fillStyle = SKIN.base;          ctx.fillRect(-10, bodyTop + 9, 2, 2)
  // Right arm
  ctx.fillStyle = palette.shirt.dark; ctx.fillRect(6, bodyTop + 1, 4, 9)
  ctx.fillStyle = palette.shirt.mid;  ctx.fillRect(6, bodyTop + 1, 3, 8)
  ctx.fillStyle = SKIN.shadow;        ctx.fillRect(7, bodyTop + 9, 3, 3)
  ctx.fillStyle = SKIN.base;          ctx.fillRect(7, bodyTop + 9, 2, 2)

  // Hair (CodeMap exact 5 styles)
  const hairStyle = ci % 5
  ctx.fillStyle = palette.hair.dark
  if (hairStyle === 0) {
    ctx.fillRect(-7, headTop, 14, 12); ctx.fillRect(-8, headTop + 2, 2, 5)
    ctx.fillRect(6, headTop + 1, 2, 6); ctx.fillRect(-3, headTop - 2, 3, 3); ctx.fillRect(1, headTop - 1, 2, 2)
  } else if (hairStyle === 1) {
    ctx.fillRect(-8, headTop, 16, 16); ctx.fillRect(-9, headTop + 4, 2, 12); ctx.fillRect(7, headTop + 4, 2, 12)
  } else if (hairStyle === 2) {
    ctx.fillRect(-6, headTop, 12, 10); ctx.fillRect(-7, headTop + 2, 14, 6)
  } else if (hairStyle === 3) {
    ctx.fillRect(-7, headTop, 14, 11); ctx.fillRect(-5, headTop - 3, 3, 4); ctx.fillRect(2, headTop - 2, 3, 3)
    ctx.fillRect(-8, headTop + 1, 3, 6); ctx.fillRect(5, headTop, 4, 7)
  } else {
    ctx.fillRect(-7, headTop, 14, 12); ctx.fillRect(-9, headTop + 2, 4, 7); ctx.fillRect(4, headTop - 1, 4, 5)
  }
  ctx.fillStyle = palette.hair.mid;   ctx.fillRect(-5, headTop + 3, 10, 7)
  ctx.fillStyle = palette.hair.light; ctx.fillRect(-3, headTop + 3,  4, 2)

  // Face
  ctx.fillStyle = SKIN.base;   ctx.fillRect(-5, headTop + 6, 10, 9)
  ctx.fillStyle = SKIN.shadow; ctx.fillRect( 3, headTop + 7,  2, 7)

  // Bangs
  ctx.fillStyle = palette.hair.mid
  if (hairStyle === 1) {
    ctx.fillRect(-5, headTop + 5, 8, 2); ctx.fillRect(-6, headTop + 6, 3, 2)
  } else { ctx.fillRect(-4, headTop + 5, 8, 2) }

  // Eyes
  const eyeY = headTop + 10
  if (isBlinking || isIdleAnim) {
    ctx.fillStyle = '#282828'; ctx.fillRect(-4, eyeY + 1, 2, 1); ctx.fillRect(2, eyeY + 1, 2, 1)
  } else {
    ctx.fillStyle = '#282828'; ctx.fillRect(-4, eyeY, 2, 2); ctx.fillRect(2, eyeY, 2, 2)
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-4, eyeY, 1, 1); ctx.fillRect(2, eyeY, 1, 1)
  }

  // Mouth
  ctx.fillStyle = SKIN.shadow; ctx.fillRect(-1, headTop + 13, 2, 1)

  // Outline
  ctx.fillStyle = OUTLINE
  ctx.fillRect(-6, headTop + 5,  1, 10)
  ctx.fillRect( 5, headTop + 5,  1, 10)
  ctx.fillRect(-5, headTop + 15, 10, 1)

  ctx.restore()

  // ── Name label (not scaled, above head — CodeMap exact) ──────────
  ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(name, cx + 1, cy - 50)
  ctx.fillStyle = '#FFFFFF';         ctx.fillText(name, cx,     cy - 51)

  // ── ZZZ when idle (CodeMap exact animation) ───────────────────────
  if (isIdleAnim) {
    const zPhase = (frame * 0.05) % 3
    for (let i = 0; i < 3; i++) {
      const off   = (zPhase + i) % 3
      const zx    = cx + 15 + off * 6
      const zy    = cy - 60 - off * 8
      const alpha = 0.4 + off * 0.3
      const sz    = 8 + off * 2
      ctx.font = `bold ${sz}px monospace`; ctx.textAlign = 'center'
      ctx.fillStyle = `rgba(100,100,180,${alpha})`; ctx.fillText('z', zx + 1, zy + 1)
      ctx.fillStyle = `rgba(180,180,255,${alpha})`; ctx.fillText('z', zx, zy)
    }
  }

  // ── Speech bubble with task (CodeMap exact bubble) ────────────────
  if ((isWorking || isThinking) && task) {
    const txt    = task.slice(0, 22) + (task.length > 22 ? '…' : '')
    const bColor = isThinking ? '#FFE040' : '#FFFFFF'
    const bOrder = isThinking ? '#D0A000' : '#A0A0A0'
    const tColor = isThinking ? '#604000' : '#333333'

    ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'
    const tw    = ctx.measureText(txt).width
    const bW    = tw + 16
    const bH    = 18
    const bX    = cx - bW / 2
    const bY    = cy - 88
    const tail  = 6

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)'
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bX + 2, bY + 2, bW, bH, 6) : ctx.rect(bX + 2, bY + 2, bW, bH)
    ctx.fill()
    // Bubble
    ctx.fillStyle = bColor; ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(bX, bY, bW, bH, 6) : ctx.rect(bX, bY, bW, bH)
    ctx.fill()
    ctx.strokeStyle = bOrder; ctx.lineWidth = isThinking ? 2 : 1; ctx.stroke()
    // Tail
    ctx.fillStyle = bColor; ctx.beginPath()
    ctx.moveTo(cx - tail / 2, bY + bH); ctx.lineTo(cx, bY + bH + tail); ctx.lineTo(cx + tail / 2, bY + bH)
    ctx.closePath(); ctx.fill()
    ctx.strokeStyle = bOrder; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(cx - tail / 2, bY + bH); ctx.lineTo(cx, bY + bH + tail); ctx.lineTo(cx + tail / 2, bY + bH); ctx.stroke()
    ctx.fillStyle = bColor; ctx.fillRect(cx - tail / 2 + 1, bY + bH - 1, tail - 2, 2)
    // Text
    ctx.fillStyle = tColor; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'
    ctx.fillText(txt, cx, bY + 13)
  }

  ctx.textAlign = 'left'
}

// ── Movement (CodeMap agent-movement.ts moveTowardsTarget EXACT) ──────
const SPEED = 2  // pixels per frame
function moveStep(cx: number, cy: number, tx: number, ty: number) {
  const dx = tx - cx, dy = ty - cy
  if (Math.sqrt(dx * dx + dy * dy) < 0.5) return { x: tx, y: ty, moving: false }
  let nx = cx, ny = cy
  if (Math.abs(dx) > Math.abs(dy)) {
    nx += Math.sign(dx) * Math.min(SPEED, Math.abs(dx))
  } else {
    ny += Math.sign(dy) * Math.min(SPEED, Math.abs(dy))
  }
  return { x: nx, y: ny, moving: true }
}

// ── Runtime agent state ────────────────────────────────────────────────
interface AgentState {
  id: string; team: RoomId; icon: string; slot: number; ci: number
  cx: number; cy: number; tx: number; ty: number
  status: string; task: string; frame: number; isMoving: boolean
}

interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }

// ──────────────────────────────────────────────────────────────────────
export default function PixelPage() {
  const { agents: dbAgents } = useRealtimeAgents()
  const { signals }          = useRealtimeSignals()

  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const stateRef     = useRef<AgentState[]>([])
  const particlesRef = useRef<Particle[]>([])
  const rafRef       = useRef<number>(0)
  const tickRef      = useRef(0)
  const [now, setNow] = useState(new Date())

  // ── Init agents ────────────────────────────────────────────────────
  useEffect(() => {
    stateRef.current = AGENTS_DEF.map(def => {
      const p = idlePos(def.team, def.slot)
      return { ...def, cx: p.x, cy: p.y, tx: p.x, ty: p.y, status: 'idle', task: '', frame: Math.floor(Math.random() * 180), isMoving: false }
    })
  }, [])

  // ── Sync Supabase → targets ────────────────────────────────────────
  useEffect(() => {
    if (!dbAgents.length) return
    stateRef.current.forEach(agent => {
      const db = dbAgents.find(d => d.id === agent.id || d.name?.toLowerCase() === agent.id)
      if (!db) return
      const newStatus = db.status ?? 'idle'
      const isActive  = newStatus === 'working' || newStatus === 'thinking'
      const wasWorking = agent.status === 'working'
      if (wasWorking && newStatus === 'idle') {
        const color = TEAM_COLOR[agent.id] ?? '#6366f1'
        for (let i = 0; i < 14; i++) particlesRef.current.push({
          x: agent.cx, y: agent.cy,
          vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4 - 1,
          life: 60, maxLife: 60, color, size: Math.random() * 3 + 1,
        })
      }
      const tgt   = isActive ? deskPos(agent.team, agent.slot) : idlePos(agent.team, agent.slot)
      agent.status = newStatus
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      agent.task   = (db as any).currentTaskId ?? (db as any).current_task_id ?? ''
      agent.tx     = tgt.x
      agent.ty     = tgt.y
    })
  }, [dbAgents])

  // ── Main draw loop ─────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    function draw() {
      const tick = ++tickRef.current
      ctx.clearRect(0, 0, CW, CH)
      ctx.fillStyle = '#0a0a14'; ctx.fillRect(0, 0, CW, CH)

      // ── Rooms ────────────────────────────────────────────────────
      ROOMS.forEach(room => {
        const px = T(room.tx), py = T(room.ty), pw = T(room.tw), ph = T(room.th)
        const active = stateRef.current.filter(a => a.team === room.id && (a.status === 'working' || a.status === 'thinking')).length

        if (active > 0) { ctx.shadowColor = room.color; ctx.shadowBlur = 18 }
        drawWalls(ctx, px, py, pw, ph, room.fs, room.color)
        ctx.shadowBlur = 0
        drawFloor(ctx, px, py, pw, ph, room.fs)

        // Border
        ctx.strokeStyle = active > 0 ? room.color + 'cc' : room.color + '44'
        ctx.lineWidth   = active > 0 ? 2 : 1
        ctx.strokeRect(px, py, pw, ph)

        // Label on wall
        ctx.fillStyle = room.color; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'left'
        ctx.fillText(room.label, px + 6, py - 14 + 12)
        if (active > 0) {
          ctx.fillStyle = room.color + '40'; ctx.fillRect(px + pw - 54, py - 14 + 2, 50, 12)
          ctx.fillStyle = room.color; ctx.font = 'bold 7px monospace'
          ctx.fillText(`${active} active`, px + pw - 50, py - 14 + 11)
        }

        // Desks for each agent
        AGENTS_DEF.filter(a => a.team === room.id).forEach(def => {
          const dp    = deskPos(def.team, def.slot)
          const agent = stateRef.current.find(a => a.id === def.id)
          const atDesk = agent?.status === 'working' || agent?.status === 'thinking'
          drawDesk(ctx, dp.x, dp.y, atDesk ?? false, room.color, tick)
          // Name under desk
          ctx.fillStyle = '#ffffff18'; ctx.font = '6px monospace'; ctx.textAlign = 'left'
          ctx.fillText(def.id.slice(0, 6), dp.x - 13, dp.y + 32)
        })
      })

      // Corridor dash
      ctx.strokeStyle = '#ffffff06'; ctx.lineWidth = 1; ctx.setLineDash([4, 8])
      ctx.beginPath(); ctx.moveTo(0, T(14)); ctx.lineTo(CW, T(14)); ctx.stroke()
      ctx.setLineDash([])

      // ── Agents ──────────────────────────────────────────────────
      stateRef.current.forEach(agent => {
        agent.frame++

        // Idle wander — drift target slightly every ~3 seconds
        if (agent.status === 'idle' && tick % 200 === (agent.slot * 37 + ROOMS.findIndex(r => r.id === agent.team) * 13) % 200) {
          const r    = ROOM_MAP[agent.team]
          const base = idlePos(agent.team, agent.slot)
          agent.tx   = Math.max(T(r.tx) + 18, Math.min(T(r.tx + r.tw) - 18, base.x + (Math.random() - 0.5) * 30))
          agent.ty   = Math.max(T(r.ty + r.th) - 55, Math.min(T(r.ty + r.th) - 18, base.y + (Math.random() - 0.5) * 14))
        }

        // Move (CodeMap exact)
        const { x, y, moving } = moveStep(agent.cx, agent.cy, agent.tx, agent.ty)
        agent.cx = x; agent.cy = y; agent.isMoving = moving

        const isWorking  = agent.status === 'working'
        const isThinking = agent.status === 'thinking'
        const isIdleAnim = agent.status === 'idle' && !moving

        drawAgent(ctx, agent.cx, agent.cy, agent.ci, agent.id, moving, isIdleAnim, isWorking, isThinking, agent.task, agent.frame)

        // Thinking dots above head
        if (isThinking) {
          const color = TEAM_COLOR[agent.id] ?? '#6366f1'
          for (let i = 0; i < 3; i++) {
            const alpha = (Math.sin(tick * 0.1 + i * 0.9) + 1) / 2
            ctx.fillStyle = color + Math.round(alpha * 200).toString(16).padStart(2, '0')
            ctx.beginPath(); ctx.arc(agent.cx - 5 + i * 5, agent.cy - 68, 2.5, 0, Math.PI * 2); ctx.fill()
          }
        }
      })

      // ── Particles ────────────────────────────────────────────────
      particlesRef.current = particlesRef.current.filter(p => p.life > 0)
      particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life / p.maxLife
        ctx.fillStyle   = p.color
        ctx.fillRect(p.x, p.y, p.size, p.size)
        p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--
      })
      ctx.globalAlpha = 1

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalActive = dbAgents.filter(a => a.status === 'working' || a.status === 'thinking').length
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalDone   = dbAgents.reduce((s, a) => s + ((a as any).tasksCompleted ?? (a as any).tasks_completed ?? 0), 0)

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white">
      <style>{`
        @keyframes sig-in { from { opacity:0; transform:translateX(-6px) } to { opacity:1; transform:translateX(0) } }
      `}</style>

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-40 border-b border-white/5 bg-[#0a0a14]/90 backdrop-blur-xl">
        <div className="max-w-[960px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-yellow-400 text-black font-black text-sm">⬡</div>
            <span className="font-black tracking-tight">THE HIVE</span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/30 bg-green-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] font-bold text-green-400">LIVE OFFICE</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-white/40">
            <span>{now.toLocaleTimeString()}</span>
            <span className="text-green-400 font-semibold">{totalActive} working</span>
            <span>{totalDone} done</span>
          </div>
          <div className="flex gap-3">
            {(['/', '/hq', '/content', '/gallery'] as const).map(h => (
              <Link key={h} href={h} className="text-[11px] text-white/40 hover:text-white/80 transition-colors">
                {h === '/' ? 'Home' : h.slice(1).toUpperCase()}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="pt-16 pb-10 px-4 max-w-[960px] mx-auto">

        <div className="text-center py-5">
          <h1 className="text-2xl font-black tracking-tight">AGENT <span className="text-yellow-400">OFFICE</span></h1>
          <p className="text-white/25 text-[10px] uppercase tracking-[0.35em] mt-1">
            pixel art agents walk to desks when working · 26 agents · 7 teams
          </p>
        </div>

        {/* CANVAS */}
        <div className="overflow-x-auto rounded-xl border border-white/8 bg-[#0a0a14]">
          <canvas
            ref={canvasRef}
            width={CW}
            height={CH}
            style={{ display: 'block', imageRendering: 'pixelated', minWidth: CW }}
          />
        </div>

        {/* LEGEND */}
        <div className="flex flex-wrap items-center justify-center gap-5 mt-3 text-[10px] font-mono">
          {[
            { c: '#FFFFFF', l: 'pixel art agents (CodeMap style)' },
            { c: '#22c55e', l: '● working — typing at desk' },
            { c: '#f59e0b', l: '● thinking — planning' },
            { c: '#64748b', l: 'zzz idle — wandering' },
          ].map(({ c, l }) => <span key={l} style={{ color: c }}>{l}</span>)}
          <span className="text-white/15">· particles = task completed</span>
        </div>

        {/* TEAM STATS */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mt-4">
          {ROOMS.map(room => {
            const defs   = AGENTS_DEF.filter(a => a.team === room.id)
            const active = dbAgents.filter(d => defs.some(a => a.id === d.id || d.name?.toLowerCase() === a.id) && (d.status === 'working' || d.status === 'thinking')).length
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const done   = dbAgents.filter(d => defs.some(a => a.id === d.id || d.name?.toLowerCase() === a.id)).reduce((s, d) => s + ((d as any).tasksCompleted ?? (d as any).tasks_completed ?? 0), 0)
            return (
              <div key={room.id} className="rounded-lg border p-2 text-center"
                style={{ borderColor: room.color + '30', background: room.color + '08' }}>
                <div className="text-lg font-black" style={{ color: room.color }}>{done}</div>
                <div className="text-[8px] uppercase tracking-wider text-white/30 mt-0.5">{room.label}</div>
                <div className="text-[8px] mt-0.5" style={{ color: active > 0 ? room.color : '#374151' }}>
                  {active > 0 ? `${active} active` : `${defs.length} idle`}
                </div>
              </div>
            )
          })}
        </div>

        {/* WHO IS DOING WHAT */}
        <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Current Activity</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {dbAgents.filter(a => a.status === 'working' || a.status === 'thinking').map(agent => {
              const def   = AGENTS_DEF.find(d => d.id === agent.id || d.id === agent.name?.toLowerCase())
              const color = TEAM_COLOR[agent.id] ?? '#6366f1'
              return (
                <div key={agent.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                  style={{ borderColor: color + '30', background: color + '08' }}>
                  <span className="text-base">{def?.icon ?? '🤖'}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase" style={{ color }}>{agent.id ?? agent.name}</div>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <div className="text-[9px] text-white/40 truncate">{(agent as any).currentTaskId || (agent as any).current_task_id || 'Working…'}</div>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: agent.status === 'working' ? '#22c55e' : '#f59e0b', boxShadow: `0 0 5px ${agent.status === 'working' ? '#22c55e' : '#f59e0b'}` }} />
                </div>
              )
            })}
            {!dbAgents.some(a => a.status === 'working' || a.status === 'thinking') && (
              <div className="col-span-3 text-center py-4 text-white/20 text-xs">All agents idle — run a pipeline at /hq</div>
            )}
          </div>
        </div>

        {/* SIGNAL FEED */}
        <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Live Signal Feed</span>
            <span className="ml-auto text-[10px] text-white/20">{signals.length} total</span>
          </div>
          <div className="max-h-44 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#222 transparent' }}>
            {signals.slice(0, 50).map((sig, i) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const agentId = (sig as any).agentId ?? (sig as any).agent_id ?? ''
              const color   = TEAM_COLOR[agentId] ?? '#6366f1'
              return (
                <div key={sig.id ?? i} className="flex items-start gap-2 py-1.5 border-b border-white/[0.04] last:border-0"
                  style={{ animation: `sig-in 0.25s ease ${i * 0.015}s both` }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase mr-1.5" style={{ color }}>{agentId}</span>
                    <span className="text-[10px] text-white/35 break-words">{sig.message}</span>
                  </div>
                </div>
              )
            })}
            {signals.length === 0 && <div className="text-center py-6 text-white/15 text-xs">No signals yet — trigger a pipeline at /hq</div>}
          </div>
        </div>

      </div>
    </div>
  )
}

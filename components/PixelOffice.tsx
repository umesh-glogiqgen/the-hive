'use client'

import Link from 'next/link'
import { useMemo } from 'react'

interface Agent { id: string; status: string; name?: string }

const SCALE = 3 // 1 logical px = 3 display px

// ── Team room definitions ────────────────────────────────────────────────────
const ROOMS = [
  { id: 'content',      label: 'CONTENT',   color: '#f59e0b', floor: '#78350f',
    x: 2,   y: 2,  w: 98,  h: 96,
    href: '/content',
    ids: ['pixel','quill','buzz','canvas','radar','showcase'] },
  { id: 'dev',          label: 'DEV',        color: '#818cf8', floor: '#1e1b4b',
    x: 104, y: 2,  w: 98,  h: 96,
    href: '/gallery',
    ids: ['minion','lint','xalt','probe','spark','flux','cipher'] },
  { id: 'intelligence', label: 'INTEL',      color: '#22d3ee', floor: '#0c4a6e',
    x: 206, y: 2,  w: 98,  h: 96,
    href: '/intelligence',
    ids: ['phantom','echo','rival','oracle','herald'] },
  { id: 'business',     label: 'BUSINESS',   color: '#f472b6', floor: '#500724',
    x: 2,   y: 116, w: 98, h: 96,
    href: '/clients',
    ids: ['forge','ledger','hunter','aide'] },
  { id: 'research',     label: 'RESEARCH',   color: '#34d399', floor: '#064e3b',
    x: 104, y: 116, w: 98, h: 96,
    href: '/research',
    ids: ['scout','sage','nexus'] },
  { id: 'growth',       label: 'GROWTH',     color: '#fb7185', floor: '#4c0519',
    x: 206, y: 116, w: 98, h: 96,
    href: '/live',
    ids: ['pulse','orbit','vibe','reel','rank'] },
]

const OPS = { id: 'ops', label: '⬡ OPS HQ — HIVEMIND ORCHESTRATES ALL', color: '#c084fc',
  x: 2, y: 102, w: 302, h: 10, href: '/hq',
  ids: ['hivemind','sentinel','tempo'] }

// ── Pixel art primitives ─────────────────────────────────────────────────────

function Tile({ x, y, w, h, fill, opacity = 1 }: { x:number; y:number; w:number; h:number; fill:string; opacity?: number }) {
  return <rect x={x*SCALE} y={y*SCALE} width={w*SCALE} height={h*SCALE} fill={fill} opacity={opacity} shapeRendering="crispEdges" />
}

// Desk: 12px wide, 5px deep wooden desk + monitor
function Desk({ x, y, screenColor }: { x:number; y:number; screenColor:string }) {
  return (
    <g shapeRendering="crispEdges">
      <Tile x={x}   y={y}   w={12} h={1}  fill="#A0714B" />  {/* desk edge */}
      <Tile x={x}   y={y+1} w={12} h={5}  fill="#7C5230" />  {/* desk body */}
      <Tile x={x+2} y={y+2} w={7}  h={4}  fill="#111827" />  {/* monitor base */}
      <Tile x={x+3} y={y+2} w={5}  h={3}  fill={screenColor} opacity={0.9} /> {/* screen */}
      <Tile x={x+1} y={y+6} w={10} h={4}  fill="#374151" />  {/* chair back */}
      <Tile x={x+2} y={y+10} w={8} h={3}  fill="#4B5563" />  {/* chair seat */}
    </g>
  )
}

// Simple bookshelf
function Shelf({ x, y }: { x:number; y:number }) {
  return (
    <g shapeRendering="crispEdges">
      <Tile x={x} y={y} w={14} h={10} fill="#5C3A1E" />
      <Tile x={x+1} y={y+1} w={2} h={4} fill="#DC2626" />
      <Tile x={x+3} y={y+1} w={2} h={4} fill="#2563EB" />
      <Tile x={x+5} y={y+1} w={2} h={4} fill="#16A34A" />
      <Tile x={x+7} y={y+1} w={2} h={4} fill="#D97706" />
      <Tile x={x+9} y={y+1} w={2} h={4} fill="#7C3AED" />
      <Tile x={x+1} y={y+6} w={12} h={1} fill="#8B5E3C" />
      <Tile x={x+1} y={y+7} w={3} h={2} fill="#9CA3AF" />
      <Tile x={x+5} y={y+7} w={3} h={2} fill="#F59E0B" />
    </g>
  )
}

// Plant (green leafy blob)
function Plant({ x, y }: { x:number; y:number }) {
  return (
    <g shapeRendering="crispEdges">
      <Tile x={x+1} y={y+4} w={4} h={4} fill="#5C3A1E" />   {/* pot */}
      <Tile x={x}   y={y+2} w={6} h={2} fill="#15803D" />   {/* stem */}
      <Tile x={x-1} y={y}   w={8} h={3} fill="#16A34A" />   {/* leaves */}
      <Tile x={x}   y={y-1} w={6} h={2} fill="#22C55E" />
    </g>
  )
}

// Pixel art character (9px tall)
function Agent({ x, y, teamColor, active, name }: { x:number; y:number; teamColor:string; active:boolean; name?:string }) {
  return (
    <g shapeRendering="crispEdges">
      {/* Active glow */}
      {active && <circle cx={(x+2)*SCALE} cy={(y-1)*SCALE} r={SCALE*2} fill={teamColor} opacity={0.5} />}
      {/* Hair */}
      <Tile x={x}   y={y}   w={4} h={1} fill="#1F2937" />
      {/* Head */}
      <Tile x={x}   y={y+1} w={4} h={3} fill="#FBBF7B" />
      {/* Eyes */}
      <Tile x={x+1} y={y+2} w={1} h={1} fill="#1F2937" />
      <Tile x={x+2} y={y+2} w={1} h={1} fill="#1F2937" />
      {/* Body / shirt */}
      <Tile x={x}   y={y+4} w={4} h={3} fill={teamColor} />
      {/* Arms */}
      <Tile x={x-1} y={y+4} w={1} h={2} fill={teamColor} />
      <Tile x={x+4} y={y+4} w={1} h={2} fill={teamColor} />
      {/* Legs */}
      <Tile x={x}   y={y+7} w={2} h={2} fill="#374151" />
      <Tile x={x+2} y={y+7} w={2} h={2} fill="#374151" />
      {/* Name tag above if active */}
      {active && name && (
        <text x={(x+2)*SCALE} y={(y-2)*SCALE} textAnchor="middle"
          fill={teamColor} fontSize={SCALE*2.5} fontFamily="monospace" fontWeight="bold"
          style={{ textShadow: `0 0 4px ${teamColor}` }}>
          {name.slice(0,5).toUpperCase()}
        </text>
      )}
    </g>
  )
}

// Floor tile grid pattern
function FloorTiles({ x, y, w, h, color }: { x:number; y:number; w:number; h:number; color:string }) {
  const tiles = []
  for (let tx = x; tx < x+w; tx += 8) {
    for (let ty = y; ty < y+h; ty += 8) {
      const shade = ((Math.floor((tx-x)/8) + Math.floor((ty-y)/8)) % 2 === 0) ? 0.08 : 0.04
      tiles.push(<Tile key={`${tx},${ty}`} x={tx} y={ty} w={Math.min(8, x+w-tx)} h={Math.min(8, y+h-ty)} fill={color} opacity={shade} />)
    }
  }
  return <>{tiles}</>
}

// ── Main component ──────────────────────────────────────────────────────────

export function PixelOffice({ agents }: { agents: Agent[] }) {
  const SVG_W = 308 * SCALE
  const SVG_H = 216 * SCALE

  const agentMap = useMemo(() => {
    const m: Record<string, Agent> = {}
    agents.forEach(a => { m[a.id] = a })
    return m
  }, [agents])

  function isActive(id: string) {
    return agentMap[id]?.status === 'working' || agentMap[id]?.status === 'thinking'
  }

  return (
    <div className="relative w-full flex items-center justify-center select-none"
      style={{ height: SVG_H + 40 }}>

      {/* Pixel border glow */}
      <div style={{
        position: 'absolute',
        inset: 20,
        boxShadow: '0 0 60px rgba(139,92,246,0.15), 0 0 120px rgba(139,92,246,0.08)',
        borderRadius: 4,
        pointerEvents: 'none',
      }} />

      <svg
        width={SVG_W} height={SVG_H}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        {/* Outer wall */}
        <rect width={SVG_W} height={SVG_H} fill="#0F0F1A" shapeRendering="crispEdges" />
        <rect x={SCALE} y={SCALE} width={SVG_W-SCALE*2} height={SVG_H-SCALE*2}
          fill="none" stroke="#1e1b4b" strokeWidth={SCALE} shapeRendering="crispEdges" />

        {/* ── Rooms ── */}
        {ROOMS.map(room => {
          const activeIds = room.ids.filter(isActive)
          const hot = activeIds.length > 0

          // Desk positions inside room (3 desks per big room, 2 for small)
          const desks = room.ids.length >= 5 ? [
            { dx: room.x+6,  dy: room.y+14 },
            { dx: room.x+44, dy: room.y+14 },
            { dx: room.x+74, dy: room.y+14 },
            { dx: room.x+6,  dy: room.y+52 },
            { dx: room.x+44, dy: room.y+52 },
          ] : [
            { dx: room.x+6,  dy: room.y+14 },
            { dx: room.x+44, dy: room.y+14 },
            { dx: room.x+6,  dy: room.y+52 },
          ]

          // Agent positions
          const agentPositions = [
            { ax: room.x+8,  ay: room.y+28 },
            { ax: room.x+46, ay: room.y+28 },
            { ax: room.x+76, ay: room.y+28 },
            { ax: room.x+8,  ay: room.y+66 },
            { ax: room.x+46, ay: room.y+66 },
            { ax: room.x+76, ay: room.y+66 },
          ]

          return (
            <g key={room.id}>
              {/* Floor fill */}
              <Tile x={room.x+2} y={room.y+2} w={room.w-4} h={room.h-4} fill={room.floor} opacity={0.4} />
              <FloorTiles x={room.x+2} y={room.y+2} w={room.w-4} h={room.h-4} color={room.color} />

              {/* Room walls */}
              <rect x={room.x*SCALE} y={room.y*SCALE} width={room.w*SCALE} height={room.h*SCALE}
                fill="none" stroke={hot ? room.color : `${room.color}50`}
                strokeWidth={SCALE * (hot ? 1.5 : 1)} shapeRendering="crispEdges" />

              {/* Glow overlay if active */}
              {hot && <Tile x={room.x+2} y={room.y+2} w={room.w-4} h={room.h-4} fill={room.color} opacity={0.04} />}

              {/* Room label */}
              <text
                x={(room.x + room.w/2) * SCALE}
                y={(room.y + 10) * SCALE}
                textAnchor="middle"
                fill={hot ? room.color : `${room.color}80`}
                fontSize={SCALE * 3.5}
                fontFamily="monospace"
                fontWeight="bold"
                shapeRendering="crispEdges"
              >
                {room.label}
              </text>

              {/* Shelf top-left */}
              <Shelf x={room.x+2} y={room.y+2} />

              {/* Plant top-right */}
              <Plant x={room.x+room.w-10} y={room.y+2} />

              {/* Desks */}
              {desks.slice(0, Math.min(desks.length, room.ids.length)).map((d, i) => (
                <Desk key={i} x={d.dx} y={d.dy} screenColor={room.color} />
              ))}

              {/* Agent characters */}
              {room.ids.slice(0, 6).map((agentId, i) => {
                const pos = agentPositions[i]
                if (!pos) return null
                const active = isActive(agentId)
                const agentName = agentMap[agentId]?.name || agentId
                return (
                  <Agent
                    key={agentId}
                    x={pos.ax}
                    y={pos.ay}
                    teamColor={room.color}
                    active={active}
                    name={active ? agentName : undefined}
                  />
                )
              })}

              {/* Agent count badge */}
              <text
                x={(room.x + room.w - 4) * SCALE}
                y={(room.y + room.h - 3) * SCALE}
                textAnchor="end"
                fill={`${room.color}60`}
                fontSize={SCALE * 2.5}
                fontFamily="monospace"
              >
                {activeIds.length > 0 ? `${activeIds.length}/${room.ids.length} ACTIVE` : `${room.ids.length} AGENTS`}
              </text>
            </g>
          )
        })}

        {/* ── OPS Corridor ── */}
        <g>
          <Tile x={OPS.x} y={OPS.y} w={OPS.w} h={OPS.h} fill="#1a1040" />
          {[0,4,8,12,16,20,24,28,32,36,40,44,48,52,56,60].map(tx => (
            <Tile key={tx} x={OPS.x+tx*5} y={OPS.y} w={4} h={OPS.h} fill={OPS.color} opacity={0.08} />
          ))}
          <rect x={OPS.x*SCALE} y={OPS.y*SCALE} width={OPS.w*SCALE} height={OPS.h*SCALE}
            fill="none" stroke={OPS.color} strokeWidth={SCALE*0.5} shapeRendering="crispEdges" />
          <text
            x={(OPS.x + OPS.w/2) * SCALE}
            y={(OPS.y + 7) * SCALE}
            textAnchor="middle"
            fill={OPS.color}
            fontSize={SCALE * 3}
            fontFamily="monospace"
            fontWeight="bold"
            letterSpacing={1}
          >
            {OPS.label}
          </text>
          {/* Hivemind throne indicator */}
          {OPS.ids.map((id, i) => isActive(id) && (
            <circle key={id}
              cx={(OPS.x + 20 + i*20) * SCALE}
              cy={(OPS.y + 5) * SCALE}
              r={SCALE * 1.5}
              fill={OPS.color}
              opacity={0.8}
            />
          ))}
        </g>

        {/* CRT scanline overlay */}
        <rect width={SVG_W} height={SVG_H} fill="url(#scan)" opacity={0.04} pointerEvents="none" />
        <defs>
          <pattern id="scan" x="0" y="0" width={SVG_W} height={SCALE*2} patternUnits="userSpaceOnUse">
            <rect width={SVG_W} height={SCALE} fill="black" />
          </pattern>
        </defs>
      </svg>

      {/* Clickable room overlays */}
      {ROOMS.map(room => (
        <Link key={room.id} href={room.href} style={{
          position: 'absolute',
          left: room.x * SCALE,
          top: room.y * SCALE,
          width: room.w * SCALE,
          height: room.h * SCALE,
          cursor: 'pointer',
          zIndex: 10,
        }} title={`${room.label} Team →`} />
      ))}
      <Link href="/hq" style={{
        position: 'absolute',
        left: OPS.x * SCALE,
        top: OPS.y * SCALE,
        width: OPS.w * SCALE,
        height: OPS.h * SCALE,
        cursor: 'pointer',
        zIndex: 10,
      }} title="OPS HQ →" />

      {/* Legend */}
      <div style={{
        position: 'absolute',
        bottom: 4,
        right: 8,
        fontSize: 9,
        color: 'rgba(255,255,255,0.25)',
        fontFamily: 'monospace',
        letterSpacing: '0.1em',
      }}>
        CLICK ANY ROOM TO ENTER
      </div>
    </div>
  )
}

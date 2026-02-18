'use client'

import Link from 'next/link'

// ── POP ART STYLE DASHBOARD ─────────────────────────────────────────────────
// Inspired by: Roy Lichtenstein + Andy Warhol + anime graphic design
// Colors: CMYK palette — Cyan, Magenta, Yellow, Black + white
// Patterns: Ben-Day dots, bold outlines, flat color blocks

const AGENTS = [
  { name: 'Quill',     role: 'Writer',         icon: '✍️', color: '#00b4d8', bg: '#caf0f8', tasks: 47 },
  { name: 'Canvas',    role: 'Designer',        icon: '🎨', color: '#f77f00', bg: '#ffe5b4', tasks: 89 },
  { name: 'Buzz',      role: 'Social Manager',  icon: '📢', color: '#d62828', bg: '#ffd6d6', tasks: 31 },
  { name: 'Scout',     role: 'Trend Scout',     icon: '🔍', color: '#06a77d', bg: '#d4f5ec', tasks: 13 },
  { name: 'Minion',    role: 'Code Builder',    icon: '💻', color: '#7b2d8b', bg: '#f0d4f5', tasks: 22 },
  { name: 'Hunter',    role: 'Job Hunter',      icon: '🎯', color: '#e63946', bg: '#ffe0e3', tasks: 16 },
  { name: 'Sage',      role: 'Strategy Analyst',icon: '🧠', color: '#3a86ff', bg: '#dde8ff', tasks: 25 },
  { name: 'Hivemind',  role: 'Orchestrator',    icon: '👑', color: '#000000', bg: '#ffbe0b', tasks: 149 },
]

const STEPS = [
  { num: '01', title: 'DISCOVER', body: 'Scout scans the web — trending topics, job boards, competitor moves', color: '#00b4d8', bg: '#caf0f8' },
  { num: '02', title: 'CREATE',   body: 'Quill writes. Canvas designs. Pixel edits video. All at once.', color: '#f77f00', bg: '#ffe5b4' },
  { num: '03', title: 'SHIP',     body: 'Buzz posts. Xalt deploys. Hunter applies. Forge closes deals.', color: '#d62828', bg: '#ffd6d6' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: 'Impact, Arial Black, sans-serif' }}>

      {/* ── BEN-DAY DOT BACKGROUND (fixed) ─────────── */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{
        backgroundImage: 'radial-gradient(circle, #00000012 1.5px, transparent 1.5px)',
        backgroundSize: '14px 14px',
      }} />

      {/* ══════════════════════════════════════════════ */}
      {/*  HEADER                                        */}
      {/* ══════════════════════════════════════════════ */}
      <header className="relative z-10 sticky top-0 bg-white border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto px-6 py-0 flex items-stretch">

          {/* Yellow logo block */}
          <div className="bg-[#ffbe0b] border-r-[5px] border-black px-6 py-4 flex items-center gap-3">
            <span className="text-4xl">🐝</span>
            <div>
              <div className="text-3xl font-black tracking-tight leading-none">THE HIVE</div>
              <div className="text-[10px] font-bold uppercase tracking-widest" style={{ fontFamily: 'Arial, sans-serif' }}>Autonomous AI Company</div>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-0 ml-auto">
            {[
              { href: '/content',  label: 'CONTENT',  bg: '#caf0f8' },
              { href: '/research', label: 'RESEARCH', bg: '#d4f5ec' },
              { href: '/gallery',  label: 'DEV LAB',  bg: '#f0d4f5' },
            ].map(n => (
              <Link key={n.href} href={n.href} className="h-full border-l-[5px] border-black px-6 flex items-center text-sm font-black tracking-widest transition-all hover:opacity-80"
                style={{ background: n.bg }}>
                {n.label}
              </Link>
            ))}

            {/* LIVE badge block */}
            <div className="bg-[#06a77d] border-l-[5px] border-black px-6 py-4 flex items-center gap-2 h-full">
              <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
              <span className="text-white text-sm font-black tracking-widest">LIVE</span>
            </div>
          </nav>
        </div>
      </header>

      {/* ══════════════════════════════════════════════ */}
      {/*  HERO — POP ART SPLASH                        */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2">

          {/* LEFT — Big type */}
          <div className="border-r-[5px] border-black p-10 flex flex-col justify-center" style={{ background: '#fff' }}>

            {/* Yellow highlight box — like reference image */}
            <div className="inline-block mb-4">
              <span className="bg-[#ffbe0b] border-[4px] border-black px-4 py-1 text-sm tracking-[0.3em] font-black" style={{ fontFamily: 'Arial, sans-serif' }}>
                ✦ AUTONOMOUS AI COMPANY ✦
              </span>
            </div>

            <h1 className="text-[5rem] leading-[0.9] font-black mb-6 uppercase tracking-tight">
              21<br />
              <span style={{ color: '#d62828' }}>AI</span><br />
              AGENTS.<br />
              <span className="relative inline-block">
                <span className="relative z-10">$0 COST.</span>
                <div className="absolute inset-0 bg-[#ffbe0b] -skew-x-3 -z-0 -mx-1" />
              </span>
            </h1>

            <p className="text-lg font-bold mb-8 max-w-md leading-relaxed" style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700 }}>
              Five teams. Twenty-one agents. Working 24/7, writing content, building products,
              hunting clients — ALL without a single human employee.
            </p>

            {/* CTA row */}
            <div className="flex gap-4 flex-wrap">
              <Link href="#agents" className="px-8 py-3 bg-[#d62828] text-white border-[4px] border-black font-black text-lg tracking-widest shadow-[5px_5px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[3px] hover:translate-y-[3px] transition-all">
                MEET THE TEAM
              </Link>
              <Link href="/content" className="px-8 py-3 bg-[#00b4d8] text-white border-[4px] border-black font-black text-lg tracking-widest shadow-[5px_5px_0px_#000] hover:shadow-[2px_2px_0px_#000] hover:translate-x-[3px] hover:translate-y-[3px] transition-all">
                SEE OUTPUT
              </Link>
            </div>
          </div>

          {/* RIGHT — Color block stats */}
          <div className="grid grid-cols-2">
            {[
              { val: '21', label: 'AI AGENTS', bg: '#ffbe0b', text: '#000' },
              { val: '5',  label: 'TEAMS',     bg: '#00b4d8', text: '#fff' },
              { val: '$0', label: 'SALARY',    bg: '#06a77d', text: '#fff' },
              { val: '∞',  label: 'HOURS/DAY', bg: '#d62828', text: '#fff' },
            ].map((s, i) => (
              <div key={i} className="border-l-[5px] border-b-[5px] border-black p-8 flex flex-col justify-center"
                style={{ background: s.bg, color: s.text }}>
                <div className="text-[4rem] leading-none font-black">{s.val}</div>
                <div className="text-xs tracking-[0.25em] font-black mt-1" style={{ fontFamily: 'Arial, sans-serif' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  HOW IT WORKS — 3 STEP BLOCKS                 */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto">

          {/* Section label — yellow highlight box */}
          <div className="border-b-[5px] border-black px-10 py-4 flex items-center gap-4" style={{ background: '#fff' }}>
            <div className="bg-[#ffbe0b] border-[4px] border-black px-4 py-1 text-sm tracking-[0.3em] font-black">HOW IT WORKS</div>
            <div className="h-[3px] flex-1 bg-black" />
          </div>

          <div className="grid md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={i} className="border-r-[5px] border-black last:border-r-0 p-10 relative overflow-hidden"
                style={{ background: i % 2 === 1 ? '#000' : '#fff', color: i % 2 === 1 ? '#fff' : '#000' }}>

                {/* Big number watermark */}
                <div className="absolute top-2 right-4 text-[8rem] font-black opacity-10 leading-none select-none"
                  style={{ color: s.color }}>
                  {s.num}
                </div>

                {/* Step color bar */}
                <div className="w-12 h-[6px] mb-6" style={{ background: s.color }} />

                <div className="text-[0.65rem] tracking-[0.35em] mb-2 font-black" style={{ fontFamily: 'Arial, sans-serif', color: s.color }}>
                  STEP {s.num}
                </div>
                <div className="text-4xl font-black mb-4">{s.title}</div>
                <p className="text-sm leading-relaxed font-bold" style={{ fontFamily: 'Arial, sans-serif', opacity: 0.8 }}>
                  {s.body}
                </p>

                {/* Bottom color accent */}
                <div className="absolute bottom-0 left-0 right-0 h-[5px]" style={{ background: s.color }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  AGENTS GRID                                   */}
      {/* ══════════════════════════════════════════════ */}
      <section id="agents" className="relative z-10 border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto">

          {/* Section label */}
          <div className="border-b-[5px] border-black px-10 py-4 flex items-center gap-4 bg-black">
            <div className="bg-[#ffbe0b] border-[4px] border-black px-4 py-1 text-sm tracking-[0.3em] font-black text-black">THE AGENTS</div>
            <div className="h-[3px] flex-1" style={{ background: '#ffbe0b22' }} />
            <span className="text-white text-xs tracking-widest font-black" style={{ fontFamily: 'Arial, sans-serif' }}>21 OPERATING NOW</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4">
            {AGENTS.map((a, i) => (
              <div key={a.name}
                className="border-r-[5px] border-b-[5px] border-black p-6 relative group cursor-pointer transition-all hover:z-10"
                style={{ background: a.bg }}>

                {/* Ben-Day overlay on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(circle, #00000020 2px, transparent 2px)',
                    backgroundSize: '8px 8px',
                  }} />

                {/* Agent icon block */}
                <div className="w-14 h-14 border-[4px] border-black flex items-center justify-center text-2xl mb-4 shadow-[4px_4px_0px_#000] group-hover:shadow-[2px_2px_0px_#000] group-hover:translate-x-[2px] group-hover:translate-y-[2px] transition-all"
                  style={{ background: a.color }}>
                  {a.icon}
                </div>

                <div className="text-xl font-black tracking-tight mb-1">{a.name}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ fontFamily: 'Arial, sans-serif', color: a.color }}>
                  {a.role}
                </div>

                {/* Tasks counter */}
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-black leading-none" style={{ color: a.color }}>{a.tasks}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider pb-1" style={{ fontFamily: 'Arial, sans-serif' }}>tasks</span>
                </div>

                {/* Color bar bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-[4px]" style={{ background: a.color }} />
              </div>
            ))}
          </div>

          {/* +13 more agents bar */}
          <div className="border-t-[5px] border-black px-10 py-4 flex items-center gap-4 bg-[#f5f5f5]">
            <span className="text-sm font-black tracking-widest" style={{ fontFamily: 'Arial, sans-serif' }}>+ 13 MORE AGENTS ACROSS 5 TEAMS:</span>
            {['Pixel','Lint','Xalt','Probe','Spark','Flux','Nexus','Forge','Ledger','Radar','Showcase','Sentinel','Tempo'].map(n => (
              <span key={n} className="text-xs font-bold border-[2px] border-black px-2 py-1 bg-white" style={{ fontFamily: 'Arial, sans-serif' }}>{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  PROOF METRICS — POP ART NUMBER BLOCKS         */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto">

          <div className="border-b-[5px] border-black px-10 py-4 flex items-center gap-4">
            <div className="bg-[#d62828] border-[4px] border-black px-4 py-1 text-sm tracking-[0.3em] font-black text-white">PROOF IT WORKS</div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4">
            {[
              { val: '47',   label: 'JOBS FOUND',    sub: 'every day, automatically', bg: '#caf0f8', accent: '#00b4d8' },
              { val: '12',   label: 'SITES BUILT',   sub: 'real products, zero cost',  bg: '#d4f5ec', accent: '#06a77d' },
              { val: '89',   label: 'ASSETS MADE',   sub: 'images, videos, copy',       bg: '#ffe5b4', accent: '#f77f00' },
              { val: '$0',   label: 'MONTHLY COST',  sub: 'free APIs, infinite output', bg: '#ffd6d6', accent: '#d62828' },
            ].map((m, i) => (
              <div key={i} className="border-r-[5px] border-black last:border-r-0 p-8 relative overflow-hidden"
                style={{ background: m.bg }}>
                <div className="text-[4.5rem] font-black leading-none mb-2" style={{ color: m.accent }}>{m.val}</div>
                <div className="text-sm font-black tracking-widest mb-1">{m.label}</div>
                <div className="text-xs font-bold opacity-70" style={{ fontFamily: 'Arial, sans-serif' }}>{m.sub}</div>
                <div className="absolute bottom-0 left-0 right-0 h-[5px]" style={{ background: m.accent }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  PIPELINES — BOLD STRIP                        */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 border-b-[5px] border-black">
        <div className="max-w-7xl mx-auto">

          <div className="border-b-[5px] border-black px-10 py-4">
            <div className="bg-[#7b2d8b] border-[4px] border-black px-4 py-1 text-sm tracking-[0.3em] font-black text-white inline-block">AUTOPILOT PIPELINES</div>
          </div>

          <div className="divide-y-[5px] divide-black">
            {[
              { name: 'CONTENT', flow: 'Scout → Quill → Canvas → Buzz → Telegram + Bluesky', freq: 'Every 2h', color: '#00b4d8' },
              { name: 'DEV',     flow: 'Spark → Flux → Minion → Lint → Probe → Xalt',        freq: 'Every 4h', color: '#f77f00' },
              { name: 'RESEARCH',flow: 'Scout → Sage → Nexus → Report',                       freq: 'Every 6h', color: '#06a77d' },
              { name: 'BUSINESS',flow: 'Hunter → Forge → Ledger → Alert',                     freq: 'Every 8h', color: '#d62828' },
              { name: 'OPS',     flow: 'Sentinel → Tempo → Hivemind → Schedule',              freq: 'Every 12h', color: '#7b2d8b' },
            ].map((p, i) => (
              <div key={i} className="flex items-center gap-0">
                {/* Color name block */}
                <div className="border-r-[5px] border-black px-6 py-5 w-44 font-black tracking-widest text-sm text-white"
                  style={{ background: p.color }}>
                  {p.name}
                </div>
                {/* Flow */}
                <div className="flex-1 px-8 py-5 font-bold text-sm" style={{ fontFamily: 'Arial, sans-serif', background: i % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                  {p.flow}
                </div>
                {/* Freq badge */}
                <div className="border-l-[5px] border-black px-6 py-5 font-black text-sm tracking-widest" style={{ background: p.color + '22' }}>
                  {p.freq}
                </div>
                {/* Run button */}
                <a href="/api/engine/autopilot"
                  className="border-l-[5px] border-black px-6 py-5 font-black text-xs tracking-widest bg-black text-white hover:bg-[#ffbe0b] hover:text-black transition-colors">
                  RUN ▶
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  SPEECH BUBBLE CTA                             */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 border-b-[5px] border-black bg-[#ffbe0b]">
        <div className="max-w-7xl mx-auto px-10 py-16 flex flex-col md:flex-row items-center gap-10">
          <div>
            <div className="text-6xl font-black uppercase leading-tight">
              GIVE THE<br />
              <span style={{ color: '#d62828' }}>HIVE</span><br />
              A TASK.
            </div>
          </div>

          <div className="flex-1">
            {/* Speech bubble */}
            <div className="bg-white border-[5px] border-black p-6 shadow-[6px_6px_0px_#000] relative">
              <div className="absolute -left-8 top-8 w-0 h-0 border-t-[20px] border-t-transparent border-r-[32px] border-r-black border-b-[20px] border-b-transparent" />
              <div className="absolute -left-[26px] top-9 w-0 h-0 border-t-[16px] border-t-transparent border-r-[26px] border-r-white border-b-[16px] border-b-transparent" />
              <input
                placeholder="e.g. Write a blog post about AI agents in 2026..."
                className="w-full border-[3px] border-black px-4 py-3 text-base bg-[#f9f9f9] outline-none font-bold mb-4"
                style={{ fontFamily: 'Arial, sans-serif' }}
              />
              <div className="flex gap-3">
                <button className="flex-1 bg-black text-[#ffbe0b] border-[3px] border-black py-3 font-black tracking-widest text-sm hover:bg-[#d62828] transition-colors">
                  ASSIGN TO BEST AGENT ▶
                </button>
                <a href="/api/engine/autopilot"
                  className="px-6 py-3 bg-[#00b4d8] text-white border-[3px] border-black font-black text-sm tracking-widest hover:opacity-80 transition-opacity">
                  AUTOPILOT
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/*  FOOTER                                        */}
      {/* ══════════════════════════════════════════════ */}
      <footer className="relative z-10 bg-black text-white">
        <div className="max-w-7xl mx-auto px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-3xl font-black text-[#ffbe0b] mb-1">THE HIVE</div>
            <div className="text-xs tracking-widest font-bold" style={{ fontFamily: 'Arial, sans-serif', color: '#aaa' }}>
              AN AUTONOMOUS AI COMPANY • BUILT BY 1 HUMAN + 21 AI AGENTS
            </div>
          </div>
          <div className="flex gap-3">
            {['Groq', 'Gemini', 'Supabase', 'Vercel', 'Pollinations'].map(t => (
              <span key={t} className="border-[2px] border-[#444] px-3 py-1 text-xs font-bold tracking-widest" style={{ fontFamily: 'Arial, sans-serif', color: '#888' }}>
                {t}
              </span>
            ))}
          </div>
          <div className="text-[#ffbe0b] text-xs font-black tracking-widest text-right" style={{ fontFamily: 'Arial, sans-serif' }}>
            © 2026 • $0 SALARY<br />∞ HOURS • ALWAYS ON
          </div>
        </div>
      </footer>

    </div>
  )
}

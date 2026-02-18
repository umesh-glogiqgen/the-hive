'use client'

import Link from 'next/link'

const TEAMS = [
  {
    id: 'content',
    name: 'Content Team',
    emoji: '✍️',
    color: '#ec4899',
    glow: 'rgba(236,72,153,0.4)',
    agents: [
      { name: 'Pixel', role: 'Video Creator', icon: '🎬', tasks: 18, color: '#ec4899' },
      { name: 'Quill', role: 'Writer', icon: '🖊️', tasks: 24, color: '#3b82f6' },
      { name: 'Buzz', role: 'Social Manager', icon: '📢', tasks: 31, color: '#f59e0b' },
      { name: 'Canvas', role: 'Designer', icon: '🎨', tasks: 27, color: '#06b6d4' },
      { name: 'Radar', role: 'SEO', icon: '📡', tasks: 15, color: '#84cc16' },
      { name: 'Showcase', role: 'Portfolio', icon: '🖼️', tasks: 12, color: '#f472b6' },
    ]
  },
  {
    id: 'dev',
    name: 'Dev Team',
    emoji: '⚙️',
    color: '#facc15',
    glow: 'rgba(250,204,21,0.4)',
    agents: [
      { name: 'Minion', role: 'Code Builder', icon: '🔨', tasks: 22, color: '#facc15' },
      { name: 'Lint', role: 'Reviewer', icon: '🛡️', tasks: 19, color: '#ef4444' },
      { name: 'Xalt', role: 'Deployer', icon: '🚀', tasks: 21, color: '#f97316' },
      { name: 'Probe', role: 'Tester', icon: '🧪', tasks: 14, color: '#8b5cf6' },
      { name: 'Spark', role: 'Auto-Builder', icon: '⚡', tasks: 7, color: '#fbbf24' },
      { name: 'Flux', role: 'UI/UX Designer', icon: '✦', tasks: 0, color: '#06d6a0' },
    ]
  },
  {
    id: 'research',
    name: 'Research Team',
    emoji: '🔬',
    color: '#22c55e',
    glow: 'rgba(34,197,94,0.4)',
    agents: [
      { name: 'Scout', role: 'Trend Scout', icon: '🔍', tasks: 13, color: '#22c55e' },
      { name: 'Sage', role: 'Analyst', icon: '🧠', tasks: 25, color: '#a855f7' },
      { name: 'Nexus', role: 'Data Collector', icon: '🗄️', tasks: 9, color: '#14b8a6' },
    ]
  },
  {
    id: 'business',
    name: 'Business Team',
    emoji: '💼',
    color: '#f97316',
    glow: 'rgba(249,115,22,0.4)',
    agents: [
      { name: 'Forge', role: 'Sales Agent', icon: '🤝', tasks: 11, color: '#f97316' },
      { name: 'Ledger', role: 'Finance', icon: '📊', tasks: 8, color: '#10b981' },
      { name: 'Hunter', role: 'Job Hunter', icon: '🎯', tasks: 16, color: '#e879f9' },
    ]
  },
  {
    id: 'ops',
    name: 'Operations',
    emoji: '👑',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.4)',
    agents: [
      { name: 'Hive Mind', role: 'Orchestrator', icon: '👑', tasks: 149, color: '#ffffff' },
      { name: 'Sentinel', role: 'Monitor', icon: '👁️', tasks: 42, color: '#6366f1' },
      { name: 'Tempo', role: 'Scheduler', icon: '🕐', tasks: 34, color: '#38bdf8' },
    ]
  },
]

const DOODLES = [
  { text: 'f(x) = AI²', top: '8%', left: '3%', color: '#f472b6', rot: '-12deg', size: '1.1rem' },
  { text: '∑ agents = ∞', top: '15%', left: '78%', color: '#34d399', rot: '8deg', size: '1rem' },
  { text: '$0 salary', top: '28%', left: '88%', color: '#fbbf24', rot: '-6deg', size: '1.2rem' },
  { text: 'π × output', top: '42%', left: '1%', color: '#818cf8', rot: '14deg', size: '0.95rem' },
  { text: '24/7 ∞', top: '55%', left: '85%', color: '#f87171', rot: '-10deg', size: '1.1rem' },
  { text: '∂hive/∂t = ∞', top: '68%', left: '5%', color: '#67e8f9', rot: '7deg', size: '0.9rem' },
  { text: 'neurons++', top: '78%', left: '80%', color: '#c084fc', rot: '-15deg', size: '1rem' },
  { text: '21 agents', top: '88%', left: '2%', color: '#4ade80', rot: '5deg', size: '1.1rem' },
  { text: 'E = mc² AI', top: '92%', left: '70%', color: '#fb923c', rot: '-8deg', size: '0.9rem' },
  { text: '◉ live', top: '5%', left: '55%', color: '#86efac', rot: '3deg', size: '0.85rem' },
]

const SIGNALS = [
  { agent: 'Buzz', icon: '📢', color: '#f59e0b', msg: 'Posted thread to Bluesky — 12 engagements', time: '2m ago' },
  { agent: 'Scout', icon: '🔍', color: '#22c55e', msg: 'Found trending: AI agents market hits $199B', time: '8m ago' },
  { agent: 'Quill', icon: '🖊️', color: '#3b82f6', msg: 'Article published: "How AI replaced my team"', time: '14m ago' },
  { agent: 'Hunter', icon: '🎯', color: '#e879f9', msg: 'Found 3 new gigs on RemoteOK — applying', time: '22m ago' },
  { agent: 'Minion', icon: '🔨', color: '#facc15', msg: 'Dashboard UI redesigned and deployed', time: '31m ago' },
  { agent: 'Sage', icon: '🧠', color: '#a855f7', msg: 'Market analysis: solo founder AI stacks 2026', time: '45m ago' },
]

const TITLE_LETTERS = ['T','H','E',' ','H','I','V','E']
const LETTER_COLORS = ['#f472b6','#fbbf24','#34d399','#fff','#818cf8','#67e8f9','#f87171','#a78bfa']

export default function HomePage() {
  const totalTasks = TEAMS.flatMap(t => t.agents).reduce((s, a) => s + a.tasks, 0)

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #060912 0%, #0e1040 30%, #0b0418 60%, #060912 100%)',
      color: '#e2e8f0',
      fontFamily: '"Space Mono", "Courier New", monospace',
      position: 'relative',
      overflowX: 'hidden',
    }}>

      {/* ── STAR FIELD ────────────────────────────── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {Array.from({ length: 120 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: i % 5 === 0 ? '3px' : i % 3 === 0 ? '2px' : '1px',
            height: i % 5 === 0 ? '3px' : i % 3 === 0 ? '2px' : '1px',
            borderRadius: '50%',
            background: i % 7 === 0 ? '#818cf8' : i % 11 === 0 ? '#f472b6' : '#ffffff',
            top: `${(i * 137.5 % 100)}%`,
            left: `${(i * 97.3 % 100)}%`,
            opacity: 0.6 + (i % 4) * 0.1,
            animation: `twinkle ${2 + (i % 4)}s ease-in-out infinite alternate`,
            animationDelay: `${(i * 0.17) % 3}s`,
          }} />
        ))}
      </div>

      {/* ── GRAPH PAPER GRID ──────────────────────── */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.06,
        backgroundImage: 'linear-gradient(rgba(129,140,248,1) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,1) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* ── NEBULA BLOBS ──────────────────────────── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(129,70,200,0.15) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: '10%', left: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', top: '40%', right: '20%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)' }} />
      </div>

      {/* ── FLOATING DOODLES ──────────────────────── */}
      {DOODLES.map((d, i) => (
        <div key={i} style={{
          position: 'fixed',
          top: d.top, left: d.left,
          color: d.color,
          fontSize: d.size,
          fontWeight: 700,
          transform: `rotate(${d.rot})`,
          opacity: 0.35,
          pointerEvents: 'none',
          zIndex: 1,
          fontStyle: 'italic',
          textShadow: `0 0 10px ${d.color}`,
          animation: `float ${4 + i}s ease-in-out infinite alternate`,
          animationDelay: `${i * 0.4}s`,
        }}>
          {d.text}
        </div>
      ))}

      {/* ── CSS ANIMATIONS ────────────────────────── */}
      <style>{`
        @keyframes twinkle {
          from { opacity: 0.3; transform: scale(0.8); }
          to   { opacity: 1;   transform: scale(1.3); }
        }
        @keyframes float {
          from { transform: translateY(0px) rotate(var(--rot, 0deg)); }
          to   { transform: translateY(-12px) rotate(var(--rot, 0deg)); }
        }
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(28px) rotate(0deg); }
          to   { transform: rotate(360deg) translateX(28px) rotate(-360deg); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 10px currentColor; }
          50%       { box-shadow: 0 0 30px currentColor, 0 0 60px currentColor; }
        }
        @keyframes ship-float {
          0%, 100% { transform: translateY(0px) rotate(-5deg); }
          50%       { transform: translateY(-10px) rotate(5deg); }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(-20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .agent-card:hover {
          transform: translateY(-4px) scale(1.03);
          transition: all 0.2s ease;
        }
        .nav-link:hover {
          opacity: 1 !important;
          text-shadow: 0 0 12px currentColor;
        }
      `}</style>

      {/* ═══════════════════════════════════════════ */}
      {/*  HEADER                                    */}
      {/* ═══════════════════════════════════════════ */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(6,9,18,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(129,140,248,0.2)',
        padding: '16px 24px',
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          {/* Spaceship + Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ position: 'relative', width: '56px', height: '56px' }}>
              <div style={{ fontSize: '2.5rem', animation: 'ship-float 4s ease-in-out infinite' }}>🛸</div>
              <div style={{
                position: 'absolute', inset: 0,
                border: '1px solid rgba(129,140,248,0.4)',
                borderRadius: '50%',
                animation: 'orbit 3s linear infinite',
              }}>
                <div style={{ width: '6px', height: '6px', background: '#818cf8', borderRadius: '50%', marginTop: '-3px', marginLeft: '-3px' }} />
              </div>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1 }}>
              {TITLE_LETTERS.map((l, i) => (
                <span key={i} style={{
                  color: LETTER_COLORS[i],
                  textShadow: `0 0 20px ${LETTER_COLORS[i]}`,
                  display: 'inline-block',
                }}>{l}</span>
              ))}
            </h1>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            {[
              { href: '/', label: '◉ Dashboard' },
              { href: '/content', label: '✍ Content' },
              { href: '/research', label: '🔬 Research' },
              { href: '/gallery', label: '🎨 Gallery' },
            ].map(n => (
              <Link key={n.href} href={n.href} className="nav-link" style={{
                color: '#94a3b8', textDecoration: 'none', fontSize: '0.8rem',
                fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase',
                opacity: 0.7, transition: 'all 0.2s',
              }}>{n.label}</Link>
            ))}
          </nav>

          {/* Live badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'rgba(34,197,94,0.15)',
              border: '1px solid rgba(34,197,94,0.4)',
              borderRadius: '20px', padding: '6px 14px',
            }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: '#22c55e',
                boxShadow: '0 0 8px #22c55e',
                animation: 'pulse-glow 2s ease-in-out infinite',
              }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#22c55e', letterSpacing: '0.1em' }}>LIVE</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total Tasks</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#e2e8f0', lineHeight: 1 }}>{totalTasks}</div>
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════ */}
      {/*  MAIN CONTENT                              */}
      {/* ═══════════════════════════════════════════ */}
      <main style={{ position: 'relative', zIndex: 2, maxWidth: '1400px', margin: '0 auto', padding: '40px 24px' }}>

        {/* ── HERO STATS ───────────────────────────── */}
        <section style={{ marginBottom: '48px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <p style={{ fontSize: '0.8rem', color: '#818cf8', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>
              ✦ Autonomous AI Company ✦ Running 24/7 ✦ Zero Humans ✦
            </p>
            <h2 style={{ fontSize: '1.1rem', color: '#64748b', fontWeight: 400 }}>
              21 agents across 5 teams — shipping content, code & closing deals while you sleep
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { label: 'Agents', value: '21', icon: '🤖', color: '#818cf8', sub: 'always on' },
              { label: 'Teams', value: '5', icon: '⚡', color: '#fbbf24', sub: 'specialized' },
              { label: 'Tasks Done', value: totalTasks.toString(), icon: '✓', color: '#22c55e', sub: 'and counting' },
              { label: 'Salary Cost', value: '$0', icon: '💸', color: '#f472b6', sub: 'forever free' },
            ].map(s => (
              <div key={s.label} style={{
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid ${s.color}30`,
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                boxShadow: `0 0 30px ${s.color}10`,
                transition: 'all 0.3s',
              }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{s.icon}</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: s.color, textShadow: `0 0 20px ${s.color}`, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '6px' }}>{s.label}</div>
                <div style={{ fontSize: '0.65rem', color: '#475569', marginTop: '2px' }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── TASK INPUT ──────────────────────────── */}
        <section style={{ marginBottom: '48px' }}>
          <div style={{
            background: 'rgba(129,140,248,0.05)',
            border: '1px solid rgba(129,140,248,0.2)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex', gap: '12px', alignItems: 'center',
          }}>
            <span style={{ fontSize: '1.5rem' }}>💬</span>
            <input
              placeholder="Give the hive a task... (e.g. Write a blog post about AI agents)"
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(129,140,248,0.2)',
                borderRadius: '10px',
                padding: '12px 16px',
                color: '#e2e8f0',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
            <Link href="/api/tasks" style={{
              background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 24px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'none',
              letterSpacing: '0.05em',
              fontFamily: 'inherit',
            }}>
              ASSIGN ⟶
            </Link>
          </div>
        </section>

        {/* ── TEAMS GRID ──────────────────────────── */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{ fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '24px' }}>
            ✦ The 5 Teams
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: '24px' }}>
            {TEAMS.map(team => (
              <div key={team.id} style={{
                background: 'rgba(255,255,255,0.02)',
                border: `1px solid ${team.color}30`,
                borderRadius: '20px',
                padding: '24px',
                boxShadow: `0 0 40px ${team.glow}20, inset 0 1px 0 rgba(255,255,255,0.05)`,
                backdropFilter: 'blur(10px)',
              }}>
                {/* Team header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: `1px solid ${team.color}20` }}>
                  <span style={{ fontSize: '1.4rem' }}>{team.emoji}</span>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: team.color, margin: 0, textShadow: `0 0 12px ${team.color}` }}>{team.name}</h3>
                    <p style={{ fontSize: '0.65rem', color: '#475569', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {team.agents.length} agents • {team.agents.reduce((s,a) => s+a.tasks, 0)} tasks done
                    </p>
                  </div>
                  <div style={{
                    marginLeft: 'auto',
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: team.color,
                    boxShadow: `0 0 8px ${team.color}`,
                  }} />
                </div>

                {/* Agent cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {team.agents.map(agent => (
                    <div key={agent.name} className="agent-card" style={{
                      background: `linear-gradient(135deg, ${agent.color}08, ${agent.color}03)`,
                      border: `1px solid ${agent.color}25`,
                      borderRadius: '12px',
                      padding: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '1.1rem' }}>{agent.icon}</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: agent.color }}>{agent.name}</span>
                      </div>
                      <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{agent.role}</div>
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{
                          flex: 1, height: '2px',
                          background: 'rgba(255,255,255,0.05)',
                          borderRadius: '2px', overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%',
                            width: `${Math.min(100, (agent.tasks / 50) * 100)}%`,
                            background: agent.color,
                            borderRadius: '2px',
                            boxShadow: `0 0 6px ${agent.color}`,
                          }} />
                        </div>
                        <span style={{ fontSize: '0.65rem', color: '#475569', minWidth: '28px', textAlign: 'right' }}>{agent.tasks}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── SIGNAL FEED + PIPELINES ─────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '48px' }}>

          {/* Signal Feed */}
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(129,140,248,0.15)',
            borderRadius: '20px', padding: '24px',
          }}>
            <h2 style={{ fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '20px' }}>
              ✦ Live Signal Feed
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {SIGNALS.map((s, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', alignItems: 'flex-start',
                  padding: '12px',
                  background: `${s.color}08`,
                  border: `1px solid ${s.color}20`,
                  borderRadius: '10px',
                  animation: `slide-in 0.4s ease ${i * 0.08}s both`,
                }}>
                  <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{s.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.7rem', color: s.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.agent}</div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px', lineHeight: 1.4 }}>{s.msg}</div>
                  </div>
                  <span style={{ fontSize: '0.65rem', color: '#475569', flexShrink: 0 }}>{s.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pipelines */}
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(129,140,248,0.15)',
            borderRadius: '20px', padding: '24px',
          }}>
            <h2 style={{ fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '20px' }}>
              ✦ Autopilot Pipelines
            </h2>
            {[
              { name: 'Content Pipeline', desc: 'Scout → Quill → Canvas → Buzz', color: '#ec4899', href: '/api/engine/autopilot', badge: '2h' },
              { name: 'Dev Pipeline', desc: 'Spark → Flux → Minion → Lint → Xalt', color: '#fbbf24', href: '/api/engine/autopilot', badge: '4h' },
              { name: 'Research Pipeline', desc: 'Scout → Sage → Nexus', color: '#22c55e', href: '/api/engine/autopilot', badge: '6h' },
              { name: 'Business Pipeline', desc: 'Hunter → Forge → Ledger', color: '#f97316', href: '/api/engine/autopilot', badge: '8h' },
              { name: 'Ops Pipeline', desc: 'Sentinel → Tempo → Hivemind', color: '#818cf8', href: '/api/engine/autopilot', badge: '12h' },
            ].map(p => (
              <div key={p.name} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px',
                border: `1px solid ${p.color}20`,
                borderRadius: '12px',
                marginBottom: '10px',
                background: `${p.color}05`,
              }}>
                <div style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: p.color, boxShadow: `0 0 8px ${p.color}`,
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: p.color }}>{p.name}</div>
                  <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px' }}>{p.desc}</div>
                </div>
                <div style={{
                  fontSize: '0.65rem', color: p.color,
                  border: `1px solid ${p.color}40`,
                  borderRadius: '20px', padding: '3px 8px',
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  every {p.badge}
                </div>
              </div>
            ))}

            <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
              <a href="/api/engine/autopilot" style={{
                flex: 1, textAlign: 'center',
                background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
                color: 'white', textDecoration: 'none',
                borderRadius: '10px', padding: '10px',
                fontSize: '0.8rem', fontWeight: 700,
                fontFamily: 'inherit', letterSpacing: '0.05em',
              }}>
                ⚡ Run All Pipelines
              </a>
              <a href="/api/engine/tick" style={{
                flex: 1, textAlign: 'center',
                background: 'rgba(255,255,255,0.05)',
                color: '#94a3b8', textDecoration: 'none',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px', padding: '10px',
                fontSize: '0.8rem', fontWeight: 700,
                fontFamily: 'inherit', letterSpacing: '0.05em',
              }}>
                ↺ Engine Tick
              </a>
            </div>
          </div>
        </div>

        {/* ── QUICK LINKS ──────────────────────────── */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          marginBottom: '48px',
        }}>
          {[
            { href: '/content', label: 'Content Gallery', desc: "Today's posts, articles & designs", icon: '🖼️', color: '#ec4899' },
            { href: '/research', label: 'Research Hub', desc: 'Market analysis & trend reports', icon: '🔬', color: '#22c55e' },
            { href: '/gallery', label: 'Dev Projects', desc: 'Apps built by AI agents', icon: '🚀', color: '#818cf8' },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{
              display: 'block', textDecoration: 'none',
              background: `linear-gradient(135deg, ${l.color}10, ${l.color}05)`,
              border: `1px solid ${l.color}25`,
              borderRadius: '16px', padding: '20px',
              transition: 'all 0.2s',
            }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{l.icon}</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: l.color, marginBottom: '4px' }}>{l.label}</div>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>{l.desc}</div>
            </Link>
          ))}
        </section>

        {/* ── FOOTER ──────────────────────────────── */}
        <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.7rem', color: '#334155', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Built by <span style={{ color: '#818cf8' }}>1 human</span> + <span style={{ color: '#f472b6' }}>21 AI agents</span> •{' '}
            <span style={{ color: '#22c55e' }}>$0 salary</span> • <span style={{ color: '#fbbf24' }}>∞ hours</span> • 2026
          </p>
        </footer>
      </main>
    </div>
  )
}

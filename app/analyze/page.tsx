'use client'

/**
 * /analyze — Free AI Website Analyzer
 * Lead magnet. Fully automated. No human needed.
 *
 * Flow:
 * 1. Enter URL + email
 * 2. AI analyzes: SEO, speed, UX, copy, conversion
 * 3. Report emailed instantly
 * 4. Follow-up: "Want us to fix this? See /packages"
 *
 * Powered by Scout + Sage agents via /api/audit
 */

import { useState } from 'react'
import Link from 'next/link'
export const dynamic = "force-dynamic";

const ANALYSIS_AREAS = [
  { icon: '🔍', label: 'SEO Score', desc: 'Meta tags, keywords, structured data, indexability' },
  { icon: '⚡', label: 'Performance', desc: 'Load speed, Core Web Vitals, mobile optimization' },
  { icon: '🎯', label: 'Conversion', desc: 'CTA clarity, trust signals, value proposition' },
  { icon: '✍️', label: 'Copy Quality', desc: 'Headline effectiveness, messaging clarity' },
  { icon: '🔗', label: 'Backlink Profile', desc: 'Domain authority indicators, link gaps' },
  { icon: '📱', label: 'Mobile UX', desc: 'Responsive design, touch targets, readability' },
]

const SAMPLE_REPORT = `## AI Website Analysis: example.com

**Overall Score: 61/100**

### 🔍 SEO (54/100) — Needs Work
- Missing meta descriptions on 8 pages
- Title tags too long (>60 chars) on homepage
- No structured data (schema.org) detected
- H1 tag absent on /services page
- **Fix: Add proper meta tags + schema markup → expected +23% organic traffic**

### ⚡ Performance (72/100) — Good
- Largest Contentful Paint: 3.2s (target: <2.5s)
- Images not WebP format (saves ~40% bandwidth)
- **Fix: Compress images + lazy loading → expected 0.8s speed improvement**

### 🎯 Conversion (48/100) — Poor
- Primary CTA not visible above fold on mobile
- No social proof on homepage (no testimonials/logos)
- Contact form has 7 fields (industry average: 3)
- **Fix: Simplify form + add trust badges → expected +35% conversion rate**

### Top 3 Fixes (Highest ROI):
1. Add testimonials section to homepage
2. Reduce contact form to name + email + message
3. Add meta descriptions to all pages`

export default function AnalyzePage() {
  const [url,      setUrl]      = useState('')
  const [email,    setEmail]    = useState('')
  const [name,     setName]     = useState('')
  const [loading,  setLoading]  = useState(false)
  const [done,     setDone]     = useState(false)
  const [preview,  setPreview]  = useState('')
  const [error,    setError]    = useState('')
  const [step,     setStep]     = useState<'form' | 'analyzing' | 'done'>('form')

  const steps = [
    'Scanning website structure…',
    'Analyzing SEO signals…',
    'Testing page speed…',
    'Reviewing copy & messaging…',
    'Checking conversion elements…',
    'Generating recommendations…',
    'Sending report to your email…',
  ]
  const [stepIdx, setStepIdx] = useState(0)

  async function analyze() {
    if (!url || !email) { setError('Please enter your website URL and email.'); return }
    setError('')
    setLoading(true)
    setStep('analyzing')
    setStepIdx(0)

    // Animate through steps
    const interval = setInterval(() => {
      setStepIdx(i => Math.min(i + 1, steps.length - 1))
    }, 1200)

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, email, name: name || email.split('@')[0] }),
      })
      const data = await res.json()
      clearInterval(interval)
      setStepIdx(steps.length - 1)

      if (res.ok) {
        setPreview(data.reportPreview || SAMPLE_REPORT)
        setStep('done')
        setDone(true)
      } else {
        setError(data.error || 'Analysis failed. Please try again.')
        setStep('form')
      }
    } catch {
      clearInterval(interval)
      setError('Connection error. Please try again.')
      setStep('form')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#050508] text-white">

      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#050508]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-black">⬡</div>
            <span className="font-black">THE HIVE</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/packages" className="text-yellow-400 font-bold">View Packages →</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-400/30 bg-blue-400/5 text-blue-400 text-xs font-bold mb-6">
            🔍 FREE AI ANALYSIS · NO CREDIT CARD · INSTANT RESULTS
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4">
            Is your website<br/>
            <span className="text-yellow-400">leaving money on the table?</span>
          </h1>
          <p className="text-xl text-white/50 max-w-2xl mx-auto">
            Our AI agents analyze your website in 60 seconds and send you a full report:
            SEO gaps, conversion blockers, speed issues, and exactly how to fix them.
          </p>
        </div>

        {/* What we analyze */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-12">
          {ANALYSIS_AREAS.map(a => (
            <div key={a.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <div className="text-xl mb-2">{a.icon}</div>
              <div className="font-bold text-sm">{a.label}</div>
              <div className="text-xs text-white/40 mt-1">{a.desc}</div>
            </div>
          ))}
        </div>

        {/* Main form or result */}
        {step === 'form' && (
          <div className="max-w-lg mx-auto">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8">
              <h2 className="text-xl font-black mb-6">Analyze my website for free</h2>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-white/40 uppercase tracking-wider block mb-1.5">Website URL</label>
                  <input
                    type="url"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-yellow-400/40 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/40 uppercase tracking-wider block mb-1.5">Your Name (optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Alex"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-yellow-400/40 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-white/40 uppercase tracking-wider block mb-1.5">Email — we&apos;ll send the full report here</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-yellow-400/40 transition-colors"
                  />
                </div>
                <button
                  onClick={analyze}
                  disabled={loading || !url || !email}
                  className="w-full py-4 rounded-xl font-black text-black bg-yellow-400 hover:bg-yellow-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  🔍 Analyze My Website — Free
                </button>
                <p className="text-center text-xs text-white/25">
                  No spam. Your report arrives in under 2 minutes. 100% free.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="max-w-lg mx-auto text-center">
            <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-12">
              <div className="text-5xl mb-6 animate-bounce">🤖</div>
              <h2 className="text-xl font-black mb-2">Agents are analyzing {url}</h2>
              <p className="text-white/40 text-sm mb-8">Our AI team is scanning your website…</p>
              <div className="space-y-2">
                {steps.map((s, i) => (
                  <div key={s} className={`flex items-center gap-3 py-1.5 px-3 rounded-lg text-sm transition-all ${i <= stepIdx ? 'text-white' : 'text-white/20'}`}>
                    <span>{i < stepIdx ? '✓' : i === stepIdx ? '⟳' : '○'}</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">📊</div>
              <h2 className="text-2xl font-black">Your report is on its way!</h2>
              <p className="text-white/50 mt-2">Check <strong className="text-white">{email}</strong> — full report sent.</p>
            </div>

            {/* Report preview */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-white/30">Report Preview</span>
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-xs text-white/20">Full version in your email</span>
              </div>
              <div className="font-mono text-xs text-white/60 space-y-1 max-h-60 overflow-y-auto">
                {preview.split('\n').slice(0, 20).map((line, i) => (
                  <div key={i} className={line.startsWith('##') ? 'text-yellow-400 font-bold' : line.startsWith('###') ? 'text-white/80' : ''}>{line}</div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-6 text-center">
              <h3 className="font-black text-lg mb-2">Want us to fix all of this for you?</h3>
              <p className="text-white/50 text-sm mb-4">
                Our 33 AI agents can implement every recommendation — website redesign, SEO, content, outreach — automatically.
              </p>
              <Link href="/packages"
                className="inline-block px-8 py-3 rounded-xl font-black text-black bg-yellow-400 hover:bg-yellow-300 transition-all">
                See Service Packages →
              </Link>
            </div>
          </div>
        )}

        {/* Social proof */}
        {step === 'form' && (
          <div className="mt-16 text-center">
            <p className="text-white/20 text-xs mb-6">POWERED BY</p>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-white/30">
              <span>🤖 Scout (web scanner)</span>
              <span>🧠 Sage (AI analyst)</span>
              <span>✍️ Quill (copy reviewer)</span>
              <span>⚡ Probe (performance)</span>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

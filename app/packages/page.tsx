'use client'

/**
 * /packages — Real service packages with Stripe checkout
 * This page TAKES MONEY. Not a contact form.
 *
 * On payment:
 *   1. Stripe creates checkout session
 *   2. Client pays
 *   3. Webhook fires → creates client in DB → emails portal token
 *   4. Agents auto-assigned to project
 *   5. Kevin gets Telegram: "💳 New client paid!"
 *
 * Set STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET in Vercel env vars.
 */

import { useState } from 'react'
import Link from 'next/link'
export const dynamic = "force-dynamic";

const PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Sprint',
    price: 800,
    priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID || 'price_starter',
    tagline: 'Launch fast. Look professional.',
    description: 'Perfect for new businesses that need a strong web presence immediately.',
    deliverables: [
      '5-page website (Home, About, Services, Blog, Contact)',
      '3 months of AI-generated content (blog posts + social)',
      'Brand identity (logo, colors, typography)',
      'SEO setup (sitemap, meta, schema markup)',
      'Email marketing template',
      '30 days of support via client portal',
    ],
    timeline: '5 business days',
    popular: false,
    color: '#6366f1',
    icon: '🚀',
  },
  {
    id: 'growth',
    name: 'Growth Package',
    price: 1500,
    priceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID || 'price_growth',
    tagline: 'Scale your online presence with AI.',
    description: 'For businesses ready to dominate their niche with autonomous AI marketing.',
    deliverables: [
      'Everything in Starter, plus:',
      'Full blog (12 SEO articles in your niche)',
      'Social media automation (posts daily to 10 platforms)',
      'Lead magnet (AI-generated ebook/guide)',
      'Email drip sequence (7 emails)',
      'Competitor analysis report',
      'Landing page optimized for conversions',
      '60 days of support + monthly strategy call',
    ],
    timeline: '7 business days',
    popular: true,
    color: '#f59e0b',
    icon: '⚡',
  },
  {
    id: 'agency',
    name: 'Full Agency',
    price: 4500,
    priceId: process.env.NEXT_PUBLIC_STRIPE_AGENCY_PRICE_ID || 'price_agency',
    tagline: 'Your entire marketing on autopilot.',
    description: '33 AI agents working 24/7 on your business. Unlimited content. Relentless outreach.',
    deliverables: [
      'Everything in Growth, plus:',
      'Unlimited AI content (daily posts, weekly articles)',
      'Autonomous client outreach (we find YOUR clients)',
      'Custom AI tools built for your business',
      'Full website redesign with 3D/motion effects',
      'YouTube channel automation',
      'Weekly performance report via Telegram',
      '90 days full support + weekly calls',
      'Priority Slack channel with Kevin',
    ],
    timeline: '10 business days',
    popular: false,
    color: '#10b981',
    icon: '🏆',
  },
]

const TRUST_SIGNALS = [
  { icon: '🤖', label: '33 AI Agents', desc: 'Working 24/7 on your project' },
  { icon: '⚡', label: 'Near-zero cost', desc: 'We use free AI — savings passed to you' },
  { icon: '🌐', label: '15+ Platforms', desc: 'Content posted everywhere simultaneously' },
  { icon: '🔒', label: 'Portal access', desc: 'Real-time project dashboard for you' },
]

export default function PackagesPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function checkout(pkg: typeof PACKAGES[0]) {
    setLoading(pkg.id)
    setError('')
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: pkg.id,
          packageName: pkg.name,
          price: pkg.price,
          priceId: pkg.priceId,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Checkout failed. Please try again.')
        setLoading(null)
        return
      }
      // Redirect to Stripe
      window.location.href = data.url
    } catch {
      setError('Connection error. Please try again.')
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#050508] text-white">
      <style>{`
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .shimmer { background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%); background-size: 200% 100%; animation: shimmer 2s infinite; }
      `}</style>

      {/* Nav */}
      <nav className="border-b border-white/5 bg-[#050508]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-black">⬡</div>
            <span className="font-black text-lg">THE HIVE</span>
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/hire" className="text-white/50 hover:text-white transition-colors">Contact</Link>
            <Link href="/portal" className="text-white/50 hover:text-white transition-colors">Client Portal</Link>
            <Link href="/live" className="flex items-center gap-1.5 text-green-400 font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Live
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/5 text-yellow-400 text-xs font-bold mb-6">
            ⚡ 33 AI AGENTS · DEPLOYED IN DAYS · NOT MONTHS
          </div>
          <h1 className="text-5xl sm:text-6xl font-black mb-4 leading-tight">
            Pick your package.<br/>
            <span className="text-yellow-400">We build. You grow.</span>
          </h1>
          <p className="text-xl text-white/50 max-w-2xl mx-auto">
            No freelancer ghosting. No agency markups. 33 AI agents working 24/7 on your business —
            at a fraction of traditional agency cost.
          </p>
        </div>

        {/* Trust signals */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
          {TRUST_SIGNALS.map(t => (
            <div key={t.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
              <div className="text-2xl mb-2">{t.icon}</div>
              <div className="font-bold text-sm">{t.label}</div>
              <div className="text-xs text-white/40 mt-0.5">{t.desc}</div>
            </div>
          ))}
        </div>

        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {PACKAGES.map(pkg => (
            <div key={pkg.id}
              className="relative rounded-2xl border p-6 flex flex-col"
              style={{ borderColor: pkg.popular ? pkg.color + '60' : '#ffffff10', background: pkg.popular ? pkg.color + '06' : '#ffffff03' }}>

              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="px-4 py-1 rounded-full text-xs font-black text-black"
                       style={{ background: pkg.color }}>
                    MOST POPULAR
                  </div>
                </div>
              )}

              <div className="text-3xl mb-3">{pkg.icon}</div>
              <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: pkg.color }}>{pkg.name}</div>
              <div className="text-4xl font-black mb-1">${pkg.price.toLocaleString()}</div>
              <div className="text-xs text-white/30 mb-3">one-time · delivered in {pkg.timeline}</div>

              <p className="text-sm text-white/60 mb-5">{pkg.description}</p>

              <ul className="space-y-2 mb-6 flex-1">
                {pkg.deliverables.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                    <span className={d.startsWith('Everything') ? 'text-white/40 italic' : 'text-white/70'}>{d}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2">
                <button
                  onClick={() => checkout(pkg)}
                  disabled={loading === pkg.id}
                  className="w-full py-3 rounded-xl font-black text-sm transition-all disabled:opacity-50"
                  style={{
                    background: pkg.popular ? pkg.color : 'transparent',
                    color: pkg.popular ? '#000' : pkg.color,
                    border: `2px solid ${pkg.color}`,
                  }}>
                  {loading === pkg.id ? '⟳ Opening checkout...' : `Get ${pkg.name} — $${pkg.price.toLocaleString()}`}
                </button>
                <div className="text-center text-[10px] text-white/20">
                  🔒 Secure checkout via Stripe · Instant access after payment
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="text-center py-3 px-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-8">
            {error}
          </div>
        )}

        {/* FAQ */}
        <div className="max-w-2xl mx-auto mt-16 space-y-4">
          <h2 className="text-xl font-black text-center mb-8">Common questions</h2>
          {[
            { q: 'What happens after I pay?', a: 'You\'ll get an email with your secure portal access link within 5 minutes. You can log in and watch our AI agents start working on your project in real time. Kevin also gets notified on Telegram and will personally reach out.' },
            { q: 'How are 33 AI agents different from ChatGPT?', a: 'ChatGPT is a tool you prompt manually. Our 33 agents are specialized workers — Quill writes content, Buzz posts it, Hunter finds your clients, Forge pitches them, Minion builds your website, Xalt deploys it. They coordinate autonomously without you lifting a finger.' },
            { q: 'Can I see work before paying?', a: 'Visit /live to see our agents working right now, /content to see recent content we\'ve published, and /gallery for websites we\'ve built. Everything is public proof.' },
            { q: 'What if I\'m not happy?', a: 'We\'ll keep iterating until you are. The portal gives you full visibility — request changes anytime. If after 14 days you\'re genuinely unsatisfied, we\'ll refund 50%.' },
            { q: 'Do you work with any business type?', a: 'Yes — SaaS, agencies, e-commerce, local businesses, coaches, creators. If you need content, a website, or clients, our agents can deliver.' },
          ].map(({ q, a }) => (
            <div key={q} className="rounded-xl border border-white/5 bg-white/[0.02] p-5">
              <div className="font-bold text-sm mb-2">{q}</div>
              <div className="text-sm text-white/50">{a}</div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <p className="text-white/40 text-sm mb-4">Not ready to commit? Start with our free audit.</p>
          <Link href="/analyze"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-sm text-white/60 hover:border-white/30 hover:text-white transition-all">
            🔍 Get a free AI website audit →
          </Link>
        </div>
      </div>
    </div>
  )
}

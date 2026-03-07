'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'
export const dynamic = "force-dynamic";

function SuccessContent() {
  const params = useSearchParams()
  const pkg = params.get('package') || 'starter'
  const [countdown, setCountdown] = useState(10)

  const packageLabels: Record<string, string> = {
    starter: 'Starter Sprint',
    growth: 'Growth Package',
    agency: 'Full Agency',
  }

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { window.location.href = '/portal'; return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-[#050508] text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-6">🎉</div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-green-500/30 bg-green-500/5 text-green-400 text-xs font-bold mb-6">
          ✓ PAYMENT CONFIRMED
        </div>
        <h1 className="text-3xl font-black mb-3">Welcome to The Hive!</h1>
        <p className="text-white/60 mb-2">
          Your <strong className="text-white">{packageLabels[pkg] || pkg}</strong> is confirmed.
        </p>
        <p className="text-white/40 text-sm mb-8">
          Check your email for your client portal access link. Our 33 agents are already starting on your project.
        </p>

        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 mb-6 text-left space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs font-bold">✓</div>
            <span className="text-sm">Confirmation email sent to your inbox</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs font-bold">✓</div>
            <span className="text-sm">Client portal access token generated</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 text-xs font-bold">⟳</div>
            <span className="text-sm">Agents starting on your project now</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">📞</div>
            <span className="text-sm">Kevin will reach out within 24 hours</span>
          </div>
        </div>

        <Link href="/portal"
          className="block w-full py-3 rounded-xl font-black text-sm bg-yellow-400 text-black hover:bg-yellow-300 transition-all mb-3">
          🔐 Access Your Client Portal
        </Link>
        <p className="text-white/30 text-xs">Redirecting in {countdown}s…</p>
      </div>
    </div>
  )
}

export default function PackagesSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050508] flex items-center justify-center text-white">Loading…</div>}>
      <SuccessContent />
    </Suspense>
  )
}

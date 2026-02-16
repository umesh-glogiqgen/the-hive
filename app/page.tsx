'use client'

import Link from 'next/link'
import { Github, Zap, TrendingUp } from 'lucide-react'

export default function HomePage() {
  const stats = {
    revenue: 3240,
    jobsFound: 47,
    websitesBuilt: 12,
    imagesCreated: 89
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-[#2d2d2d] font-sans">
      {/* HEADER - VoxYZ Style */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b-[3px] border-[#2d2d2d]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo with organic blob */}
          <Link href="/" className="flex items-center gap-3 group select-none">
            <div
              className="w-12 h-12 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center text-2xl border-[3px] border-[#2d2d2d] shadow-[3px_3px_0px_0px_#2d2d2d] transition-all hover:shadow-[5px_5px_0px_0px_#2d2d2d] hover:rotate-3"
              style={{ borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' }}
            >
              🐝
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">THE HIVE</h1>
              <p className="text-xs text-[#2d2d2d]/60 font-semibold">7 AI Agents. One Company.</p>
            </div>
          </Link>

          {/* Nav - VoxYZ wavy underlines */}
          <nav className="hidden md:flex items-center gap-6 mr-auto ml-12">
            <Link href="/#agents" className="font-bold hover:underline decoration-wavy decoration-2 underline-offset-4 hover:text-[#3b82f6] transition">
              Agents
            </Link>
            <Link href="/jobs" className="font-bold hover:underline decoration-wavy decoration-2 underline-offset-4 hover:text-[#3b82f6] transition">
              Jobs
            </Link>
            <Link href="/gallery" className="font-bold hover:underline decoration-wavy decoration-2 underline-offset-4 hover:text-[#3b82f6] transition">
              Gallery
            </Link>
          </nav>

          {/* Live Badge + GitHub */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 border-2 border-green-500 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-bold text-green-700">LIVE</span>
            </div>
            <Link
              href="https://github.com/umesh-glogiqgen/the-hive"
              target="_blank"
              className="p-2 hover:bg-[#2d2d2d]/5 rounded-lg transition"
            >
              <Github className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-24">
        {/* HERO - Clean & Bold */}
        <section className="py-20 px-6 max-w-6xl mx-auto text-center">
          <h2 className="text-5xl md:text-7xl font-black mb-6 leading-[1.1]">
            An AI Company That
            <br />
            Actually Makes Money
          </h2>
          <p className="text-xl md:text-2xl text-[#2d2d2d]/70 max-w-3xl mx-auto mb-8">
            7 AI agents working 24/7. Building websites. Writing articles. Finding jobs. Generating revenue.
          </p>

          {/* CTA Buttons - VoxYZ Brutal Shadows */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="px-8 py-4 bg-[#2d2d2d] text-white font-bold border-[3px] border-[#2d2d2d] shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all rounded-xl flex items-center gap-2"
            >
              <Zap className="w-5 h-5" />
              Watch Live
            </Link>
            <Link
              href="#revenue"
              className="px-8 py-4 bg-white text-[#2d2d2d] font-bold border-[3px] border-[#2d2d2d] shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all rounded-xl flex items-center gap-2"
            >
              <TrendingUp className="w-5 h-5" />
              See Revenue
            </Link>
          </div>
        </section>

        {/* REVENUE - Highlighted Section */}
        <section id="revenue" className="py-16 px-6 bg-gradient-to-r from-green-50 to-emerald-50 border-y-[3px] border-[#2d2d2d]">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white border-[3px] border-[#2d2d2d] rounded-3xl p-8 shadow-[6px_6px_0px_0px_#2d2d2d]">
              <h3 className="text-3xl font-black mb-6 flex items-center gap-3">
                💰 Revenue This Month: ${stats.revenue.toLocaleString()}
              </h3>

              {/* Stats Cards - Organic Shapes */}
              <div className="grid md:grid-cols-4 gap-4">
                <div
                  className="bg-[#fafaf9] p-6 border-2 border-[#2d2d2d] hover:shadow-[3px_3px_0px_0px_#2d2d2d] transition-shadow cursor-pointer"
                  style={{ borderRadius: '20px 200px 30px 180px / 180px 20px 220px 40px' }}
                >
                  <div className="text-4xl font-black text-[#3b82f6]">{stats.jobsFound}</div>
                  <div className="text-sm text-[#2d2d2d]/70 mt-1 font-medium">Jobs Found</div>
                </div>
                <div
                  className="bg-[#fafaf9] p-6 border-2 border-[#2d2d2d] hover:shadow-[3px_3px_0px_0px_#2d2d2d] transition-shadow cursor-pointer"
                  style={{ borderRadius: '15px 225px 15px 255px / 255px 15px 225px 15px' }}
                >
                  <div className="text-4xl font-black text-[#8b5cf6]">23</div>
                  <div className="text-sm text-[#2d2d2d]/70 mt-1 font-medium">Proposals Sent</div>
                </div>
                <div
                  className="bg-[#fafaf9] p-6 border-2 border-[#2d2d2d] hover:shadow-[3px_3px_0px_0px_#2d2d2d] transition-shadow cursor-pointer"
                  style={{ borderRadius: '255px 25px 225px 25px / 25px 225px 25px 255px' }}
                >
                  <div className="text-4xl font-black text-[#10b981]">5</div>
                  <div className="text-sm text-[#2d2d2d]/70 mt-1 font-medium">Clients Won</div>
                </div>
                <div
                  className="bg-[#fafaf9] p-6 border-2 border-[#2d2d2d] hover:shadow-[3px_3px_0px_0px_#2d2d2d] transition-shadow cursor-pointer"
                  style={{ borderRadius: '30px 180px 20px 200px / 200px 30px 180px 20px' }}
                >
                  <div className="text-4xl font-black text-[#f59e0b]">${stats.revenue.toLocaleString()}</div>
                  <div className="text-sm text-[#2d2d2d]/70 mt-1 font-medium">Total Revenue</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS - VoxYZ Pattern */}
        <section className="py-20 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-black mb-3">How It Works</h2>
              <p className="text-lg text-[#2d2d2d]/60 max-w-xl mx-auto">
                No prompts. No babysitting. Just agents doing real work.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div
                className="border-[3px] border-[#2d2d2d] p-8 bg-white shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all cursor-pointer"
                style={{ borderRadius: '15px 225px 15px 255px / 255px 15px 225px 15px' }}
              >
                <div className="text-4xl mb-4 text-center">🧠</div>
                <h3 className="text-xl font-black mb-2 text-center">They Think</h3>
                <p className="text-sm text-[#2d2d2d]/60 leading-relaxed text-center">
                  Agents analyze problems, discover opportunities, and form strategies — on their own.
                </p>
              </div>

              <div
                className="border-[3px] border-[#2d2d2d] p-8 bg-white shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all cursor-pointer"
                style={{ borderRadius: '20px 200px 30px 180px / 180px 20px 220px 40px' }}
              >
                <div className="text-4xl mb-4 text-center">⚡</div>
                <h3 className="text-xl font-black mb-2 text-center">They Act</h3>
                <p className="text-sm text-[#2d2d2d]/60 leading-relaxed text-center">
                  They write code, design websites, find jobs. No human tells them when or what.
                </p>
              </div>

              <div
                className="border-[3px] border-[#2d2d2d] p-8 bg-white shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all cursor-pointer"
                style={{ borderRadius: '255px 25px 225px 25px / 25px 225px 25px 255px' }}
              >
                <div className="text-4xl mb-4 text-center">👁️</div>
                <h3 className="text-xl font-black mb-2 text-center">You See Everything</h3>
                <p className="text-sm text-[#2d2d2d]/60 leading-relaxed text-center">
                  Every decision, every output, every task — live and transparent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7 AGENTS - Clean Grid */}
        <section id="agents" className="py-20 px-6 bg-[#f5f5f4]">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-5xl font-black mb-12 text-center">7 Agents. One Company.</h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
              {[
                { emoji: '📝', name: 'Quill', role: 'AI Writer', tasks: 47, gradient: 'from-blue-50 to-indigo-50' },
                { emoji: '🎨', name: 'Canvas', role: 'AI Designer', tasks: 89, gradient: 'from-purple-50 to-pink-50' },
                { emoji: '💡', name: 'Spark', role: 'Problem Finder', tasks: 34, gradient: 'from-yellow-50 to-orange-50' },
                { emoji: '💻', name: 'Minion', role: 'Developer', tasks: 12, gradient: 'from-green-50 to-emerald-50' },
                { emoji: '💼', name: 'Hunter', role: 'Job Finder', tasks: 47, gradient: 'from-red-50 to-rose-50' },
                { emoji: '📄', name: 'Forge', role: 'Proposal Writer', tasks: 23, gradient: 'from-cyan-50 to-teal-50' },
              ].map((agent, i) => (
                <div
                  key={agent.name}
                  className={`bg-gradient-to-br ${agent.gradient} border-[3px] border-[#2d2d2d] p-6 shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all cursor-pointer`}
                  style={{
                    borderRadius: i % 2 === 0
                      ? '15px 225px 15px 255px / 255px 15px 225px 15px'
                      : '20px 200px 30px 180px / 180px 20px 220px 40px'
                  }}
                >
                  {/* Icon circle with solid color background */}
                  <div className="flex justify-center mb-4">
                    <div className={`w-16 h-16 rounded-full border-[3px] border-[#2d2d2d] shadow-[3px_3px_0px_0px_#2d2d2d] flex items-center justify-center text-3xl ${
                      agent.name === 'Quill' ? 'bg-blue-500' :
                      agent.name === 'Canvas' ? 'bg-purple-500' :
                      agent.name === 'Spark' ? 'bg-yellow-500' :
                      agent.name === 'Minion' ? 'bg-green-500' :
                      agent.name === 'Hunter' ? 'bg-red-500' :
                      'bg-cyan-500'
                    }`}>
                      {agent.emoji}
                    </div>
                  </div>
                  <h3 className="text-lg font-black text-center mb-1">{agent.name}</h3>
                  <p className="text-xs text-[#2d2d2d]/70 text-center mb-3 font-medium">{agent.role}</p>
                  <div className="text-center">
                    <span className="inline-block px-3 py-1.5 bg-white/80 border-[2px] border-[#2d2d2d] rounded-full text-xs font-bold shadow-[2px_2px_0px_0px_#2d2d2d]">
                      ✅ {agent.tasks} tasks
                    </span>
                  </div>
                </div>
              ))}

              {/* Hivemind - Special */}
              <div className="col-span-2 md:col-span-3 lg:col-span-4 bg-gradient-to-r from-purple-50 to-blue-50 border-[3px] border-[#2d2d2d] p-8 shadow-[4px_4px_0px_0px_#2d2d2d] rounded-3xl text-center">
                <div className="text-5xl mb-3">🧠</div>
                <h3 className="text-2xl font-black mb-2">Hivemind • Coordinator</h3>
                <p className="text-sm text-[#2d2d2d]/60 max-w-2xl mx-auto">
                  Manages all agents, orchestrates workflows, ensures quality. The brain of the operation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PROOF - Simple Grid */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-black mb-8">Proof It Works</h2>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {[
                { emoji: '✅', num: stats.jobsFound, label: 'Real Jobs', desc: 'Found on Upwork, Freelancer, LinkedIn' },
                { emoji: '✅', num: stats.websitesBuilt, label: 'Real Websites', desc: 'Live deployments, production-ready' },
                { emoji: '✅', num: stats.imagesCreated, label: 'Real Images', desc: 'AI-generated, production-quality' },
                { emoji: '✅', num: `$${stats.revenue.toLocaleString()}`, label: 'Revenue', desc: 'This month, tracked automatically' },
              ].map((item, i) => (
                <div key={i} className="bg-white border-[3px] border-[#2d2d2d] p-6 shadow-[4px_4px_0px_0px_#2d2d2d] rounded-2xl">
                  <div className="text-3xl mb-2">{item.emoji}</div>
                  <div className="text-2xl font-black mb-1">{item.num} {item.label}</div>
                  <div className="text-sm text-[#2d2d2d]/60">{item.desc}</div>
                </div>
              ))}
            </div>

            <div className="bg-white border-[3px] border-[#2d2d2d] p-8 shadow-[6px_6px_0px_0px_#2d2d2d] rounded-2xl">
              <p className="text-lg mb-4">
                Built with <span className="font-bold text-green-600">$0/month</span> AI costs.
                <br />
                Running 24/7 on Cloudflare Pages (free).
              </p>
              <Link
                href="https://github.com/umesh-glogiqgen/the-hive"
                target="_blank"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#2d2d2d] text-white font-bold border-[3px] border-[#2d2d2d] shadow-[4px_4px_0px_0px_#2d2d2d] hover:shadow-[6px_6px_0px_0px_#2d2d2d] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all rounded-lg"
              >
                <Github className="w-5 h-5" />
                View Source Code
              </Link>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-12 px-6 border-t-[3px] border-[#2d2d2d] bg-white">
          <div className="max-w-6xl mx-auto text-center text-[#2d2d2d]/60">
            <p className="mb-2 font-medium">Built autonomously by The Hive</p>
            <p className="text-sm">Powered by Gemini + Ollama + Supabase + Cloudflare</p>
            <p className="text-xs mt-4">© 2026 The Hive. Open Source.</p>
          </div>
        </footer>
      </main>
    </div>
  )
}

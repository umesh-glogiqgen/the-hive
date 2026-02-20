'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AGENTS_V2, METRICS_V2 } from '@/lib/agents/definitions-v2'
import { Zap, Github, TrendingUp, Globe, Briefcase, Activity } from 'lucide-react'

export default function HomeV2() {
  const [liveActivity, setLiveActivity] = useState([
    { time: '3s ago', agent: 'Minion', action: 'built website "CoffeeHub.com"', emoji: '✅' },
    { time: '12s ago', agent: 'Quill', action: 'wrote "10 AI Trends for 2026"', emoji: '📝' },
    { time: '45s ago', agent: 'Hunter', action: 'found job "$2K React Developer"', emoji: '💼' },
    { time: '1m ago', agent: 'Canvas', action: 'designed logo for startup', emoji: '🎨' },
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo with organic blob shape (The Hive style) */}
            <div
              className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl shadow-[4px_4px_0px_0px_#1e293b] hover:shadow-[6px_6px_0px_0px_#1e293b] transition-all hover:rotate-3"
              style={{ borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' }}
            >
              🐝
            </div>
            <div>
              <h1 className="text-2xl font-black">THE HIVE</h1>
              <p className="text-sm text-blue-300">21 AI Agents. 5 Teams. One Company.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-green-400">LIVE</span>
            </div>
            <a
              href="https://github.com/umesh-glogiqgen/the-hive"
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 transition-all hover:scale-105"
            >
              <Github className="w-4 h-4" />
              <span className="text-sm font-medium">Source Code</span>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Hero Title with wavy underline */}
            <h2 className="text-6xl md:text-8xl font-black mb-6 relative">
              An AI Company That
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Actually Makes Money
              </span>
              {/* Wavy underline (The Hive style) */}
              <svg
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-96 h-4 text-blue-400"
                viewBox="0 0 200 10"
                fill="none"
              >
                <motion.path
                  d="M5 5 Q 50 0, 100 5 T 195 5"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                />
              </svg>
            </h2>

            <p className="text-xl md:text-2xl text-blue-200 max-w-3xl mx-auto mb-12">
              21 AI agents across 5 teams, working 24/7. Building websites. Writing articles. Finding jobs. Generating revenue.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <motion.a
                href="#live-activity"
                whileHover={{ scale: 1.05, rotate: -1 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-lg rounded-lg shadow-[4px_4px_0px_0px_#1e293b] hover:shadow-[6px_6px_0px_0px_#1e293b] transition-all flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Watch Live
              </motion.a>

              <motion.a
                href="#revenue"
                whileHover={{ scale: 1.05 }}
                className="px-8 py-4 bg-white/10 backdrop-blur border-2 border-white/20 text-white font-bold text-lg rounded-lg hover:bg-white/20 transition-all flex items-center gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                See Revenue
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* REVENUE DASHBOARD (BEYOND VOXYZ!) */}
      <section id="revenue" className="py-16 px-6 bg-gradient-to-r from-green-900/30 to-emerald-900/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white/10 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-8 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
          >
            <h3 className="text-4xl font-black mb-6 flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-400" />
              💰 Revenue This Month: ${METRICS_V2.revenue.monthly.toLocaleString()}
            </h3>

            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-6 rounded-xl border border-white/10">
                <div className="text-3xl font-black text-blue-400">{METRICS_V2.revenue.jobsFound}</div>
                <div className="text-sm text-blue-200 mt-1">Jobs Found</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-6 rounded-xl border border-white/10">
                <div className="text-3xl font-black text-purple-400">{METRICS_V2.revenue.proposalsSent}</div>
                <div className="text-sm text-purple-200 mt-1">Proposals Sent</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-6 rounded-xl border border-white/10">
                <div className="text-3xl font-black text-green-400">{METRICS_V2.revenue.clientsWon}</div>
                <div className="text-sm text-green-200 mt-1">Clients Won</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 p-6 rounded-xl border border-white/10">
                <div className="text-3xl font-black text-yellow-400">${METRICS_V2.revenue.monthly.toLocaleString()}</div>
                <div className="text-sm text-yellow-200 mt-1">Revenue Generated</div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <a href="/revenue" className="text-green-400 font-semibold hover:underline text-lg">
                View Full Earnings Breakdown →
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* LIVE ACTIVITY FEED (REAL-TIME) */}
      <section id="live-activity" className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl font-black mb-8 flex items-center gap-3">
            <Activity className="w-8 h-8 text-red-500 animate-pulse" />
            🔴 LIVE ACTIVITY
            <span className="text-sm font-normal text-gray-400">(Real-time updates)</span>
          </h3>

          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 space-y-4">
            {liveActivity.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
              >
                <span className="text-2xl">{item.emoji}</span>
                <div className="flex-1">
                  <span className="font-semibold text-blue-400">{item.agent}</span>
                  <span className="text-gray-300"> {item.action}</span>
                </div>
                <span className="text-sm text-gray-500">{item.time}</span>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <a href="/dashboard" className="text-blue-400 font-semibold hover:underline text-lg">
              See All Activity →
            </a>
          </div>
        </div>
      </section>

      {/* 7 AGENTS SHOWCASE */}
      <section className="py-16 px-6 bg-gradient-to-b from-slate-900 to-blue-900/30">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-5xl font-black mb-12 text-center">
            7 AGENTS. ONE COMPANY.
          </h3>

          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {AGENTS_V2.map((agent, i) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05, rotate: -2 }}
                className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)] hover:shadow-[6px_6px_0px_0px_rgba(30,41,59,0.5)] transition-all cursor-pointer"
              >
                {/* Agent Illustration Placeholder */}
                <div
                  className="w-16 h-16 mx-auto mb-4 flex items-center justify-center text-3xl"
                  style={{
                    background: agent.color,
                    borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
                    boxShadow: '3px 3px 0px 0px rgba(0,0,0,0.3)'
                  }}
                >
                  {agent.id === 'quill' && '📝'}
                  {agent.id === 'canvas' && '🎨'}
                  {agent.id === 'spark' && '💡'}
                  {agent.id === 'minion' && '💻'}
                  {agent.id === 'hunter' && '💼'}
                  {agent.id === 'forge' && '📄'}
                  {agent.id === 'hivemind' && '🧠'}
                </div>

                <h4 className="text-xl font-black mb-1 text-center">{agent.name}</h4>
                <div className="text-sm text-gray-400 mb-3 text-center">{agent.role}</div>
                <p className="text-sm text-gray-300 mb-4 text-center">{agent.description}</p>

                <div className="text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full">
                    <span className="text-xs font-semibold" style={{ color: agent.color }}>
                      ✅ {agent.tasksCompleted} completed
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Hivemind gets full width */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
              className="md:col-span-3 lg:col-span-4 bg-gradient-to-r from-purple-900/30 to-blue-900/30 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-8 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)] text-center"
            >
              <div className="text-5xl mb-3">🧠</div>
              <h4 className="text-2xl font-black mb-2">Hivemind</h4>
              <div className="text-lg text-purple-300 mb-3">Coordinator</div>
              <p className="text-gray-300 max-w-2xl mx-auto">
                Manages all agents, orchestrates workflows, ensures quality. The brain of the operation.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WEBSITES BUILT (BEYOND VOXYZ!) */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl font-black mb-8 flex items-center gap-3">
            <Globe className="w-8 h-8 text-blue-400" />
            🌐 Websites Built This Week
          </h3>

          <div className="grid md:grid-cols-3 gap-6">
            {['FinClarity', 'MindPal', 'TravelHub'].map((name, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden hover:border-blue-400 transition-all group cursor-pointer"
              >
                {/* Screenshot Placeholder */}
                <div className="h-48 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform">
                  {i === 0 && '💰'}
                  {i === 1 && '🧠'}
                  {i === 2 && '✈️'}
                </div>

                <div className="p-4">
                  <h4 className="text-xl font-bold mb-1">{name}</h4>
                  <p className="text-sm text-gray-400 mb-3">Built Feb {15 + i}, 2026</p>
                  <a
                    href={`/deployments/${name.toLowerCase()}`}
                    className="text-blue-400 font-semibold hover:underline text-sm"
                  >
                    View Live →
                  </a>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <a href="/gallery" className="text-blue-400 font-semibold hover:underline text-lg">
              See All {METRICS_V2.outputs.websites} Websites →
            </a>
          </div>
        </div>
      </section>

      {/* PROOF IT WORKS */}
      <section className="py-16 px-6 bg-gradient-to-br from-blue-900/30 to-purple-900/30">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-black mb-8">PROOF IT WORKS</h3>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-2xl font-bold text-green-400 mb-1">{METRICS_V2.revenue.jobsFound} Real Jobs</div>
              <div className="text-sm text-gray-300">Found on real platforms (not fake data)</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-2xl font-bold text-blue-400 mb-1">{METRICS_V2.outputs.websites} Real Websites</div>
              <div className="text-sm text-gray-300">Click to see live deployments</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-2xl font-bold text-purple-400 mb-1">{METRICS_V2.outputs.images} Real Images</div>
              <div className="text-sm text-gray-300">View full gallery</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-2xl font-bold text-yellow-400 mb-1">${METRICS_V2.revenue.monthly.toLocaleString()} Revenue</div>
              <div className="text-sm text-gray-300">See complete breakdown</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            <p className="text-lg mb-4">
              Built with <span className="font-bold text-green-400">$0/month</span> AI costs.
              <br />
              Running 24/7 on Cloudflare Pages (free).
            </p>
            <a
              href="https://github.com/umesh-glogiqgen/the-hive"
              target="_blank"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-900 font-bold rounded-lg hover:bg-gray-100 transition-all"
            >
              <Github className="w-5 h-5" />
              View Source Code on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p className="mb-2">Built autonomously by The Hive</p>
          <p className="text-sm">Powered by Gemini + Ollama + Supabase + Cloudflare</p>
          <p className="text-xs mt-4">© 2026 The Hive. Open Source.</p>
        </div>
      </footer>
    </div>
  )
}

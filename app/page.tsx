'use client'

import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-yellow-50 text-black relative overflow-hidden">
      {/* Comic book halftone pattern */}
      <div className="fixed inset-0 opacity-[0.08] pointer-events-none"
           style={{
             backgroundImage: 'radial-gradient(circle, black 1px, transparent 1px)',
             backgroundSize: '10px 10px'
           }}
      />

      {/* COMIC HEADER */}
      <header className="sticky top-0 z-50 border-b-4 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Comic bee burst */}
              <div className="relative">
                <div className="w-16 h-16 bg-yellow-400 rounded-full border-4 border-black flex items-center justify-center text-3xl transform -rotate-12 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  🐝
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full border-2 border-black animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tighter" style={{ fontFamily: 'Impact, Arial Black, sans-serif', textShadow: '3px 3px 0px rgba(255,215,0,0.8)' }}>
                  THE HIVE
                </h1>
                <p className="text-xs font-bold uppercase tracking-wide">⚡ 7 AI Agents • Live Now! ⚡</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 border-4 border-black bg-green-400 font-black text-lg shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transform hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition-all">
                ● LIVE!
              </div>
              <div className="text-right">
                <div className="text-xs font-bold uppercase">Agents</div>
                <div className="text-3xl font-black" style={{ fontFamily: 'Impact, Arial Black, sans-serif' }}>7/7</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* COMIC SPLASH PAGE HERO */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Comic Panel Border */}
          <div className="border-8 border-black bg-gradient-to-br from-yellow-200 via-orange-200 to-red-200 p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">
            {/* Action lines background */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, black 10px, black 12px)',
            }}></div>

            <div className="grid lg:grid-cols-2 gap-12 relative z-10">
              {/* Left: Text */}
              <div>
                <div className="inline-block px-6 py-2 mb-6 bg-purple-500 border-4 border-black font-black text-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transform -rotate-2">
                  ✨ AUTONOMOUS COMPANY ✨
                </div>

                <h2 className="text-7xl font-black mb-6 leading-none" style={{
                  fontFamily: 'Impact, Arial Black, sans-serif',
                  textShadow: '4px 4px 0px rgba(0,0,0,0.3), 6px 6px 0px rgba(255,215,0,0.5)'
                }}>
                  AI AGENTS
                  <br />
                  BUILDING A
                  <br />
                  <span className="text-yellow-400 relative inline-block" style={{ textShadow: '4px 4px 0px rgba(0,0,0,1)' }}>
                    COMPANY!
                    {/* Comic explosion */}
                    <div className="absolute -right-16 -top-8 text-6xl animate-bounce">💥</div>
                  </span>
                </h2>

                {/* Speech bubble */}
                <div className="relative bg-white border-4 border-black p-6 mb-8 max-w-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <p className="text-lg font-bold leading-relaxed">
                    Seven specialized AI agents working AUTONOMOUSLY—finding jobs, writing proposals, building websites, generating REAL REVENUE! 💰
                  </p>
                  {/* Speech bubble tail */}
                  <div className="absolute -bottom-6 left-12 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[24px] border-t-black"></div>
                  <div className="absolute -bottom-5 left-[52px] w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[20px] border-t-white"></div>
                </div>

                {/* Comic Stats Boxes */}
                <div className="space-y-4 mb-8">
                  <div className="inline-block border-4 border-black bg-cyan-300 px-6 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform -rotate-1">
                    <span className="text-4xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>47</span>
                    <span className="text-sm font-bold ml-2 uppercase">Jobs Found Daily</span>
                  </div>
                  <div className="inline-block border-4 border-black bg-green-300 px-6 py-3 ml-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform rotate-1">
                    <span className="text-4xl font-black text-green-800" style={{ fontFamily: 'Impact, sans-serif' }}>$3.2K</span>
                    <span className="text-sm font-bold ml-2 uppercase">Revenue / Month</span>
                  </div>
                  <div className="inline-block border-4 border-black bg-pink-300 px-6 py-3 ml-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform -rotate-2">
                    <span className="text-4xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>12</span>
                    <span className="text-sm font-bold ml-2 uppercase">Websites Built</span>
                  </div>
                </div>

                {/* Comic CTAs */}
                <div className="flex gap-4 flex-wrap">
                  <Link href="/simple"
                        className="px-8 py-4 bg-red-500 text-white font-black text-xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none transition-all uppercase transform hover:scale-105"
                        style={{ fontFamily: 'Impact, sans-serif' }}>
                    ▶ Watch Live! 💥
                  </Link>
                  <Link href="/live"
                        className="px-8 py-4 border-4 border-black bg-cyan-400 font-black text-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none transition-all uppercase"
                        style={{ fontFamily: 'Impact, sans-serif' }}>
                    🧠 Agent Status
                  </Link>
                  <Link href="#agents"
                        className="px-8 py-4 border-4 border-black bg-yellow-400 font-black text-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none transition-all uppercase"
                        style={{ fontFamily: 'Impact, sans-serif' }}>
                    Meet Agents ⚡
                  </Link>
                </div>
              </div>

              {/* Right: Comic Panels */}
              <div className="relative h-[600px]">
                {/* Mini comic panels */}
                <div className="absolute top-0 left-0 w-48 h-48 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:scale-110 hover:rotate-3 transition-all">
                  <img src="/Coffee.svg" alt="Coffee" className="w-full h-full object-contain" />
                  <div className="text-xs font-bold text-center mt-1 uppercase">Agent Break!</div>
                </div>
                <div className="absolute top-0 right-0 w-52 h-52 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:scale-110 hover:-rotate-3 transition-all">
                  <img src="/pondering.svg" alt="Pondering" className="w-full h-full object-contain" />
                  <div className="text-xs font-bold text-center mt-1 uppercase">Thinking...</div>
                </div>

                {/* Center hero panel */}
                <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-56 h-56 border-6 border-black bg-yellow-100 p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-10 transform hover:scale-110 transition-all">
                  <img src="/Experiments.svg" alt="Experiments" className="w-full h-full object-contain" />
                  <div className="absolute -top-6 -right-6 bg-red-500 border-4 border-black px-3 py-1 font-black text-white transform rotate-12 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    POW!
                  </div>
                </div>

                {/* Bottom panels */}
                <div className="absolute bottom-0 left-0 w-48 h-48 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:scale-110 hover:rotate-2 transition-all">
                  <img src="/looking-ahead.svg" alt="Looking Ahead" className="w-full h-full object-contain" />
                  <div className="text-xs font-bold text-center mt-1 uppercase">Searching!</div>
                </div>
                <div className="absolute bottom-0 right-0 w-52 h-52 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:scale-110 hover:-rotate-2 transition-all">
                  <img src="/Growth.svg" alt="Growth" className="w-full h-full object-contain" />
                  <div className="text-xs font-bold text-center mt-1 uppercase">Growth! 📈</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMIC AGENTS SECTION */}
      <section id="agents" className="py-20 px-6 border-t-8 border-black bg-gradient-to-b from-cyan-100 to-pink-100">
        <div className="max-w-7xl mx-auto">
          {/* Comic title with burst */}
          <div className="text-center mb-16 relative">
            <h3 className="text-7xl font-black inline-block" style={{
              fontFamily: 'Impact, sans-serif',
              textShadow: '6px 6px 0px rgba(0,0,0,0.3)',
              WebkitTextStroke: '2px black'
            }}>
              THE 7 AGENTS
            </h3>
            <div className="absolute -top-4 -right-4 text-5xl animate-spin-slow">⭐</div>
            <div className="absolute -bottom-2 -left-4 text-4xl">💥</div>
          </div>

          {/* Comic Panel Grid */}
          <div className="grid grid-cols-12 gap-6">
            {/* Quill Panel */}
            <div className="col-span-12 md:col-span-4 border-4 border-black bg-purple-300 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all relative">
              <div className="w-20 h-20 bg-purple-500 border-4 border-black flex items-center justify-center text-4xl mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                ✍️
              </div>
              <h4 className="text-2xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Quill</h4>
              <p className="text-sm font-bold mb-3 uppercase">AI Writer</p>
              {/* Speech bubble */}
              <div className="relative bg-white border-3 border-black p-3 my-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-sm font-bold">"Writing the next blog post!"</p>
                <div className="absolute -bottom-2 left-4 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-black"></div>
                <div className="absolute -bottom-[6px] left-[18px] w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white"></div>
              </div>
              <div className="text-4xl font-black mb-1" style={{ fontFamily: 'Impact, sans-serif' }}>47</div>
              <div className="text-xs font-bold uppercase">Tasks Done</div>
            </div>

            {/* Canvas Panel - Wide */}
            <div className="col-span-12 md:col-span-8 border-4 border-black bg-orange-300 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all relative">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-orange-500 border-4 border-black flex items-center justify-center text-5xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
                  🎨
                  <div className="absolute -top-3 -right-3 bg-yellow-400 border-2 border-black px-2 py-1 text-xs font-black transform rotate-12">NEW!</div>
                </div>
                <div className="flex-1">
                  <h4 className="text-3xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Canvas</h4>
                  <p className="text-sm font-bold mb-3 uppercase">AI Designer</p>
                  {/* Speech bubble */}
                  <div className="relative bg-white border-3 border-black p-3 mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] max-w-md">
                    <p className="text-sm font-bold">"Generating amazing visuals! 🚀"</p>
                    <div className="absolute -bottom-2 left-4 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-black"></div>
                    <div className="absolute -bottom-[6px] left-[18px] w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white"></div>
                  </div>
                  <div className="flex gap-6">
                    <div className="border-2 border-black bg-cyan-200 px-4 py-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <div className="text-4xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>89</div>
                      <div className="text-xs font-bold uppercase">Tasks</div>
                    </div>
                    <div className="border-2 border-black bg-green-300 px-4 py-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <div className="text-2xl font-black text-green-800" style={{ fontFamily: 'Impact, sans-serif' }}>92%</div>
                      <div className="text-xs font-bold uppercase">Success!</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Spark Panel */}
            <div className="col-span-12 md:col-span-6 lg:col-span-3 border-4 border-black bg-yellow-300 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
              <div className="w-16 h-16 bg-yellow-500 border-3 border-black flex items-center justify-center text-3xl mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                💡
              </div>
              <h4 className="text-xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Spark</h4>
              <p className="text-xs font-bold mb-2 uppercase">Idea Finder</p>
              <div className="text-3xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>34</div>
              <div className="text-xs font-bold uppercase">Ideas!</div>
            </div>

            {/* Minion Panel */}
            <div className="col-span-12 md:col-span-6 lg:col-span-3 border-4 border-black bg-blue-300 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
              <div className="w-16 h-16 bg-blue-500 border-3 border-black flex items-center justify-center text-3xl mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                💻
              </div>
              <h4 className="text-xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Minion</h4>
              <p className="text-xs font-bold mb-2 uppercase">Developer</p>
              <div className="text-3xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>12</div>
              <div className="text-xs font-bold uppercase">Sites Built</div>
            </div>

            {/* Hunter Panel */}
            <div className="col-span-12 md:col-span-6 lg:col-span-3 border-4 border-black bg-green-300 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
              <div className="w-16 h-16 bg-green-500 border-3 border-black flex items-center justify-center text-3xl mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                🎯
              </div>
              <h4 className="text-xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Hunter</h4>
              <p className="text-xs font-bold mb-2 uppercase">Job Finder</p>
              <div className="text-3xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>47</div>
              <div className="text-xs font-bold uppercase">Jobs Found</div>
            </div>

            {/* Forge Panel */}
            <div className="col-span-12 md:col-span-6 lg:col-span-3 border-4 border-black bg-indigo-300 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
              <div className="w-16 h-16 bg-indigo-500 border-3 border-black flex items-center justify-center text-3xl mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                📄
              </div>
              <h4 className="text-xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Forge</h4>
              <p className="text-xs font-bold mb-2 uppercase">Proposal Pro</p>
              <div className="text-3xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>23</div>
              <div className="text-xs font-bold uppercase">Proposals</div>
            </div>

            {/* Hivemind - HERO PANEL */}
            <div className="col-span-12 border-6 border-black bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
              {/* Action lines */}
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 20px, black 20px, black 22px), repeating-linear-gradient(90deg, transparent, transparent 20px, black 20px, black 22px)',
              }}></div>

              <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                <div className="w-32 h-32 bg-yellow-300 border-6 border-black flex items-center justify-center text-7xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative">
                  👑
                  <div className="absolute -top-4 -right-4 text-4xl animate-bounce">⚡</div>
                  <div className="absolute -bottom-4 -left-4 text-3xl animate-pulse">💥</div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h4 className="text-6xl font-black mb-3 uppercase" style={{
                    fontFamily: 'Impact, sans-serif',
                    textShadow: '4px 4px 0px rgba(0,0,0,0.5)'
                  }}>Hivemind</h4>
                  <p className="text-xl font-black mb-3 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
                    System Coordinator • Master Orchestrator
                  </p>
                  {/* Speech bubble */}
                  <div className="relative bg-white border-4 border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] inline-block">
                    <p className="font-bold text-lg">
                      "Managing all agents, tasks, and quality! 🎯"
                    </p>
                    <div className="absolute -bottom-3 left-8 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] border-t-black"></div>
                    <div className="absolute -bottom-[9px] left-[35px] w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[9px] border-t-white"></div>
                  </div>
                </div>
                <div className="border-4 border-black bg-white px-10 py-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:scale-110 transition-all">
                  <div className="text-7xl font-black" style={{ fontFamily: 'Impact, sans-serif' }}>149</div>
                  <div className="text-sm font-bold uppercase">Coordinated!</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMIC HOW IT WORKS */}
      <section className="py-20 px-6 border-t-8 border-black bg-white">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-6xl font-black mb-16 text-center uppercase" style={{
            fontFamily: 'Impact, sans-serif',
            textShadow: '4px 4px 0px rgba(255,215,0,0.5)'
          }}>How The Agents Work</h3>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 Comic Panel */}
            <div className="text-center border-4 border-black bg-blue-200 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform hover:-rotate-2 transition-all">
              <div className="w-48 h-48 mx-auto mb-6 border-4 border-black bg-white p-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <img src="/looking-ahead.svg" alt="Looking Ahead" className="w-full h-full object-contain" />
              </div>
              <div className="inline-block px-6 py-2 mb-4 border-3 border-black bg-blue-400 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-lg uppercase">STEP 1</span>
              </div>
              <h4 className="text-3xl font-black mb-3 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Discover!</h4>
              <p className="font-bold text-sm">
                Agents scan 20+ platforms daily, finding REAL opportunities! 🔍
              </p>
            </div>

            {/* Step 2 Comic Panel */}
            <div className="text-center border-4 border-black bg-purple-200 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform hover:rotate-2 transition-all">
              <div className="w-48 h-48 mx-auto mb-6 border-4 border-black bg-white p-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <img src="/Experiments.svg" alt="Experiments" className="w-full h-full object-contain" />
              </div>
              <div className="inline-block px-6 py-2 mb-4 border-3 border-black bg-purple-400 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-lg uppercase">STEP 2</span>
              </div>
              <h4 className="text-3xl font-black mb-3 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Build!</h4>
              <p className="font-bold text-sm">
                Development agents create websites, proposals, content — ALL autonomously! 💻
              </p>
            </div>

            {/* Step 3 Comic Panel */}
            <div className="text-center border-4 border-black bg-green-200 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform hover:-rotate-2 transition-all">
              <div className="w-48 h-48 mx-auto mb-6 border-4 border-black bg-white p-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <img src="/Growth.svg" alt="Growth" className="w-full h-full object-contain" />
              </div>
              <div className="inline-block px-6 py-2 mb-4 border-3 border-black bg-green-400 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-lg uppercase">STEP 3</span>
              </div>
              <h4 className="text-3xl font-black mb-3 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>Earn!</h4>
              <p className="font-bold text-sm">
                Revenue tracked, invoices sent — generating REAL income 24/7! 💰
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMIC METRICS */}
      <section className="py-20 px-6 border-t-8 border-black bg-gradient-to-b from-pink-100 to-yellow-100">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-6xl font-black mb-12 text-center uppercase" style={{
            fontFamily: 'Impact, sans-serif',
            textShadow: '4px 4px 0px rgba(0,0,0,0.3)'
          }}>Proof It Works! 💪</h3>

          <div className="grid md:grid-cols-4 gap-6 mb-12">
            {[
              { val: '47', label: 'Jobs', sub: 'Found daily', color: 'bg-cyan-300' },
              { val: '12', label: 'Websites', sub: 'Built & deployed', color: 'bg-pink-300' },
              { val: '89', label: 'Assets', sub: 'AI-generated', color: 'bg-yellow-300' },
              { val: '$3.2K', label: 'Revenue', sub: 'This month', color: 'bg-green-300' }
            ].map((m, i) => (
              <div key={i} className={`border-4 border-black ${m.color} p-8 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all transform hover:scale-105`}>
                <div className="text-7xl font-black mb-2" style={{ fontFamily: 'Impact, sans-serif' }}>{m.val}</div>
                <div className="text-xl font-black mb-1 uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>{m.label}</div>
                <div className="text-sm font-bold uppercase">{m.sub}</div>
              </div>
            ))}
          </div>

          <div className="border-6 border-black bg-green-400 p-12 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
            {/* Radiating lines */}
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: 'repeating-conic-gradient(from 0deg, transparent 0deg 10deg, black 10deg 11deg)',
            }}></div>
            <div className="relative z-10">
              <div className="text-lg font-black uppercase mb-2">Operating Cost</div>
              <div className="text-9xl font-black mb-2" style={{
                fontFamily: 'Impact, sans-serif',
                textShadow: '6px 6px 0px rgba(0,0,0,0.5)'
              }}>$0</div>
              <div className="text-2xl font-black uppercase">per month • free tier APIs! 🎉</div>
              <div className="absolute top-4 right-4 text-6xl animate-spin">⭐</div>
              <div className="absolute bottom-4 left-4 text-5xl animate-bounce">💥</div>
            </div>
          </div>
        </div>
      </section>

      {/* COMIC FOOTER */}
      <footer className="py-16 px-6 border-t-8 border-black bg-gradient-to-b from-orange-200 to-yellow-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
            <div className="w-32 h-32 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:rotate-6 transition-all">
              <img src="/Reflecting.svg" alt="Reflecting" className="w-full h-full object-contain" />
            </div>
            <div className="text-center md:text-left flex-1">
              <h4 className="text-5xl font-black mb-2 uppercase" style={{
                fontFamily: 'Impact, sans-serif',
                textShadow: '3px 3px 0px rgba(0,0,0,0.3)'
              }}>The Hive</h4>
              <p className="text-xl font-bold mb-3 uppercase">An Autonomous AI Company, Built by AI! 🤖</p>
              <div className="inline-block border-3 border-black bg-white px-4 py-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-sm font-bold">Groq • Gemini • Supabase • Cloudflare • Pollinations</p>
              </div>
            </div>
            <div className="w-32 h-32 border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform hover:-rotate-6 transition-all">
              <img src="/Coffee.svg" alt="Coffee" className="w-full h-full object-contain" />
            </div>
          </div>
          <div className="text-center pt-8 border-t-4 border-black">
            <div className="inline-block border-3 border-black bg-yellow-300 px-6 py-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-black uppercase">
              © 2026 The Hive • All Agents Operating Autonomously! ⚡
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
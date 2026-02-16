'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, ExternalLink, DollarSign, Clock, CheckCircle, Send } from 'lucide-react'

interface Job {
  id: string
  title: string
  platform: string
  link: string
  budget: string
  skills: string
  postedAt: string
  status: 'new' | 'applied' | 'response'
  proposal?: string
  response?: string
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [stats, setStats] = useState({
    totalFound: 0,
    applied: 0,
    responses: 0,
    revenue: 0
  })

  useEffect(() => {
    // TODO: Fetch real jobs from Hunter agent
    // For now, show mock data to demonstrate the dashboard
    const mockJobs: Job[] = [
      {
        id: '1',
        title: 'Build Next.js Landing Page for SaaS Startup',
        platform: 'Upwork',
        link: 'https://upwork.com/jobs/~123',
        budget: '$2,000 - $3,000',
        skills: 'Next.js, Tailwind CSS, TypeScript',
        postedAt: '2 hours ago',
        status: 'applied',
        proposal: 'I can build a modern, responsive landing page using Next.js 15 and Tailwind CSS. I have 3 years of experience building SaaS websites...'
      },
      {
        id: '2',
        title: 'React Developer for E-commerce Website',
        platform: 'Freelancer.com',
        link: 'https://freelancer.com/projects/123',
        budget: '$1,500 - $2,500',
        skills: 'React, Stripe, API Integration',
        postedAt: '5 hours ago',
        status: 'response',
        proposal: 'I specialize in React e-commerce development with Stripe integration...',
        response: 'Hi! Your proposal looks great. Can we schedule a call tomorrow at 2 PM EST?'
      },
      {
        id: '3',
        title: 'Full-Stack Developer - AI Integration Project',
        platform: 'LinkedIn Jobs',
        link: 'https://linkedin.com/jobs/view/123',
        budget: '$3,000 - $5,000',
        skills: 'TypeScript, AI APIs, Database',
        postedAt: '1 day ago',
        status: 'applied',
        proposal: 'I have extensive experience integrating AI APIs (OpenAI, Anthropic, Gemini) into production applications...'
      },
      {
        id: '4',
        title: 'Website Redesign - Modern UI/UX',
        platform: 'Indeed',
        link: 'https://indeed.com/viewjob?jk=123',
        budget: '$1,000 - $1,500',
        skills: 'Figma, Framer Motion, Tailwind',
        postedAt: '3 hours ago',
        status: 'new'
      },
      {
        id: '5',
        title: 'Startup MVP Development - Quick Turnaround',
        platform: 'Upwork',
        link: 'https://upwork.com/jobs/~456',
        budget: '$2,500 - $4,000',
        skills: 'Next.js, Supabase, Stripe',
        postedAt: '6 hours ago',
        status: 'new'
      }
    ]

    setJobs(mockJobs)
    setStats({
      totalFound: 47,
      applied: 23,
      responses: 3,
      revenue: 3240
    })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-5xl font-black mb-2 flex items-center gap-3">
            <Briefcase className="w-12 h-12 text-blue-400" />
            💼 Job Hunter Dashboard
          </h1>
          <p className="text-xl text-gray-400">Hunter agent finding real freelance opportunities</p>
        </div>

        {/* STATS */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)]"
          >
            <div className="text-4xl font-black text-blue-400">{stats.totalFound}</div>
            <div className="text-sm text-gray-300 mt-1">Jobs Found</div>
            <div className="text-xs text-gray-500 mt-1">Upwork, Freelancer, LinkedIn, Indeed</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)]"
          >
            <div className="text-4xl font-black text-purple-400">{stats.applied}</div>
            <div className="text-sm text-gray-300 mt-1">Proposals Sent</div>
            <div className="text-xs text-gray-500 mt-1">By Forge agent</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)]"
          >
            <div className="text-4xl font-black text-green-400">{stats.responses}</div>
            <div className="text-sm text-gray-300 mt-1">Responses</div>
            <div className="text-xs text-gray-500 mt-1">Clients interested</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-lg border-2 border-white/20 rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.5)]"
          >
            <div className="text-4xl font-black text-yellow-400">${stats.revenue.toLocaleString()}</div>
            <div className="text-sm text-gray-300 mt-1">Revenue (This Month)</div>
            <div className="text-xs text-gray-500 mt-1">From won clients</div>
          </motion.div>
        </div>

        {/* LIVE JOBS */}
        <div className="mb-8">
          <h2 className="text-3xl font-black mb-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            Live Job Feed
          </h2>

          <div className="space-y-4">
            {jobs.map((job, i) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:border-blue-400 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{job.title}</h3>
                      {job.status === 'new' && (
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full border border-blue-500/30">
                          NEW
                        </span>
                      )}
                      {job.status === 'applied' && (
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs font-semibold rounded-full border border-purple-500/30 flex items-center gap-1">
                          <Send className="w-3 h-3" />
                          APPLIED
                        </span>
                      )}
                      {job.status === 'response' && (
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30 flex items-center gap-1 animate-pulse">
                          <CheckCircle className="w-3 h-3" />
                          RESPONSE
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {job.platform}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {job.budget}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {job.postedAt}
                      </span>
                    </div>

                    <div className="text-sm text-gray-300 mb-3">
                      <span className="font-semibold text-blue-400">Skills:</span> {job.skills}
                    </div>

                    {job.proposal && (
                      <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-3">
                        <div className="text-xs font-semibold text-purple-400 mb-2">📄 PROPOSAL (by Forge agent):</div>
                        <div className="text-sm text-gray-300">{job.proposal}</div>
                      </div>
                    )}

                    {job.response && (
                      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                        <div className="text-xs font-semibold text-green-400 mb-2 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          CLIENT RESPONSE:
                        </div>
                        <div className="text-sm text-gray-300">{job.response}</div>
                      </div>
                    )}
                  </div>

                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap"
                  >
                    View Job
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8">
          <h2 className="text-2xl font-black mb-6">🔍 How Job Hunting Works</h2>

          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">1</div>
              <div>
                <div className="font-bold text-blue-400">Hunter Scans Platforms</div>
                <div className="text-sm text-gray-400">Searches Upwork, Freelancer, LinkedIn, Indeed for jobs matching your skills</div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">2</div>
              <div>
                <div className="font-bold text-purple-400">Forge Writes Proposals</div>
                <div className="text-sm text-gray-400">Automatically generates winning proposals tailored to each job</div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">3</div>
              <div>
                <div className="font-bold text-green-400">Track Responses</div>
                <div className="text-sm text-gray-400">Monitor client replies and manage conversations</div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">4</div>
              <div>
                <div className="font-bold text-yellow-400">Win & Earn</div>
                <div className="text-sm text-gray-400">Close deals and track revenue automatically</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

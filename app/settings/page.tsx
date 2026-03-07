'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
export const dynamic = "force-dynamic";

interface Status {
  ai: Record<string, boolean>
  database: Record<string, boolean>
  social: Record<string, boolean>
  design: Record<string, boolean>
  app: Record<string, string>
}

const SOCIAL_GUIDE: Record<string, { label: string; url: string; steps: string[]; time: string; cost: string }> = {
  telegram: {
    label: 'Telegram',
    url: 'https://t.me/BotFather',
    steps: [
      '1. Open Telegram → search @BotFather',
      '2. Send /newbot → follow prompts → get BOT TOKEN',
      '3. Create a Telegram channel',
      '4. Add your bot as admin to the channel',
      '5. Get CHAT_ID: add @userinfobot to channel, it shows the ID',
    ],
    time: '5 min',
    cost: 'Free forever',
  },
  bluesky: {
    label: 'Bluesky',
    url: 'https://bsky.app',
    steps: [
      '1. Create account at bsky.app',
      '2. Go to Settings → Privacy and Security → App Passwords',
      '3. Click "Add App Password" → name it "TheHive"',
      '4. Copy the password (only shown once)',
      '5. BLUESKY_HANDLE = your handle (e.g. user.bsky.social)',
    ],
    time: '3 min',
    cost: 'Free forever',
  },
  twitter: {
    label: 'Twitter / X',
    url: 'https://developer.x.com/en/portal/dashboard',
    steps: [
      '1. Go to developer.x.com → sign in',
      '2. Create a new project + app',
      '3. In app settings → Keys and Tokens',
      '4. Generate: API Key, API Secret',
      '5. Generate: Access Token, Access Token Secret',
      '6. Set app permissions to "Read and Write"',
    ],
    time: '15 min',
    cost: 'Free (500 posts/month)',
  },
  discord: {
    label: 'Discord',
    url: 'https://discord.com',
    steps: [
      '1. Create a Discord server (or use existing)',
      '2. Go to channel Settings → Integrations → Webhooks',
      '3. Click "New Webhook" → name it "TheHive"',
      '4. Copy Webhook URL',
      '5. Set DISCORD_WEBHOOK_URL = the copied URL',
    ],
    time: '2 min',
    cost: 'Free forever',
  },
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/developers/apps',
    steps: [
      '1. Go to LinkedIn Developer Apps',
      '2. Create a new app',
      '3. Add "Share on LinkedIn" + "Sign In" products',
      '4. Generate an Access Token via OAuth',
      '5. Set LINKEDIN_ACCESS_TOKEN = token (valid 60 days)',
    ],
    time: '20 min',
    cost: 'Free',
  },
  mastodon: {
    label: 'Mastodon',
    url: 'https://mastodon.social',
    steps: [
      '1. Create account on mastodon.social (or any instance)',
      '2. Go to Settings → Development → New Application',
      '3. Name: TheHive, Scopes: write:statuses write:media',
      '4. Copy the Access Token',
      '5. MASTODON_INSTANCE = mastodon.social, MASTODON_ACCESS_TOKEN = token',
    ],
    time: '5 min',
    cost: 'Free forever',
  },
  reddit: {
    label: 'Reddit',
    url: 'https://www.reddit.com/prefs/apps',
    steps: [
      '1. Go to reddit.com/prefs/apps',
      '2. Click "Create Another App"',
      '3. Type: Script, Name: TheHive',
      '4. Get: Client ID (under app name), Client Secret',
      '5. Use your Reddit username + password',
    ],
    time: '5 min',
    cost: 'Free',
  },
  devto: {
    label: 'Dev.to',
    url: 'https://dev.to/settings/extensions',
    steps: [
      '1. Create account at dev.to (sign in with GitHub)',
      '2. Go to Settings → Extensions',
      '3. Scroll to "DEV Community API Keys"',
      '4. Generate API key → name it "TheHive"',
      '5. Set DEVTO_API_KEY = your key',
    ],
    time: '2 min',
    cost: 'Free forever',
  },
  medium: {
    label: 'Medium',
    url: 'https://medium.com/me/settings/security',
    steps: [
      '1. Go to medium.com → your profile → Settings',
      '2. Click "Security and apps" → "Integration tokens"',
      '3. Enter description "TheHive" → Get integration token',
      '4. Set MEDIUM_INTEGRATION_TOKEN = your token',
      '5. Posts will publish under your Medium account',
    ],
    time: '3 min',
    cost: 'Free (3 articles/month free)',
  },
  hashnode: {
    label: 'Hashnode',
    url: 'https://hashnode.com/settings/developer',
    steps: [
      '1. Create account at hashnode.com',
      '2. Create a blog (get a publication ID)',
      '3. Go to hashnode.com/settings/developer → Generate token',
      '4. Get Publication ID: go to your blog → Settings → copy ID from URL',
      '5. Set HASHNODE_TOKEN + HASHNODE_PUBLICATION_ID',
    ],
    time: '5 min',
    cost: 'Free forever',
  },
}

const AI_GUIDE: Record<string, { label: string; url: string; free: string }> = {
  gemini: { label: 'Google Gemini', url: 'https://aistudio.google.com/apikey', free: '2M tokens/day free' },
  groq: { label: 'Groq', url: 'https://console.groq.com/keys', free: 'Free tier, fast' },
  cerebras: { label: 'Cerebras', url: 'https://cloud.cerebras.ai/', free: '1M tokens/day free' },
  openrouter: { label: 'OpenRouter', url: 'https://openrouter.ai/keys', free: 'Free models available' },
  huggingface: { label: 'HuggingFace', url: 'https://huggingface.co/settings/tokens', free: 'Free tier' },
  ollama: { label: 'Ollama (Local)', url: 'https://ollama.ai', free: 'Unlimited free locally' },
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${active ? 'bg-green-400' : 'bg-red-500/60'} ${active ? 'shadow-[0_0_8px_#4ade80]' : ''}`} />
  )
}

export default function SettingsPage() {
  const [status, setStatus] = useState<Status | null>(null)
  const [summary, setSummary] = useState<any>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/status').then(r => r.json()).then(d => {
      setStatus(d.status)
      setSummary(d.summary)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      <div className="fixed inset-0 pointer-events-none opacity-[0.06]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px)' }} />

      <div className="relative max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <Link href="/" className="text-white/30 text-sm hover:text-white transition-colors">← Back</Link>
            <h1 className="text-4xl font-black mt-2">Platform Settings</h1>
            <p className="text-white/40 text-sm mt-1">Configure social media, AI, and integrations</p>
          </div>
          {summary && (
            <div className="text-right">
              <div className="text-2xl font-black text-green-400">{summary.activeSocial}/{summary.totalSocial}</div>
              <div className="text-xs text-white/30">social platforms</div>
              <div className="text-2xl font-black text-yellow-400 mt-1">{summary.activeAI}/{summary.totalAI}</div>
              <div className="text-xs text-white/30">AI providers</div>
            </div>
          )}
        </div>

        {loading && (
          <div className="text-center py-20 text-white/30">Checking configuration...</div>
        )}

        {status && (
          <div className="space-y-8">

            {/* SOCIAL PLATFORMS */}
            <div>
              <h2 className="text-lg font-black uppercase tracking-wider text-white/40 mb-4">
                Social Platforms — Agents Post Here Automatically
              </h2>
              <div className="space-y-3">
                {Object.entries(status.social).map(([key, active]) => {
                  const guide = SOCIAL_GUIDE[key]
                  if (!guide) return null
                  return (
                    <div key={key} className={`rounded-xl border transition-all ${active ? 'border-green-500/20 bg-green-500/5' : 'border-white/5 bg-white/[0.02]'}`}>
                      <button
                        className="w-full flex items-center gap-4 p-4 text-left"
                        onClick={() => setExpanded(expanded === key ? null : key)}
                      >
                        <StatusDot active={active} />
                        <div className="flex-1">
                          <div className="font-bold text-sm">{guide.label}</div>
                          <div className={`text-xs ${active ? 'text-green-400' : 'text-white/30'}`}>
                            {active ? '✓ Connected & posting' : 'Not configured — click for setup'}
                          </div>
                        </div>
                        <div className="text-xs text-white/30">{guide.time} setup</div>
                        <div className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-white/40">{guide.cost}</div>
                        <div className="text-white/30 text-sm">{expanded === key ? '▲' : '▼'}</div>
                      </button>

                      {expanded === key && !active && (
                        <div className="px-4 pb-4 border-t border-white/5 pt-4">
                          <div className="text-xs text-white/50 mb-3 font-mono">Setup steps:</div>
                          <div className="space-y-1.5 mb-4">
                            {guide.steps.map((step, i) => (
                              <div key={i} className="text-sm text-white/60">{step}</div>
                            ))}
                          </div>
                          <a href={guide.url} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 transition-colors">
                            Open {guide.label} →
                          </a>
                          <div className="mt-4 p-3 rounded-lg bg-white/5 text-xs font-mono text-white/40">
                            {key === 'telegram' && `TELEGRAM_BOT_TOKEN=your_token\nTELEGRAM_CHAT_ID=your_chat_id`}
                            {key === 'bluesky' && `BLUESKY_HANDLE=yourhandle.bsky.social\nBLUESKY_APP_PASSWORD=your_app_password`}
                            {key === 'twitter' && `TWITTER_API_KEY=...\nTWITTER_API_SECRET=...\nTWITTER_ACCESS_TOKEN=...\nTWITTER_ACCESS_SECRET=...`}
                            {key === 'discord' && `DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...`}
                            {key === 'linkedin' && `LINKEDIN_ACCESS_TOKEN=your_token`}
                            {key === 'mastodon' && `MASTODON_INSTANCE=mastodon.social\nMASTODON_ACCESS_TOKEN=your_token`}
                            {key === 'reddit' && `REDDIT_CLIENT_ID=...\nREDDIT_CLIENT_SECRET=...\nREDDIT_USERNAME=...\nREDDIT_PASSWORD=...\nREDDIT_SUBREDDIT=artificial`}
                            {key === 'devto' && `DEVTO_API_KEY=your_api_key`}
                            {key === 'medium' && `MEDIUM_INTEGRATION_TOKEN=your_token`}
                            {key === 'hashnode' && `HASHNODE_TOKEN=your_token\nHASHNODE_PUBLICATION_ID=your_pub_id`}
                          </div>
                          <p className="mt-2 text-xs text-white/25">Add these to Vercel Environment Variables → Redeploy</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* AI PROVIDERS */}
            <div>
              <h2 className="text-lg font-black uppercase tracking-wider text-white/40 mb-4">
                AI Providers — Fallback Chain (tries in order)
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(status.ai).map(([key, active]) => {
                  const guide = AI_GUIDE[key]
                  return (
                    <div key={key} className={`flex items-center gap-3 p-4 rounded-xl border ${active ? 'border-green-500/20 bg-green-500/5' : 'border-white/5 bg-white/[0.02]'}`}>
                      <StatusDot active={active} />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm">{guide?.label || key}</div>
                        <div className="text-xs text-white/30 truncate">{guide?.free}</div>
                      </div>
                      {!active && guide && (
                        <a href={guide.url} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-yellow-400 hover:text-yellow-300">
                          Get key →
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* DATABASE */}
            <div>
              <h2 className="text-lg font-black uppercase tracking-wider text-white/40 mb-4">
                Database (Supabase)
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(status.database).map(([key, active]) => (
                  <div key={key} className={`flex items-center gap-3 p-4 rounded-xl border ${active ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                    <StatusDot active={active} />
                    <div className="text-sm font-mono text-white/60 truncate">{key.replace(/_/g, ' ')}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* HOW TO DEPLOY CREDENTIALS */}
            <div className="p-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/5">
              <h2 className="font-black text-lg mb-2 text-yellow-400">How to add credentials to Vercel</h2>
              <ol className="text-sm text-white/60 space-y-1.5">
                <li>1. Go to <a href="https://vercel.com/dashboard" className="text-yellow-400 hover:underline" target="_blank">vercel.com/dashboard</a></li>
                <li>2. Click your project → Settings → Environment Variables</li>
                <li>3. Add each variable above (Key = name, Value = your credential)</li>
                <li>4. Click Save → Deployments → Redeploy latest</li>
                <li>5. Come back here to confirm green status</li>
              </ol>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

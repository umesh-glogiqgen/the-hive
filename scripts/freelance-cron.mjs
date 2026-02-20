#!/usr/bin/env node
/**
 * freelance-cron.mjs — Real freelance job scraper
 * Same logic as n8n-workflows/freelance-inbox.json but needs no n8n install.
 *
 * Sources:
 *   • RemoteOK     — JSON API (no auth)
 *   • Arbeitnow    — JSON API (no auth)
 *   • Freelancer   — RSS feed
 *   • Guru.com     — RSS feed
 *   • PeoplePerHour— RSS feed
 *
 * Scores each job with Groq AI → POSTs score ≥ 6 to /api/freelance-jobs
 * Sends Telegram alert for each match.
 *
 * Usage:
 *   node scripts/freelance-cron.mjs          # runs once then loops every 15 min
 *   ONCE=1 node scripts/freelance-cron.mjs   # runs once and exits
 */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir   = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dir, '../.env.local')

// ── Load .env.local ───────────────────────────────────────────────────────────
function loadEnv(path) {
  try {
    const lines = readFileSync(path, 'utf8').split('\n')
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
      if (key && !process.env[key]) process.env[key] = val
    }
  } catch { /* .env.local optional */ }
}
loadEnv(envPath)

const HIVE_URL     = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
const GROQ_KEY     = process.env.GROQ_API_KEY
const TG_TOKEN     = process.env.TELEGRAM_BOT_TOKEN
const TG_CHAT      = process.env.TELEGRAM_CHAT_ID
const INTERVAL_MS  = 15 * 60 * 1000  // 15 minutes
const MIN_SCORE    = 6

// ── Simple RSS parser (no dep needed — just regex the XML) ───────────────────
function parseRss(xml) {
  const items = []
  const itemRx = /<item>([\s\S]*?)<\/item>/g
  let m
  while ((m = itemRx.exec(xml)) !== null) {
    const block  = m[1]
    const get    = tag => { const r = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'); const x = r.exec(block); return x ? x[1].trim() : '' }
    items.push({
      title:   get('title'),
      link:    get('link'),
      desc:    get('description').replace(/<[^>]+>/g, '').slice(0, 600),
      pubDate: get('pubDate') || get('dc:date') || new Date().toISOString(),
      guid:    get('guid'),
    })
  }
  return items
}

// ── Fetch helpers ─────────────────────────────────────────────────────────────
async function fetchText(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'TheHive/1.0 job-aggregator' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.text()
}
async function fetchJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'TheHive/1.0 job-aggregator' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

// ── Platform scrapers ─────────────────────────────────────────────────────────
async function remoteOK() {
  const data = await fetchJson('https://remoteok.com/api')
  return (Array.isArray(data) ? data : [])
    .filter(j => j.id && j.position)
    .map(j => ({
      id:       'ro_' + j.id,
      platform: 'RemoteOK',
      title:    j.position,
      desc:     (j.description || '').replace(/<[^>]+>/g, '').slice(0, 600),
      url:      j.url || ('https://remoteok.com/remote-jobs/' + j.id),
      budget:   j.salary_min ? `$${j.salary_min}–${j.salary_max}/yr` : '',
      posted:   j.date || new Date().toISOString(),
    }))
}

async function arbeitnow() {
  const data = await fetchJson('https://www.arbeitnow.com/api/job-board-api?remote=true')
  const jobs  = data?.data || []
  return jobs.filter(j => j.slug).map(j => ({
    id:       'an_' + j.slug,
    platform: 'Arbeitnow',
    title:    j.title,
    desc:     (j.description || '').replace(/<[^>]+>/g, '').slice(0, 600),
    url:      j.url || '',
    budget:   '',
    posted:   j.created_at || new Date().toISOString(),
  }))
}

async function rssSource(name, prefix, url) {
  const xml  = await fetchText(url)
  const items = parseRss(xml)
  return items.filter(i => i.title && i.link).map(i => ({
    id:       prefix + '_' + Buffer.from(i.guid || i.link).toString('base64').slice(0, 16),
    platform: name,
    title:    i.title,
    desc:     i.desc,
    url:      i.link,
    budget:   '',
    posted:   i.pubDate,
  }))
}

// ── AI scoring via Groq ───────────────────────────────────────────────────────
async function scoreJob(title, desc) {
  if (!GROQ_KEY) return { score: 5, reason: 'No GROQ_API_KEY' }
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:  'POST',
      headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        model:       'llama-3.3-70b-versatile',
        max_tokens:  80,
        messages: [
          { role: 'system', content: 'Score this freelance job 1-10 for a React/Next.js/AI developer. Return ONLY JSON: {"score":7,"reason":"short reason"}' },
          { role: 'user',   content: `Title: ${title}\n\n${desc.slice(0, 400)}` },
        ],
      }),
      signal: AbortSignal.timeout(10000),
    })
    const data  = await r.json()
    const text  = data?.choices?.[0]?.message?.content || '{"score":5}'
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return { score: 5, reason: '' }
    const parsed = JSON.parse(match[0])
    return { score: parsed.score || 5, reason: parsed.reason || '' }
  } catch { return { score: 5, reason: '' } }
}

// ── Save to Hive API (with direct Supabase fallback) ─────────────────────────
async function saveJob(job, score, reason) {
  const payload = {
    id: job.id, platform: job.platform, title: job.title,
    description: job.desc, url: job.url, budget: job.budget,
    score, score_reason: reason, posted_at: job.posted,
  }
  // Try Hive API first (requires dev server running)
  try {
    const r = await fetch(`${HIVE_URL}/api/freelance-jobs`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    })
    if (r.ok) return
  } catch { /* server not running — use Supabase directly */ }

  // Fallback: write directly to Supabase
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!sbUrl || !sbKey) { console.log('  ⚠ No Hive server or Supabase key — job not saved'); return }

  await fetch(`${sbUrl}/rest/v1/freelance_jobs`, {
    method:  'POST',
    headers: {
      apikey:          sbKey,
      Authorization:   `Bearer ${sbKey}`,
      'Content-Type':  'application/json',
      Prefer:          'resolution=merge-duplicates',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  }).catch(e => console.log('  ⚠ Supabase save failed:', e.message))
}

// ── Telegram alert ────────────────────────────────────────────────────────────
async function sendTelegram(job, score, reason) {
  if (!TG_TOKEN || !TG_CHAT) return
  const text = `🎯 *New Job Match (${score}/10)*\n\n*${job.title}*\n📍 ${job.platform}\n💰 ${job.budget || 'Not specified'}\n\n${reason}\n\n🔗 ${job.url}`
  await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ chat_id: TG_CHAT, text, parse_mode: 'Markdown', disable_web_page_preview: true }),
    signal:  AbortSignal.timeout(8000),
  }).catch(() => {})
}

// ── Main run ──────────────────────────────────────────────────────────────────
async function run() {
  const now = new Date().toLocaleTimeString()
  console.log(`\n[${now}] 🔍 Scanning 5 job platforms...`)

  const sources = await Promise.allSettled([
    remoteOK(),
    arbeitnow(),
    rssSource('Freelancer.com', 'fl', 'https://www.freelancer.com/jobs/rss'),
    rssSource('Guru.com',       'gu', 'https://www.guru.com/rss/jobs/'),
    rssSource('PeoplePerHour',  'pp', 'http://www.peopleperhour.com/feed/jobs?term=developer'),
  ])

  const allJobs = sources.flatMap((r, i) => {
    const names = ['RemoteOK', 'Arbeitnow', 'Freelancer.com', 'Guru.com', 'PeoplePerHour']
    if (r.status === 'rejected') { console.log(`  ⚠ ${names[i]}: ${r.reason?.message}`) ; return [] }
    console.log(`  ✓ ${names[i]}: ${r.value.length} jobs`)
    return r.value
  })

  console.log(`  Total: ${allJobs.length} jobs found — scoring...`)

  let saved = 0
  for (const job of allJobs) {
    const { score, reason } = await scoreJob(job.title, job.desc)
    if (score < MIN_SCORE) continue

    console.log(`  ✅ [${score}/10] ${job.title.slice(0, 60)} (${job.platform})`)
    await saveJob(job, score, reason)
    await sendTelegram(job, score, reason)
    saved++
  }

  console.log(`[${new Date().toLocaleTimeString()}] Done — ${saved} jobs saved (score ≥ ${MIN_SCORE})`)
}

// ── Start ─────────────────────────────────────────────────────────────────────
run()

if (!process.env.ONCE) {
  console.log(`\n⏱  Will re-scan every 15 minutes. Ctrl+C to stop.\n`)
  setInterval(run, INTERVAL_MS)
}

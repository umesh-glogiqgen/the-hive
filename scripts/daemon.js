#!/usr/bin/env node

/**
 * THE HIVE DAEMON v2
 * Runs all 5 team pipelines autonomously — every hour.
 *
 * Calls the LIVE Vercel URL — no local server needed.
 * Auto-restarts on errors. Logs everything.
 *
 * Usage:
 *   node scripts/daemon.js
 *
 * Auto-start on Windows boot:
 *   Run scripts/install-daemon.bat as Administrator
 */

// ── CONFIG ───────────────────────────────────────────────────────────
const LIVE_URL    = 'https://the-hive-iota.vercel.app'   // ← always use live Vercel
const INTERVAL_MS = 60 * 60 * 1000                        // every 1 hour
const TIMEOUT_MS  = 3 * 60 * 1000                         // 3 min timeout per pipeline
const LOG_FILE    = require('path').join(__dirname, '../logs/daemon.log')

// Teams to run (in order, staggered 10s apart)
const TEAMS = ['content', 'dev', 'research', 'business', 'ops']

// ── LOGGING ──────────────────────────────────────────────────────────
const fs = require('fs')
require('fs').mkdirSync(require('path').join(__dirname, '../logs'), { recursive: true })

function ts() {
  return new Date().toLocaleString('en-IN', { hour12: false })
}

function log(tag, msg, level = 'INFO') {
  const line = `[${ts()}] [${level}] [${tag}] ${msg}`
  console.log(line)
  try { fs.appendFileSync(LOG_FILE, line + '\n') } catch {}
}

// ── STATS ────────────────────────────────────────────────────────────
const stats = {
  runs: 0,
  errors: 0,
  byTeam: Object.fromEntries(TEAMS.map(t => [t, { runs: 0, errors: 0 }])),
  startedAt: new Date().toISOString(),
}

// ── PIPELINE RUNNER ───────────────────────────────────────────────────
async function runPipeline(team) {
  log(team.toUpperCase(), 'Starting pipeline...')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(`${LIVE_URL}/api/cron/${team}`, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'User-Agent': 'TheHiveDaemon/2.0' },
    })
    clearTimeout(timer)

    const text = await res.text()
    let data = {}
    try { data = JSON.parse(text) } catch {}

    if (res.ok) {
      stats.runs++
      stats.byTeam[team].runs++
      log(team.toUpperCase(), `Done ✓ (total runs: ${stats.runs})`)
      return true
    } else {
      stats.errors++
      stats.byTeam[team].errors++
      log(team.toUpperCase(), `HTTP ${res.status}: ${text.slice(0, 100)}`, 'WARN')
      return false
    }
  } catch (err) {
    clearTimeout(timer)
    stats.errors++
    stats.byTeam[team].errors++
    if (err.name === 'AbortError') {
      log(team.toUpperCase(), `Timed out after ${TIMEOUT_MS / 1000}s`, 'WARN')
    } else {
      log(team.toUpperCase(), `Error: ${err.message}`, 'ERROR')
    }
    return false
  }
}

// ── RUN ALL 5 TEAMS ───────────────────────────────────────────────────
async function runAllTeams() {
  log('DAEMON', `─── Cycle #${stats.runs + 1} starting (${new Date().toLocaleTimeString()}) ───`)
  for (const team of TEAMS) {
    await runPipeline(team)
    await new Promise(r => setTimeout(r, 10_000)) // 10s between teams
  }
  log('DAEMON', `─── Cycle complete. Total: ${stats.runs} runs, ${stats.errors} errors ───\n`)
}

// ── STATUS PRINT ─────────────────────────────────────────────────────
function printStatus() {
  const uptime = Math.floor((Date.now() - new Date(stats.startedAt).getTime()) / 60000)
  console.log('\n┌─────────────────────────────────────────┐')
  console.log(`│  THE HIVE DAEMON — running ${uptime}m        │`)
  console.log(`│  Total cycles: ${String(stats.runs).padEnd(5)} Errors: ${stats.errors}         │`)
  TEAMS.forEach(t => {
    const s = stats.byTeam[t]
    console.log(`│  ${t.padEnd(10)}: ${String(s.runs).padEnd(4)} runs, ${s.errors} errors          │`)
  })
  console.log('└─────────────────────────────────────────┘\n')
}

// ── MAIN ──────────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔══════════════════════════════════════════╗')
  console.log('║   THE HIVE DAEMON v2 — FULLY AUTONOMOUS  ║')
  console.log('╚══════════════════════════════════════════╝')
  console.log(`Target : ${LIVE_URL}`)
  console.log(`Schedule: Every ${INTERVAL_MS / 60000} minutes per team`)
  console.log(`Teams  : ${TEAMS.join(' → ')}`)
  console.log(`Log    : ${LOG_FILE}`)
  console.log(`Started: ${new Date().toLocaleString()}\n`)

  // Run immediately on startup
  await runAllTeams()

  // Then repeat every hour
  setInterval(runAllTeams, INTERVAL_MS)

  // Print status every 30 min
  setInterval(printStatus, 30 * 60 * 1000)
}

// ── GRACEFUL SHUTDOWN ─────────────────────────────────────────────────
process.on('SIGINT',  () => { printStatus(); log('DAEMON', 'Stopped by user (Ctrl+C)'); process.exit(0) })
process.on('SIGTERM', () => { printStatus(); log('DAEMON', 'Stopped by system');        process.exit(0) })
process.on('uncaughtException', err => {
  log('DAEMON', `Uncaught: ${err.message} — continuing...`, 'ERROR')
})

main().catch(err => { log('DAEMON', `FATAL: ${err.message}`, 'ERROR'); process.exit(1) })

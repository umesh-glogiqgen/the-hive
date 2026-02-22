// /api/cron/master — Daily master pipeline (Vercel Hobby: 1 cron/day max)
// Runs every day at 8:00 UTC via vercel.json
// Sequences all pipelines so the single daily cron does everything

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 min max on Vercel

const BASE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function run(name: string, path: string): Promise<{ name: string; ok: boolean; detail: string }> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      signal: AbortSignal.timeout(240_000), // 4 min per step
    });
    const text = await res.text().catch(() => "");
    return { name, ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}: ${text.slice(0, 100)}` };
  } catch (e) {
    return { name, ok: false, detail: String(e).slice(0, 100) };
  }
}

export async function GET() {
  const start = Date.now();
  const results: { name: string; ok: boolean; detail: string }[] = [];

  // 1. Briefing first — Kevin gets morning summary
  results.push(await run("briefing", "/api/cron/briefing"));

  // 2. Content — generate + post 1 piece of content
  results.push(await run("content", "/api/cron/content"));

  // 3. Outreach — email un-contacted prospects
  results.push(await run("outreach", "/api/cron/outreach"));

  // 4. Business — Hunter finds new leads + Forge writes proposals
  results.push(await run("business", "/api/cron/business"));

  // 5. Research — Scout scans + Sage analyzes
  results.push(await run("research", "/api/cron/research"));

  // 6. Dev pipeline — Spark + Flux + Minion
  results.push(await run("dev", "/api/cron/dev"));

  // 7. Ops — Sentinel health check + Tempo scheduling
  results.push(await run("ops", "/api/cron/ops"));

  const ok = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;

  return NextResponse.json({
    summary: `${ok}/${results.length} pipelines succeeded`,
    failed,
    elapsedMs: Date.now() - start,
    results,
    timestamp: new Date().toISOString(),
  });
}

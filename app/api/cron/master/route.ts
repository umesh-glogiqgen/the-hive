// /api/cron/master — Daily master pipeline (Vercel Hobby: 1 cron/day max)
// Runs every day at 8:00 UTC via vercel.json
//
// Strategy: fire every pipeline as a SEPARATE Vercel invocation (parallel).
// Each sub-route has its own serverless function + timeout.
// Master returns immediately after firing — doesn't wait for results.

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30; // just fires requests — returns fast

const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

// Fire a request without waiting (true fire-and-forget)
function fire(path: string): void {
  fetch(`${BASE}${path}`, {
    headers: { "User-Agent": "TheHive-Master-Cron/1.0" },
  }).catch(() => {}); // each route logs itself
}

export async function GET() {
  const pipelines: [string, string][] = [
    ["briefing",  "/api/cron/briefing"],   // morning Telegram summary
    ["content",   "/api/cron/content"],    // generate + post AI content
    ["outreach",  "/api/cron/outreach"],   // email un-contacted prospects
    ["followup",  "/api/cron/followup"],   // drip follow-ups
    ["business",  "/api/cron/business"],   // Hunter finds leads + Forge proposals
    ["research",  "/api/cron/research"],   // Scout + Sage research
    ["buildlog",  "/api/cron/buildlog"],   // "building in public" post
    ["dev",       "/api/cron/dev"],        // Spark → Flux → Minion → Lint → Probe → Xalt
    ["ops",       "/api/cron/ops"],        // Sentinel → Tempo → Hivemind
  ];

  // Fire all in parallel — each runs as its own serverless invocation with its own timeout
  const triggered: string[] = [];
  for (const [name, path] of pipelines) {
    fire(path);
    triggered.push(name);
  }

  return NextResponse.json({
    status: "fired",
    triggered,
    count: triggered.length,
    note: "Each pipeline runs independently as its own serverless invocation",
    timestamp: new Date().toISOString(),
  });
}

/**
 * /api/cron/master — Weekly master pipeline (Monday 6am UTC)
 *
 * Fires ALL 14 pipelines in parallel (fire-and-forget).
 * Hivemind coordinates cross-team weekly initiative via agent-mesh.
 * Each sub-route = own serverless function + own timeout.
 */

import { NextResponse } from "next/server";
import { coordinateCrossTeamTask, agentSend } from "@/lib/services/agent-mesh";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

function fire(path: string): void {
  fetch(`${BASE}${path}`, {
    headers: { "User-Agent": "TheHive-Master-Cron/1.0" },
  }).catch(() => {});
}

export async function GET() {
  const pipelines: [string, string][] = [
    ["briefing",       "/api/cron/briefing"],       // morning Telegram summary
    ["content",        "/api/cron/content"],         // Quill→Buzz→Canvas→Radar A2A chain
    ["outreach",       "/api/cron/outreach"],        // email prospects
    ["followup",       "/api/cron/followup"],        // drip follow-ups
    ["business",       "/api/cron/business"],        // Hunter finds leads + Forge proposals
    ["research",       "/api/cron/research"],        // Scout→Sage→Nexus research chain
    ["buildlog",       "/api/cron/buildlog"],        // building in public post
    ["dev",            "/api/cron/dev"],             // Spark→Flux→Minion→Lint→Probe
    ["ops",            "/api/cron/ops"],             // Sentinel→Tempo→Hivemind + load balancer
    ["growth",         "/api/cron/growth"],          // Vibe→Rank→Orbit growth pipeline
    ["intel",          "/api/cron/intel"],           // Phantom→Rival→Oracle→Herald briefing
    ["find-clients",   "/api/cron/find-clients"],    // Hunter worldwide prospect search
    ["auto-freelance", "/api/cron/auto-freelance"],  // apply to freelance jobs
    ["money",          "/api/cron/money"],           // YouTube scripts + affiliate
    ["founders",       "/api/cron/founders"],        // FOUNDERS team: global startup radar
  ];

  const triggered: string[] = [];
  for (const [name, path] of pipelines) {
    fire(path);
    triggered.push(name);
  }

  // Rotate weekly initiative (keeps The Hive focused each week)
  const WEEKLY_INITIATIVES = [
    "Build one complete product this week",
    "Land one paying client this week",
    "Grow social following by 100 this week",
    "Publish 5 pieces of high-quality content this week",
    "Run a full competitor teardown and find gaps to exploit",
    "Launch a cold email campaign to 50 targeted prospects",
    "Ship a micro-SaaS and post it on ProductHunt",
  ];
  const weeklyInitiative = WEEKLY_INITIATIVES[
    Math.floor(new Date().getTime() / (7 * 24 * 60 * 60 * 1000)) % WEEKLY_INITIATIVES.length
  ];

  // Hivemind coordinates cross-team via agent-mesh (Ruflo queen pattern)
  await coordinateCrossTeamTask({
    title: `Weekly initiative: ${weeklyInitiative}`,
    steps: [
      { team: "dev",          agent: "spark",   action: "prioritize_weekly_build",    payload: { goal: weeklyInitiative } },
      { team: "business",     agent: "hunter",  action: "prioritize_client_search",   payload: { goal: weeklyInitiative } },
      { team: "content",      agent: "quill",   action: "write_weekly_theme_content", payload: { theme: weeklyInitiative } },
      { team: "growth",       agent: "vibe",    action: "set_weekly_growth_strategy", payload: { goal: weeklyInitiative } },
      { team: "intelligence", agent: "herald",  action: "track_weekly_kpis",          payload: { initiative: weeklyInitiative } },
      { team: "research",     agent: "scout",   action: "research_weekly_focus",      payload: { topic: weeklyInitiative } },
    ],
    initiatedBy: "hivemind",
  }).catch(() => {});

  // Broadcast weekly priority to ALL 33 agents
  await agentSend("hivemind", "all", "broadcast", {
    weeklyInitiative,
    message: `Week starting ${new Date().toLocaleDateString()}. Company focus: ${weeklyInitiative}. All teams align your work to this goal.`,
    startedAt: new Date().toISOString(),
  }, 8).catch(() => {});

  await createSignal(
    "hivemind",
    "coordination",
    `Master cron: ${triggered.length} pipelines fired + weekly A2A initiative: "${weeklyInitiative}"`
  ).catch(() => {});

  return NextResponse.json({
    status: "fired",
    triggered,
    count: triggered.length,
    weeklyInitiative,
    agentMesh: "Hivemind coordinated 6 teams via A2A broadcast",
    timestamp: new Date().toISOString(),
  });
}

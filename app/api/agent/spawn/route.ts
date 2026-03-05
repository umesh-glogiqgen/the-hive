/**
 * POST /api/agent/spawn — Auto-spawn extra agents under load
 * GET  /api/agent/spawn — Check current load across all teams
 *
 * Ruflo pattern: queen (Hivemind) detects load → spawns sub-workers
 * Automaton pattern: survival pressure → only earn-capable agents survive
 *
 * Spawn logic:
 *   - Sentinel monitors tasks queue every 30 min (via /api/cron/ops)
 *   - When team load ratio ≥ 1.0 (pending ≥ threshold) → spawn extra cron run
 *   - Spawn up to 2 extra workers per overloaded team per cycle
 *   - Hivemind coordinates and logs all spawns
 *   - Telegram alert when spawning occurs (boss consent protocol)
 *
 * Auto-trigger: called by /api/cron/ops every 30 min
 * Manual trigger: POST /api/agent/spawn with { team: "dev", force: true }
 */

import { NextRequest, NextResponse } from "next/server";
import {
  detectHighLoad,
  spawnExtraWorkers,
  agentSend,
  AGENT_TEAMS,
  LOAD_THRESHOLDS,
} from "@/lib/services/agent-mesh";
import { sendAlert } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://the-hive-iota.vercel.app");

// ── GET: current load status across all teams ─────────────────────────────────

export async function GET() {
  try {
    const overloaded = await detectHighLoad();

    // Also get total pending per team
    const allAgents = Object.values(AGENT_TEAMS).flat();
    const { data: allPending } = await supabaseAdmin
      .from("tasks")
      .select("agent_id, status")
      .in("agent_id", allAgents)
      .in("status", ["pending", "in_progress"]);

    const teamStats: Record<string, { pending: number; inProgress: number; threshold: number; status: string }> = {};
    Object.keys(AGENT_TEAMS).forEach(team => {
      teamStats[team] = {
        pending: 0,
        inProgress: 0,
        threshold: LOAD_THRESHOLDS[team as keyof typeof LOAD_THRESHOLDS] || 5,
        status: "idle",
      };
    });

    (allPending || []).forEach((t: { agent_id: string; status: string }) => {
      const team = Object.entries(AGENT_TEAMS).find(([, agents]) =>
        agents.includes(t.agent_id)
      )?.[0];
      if (!team) return;
      if (t.status === "pending") teamStats[team].pending++;
      if (t.status === "in_progress") teamStats[team].inProgress++;
    });

    Object.entries(teamStats).forEach(([team, stats]) => {
      const ratio = stats.pending / stats.threshold;
      if (ratio >= 1) stats.status = "overloaded";
      else if (ratio >= 0.5) stats.status = "busy";
      else if (stats.inProgress > 0) stats.status = "working";
      else stats.status = "idle";
    });

    return NextResponse.json({
      ok: true,
      overloadedTeams: overloaded.length,
      teams: teamStats,
      overloaded,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

// ── POST: trigger spawn cycle ─────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const forceTeam = body.team as string | undefined;
    const force = body.force === true;

    let overloaded = await detectHighLoad();

    // Force-spawn a specific team
    if (forceTeam && force) {
      const existing = overloaded.find(t => t.team === forceTeam);
      if (!existing) {
        overloaded = [
          ...overloaded,
          {
            team: forceTeam,
            pendingTasks: 1,
            threshold: LOAD_THRESHOLDS[forceTeam as keyof typeof LOAD_THRESHOLDS] || 5,
            ratio: 1.0,
          },
        ];
      }
    }

    if (overloaded.length === 0) {
      return NextResponse.json({
        ok: true,
        message: "All teams within normal load. No spawning needed.",
        spawned: [],
      });
    }

    // Spawn extra workers
    const spawned = await spawnExtraWorkers(overloaded, APP_URL);

    // Hivemind logs the spawn event
    await agentSend(
      "hivemind",
      "all",
      "spawn_request",
      {
        spawned,
        overloadedTeams: overloaded.map(t => t.team),
        timestamp: new Date().toISOString(),
      },
      6
    ).catch(() => {});

    await createSignal(
      "hivemind",
      "spawn",
      `Auto-spawned ${spawned.length} workers across ${overloaded.length} overloaded teams`
    ).catch(() => {});

    // Alert Kevin (boss consent protocol)
    if (spawned.length > 0) {
      const teamList = overloaded.map(t =>
        `• ${t.team}: ${t.pendingTasks} tasks pending (${Math.round(t.ratio * 100)}% over threshold)`
      ).join("\n");

      await sendAlert(
        `🐝 <b>Auto-Scaling: Extra Agents Spawned</b>\n\n` +
          `<b>Overloaded Teams:</b>\n${teamList}\n\n` +
          `<b>Extra Workers Started:</b> ${spawned.join(", ")}\n\n` +
          `<i>Hivemind auto-scaled to handle load. No action needed.</i>`
      ).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      spawned,
      overloadedTeams: overloaded.map(t => ({
        team: t.team,
        pending: t.pendingTasks,
        ratio: Math.round(t.ratio * 100) / 100,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/**
 * Heartbeat Service — OpenClaw pattern
 *
 * Periodically checks system health WITHOUT running a full pipeline.
 * Only sends an alert if something is actually wrong.
 * Batches checks (email + calendar + metrics together) to reduce API calls.
 *
 * Heartbeat vs Cron:
 *   Heartbeat = "check a few things, speak only if important"
 *   Cron = "always run at exact time regardless"
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { sendAlert } from "@/lib/services/social-post";
import { sendEmail } from "@/lib/services/email-service";

export interface HeartbeatResult {
  checkedAt: string;
  issues: HeartbeatIssue[];
  healthy: boolean;
  summary: string;
}

export interface HeartbeatIssue {
  severity: "critical" | "warning" | "info";
  area: string;
  message: string;
  data?: Record<string, unknown>;
}

// ── INDIVIDUAL CHECKS ─────────────────────────────────────────────────────────

/** Check for tasks that have been "in_progress" for >30 minutes — likely stuck */
async function checkStuckTasks(): Promise<HeartbeatIssue[]> {
  try {
    const cutoff = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { data } = await supabaseAdmin
      .from("tasks")
      .select("id, title, agent_id, started_at")
      .eq("status", "in_progress")
      .lt("started_at", cutoff);

    if (!data || data.length === 0) return [];

    return data.map((t) => ({
      severity: "critical" as const,
      area: "tasks",
      message: `Stuck task: "${t.title}" (agent: ${t.agent_id}, started: ${t.started_at})`,
      data: { taskId: t.id, agentId: t.agent_id },
    }));
  } catch {
    return [];
  }
}

/** Check task queue depth — if >20 queued, system is falling behind */
async function checkQueueDepth(): Promise<HeartbeatIssue[]> {
  try {
    const { count } = await supabaseAdmin
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .eq("status", "queued");

    if (!count || count < 20) return [];

    return [
      {
        severity: count > 50 ? "critical" : "warning",
        area: "queue",
        message: `Task queue backup: ${count} tasks waiting`,
        data: { queueDepth: count },
      },
    ];
  } catch {
    return [];
  }
}

/** Check if agents have been posting — at least 3 signals in last 6 hours */
async function checkPostingActivity(): Promise<HeartbeatIssue[]> {
  try {
    const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("signals")
      .select("*", { count: "exact", head: true })
      .gte("created_at", cutoff)
      .in("type", ["completed", "published"]);

    if (!count || count < 3) {
      return [
        {
          severity: "warning",
          area: "activity",
          message: `Low activity: only ${count ?? 0} completed signals in last 6 hours. Pipelines may be stuck.`,
          data: { signalCount: count ?? 0, period: "6h" },
        },
      ];
    }
    return [];
  } catch {
    return [];
  }
}

/** Check for high error rate — >5 error signals in last hour */
async function checkErrorRate(): Promise<HeartbeatIssue[]> {
  try {
    const cutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("signals")
      .select("*", { count: "exact", head: true })
      .gte("created_at", cutoff)
      .eq("type", "error");

    if (!count || count < 5) return [];

    return [
      {
        severity: count > 10 ? "critical" : "warning",
        area: "errors",
        message: `High error rate: ${count} errors in the last hour. Check AI provider status.`,
        data: { errorCount: count, period: "1h" },
      },
    ];
  } catch {
    return [];
  }
}

/** Check if all agents are idle for >2 hours — something may have broken */
async function checkAgentIdleness(): Promise<HeartbeatIssue[]> {
  try {
    const { count: workingCount } = await supabaseAdmin
      .from("agents")
      .select("*", { count: "exact", head: true })
      .in("status", ["working", "thinking"]);

    const { count: queuedCount } = await supabaseAdmin
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .eq("status", "queued");

    // Agents all idle AND tasks are queued = broken
    if ((!workingCount || workingCount === 0) && queuedCount && queuedCount > 0) {
      return [
        {
          severity: "critical",
          area: "agents",
          message: `All agents idle but ${queuedCount} tasks queued. Engine may have crashed.`,
          data: { workingAgents: 0, queuedTasks: queuedCount },
        },
      ];
    }
    return [];
  } catch {
    return [];
  }
}

/** Check daily signal volume for trend — compare today vs yesterday */
async function checkDailyVolume(): Promise<HeartbeatIssue[]> {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);

    const [{ count: todayCount }, { count: yesterdayCount }] = await Promise.all([
      supabaseAdmin
        .from("signals")
        .select("*", { count: "exact", head: true })
        .gte("created_at", todayStart.toISOString()),
      supabaseAdmin
        .from("signals")
        .select("*", { count: "exact", head: true })
        .gte("created_at", yesterdayStart.toISOString())
        .lt("created_at", todayStart.toISOString()),
    ]);

    const today = todayCount ?? 0;
    const yesterday = yesterdayCount ?? 1;
    const ratio = today / yesterday;

    // Only warn if we're past 9am and volume is <30% of yesterday
    const hour = new Date().getUTCHours();
    if (hour >= 9 && ratio < 0.3 && yesterday > 10) {
      return [
        {
          severity: "warning",
          area: "volume",
          message: `Activity down: ${today} signals today vs ${yesterday} yesterday (${Math.round(ratio * 100)}%)`,
          data: { today, yesterday, ratio },
        },
      ];
    }
    return [];
  } catch {
    return [];
  }
}

/** Check if new leads came in (business opportunity alert) */
async function checkNewLeads(): Promise<HeartbeatIssue[]> {
  try {
    const cutoff = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const { data } = await supabaseAdmin
      .from("leads")
      .select("id, name, email, budget, site_id, created_at")
      .gte("created_at", cutoff)
      .eq("status", "new");

    if (!data || data.length === 0) return [];

    return [
      {
        severity: "info",
        area: "leads",
        message: `${data.length} new lead(s) in the last 6 hours: ${data.map((l) => l.name).join(", ")}`,
        data: { leads: data },
      },
    ];
  } catch {
    return [];
  }
}

// ── MAIN HEARTBEAT ────────────────────────────────────────────────────────────

export async function runHeartbeat(): Promise<HeartbeatResult> {
  // Run all checks in parallel (OpenClaw batching pattern)
  const [stuckTasks, queueDepth, postingActivity, errorRate, agentIdleness, dailyVolume, newLeads] =
    await Promise.all([
      checkStuckTasks(),
      checkQueueDepth(),
      checkPostingActivity(),
      checkErrorRate(),
      checkAgentIdleness(),
      checkDailyVolume(),
      checkNewLeads(),
    ]);

  const issues = [
    ...stuckTasks,
    ...queueDepth,
    ...postingActivity,
    ...errorRate,
    ...agentIdleness,
    ...dailyVolume,
    ...newLeads,
  ];

  const criticals = issues.filter((i) => i.severity === "critical");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");
  const healthy = criticals.length === 0 && warnings.length === 0;

  const summary = healthy
    ? `✅ All systems nominal`
    : `${criticals.length > 0 ? `🔴 ${criticals.length} critical` : ""}${warnings.length > 0 ? ` ⚠️ ${warnings.length} warnings` : ""}${infos.length > 0 ? ` ℹ️ ${infos.length} info` : ""}`.trim();

  const result: HeartbeatResult = {
    checkedAt: new Date().toISOString(),
    issues,
    healthy,
    summary,
  };

  // Only notify if something is wrong (OpenClaw: speak only if important)
  if (!healthy) {
    const messageLines = [
      `🫀 <b>Hive Heartbeat</b> — ${summary}`,
      "",
      ...criticals.map((i) => `🔴 ${i.message}`),
      ...warnings.map((i) => `⚠️ ${i.message}`),
    ];

    // Telegram alert (non-blocking)
    sendAlert(messageLines.join("\n")).catch(() => {});

    // Email founder for criticals (non-blocking)
    const founderEmail = process.env.FOUNDER_EMAIL;
    if (founderEmail && criticals.length > 0) {
      sendEmail(
        founderEmail,
        `🔴 Hive Critical Alert: ${criticals.length} issue(s)`,
        `<div style="font-family:sans-serif;max-width:600px">
          <h2 style="color:#dc2626">Critical Issues Detected</h2>
          <ul>${criticals.map((i) => `<li><b>${i.area}</b>: ${i.message}</li>`).join("")}</ul>
          ${warnings.length > 0 ? `<h3 style="color:#f59e0b">Warnings</h3><ul>${warnings.map((i) => `<li>${i.message}</li>`).join("")}</ul>` : ""}
          <p style="color:#6b7280;font-size:12px">Checked at: ${result.checkedAt}</p>
        </div>`
      ).catch(() => {});
    }
  }

  // Log new leads as info regardless
  if (infos.length > 0) {
    for (const info of infos) {
      if (info.area === "leads") {
        sendAlert(`📥 <b>New leads!</b>\n${info.message}`).catch(() => {});
      }
    }
  }

  return result;
}

/** Distill recent signals into a summary for memory */
export async function getHeartbeatStats(hours = 24): Promise<{
  signalsTotal: number;
  tasksCompleted: number;
  tasksFailed: number;
  topAgents: { agentId: string; count: number }[];
  platformPosts: number;
}> {
  try {
    const cutoff = new Date(Date.now() - hours * 3600000).toISOString();

    const [{ count: signalsTotal }, { count: tasksCompleted }, { count: tasksFailed }, { data: agentData }, { count: platformPosts }] =
      await Promise.all([
        supabaseAdmin.from("signals").select("*", { count: "exact", head: true }).gte("created_at", cutoff),
        supabaseAdmin.from("tasks").select("*", { count: "exact", head: true }).gte("completed_at", cutoff).eq("status", "completed"),
        supabaseAdmin.from("tasks").select("*", { count: "exact", head: true }).gte("updated_at", cutoff).eq("status", "failed"),
        supabaseAdmin.from("signals").select("agent_id").gte("created_at", cutoff).eq("type", "completed"),
        supabaseAdmin.from("signals").select("*", { count: "exact", head: true }).gte("created_at", cutoff).eq("type", "published"),
      ]);

    // Count per agent
    const agentCounts: Record<string, number> = {};
    for (const row of agentData ?? []) {
      agentCounts[row.agent_id] = (agentCounts[row.agent_id] ?? 0) + 1;
    }
    const topAgents = Object.entries(agentCounts)
      .map(([agentId, count]) => ({ agentId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      signalsTotal: signalsTotal ?? 0,
      tasksCompleted: tasksCompleted ?? 0,
      tasksFailed: tasksFailed ?? 0,
      topAgents,
      platformPosts: platformPosts ?? 0,
    };
  } catch {
    return { signalsTotal: 0, tasksCompleted: 0, tasksFailed: 0, topAgents: [], platformPosts: 0 };
  }
}

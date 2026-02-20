import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/weekly
 * Generates a weekly autonomous progress report.
 * Aggregates all activity from the past 7 days across all teams.
 * Posts summary to Telegram and saves to weekly_reports table.
 *
 * Called automatically from instrumentation.ts every Monday at 9:00am.
 * Can also be triggered manually via GET /api/cron/weekly.
 */

interface WeekStats {
  contentPosted:    number;
  platformsReached: number;
  prospectsFound:   number;
  emailsSent:       number;
  clientReplies:    number;
  tasksCompleted:   number;
  deployments:      number;
  topAgents:        { name: string; tasks: number }[];
  signalHighlights: string[];
}

async function gatherWeekStats(since: string): Promise<WeekStats> {
  // ── Tasks completed this week ──────────────────────────────────────────────
  const { data: tasks } = await supabaseAdmin
    .from("tasks")
    .select("agent_id, title, status")
    .eq("status", "completed")
    .gte("completed_at", since);

  const tasksCompleted = tasks?.length ?? 0;

  // Count tasks per agent for top performers
  const agentCounts: Record<string, number> = {};
  for (const t of tasks ?? []) {
    if (t.agent_id) agentCounts[t.agent_id] = (agentCounts[t.agent_id] ?? 0) + 1;
  }
  const topAgents = Object.entries(agentCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([name, count]) => ({ name, tasks: count }));

  // ── Signals from this week (activity highlights) ───────────────────────────
  const { data: signals } = await supabaseAdmin
    .from("signals")
    .select("message, type, agent_id")
    .gte("created_at", since)
    .in("type", ["completed", "posted", "response", "deployed"])
    .order("created_at", { ascending: false })
    .limit(5);

  const signalHighlights = (signals ?? []).map(s => s.message).slice(0, 5);

  // ── Prospects found this week ──────────────────────────────────────────────
  const { count: prospectsFound } = await supabaseAdmin
    .from("prospects")
    .select("*", { count: "exact", head: true })
    .gte("created_at", since);

  // ── Emails sent this week ──────────────────────────────────────────────────
  const { count: emailsSent } = await supabaseAdmin
    .from("outreach_campaigns")
    .select("*", { count: "exact", head: true })
    .eq("status", "sent")
    .gte("sent_at", since);

  // ── Client replies this week ───────────────────────────────────────────────
  const { count: clientReplies } = await supabaseAdmin
    .from("prospects")
    .select("*", { count: "exact", head: true })
    .eq("status", "replied")
    .gte("updated_at", since);

  // ── Deployments this week ──────────────────────────────────────────────────
  const { count: deployments } = await supabaseAdmin
    .from("deployments")
    .select("*", { count: "exact", head: true })
    .gte("created_at", since);

  // ── Content signals (posts made to social platforms) ──────────────────────
  const { count: contentPosted } = await supabaseAdmin
    .from("signals")
    .select("*", { count: "exact", head: true })
    .gte("created_at", since)
    .eq("type", "posted");

  // Estimate platforms reached from content signals
  const platformsReached = Math.min(contentPosted ?? 0, 16); // max 16 platforms

  return {
    contentPosted:    contentPosted    ?? 0,
    platformsReached: platformsReached ?? 0,
    prospectsFound:   prospectsFound   ?? 0,
    emailsSent:       emailsSent       ?? 0,
    clientReplies:    clientReplies    ?? 0,
    tasksCompleted:   tasksCompleted   ?? 0,
    deployments:      deployments      ?? 0,
    topAgents,
    signalHighlights,
  };
}

function buildReportText(stats: WeekStats, weekStart: string, weekEnd: string): string {
  const lines = [
    `📊 *The Hive — Weekly Report*`,
    `📅 Week of ${weekStart} → ${weekEnd}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    ``,
    `📢 *Content & Distribution*`,
    `• ${stats.contentPosted} posts published`,
    `• ${stats.platformsReached} platforms reached`,
    ``,
    `🎯 *Business Development*`,
    `• ${stats.prospectsFound} new prospects found`,
    `• ${stats.emailsSent} cold emails sent`,
    `• ${stats.clientReplies} client replies received`,
    ``,
    `🚀 *Development*`,
    `• ${stats.deployments} websites deployed`,
    `• ${stats.tasksCompleted} total tasks completed`,
    ``,
  ];

  if (stats.topAgents.length > 0) {
    lines.push(`🏆 *Top Performers*`);
    for (const a of stats.topAgents) {
      lines.push(`• ${a.name}: ${a.tasks} tasks`);
    }
    lines.push(``);
  }

  if (stats.signalHighlights.length > 0) {
    lines.push(`⚡ *Highlights*`);
    for (const h of stats.signalHighlights) {
      lines.push(`• ${h.slice(0, 100)}`);
    }
    lines.push(``);
  }

  lines.push(`━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`_Autonomous AI Company — running 24/7_`);

  return lines.join("\n");
}

async function postReportToTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET() {
  const now      = new Date();
  const weekEnd  = now.toISOString().split("T")[0];
  const since    = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekStart = since.toISOString().split("T")[0];
  const sinceISO  = since.toISOString();

  // Gather all stats for the past 7 days
  const stats = await gatherWeekStats(sinceISO);

  // Build report text
  const reportText = buildReportText(stats, weekStart, weekEnd);

  // Post to Telegram
  const telegramOk = await postReportToTelegram(reportText);

  // Save to weekly_reports table
  const { error } = await supabaseAdmin
    .from("weekly_reports")
    .insert({
      week_start:        weekStart,
      week_end:          weekEnd,
      content_posted:    stats.contentPosted,
      platforms_reached: stats.platformsReached,
      prospects_found:   stats.prospectsFound,
      emails_sent:       stats.emailsSent,
      client_replies:    stats.clientReplies,
      tasks_completed:   stats.tasksCompleted,
      deployments:       stats.deployments,
      report_text:       reportText,
      posted_to_telegram: telegramOk,
    });

  if (error) {
    console.error("[WeeklyReport] DB save failed:", error.message);
  }

  console.log(`[WeeklyReport] Week ${weekStart}→${weekEnd}: ${stats.tasksCompleted} tasks, ${stats.emailsSent} emails, ${stats.clientReplies} replies`);

  return NextResponse.json({
    success: true,
    week:    `${weekStart} → ${weekEnd}`,
    stats,
    telegram: telegramOk ? "sent" : "skipped",
  });
}

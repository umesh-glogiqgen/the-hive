import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendAlert } from "@/lib/services/social-post";
import { askAgent } from "@/lib/services/ai-service";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

// ── Self-healing Sentinel ──────────────────────────────────────────
// Checks system health, detects errors, auto-retries, reports via Telegram.
// Call: GET /api/sentinel

interface HealthCheck {
  name: string
  status: "ok" | "warn" | "error"
  message: string
  fix?: string
}

async function checkSupabase(): Promise<HealthCheck> {
  try {
    const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key  = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return { name: "Supabase", status: "error", message: "Missing env vars", fix: "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY" };

    const sb   = createClient(url, key);
    const { error } = await sb.from("agents").select("id").limit(1);
    if (error) return { name: "Supabase", status: "error", message: error.message, fix: "Check Supabase project status at supabase.com" };
    return { name: "Supabase", status: "ok", message: "Connected" };
  } catch (e) {
    return { name: "Supabase", status: "error", message: String(e), fix: "Check network and Supabase project" };
  }
}

async function checkGroq(): Promise<HealthCheck> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return { name: "Groq AI", status: "warn", message: "No API key", fix: "Add GROQ_API_KEY to env" };
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { name: "Groq AI", status: "error", message: `HTTP ${res.status}`, fix: "Check Groq API key validity at console.groq.com" };
    return { name: "Groq AI", status: "ok", message: "Reachable" };
  } catch (e) {
    return { name: "Groq AI", status: "warn", message: "Timeout/unreachable", fix: "Groq may be down — Gemini will be used as fallback" };
  }
}

async function checkGemini(): Promise<HealthCheck> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { name: "Gemini AI", status: "warn", message: "No API key", fix: "Add GEMINI_API_KEY to env" };
  return { name: "Gemini AI", status: "ok", message: "Key present" };
}

async function checkTelegram(): Promise<HealthCheck> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return { name: "Telegram", status: "warn", message: "Bot token or chat ID missing", fix: "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID" };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return { name: "Telegram", status: "error", message: "Bot token invalid", fix: "Check bot token at @BotFather" };
    return { name: "Telegram", status: "ok", message: "Bot active" };
  } catch {
    return { name: "Telegram", status: "warn", message: "Telegram API unreachable", fix: "Check internet connectivity" };
  }
}

async function checkStuckAgents(): Promise<HealthCheck> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return { name: "Stuck Agents", status: "warn", message: "Cannot check — Supabase missing", fix: "Fix Supabase first" };

    const sb = createClient(url, key);

    // Agents working for >30 minutes = stuck
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { data: tasks } = await sb
      .from("tasks")
      .select("id, agent_id, title, started_at")
      .eq("status", "in_progress")
      .lt("started_at", thirtyMinsAgo);

    if (tasks && tasks.length > 0) {
      // Auto-fix: mark stuck tasks as failed so they can be retried
      const ids = tasks.map(t => t.id);
      await sb.from("tasks").update({ status: "failed" }).in("id", ids);
      // Reset agent status
      const agentIds = [...new Set(tasks.map(t => t.agent_id).filter(Boolean))];
      if (agentIds.length > 0) {
        await sb.from("agents").update({ status: "idle", current_task_id: null }).in("id", agentIds);
      }
      return {
        name: "Stuck Agents",
        status: "warn",
        message: `${tasks.length} stuck task(s) auto-reset: ${tasks.map(t => t.title).join(", ")}`,
        fix: "Auto-fixed: tasks reset to failed, agents back to idle",
      };
    }
    return { name: "Stuck Agents", status: "ok", message: "No stuck agents" };
  } catch (e) {
    return { name: "Stuck Agents", status: "warn", message: String(e) };
  }
}

async function checkFailedTasks(): Promise<HealthCheck> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return { name: "Failed Tasks", status: "warn", message: "Cannot check" };

    const sb = createClient(url, key);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { count } = await sb
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("status", "failed")
      .gte("created_at", oneDayAgo);

    if ((count ?? 0) > 5) {
      return {
        name: "Failed Tasks",
        status: "warn",
        message: `${count} tasks failed in last 24h — may indicate AI provider issues`,
        fix: "Check GROQ_API_KEY and GEMINI_API_KEY, run /api/engine/tick to retry",
      };
    }
    return { name: "Failed Tasks", status: "ok", message: `${count ?? 0} failures in 24h` };
  } catch {
    return { name: "Failed Tasks", status: "warn", message: "Could not check task failures" };
  }
}

async function checkVercel(): Promise<HealthCheck> {
  try {
    const res = await fetch(`${BASE_URL}/api/status`, { signal: AbortSignal.timeout(8000) });
    if (res.ok) return { name: "Vercel App", status: "ok", message: "Live and responding" };
    return { name: "Vercel App", status: "error", message: `HTTP ${res.status}`, fix: "Check Vercel dashboard for deployment errors" };
  } catch {
    return { name: "Vercel App", status: "warn", message: "App slow to respond — may be cold start" };
  }
}

// ── Auto-retry failed tasks ─────────────────────────────────────────
async function autoRetryFailed(): Promise<number> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return 0;

    const sb = createClient(url, key);
    // Re-queue up to 3 recent failed tasks
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: failed } = await sb
      .from("tasks")
      .select("id")
      .eq("status", "failed")
      .gte("created_at", oneHourAgo)
      .order("created_at", { ascending: false })
      .limit(3);

    if (!failed?.length) return 0;
    await sb.from("tasks").update({ status: "queued", started_at: null }).in("id", failed.map(t => t.id));
    return failed.length;
  } catch {
    return 0;
  }
}

// ── Main Sentinel handler ───────────────────────────────────────────
export async function GET() {
  const start = Date.now();

  // Run all checks in parallel
  const [supabase, groq, gemini, telegram, stuckAgents, failedTasks, vercel] = await Promise.all([
    checkSupabase(),
    checkGroq(),
    checkGemini(),
    checkTelegram(),
    checkStuckAgents(),
    checkFailedTasks(),
    checkVercel(),
  ]);

  const checks: HealthCheck[] = [supabase, groq, gemini, telegram, stuckAgents, failedTasks, vercel];

  const errors   = checks.filter(c => c.status === "error");
  const warnings = checks.filter(c => c.status === "warn");
  const ok       = checks.filter(c => c.status === "ok");

  const overallStatus = errors.length > 0 ? "error" : warnings.length > 0 ? "warn" : "ok";
  const score = Math.round((ok.length / checks.length) * 100);

  // Auto-retry failed tasks if any
  let retried = 0;
  if (errors.length === 0) {
    retried = await autoRetryFailed();
  }

  // Get AI analysis from Sentinel agent
  let aiReport = "";
  try {
    const issueText = [...errors, ...warnings]
      .map(c => `${c.name}: ${c.message}${c.fix ? ` → Fix: ${c.fix}` : ""}`)
      .join("\n");

    if (issueText) {
      aiReport = await askAgent(
        "sentinel",
        "System Health Report",
        `Issues detected:\n${issueText}\n\nProvide a concise 3-line report: 1) severity assessment, 2) immediate action needed, 3) prevention.`
      );
    }
  } catch { /* AI analysis is non-critical */ }

  // Send Telegram alert if there are errors
  const hasIssues = errors.length > 0;
  if (hasIssues) {
    const icon = errors.length > 0 ? "🚨" : "⚠️";
    const alertMsg = [
      `${icon} <b>Sentinel Health Report</b>`,
      `Score: ${score}% | ${errors.length} errors, ${warnings.length} warnings`,
      ``,
      ...errors.map(c => `❌ <b>${c.name}</b>: ${c.message}`),
      ...warnings.map(c => `⚠️ <b>${c.name}</b>: ${c.message}`),
      retried > 0 ? `\n♻️ Auto-retried ${retried} failed task(s)` : "",
      aiReport ? `\n🧠 Sentinel: ${aiReport.slice(0, 300)}` : "",
      `\n🔗 ${BASE_URL}/hq`,
    ].filter(Boolean).join("\n");

    await sendAlert(alertMsg).catch(() => {});
  }

  // Log to Supabase signals
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (url && key) {
      const sb = createClient(url, key);
      await sb.from("signals").insert({
        agent_id: "sentinel",
        type: overallStatus === "ok" ? "completed" : overallStatus === "warn" ? "info" : "error",
        message: `Health check: ${score}% — ${ok.length}/${checks.length} systems OK${retried > 0 ? `, auto-retried ${retried} tasks` : ""}`,
        metadata: { checks: checks.map(c => ({ name: c.name, status: c.status })), score, retried },
      });
    }
  } catch { /* logging never crashes sentinel */ }

  return NextResponse.json({
    status: overallStatus,
    score,
    checks,
    retried,
    aiReport: aiReport || null,
    duration: Date.now() - start,
    timestamp: new Date().toISOString(),
  });
}

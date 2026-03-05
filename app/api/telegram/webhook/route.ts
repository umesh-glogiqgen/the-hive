/**
 * Telegram Command Bot — Control The Hive from your phone
 *
 * Commands:
 *   /status       — All agents + recent activity
 *   /content      — Run content pipeline (Scout→Quill→Canvas→Buzz)
 *   /dev          — Run dev pipeline
 *   /business     — Run business pipeline (find jobs + proposals)
 *   /research     — Run research pipeline
 *   /ops          — Run ops pipeline
 *   /post <topic> — Create + post content on a custom topic
 *   /agents       — List all 33 agents and status
 *   /signals      — Last 10 activity signals
 *   /hire         — Recent hire inquiries
 *   /stats        — Task completion stats
 *   /help         — Show all commands
 *
 * Setup (one-time):
 *   curl -X POST "https://api.telegram.org/bot{TOKEN}/setWebhook?url=https://your-app.vercel.app/api/telegram/webhook"
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const BOT_TOKEN  = process.env.TELEGRAM_BOT_TOKEN!;
const CHAT_ID    = process.env.TELEGRAM_CHAT_ID!;
const APP_URL    = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

// ── Send a Telegram message ──────────────────────────────────────────────────
async function sendMessage(chatId: string | number, text: string, parseMode = "Markdown") {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id:    chatId,
      text,
      parse_mode: parseMode,
      disable_web_page_preview: true,
    }),
  }).catch(() => {});
}

// ── Trigger a pipeline via the autopilot API ─────────────────────────────────
async function triggerPipeline(team: string): Promise<string> {
  try {
    const res = await fetch(`${APP_URL}/api/cron/${team}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (res.ok) {
      const data = await res.json();
      return `✅ ${team} pipeline started — ${JSON.stringify(data).slice(0, 100)}`;
    }
    return `⚠️ Pipeline error: HTTP ${res.status}`;
  } catch (e) {
    return `❌ Failed to trigger pipeline: ${String(e).slice(0, 100)}`;
  }
}

// ── /status command ──────────────────────────────────────────────────────────
async function handleStatus(): Promise<string> {
  const [agentsRes, signalsRes, tasksRes] = await Promise.all([
    supabaseAdmin.from("agents").select("name, status, tasks_completed, team").order("tasks_completed", { ascending: false }),
    supabaseAdmin.from("signals").select("message, type, created_at").order("created_at", { ascending: false }).limit(3),
    supabaseAdmin.from("tasks").select("status").eq("status", "running"),
  ]);

  const agents = agentsRes.data || [];
  const signals = signalsRes.data || [];
  const runningCount = tasksRes.data?.length || 0;

  const working = agents.filter(a => a.status === "working").map(a => `🟡 ${a.name}`).join(", ") || "none";
  const totalDone = agents.reduce((s, a) => s + (a.tasks_completed || 0), 0);

  const recentSignals = signals.map(s =>
    `• ${s.message?.slice(0, 60) || "..."}`
  ).join("\n");

  return `*⬡ THE HIVE — Status*

🤖 *Running tasks:* ${runningCount}
✅ *Total completed:* ${totalDone}
🔥 *Active agents:* ${working}

*Recent activity:*
${recentSignals || "No recent signals"}

[Open Dashboard](${APP_URL})`;
}

// ── /agents command ──────────────────────────────────────────────────────────
async function handleAgents(): Promise<string> {
  const { data } = await supabaseAdmin
    .from("agents")
    .select("name, status, team, tasks_completed")
    .order("team");

  if (!data || data.length === 0) return "No agents found in database.";

  const byTeam: Record<string, typeof data> = {};
  for (const a of data) {
    const t = a.team || "other";
    if (!byTeam[t]) byTeam[t] = [];
    byTeam[t].push(a);
  }

  const lines = Object.entries(byTeam).map(([team, agents]) => {
    const rows = agents.map(a => {
      const dot = a.status === "working" ? "🟡" : a.status === "idle" ? "⚪" : "🔵";
      return `  ${dot} ${a.name} (${a.tasks_completed || 0} done)`;
    }).join("\n");
    return `*${team.toUpperCase()}*\n${rows}`;
  });

  return `*⬡ All Agents (40)*\n\n${lines.join("\n\n")}`;
}

// ── /signals command ─────────────────────────────────────────────────────────
async function handleSignals(): Promise<string> {
  const { data } = await supabaseAdmin
    .from("signals")
    .select("agent_id, type, message, created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  if (!data || data.length === 0) return "No signals yet.";

  const lines = data.map(s => {
    const time = new Date(s.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    return `[${time}] *${s.agent_id}* → ${s.message?.slice(0, 70) || s.type}`;
  });

  return `*⬡ Last 10 Signals*\n\n${lines.join("\n")}`;
}

// ── /stats command ───────────────────────────────────────────────────────────
async function handleStats(): Promise<string> {
  const [tasksRes, agentsRes, postsRes, subsRes] = await Promise.all([
    supabaseAdmin.from("tasks").select("status"),
    supabaseAdmin.from("agents").select("tasks_completed"),
    supabaseAdmin.from("posts").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
  ]);

  const tasks = tasksRes.data || [];
  const completed = tasks.filter(t => t.status === "completed").length;
  const running   = tasks.filter(t => t.status === "running").length;
  const pending   = tasks.filter(t => t.status === "pending").length;
  const totalByAgents = (agentsRes.data || []).reduce((s, a) => s + (a.tasks_completed || 0), 0);

  return `*⬡ Hive Stats*

📋 *Tasks:* ${completed} done · ${running} running · ${pending} queued
🤖 *Agent actions:* ${totalByAgents} total
📝 *Blog posts:* ${postsRes.count || 0}
📧 *Subscribers:* ${subsRes.count || 0}

[View Dashboard](${APP_URL})`;
}

// ── /hire command ────────────────────────────────────────────────────────────
async function handleHire(): Promise<string> {
  const { data } = await supabaseAdmin
    .from("signals")
    .select("message, created_at")
    .ilike("message", "%hire%")
    .order("created_at", { ascending: false })
    .limit(5);

  if (!data || data.length === 0) {
    return `*⬡ Hire Inquiries*\n\nNo recent inquiries yet.\n\n[See Hire Page](${APP_URL}/hire)`;
  }

  const lines = data.map(s => {
    const time = new Date(s.created_at).toLocaleDateString();
    return `[${time}] ${s.message?.slice(0, 80)}`;
  });

  return `*⬡ Recent Hire Inquiries*\n\n${lines.join("\n\n")}\n\n[See Hire Page](${APP_URL}/hire)`;
}

// ── /hunt command — trigger V1 Hunter right now ──────────────────────────────
async function handleHunt(chatId: number): Promise<string> {
  // Fire and forget — Hunter takes ~30s, send ack first
  fetch(`${APP_URL}/api/v1/run`, { method: "POST" })
    .then(async r => {
      if (!r.ok) {
        await sendMessage(chatId, `⚠️ Hunter finished with HTTP ${r.status}`);
        return;
      }
      const data = await r.json();
      const hunterResult = data?.results?.find((r: { agent: string }) => r.agent === "Hunter");
      const output = hunterResult?.output || "No Hunter output";
      await sendMessage(chatId, `🎯 *Hunter done*\n\n${output}`);
    })
    .catch(e => sendMessage(chatId, `❌ Hunter error: ${String(e).slice(0, 100)}`));

  return "🔄 *Hunter started* — finding leads from HN + Reddit...\n\nResults coming in ~30s.";
}

// ── /run command — trigger full V1 pipeline ───────────────────────────────────
async function handleRun(chatId: number): Promise<string> {
  fetch(`${APP_URL}/api/v1/run`, { method: "POST" })
    .then(async r => {
      if (!r.ok) {
        await sendMessage(chatId, `⚠️ V1 pipeline finished with HTTP ${r.status}`);
        return;
      }
      const data = await r.json();
      const ok = data?.results?.filter((r: { status: string }) => r.status === "ok").length || 0;
      const total = data?.results?.length || 0;
      const ms = data?.totalMs ? `${(data.totalMs / 1000).toFixed(1)}s` : "";
      await sendMessage(chatId, `✅ *V1 pipeline done* — ${ok}/${total} agents succeeded ${ms}`);
    })
    .catch(e => sendMessage(chatId, `❌ Pipeline error: ${String(e).slice(0, 100)}`));

  return "🔄 *V1 pipeline started* — Scout→Quill→Pixel→Buzz→Hunter→Minion→Ledger\n\nResults in ~60s.";
}

// ── /post <topic> command ────────────────────────────────────────────────────
async function handleCustomPost(topic: string): Promise<string> {
  if (!topic.trim()) return "Usage: /post <your topic>\nExample: /post Why AI agents will replace VAs by 2027";

  try {
    // Create a content task for Quill with the custom topic
    const res = await fetch(`${APP_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: "quill",
        title: `Write article: ${topic}`,
        description: `Write a high-quality article about: ${topic}. Include insights, examples, and a CTA to hire The Hive.`,
        priority: "high",
      }),
    });

    if (res.ok) {
      // Also trigger content pipeline to process it
      fetch(`${APP_URL}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "content" }),
      }).catch(() => {});

      return `✅ *Post queued!*\n\nTopic: "${topic}"\nAgent: Quill (Content Writer)\n\nWill write + post to all platforms. Check signals for updates.`;
    }
    return `⚠️ Could not queue post — HTTP ${res.status}`;
  } catch (e) {
    return `❌ Error: ${String(e).slice(0, 100)}`;
  }
}

// ── /build <idea> command — Dev team builds a product idea ──────────────────
async function handleBuild(idea: string, chatId: number): Promise<string> {
  if (!idea.trim()) return "Usage: /build <your idea>\nExample: /build a SaaS for restaurant waitlists";

  try {
    const res = await fetch(`${APP_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: "spark",
        title: `Build: ${idea}`,
        description: `Dev team mission: research, design, build, and deploy — ${idea}. Full pipeline: Spark → Flux → Minion → Lint → Probe → Xalt. Deploy to Vercel and notify boss when live.`,
        priority: "high",
        input: { source: "boss_command", idea },
      }),
    });

    if (res.ok) {
      fetch(`${APP_URL}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "dev" }),
      }).catch(() => {});

      return `🔨 *Build task queued!*\n\nIdea: "${idea}"\n\nDev team activated:\nSpark (research) → Flux (design) → Minion (code) → Lint (review) → Probe (test) → Xalt (deploy)\n\nYou'll get a Telegram when it's live.`;
    }
    return `⚠️ Could not queue build — HTTP ${res.status}`;
  } catch (e) {
    return `❌ Error: ${String(e).slice(0, 100)}`;
  }
}

// ── /brief command — Intelligence team delivers morning briefing now ──────────
async function handleBrief(chatId: number): Promise<string> {
  // Trigger research pipeline which includes Intel team
  fetch(`${APP_URL}/api/cron/research`, { method: "GET" })
    .then(async r => {
      const summary = r.ok ? "✅ Research pipeline complete" : `⚠️ HTTP ${r.status}`;
      await sendMessage(chatId, `📋 *Intelligence Briefing Done*\n\n${summary}\n\nCheck signals for full report.`);
    })
    .catch(e => sendMessage(chatId, `❌ Brief error: ${String(e).slice(0, 100)}`));

  return "📋 *Generating intelligence briefing...*\n\nPhantom + Echo + Rival + Oracle + Herald activated.\n\nFull report in ~60s.";
}

// ── /team <1-7> <task> command — Override any specific team ──────────────────
async function handleTeam(args: string): Promise<string> {
  const parts = args.trim().split(" ");
  const teamNum = parts[0];
  const task = parts.slice(1).join(" ");

  const teamMap: Record<string, { id: string; name: string; agentId: string }> = {
    "1": { id: "dev",         name: "Dev Team",          agentId: "spark" },
    "2": { id: "content",     name: "Social/Content Team", agentId: "quill" },
    "3": { id: "research",    name: "Research Team",      agentId: "scout" },
    "4": { id: "business",    name: "Business Team",      agentId: "hunter" },
    "5": { id: "growth",      name: "Growth Team",        agentId: "pulse" },
    "6": { id: "intelligence",name: "Intelligence Team",  agentId: "phantom" },
    "7": { id: "ops",         name: "Ops Team",           agentId: "hivemind" },
  };

  const team = teamMap[teamNum];
  if (!team) return "Usage: /team <1-7> <task>\n\nTeams:\n1=Dev, 2=Social, 3=Research, 4=Business, 5=Growth, 6=Intelligence, 7=Ops\n\nExample: /team 4 Target fintech startups in London";

  if (!task.trim()) return `Usage: /team ${teamNum} <task>\n\nExample: /team ${teamNum} Focus on AI startups needing dev help`;

  try {
    const res = await fetch(`${APP_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: team.agentId,
        title: `Boss override: ${task}`,
        description: `BOSS PRIORITY OVERRIDE for ${team.name}: ${task}. Stop default work and execute this immediately. Report back when done.`,
        priority: "critical",
        input: { source: "boss_override", team: team.id, task },
      }),
    });

    if (res.ok) {
      return `🎯 *${team.name} override activated!*\n\nTask: "${task}"\n\nAll agents in this team are now focused on your request. Check /signals for updates.`;
    }
    return `⚠️ Override failed — HTTP ${res.status}`;
  } catch (e) {
    return `❌ Error: ${String(e).slice(0, 100)}`;
  }
}

// ── /fix <issue> command — Ops team investigates an issue ────────────────────
async function handleFix(issue: string, chatId: number): Promise<string> {
  if (!issue.trim()) return "Usage: /fix <issue>\nExample: /fix emails not sending\n/fix content cron failed\n/fix database connection error";

  fetch(`${APP_URL}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      agentId: "sentinel",
      title: `Fix: ${issue}`,
      description: `URGENT: Boss reported issue — ${issue}. Sentinel: investigate immediately. Check logs, Supabase, Vercel, all APIs. Identify root cause and fix or report back with findings.`,
      priority: "critical",
      input: { source: "boss_fix_request", issue },
    }),
  })
    .then(async r => {
      const msg = r.ok ? `✅ Ops team is on it` : `⚠️ Task queue issue: HTTP ${r.status}`;
      await sendMessage(chatId, `🔧 *Ops investigating: "${issue}"*\n\n${msg}\n\nSentinel + Tempo + Hivemind activated. Check /signals for findings.`);
    })
    .catch(e => sendMessage(chatId, `❌ Fix request error: ${String(e).slice(0, 100)}`));

  return `🔧 *Ops team activated!*\n\nIssue: "${issue}"\n\nSentinel is investigating... results in ~30s.`;
}

// ── Main command router ──────────────────────────────────────────────────────
async function handleCommand(text: string, chatId: number): Promise<void> {
  const [cmd, ...rest] = text.trim().split(" ");
  const args = rest.join(" ");

  // Security: only respond to your own chat
  if (String(chatId) !== String(CHAT_ID)) {
    await sendMessage(chatId, "⛔ Unauthorized.");
    return;
  }

  let reply = "";

  switch (cmd.toLowerCase()) {
    case "/status":
      reply = await handleStatus();
      break;

    case "/agents":
      reply = await handleAgents();
      break;

    case "/signals":
      reply = await handleSignals();
      break;

    case "/stats":
      reply = await handleStats();
      break;

    case "/hire":
      reply = await handleHire();
      break;

    case "/content":
      await sendMessage(chatId, "🔄 Starting content pipeline...");
      reply = await triggerPipeline("content");
      break;

    case "/dev":
      await sendMessage(chatId, "🔄 Starting dev pipeline...");
      reply = await triggerPipeline("dev");
      break;

    case "/business":
      await sendMessage(chatId, "🔄 Starting business pipeline (job hunt + proposals)...");
      reply = await triggerPipeline("business");
      break;

    case "/research":
      await sendMessage(chatId, "🔄 Starting research pipeline...");
      reply = await triggerPipeline("research");
      break;

    case "/ops":
      await sendMessage(chatId, "🔄 Starting ops pipeline...");
      reply = await triggerPipeline("ops");
      break;

    case "/hunt":
      reply = await handleHunt(chatId);
      break;

    case "/run":
      reply = await handleRun(chatId);
      break;

    case "/post":
      reply = await handleCustomPost(args);
      break;

    case "/build":
      reply = await handleBuild(args, chatId);
      break;

    case "/brief":
      reply = await handleBrief(chatId);
      break;

    case "/team":
      reply = await handleTeam(args);
      break;

    case "/fix":
      reply = await handleFix(args, chatId);
      break;

    case "/founders":
      await sendMessage(chatId, "🔭 Running Founders Radar scan (80+ platforms)...");
      fetch(`${APP_URL}/api/cron/founders`, { method: "GET" })
        .then(async r => {
          const data = r.ok ? await r.json() : null;
          const topIdea = data?.summary?.topIdea;
          const msg = topIdea
            ? `🔭 *Founders Scan Done*\n\nTop idea: *${topIdea.name}*\nUrgency: ${topIdea.urgency}\nSuccess: ${topIdea.successProbability}%\n\n${topIdea.marketGap || ""}\n\n[View All Ideas](${APP_URL}/founders)`
            : `🔭 *Founders Scan Done*\n\nCheck ${APP_URL}/founders for ideas.`;
          await sendMessage(chatId, msg);
        })
        .catch(e => sendMessage(chatId, `❌ Founders error: ${String(e).slice(0, 100)}`));
      reply = "🔭 *Founders team activated* — Lens+Drift+Gap+Nova+Proof+Blueprint+Flare scanning 80+ platforms...\n\nResults in ~2 min.";
      break;

    case "/help":
    case "/start":
      reply = `*⬡ The Hive — Command Center*

*Quick Actions:*
/hunt — Find leads NOW (HN + Reddit emails)
/run — Run full V1 pipeline NOW
/brief — Intelligence briefing NOW

*Boss Override:*
/build <idea> — Dev team builds it NOW
/post <topic> — Social team posts it NOW
/team <1-7> <task> — Override any team
/fix <issue> — Ops team investigates NOW

*Pipeline Commands:*
/content — Content pipeline (write + post)
/dev — Dev pipeline (build websites)
/business — Find jobs + send proposals
/research — Market research
/ops — Health check + coordination

*Info Commands:*
/status — Agent status + recent activity
/agents — All 40 agents overview
/signals — Last 10 actions taken
/stats — Numbers (tasks, posts, subscribers)
/hire — Recent hire inquiries

*Teams:* 1=Dev 2=Social 3=Research 4=Business 5=Growth 6=Intel 7=Ops 8=Founders
/founders — Scan 80+ platforms for startup ideas

*Examples:*
\`/build a SaaS for restaurant waitlists\`
\`/post Why AI beats freelancers in 2026\`
\`/team 4 Target fintech startups in London\`
\`/fix emails not sending to clients\``;
      break;

    default:
      if (text.startsWith("/")) {
        reply = `Unknown command: ${cmd}\n\nType /help for all commands.`;
      } else {
        // Free-text message — route through natural language boss endpoint
        await sendMessage(chatId, "🧠 Hivemind is processing your request...");
        try {
          const bossRes = await fetch(`${APP_URL}/api/boss`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text, source: "telegram" }),
          });
          const bossData = await bossRes.json();
          reply = bossData.response || "I processed your request.";
        } catch {
          reply = "I had trouble processing that. Try a slash command like /help";
        }
      }
      break;
  }

  if (reply) {
    await sendMessage(chatId, reply);
  }
}

// ── Webhook endpoint ─────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const message = body?.message || body?.edited_message;
    if (!message?.text) {
      return NextResponse.json({ ok: true });
    }

    const text   = message.text as string;
    const chatId = message.chat?.id as number;

    // Handle command in background (don't block Telegram's 5s timeout)
    handleCommand(text, chatId).catch(console.error);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}

// ── GET: Webhook setup helper ────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const setup = searchParams.get("setup");

  if (setup === "1") {
    const webhookUrl = `${APP_URL}/api/telegram/webhook`;
    const res = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
    );
    const data = await res.json();
    return NextResponse.json({ webhook_set: data, url: webhookUrl });
  }

  // Check current webhook
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo`);
  const data = await res.json();
  return NextResponse.json(data);
}

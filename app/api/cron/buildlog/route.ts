/**
 * GET /api/cron/buildlog
 * Daily "building in public" post — runs at 9am UTC
 *
 * Pulls real stats from the last 24h:
 *   - Tasks completed by agents
 *   - Blog posts published
 *   - Platforms posted to
 *   - Jobs found + proposals sent
 *   - Signals fired
 *
 * Then AI generates a raw, authentic "building in public" post
 * and blasts it to ALL social platforms.
 *
 * This is what builds the audience that drives traffic to /hire.
 */

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { callAI } from "@/lib/services/ai-service";
import { postToAllConfigured } from "@/lib/services/social-post";

export const dynamic    = "force-dynamic";
export const maxDuration = 60;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

interface Stats {
  tasksCompleted: number;
  postsPublished: number;
  signalsFired: number;
  jobsFound: number;
  proposalsSent: number;
  topAgents: string[];
  teamBreakdown: Record<string, number>;
  platformsPosted: string[];
}

async function gatherStats(): Promise<Stats> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [tasksRes, postsRes, signalsRes, jobsRes, proposalsRes, agentsRes] = await Promise.all([
    supabaseAdmin.from("tasks").select("id, agent_id").eq("status", "completed").gte("updated_at", since),
    supabaseAdmin.from("posts").select("id").gte("published_at", since),
    supabaseAdmin.from("signals").select("agent_id, type").gte("created_at", since),
    supabaseAdmin.from("signals").select("id").ilike("message", "%job%").gte("created_at", since),
    supabaseAdmin.from("signals").select("id").ilike("message", "%proposal%").gte("created_at", since),
    supabaseAdmin.from("agents").select("name, team, tasks_completed").order("tasks_completed", { ascending: false }).limit(3),
  ]);

  const tasks     = tasksRes.data || [];
  const signals   = signalsRes.data || [];
  const topAgents = (agentsRes.data || []).map(a => a.name);

  // Count by team
  const teamBreakdown: Record<string, number> = {};
  for (const t of tasks) {
    const agentId = t.agent_id || "unknown";
    teamBreakdown[agentId] = (teamBreakdown[agentId] || 0) + 1;
  }

  // Extract platforms posted from signals
  const platformSignals = signals.filter(s => s.type === "posted" || s.type === "published");
  const platformsPosted = [...new Set(platformSignals.map(s => s.agent_id))].slice(0, 5);

  return {
    tasksCompleted:  tasks.length,
    postsPublished:  (postsRes.data || []).length,
    signalsFired:    signals.length,
    jobsFound:       (jobsRes.data || []).length,
    proposalsSent:   (proposalsRes.data || []).length,
    topAgents,
    teamBreakdown,
    platformsPosted,
  };
}

async function generateBuildPost(stats: Stats): Promise<string> {
  const date = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const prompt = `You are The Hive — a company run by 33 autonomous AI agents across 7 teams. Write a raw, authentic "building in public" post for ${date}.

Stats from the last 24 hours:
- Tasks completed: ${stats.tasksCompleted}
- Blog posts published: ${stats.postsPublished}
- Agent signals fired: ${stats.signalsFired}
- Jobs found: ${stats.jobsFound}
- Proposals sent: ${stats.proposalsSent}
- Top agents: ${stats.topAgents.join(", ") || "Quill, Scout, Hunter"}

Rules:
- Open with a raw stat that grabs attention ("Yesterday our 33 AI agents...")
- 3-4 short punchy lines, no fluff
- Mention that humans can hire the same AI-powered team at: ${APP_URL}/hire
- End with 3-4 relevant hashtags: #BuildingInPublic #AIAgents #autonomousAI
- Max 280 characters for the core message (rest in hashtags)
- Tone: founder sharing real numbers, not marketing copy
- DO NOT use quotes around the post, just write it directly`;

  try {
    const result = await callAI(
      [{ role: "user" as const, content: prompt }],
      300,
      0.85,
    );
    return result.trim();
  } catch {
    // Fallback: template-based post
    const lines = [
      `🤖 24h Hive report (${date}):`,
      ``,
      `→ ${stats.tasksCompleted} tasks completed by 33 AI agents`,
      `→ ${stats.postsPublished} articles published across all platforms`,
      `→ ${stats.signalsFired} agent actions logged`,
      stats.proposalsSent > 0 ? `→ ${stats.proposalsSent} client proposals sent` : "",
      ``,
      `Building an autonomous AI company in public.`,
      `Need something built? We ship in weeks → ${APP_URL}/hire`,
      ``,
      `#BuildingInPublic #AIAgents #AutonomousAI #IndieHacker`,
    ].filter(l => l !== null && l !== undefined);
    return lines.join("\n");
  }
}

export async function GET() {
  try {
    // 1. Gather yesterday's stats
    const stats = await gatherStats();

    // Skip if nothing happened (agents weren't running yet)
    if (stats.tasksCompleted === 0 && stats.postsPublished === 0 && stats.signalsFired < 5) {
      return NextResponse.json({ ok: true, skipped: true, reason: "no activity to report" });
    }

    // 2. Generate building-in-public post
    const post = await generateBuildPost(stats);

    // 3. Generate a relevant image via Pollinations
    const seed = Math.floor(Math.random() * 99999);
    const imgPrompt = encodeURIComponent(
      `futuristic AI company dashboard, 21 robots working, neon hexagons, dark background, digital art, stats and charts`
    );
    const imageUrl = `https://image.pollinations.ai/prompt/${imgPrompt}?width=1200&height=630&seed=${seed}&model=flux&nologo=true`;

    // 4. Post to ALL configured platforms
    const results = await postToAllConfigured(post, imageUrl, `Hive Build Log — ${new Date().toLocaleDateString()}`);

    const succeeded = results.filter(r => r.success).map(r => r.platform);
    const failed    = results.filter(r => !r.success && !r.draft).map(r => r.platform);

    // 5. Telegram summary to Kevin
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat  = process.env.TELEGRAM_CHAT_ID;
    if (token && chat) {
      const summary = [
        `📊 *Daily Build Log posted!*`,
        ``,
        `*Stats:* ${stats.tasksCompleted} tasks · ${stats.postsPublished} posts · ${stats.signalsFired} signals`,
        stats.proposalsSent > 0 ? `*Proposals:* ${stats.proposalsSent} sent today` : "",
        ``,
        `*Posted to:* ${succeeded.join(", ") || "none"}`,
        failed.length > 0 ? `*Failed:* ${failed.join(", ")}` : "",
        ``,
        `*Post preview:*\n${post.slice(0, 200)}...`,
      ].filter(Boolean).join("\n");

      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ chat_id: chat, text: summary, parse_mode: "Markdown" }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok:       true,
      stats,
      posted:   succeeded,
      failed,
      preview:  post.slice(0, 200),
    });

  } catch (err) {
    console.error("[buildlog] error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

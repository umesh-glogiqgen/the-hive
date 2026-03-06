/**
 * GET /api/cron/scripts
 * Generates daily content scripts for Instagram + YouTube.
 * Saves to agent_outputs table. Shows up in /today page immediately.
 * Runs every day at 9am UTC.
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendAlert } from "@/lib/services/social-post";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

// 7-day rotating topics for scripts (different from blog topics)
const SCRIPT_TOPICS = [
  "How we built an AI company with 40 agents and zero full-time staff",
  "The 3-minute pitch: what to say when a client asks 'so what do you do?'",
  "Day in the life of an AI-powered agency: what actually happens while you sleep",
  "5 signs your freelance competition is already using AI (and beating you)",
  "Why motion design is the highest-paying skill of 2026",
  "We automated our entire sales pipeline — here's what happened",
  "The truth about AI agencies: what they get right and what they fake",
];

function getTopic() {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return SCRIPT_TOPICS[dayOfYear % SCRIPT_TOPICS.length];
}

export async function GET() {
  const topic = getTopic();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const log: string[] = [`[CRON:scripts] Topic: "${topic}"`];

  try {
    // ── Dedup check ──────────────────────────────────────────────────────────
    const { data: existing } = await supabaseAdmin
      .from("agent_outputs")
      .select("id")
      .gte("created_at", today.toISOString())
      .in("output_type", ["instagram_script", "youtube_script"])
      .limit(1)
      .maybeSingle();

    if (existing) {
      log.push("Dedup: scripts already generated today — skipping");
      return NextResponse.json({ success: true, skipped: true, reason: "dedup" });
    }

    // ── 1. Instagram Script ──────────────────────────────────────────────────
    log.push("Generating Instagram script...");
    const instagramScript = await callAI([
      {
        role: "system",
        content: "You are Canvas, The Hive's Instagram content specialist. Write short, punchy, scroll-stopping Instagram captions and Reel scripts. Use line breaks for impact. First line = hook. End with CTA. No hashtag spam — max 5 relevant tags.",
      },
      {
        role: "user",
        content: `Write a complete Instagram post + Reel script about: "${topic}"

Format:
CAPTION (for the post):
[3-5 punchy lines, hook first, CTA at end, 3-5 hashtags]

REEL SCRIPT (30-60 seconds):
[Scene 1 - 0:00-0:05]: [hook line spoken]
[Scene 2 - 0:05-0:15]: [problem/tension]
[Scene 3 - 0:15-0:40]: [solution/reveal]
[Scene 4 - 0:40-0:55]: [social proof/result]
[Scene 5 - 0:55-1:00]: [CTA]

Keep it real, not corporate. Write like a founder, not a marketer.`,
      },
    ], 600, 0.85);

    // ── 2. YouTube Script ────────────────────────────────────────────────────
    log.push("Generating YouTube script...");
    const youtubeScript = await callAI([
      {
        role: "system",
        content: "You are Pixel, The Hive's video content director. Write YouTube video scripts optimized for retention. Every 30 seconds must have a new hook or reveal. Pattern interrupt every 90s. Strong thumbnail text suggestion at the top.",
      },
      {
        role: "user",
        content: `Write a complete YouTube video script (5-8 minutes) about: "${topic}"

Format:
THUMBNAIL TEXT: [max 6 words, bold claim]
TITLE: [SEO-optimized, 60 chars max, with keyword]
TAGS: [10 relevant tags]

---

[0:00-0:30] COLD OPEN (no intro — start mid-action, state the bold claim immediately)
[0:30-1:30] HOOK & PROMISE (why they should keep watching, what they'll learn)
[1:30-3:00] THE PROBLEM (agitate the problem, make them feel it)
[3:00-5:00] THE SOLUTION (how The Hive solves it, specific examples)
[5:00-7:00] PROOF (results, numbers, what happened)
[7:00-8:00] CTA (subscribe, link in bio, comment a word)

Write each section as actual spoken words, not bullet points.`,
      },
    ], 1000, 0.8);

    // ── 3. Save both to agent_outputs ────────────────────────────────────────
    log.push("Saving scripts to agent_outputs...");
    const { error: dbErr } = await supabaseAdmin.from("agent_outputs").insert([
      {
        agent_id: "canvas",
        output_type: "instagram_script",
        title: `Instagram: ${topic.slice(0, 80)}`,
        content: instagramScript,
        platform: "instagram",
        metadata: { topic, generated_at: new Date().toISOString() },
      },
      {
        agent_id: "pixel",
        output_type: "youtube_script",
        title: `YouTube: ${topic.slice(0, 80)}`,
        content: youtubeScript,
        platform: "youtube",
        metadata: { topic, generated_at: new Date().toISOString() },
      },
    ]);

    if (dbErr) {
      log.push(`DB warning: ${dbErr.message} — scripts generated but not saved`);
    } else {
      log.push("Scripts saved to agent_outputs");
    }

    // ── 4. Telegram alert ────────────────────────────────────────────────────
    const alert =
      `📱 <b>Daily Scripts Ready!</b>\n\n` +
      `<b>Topic:</b> ${topic}\n` +
      `<b>Instagram:</b> Caption + Reel script ✅\n` +
      `<b>YouTube:</b> Full script + thumbnail text ✅\n\n` +
      `View at: /today`;
    await sendAlert(alert).catch(() => {});

    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      topic,
      scripts: {
        instagram: instagramScript.slice(0, 200) + "...",
        youtube: youtubeScript.slice(0, 200) + "...",
      },
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:scripts] Failed:", msg);
    await sendAlert(`❌ <b>Scripts cron failed!</b>\nError: ${msg}`).catch(() => {});
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

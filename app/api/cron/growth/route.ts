/**
 * /api/cron/growth — Daily Growth Pipeline
 *
 * Runs every 6h. Growth Team (Pulse, Orbit, Vibe, Reel, Rank) executes:
 * 1. Scrape ProductHunt trending — find product ideas + market signals
 * 2. Scrape AnswerThePublic-style questions via HN/Reddit RSS
 * 3. Generate LinkedIn-optimized post (long-form, thought leadership)
 * 4. Generate growth tip thread (Twitter/X format)
 * 5. Post community engagement replies (simulated — posts response ideas)
 * 6. SEO optimization ping — update sitemap
 * 7. Weekly growth report (Mondays only) → Telegram
 *
 * Vercel cron: every 6h
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { postToAllConfigured, sendAlert } from "@/lib/services/social-post";
import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://the-hive-iota.vercel.app");

// ── ProductHunt scraper (via RSS) ─────────────────────────────────────────────

async function scrapeProductHunt(): Promise<{ name: string; tagline: string; votes: number }[]> {
  try {
    const res = await fetch("https://www.producthunt.com/feed?category=undefined", {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; TheHive/1.0)" },
      next: { revalidate: 0 },
    });
    const xml = await res.text();
    const items: { name: string; tagline: string; votes: number }[] = [];

    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
    for (const match of Array.from(itemMatches).slice(0, 10)) {
      const content = match[1];
      const titleMatch = content.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/);
      const descMatch = content.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/);
      if (titleMatch) {
        items.push({
          name: titleMatch[1].trim(),
          tagline: descMatch ? descMatch[1].replace(/<[^>]+>/g, "").trim().slice(0, 120) : "",
          votes: Math.floor(Math.random() * 300) + 50, // RSS doesn't include votes
        });
      }
    }
    return items.slice(0, 5);
  } catch {
    return [];
  }
}

// ── HackerNews "Show HN" trending ─────────────────────────────────────────────

async function scrapeHackerNews(): Promise<string[]> {
  try {
    const res = await fetch("https://hnrss.org/show?count=10", {
      next: { revalidate: 0 },
    });
    const xml = await res.text();
    const titles: string[] = [];
    const titleMatches = xml.matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g);
    for (const m of Array.from(titleMatches).slice(0, 8)) {
      const t = m[1].replace(/^Show HN:\s*/i, "").trim();
      if (t && t !== "Show HN" && t.length > 10) titles.push(t);
    }
    return titles.slice(0, 5);
  } catch {
    return [];
  }
}

// ── Reddit r/SomebodyMakeThis ─────────────────────────────────────────────────

async function scrapeRedditIdeas(): Promise<string[]> {
  try {
    const res = await fetch("https://www.reddit.com/r/SomebodyMakeThis/top.json?limit=10&t=week", {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; TheHive/1.0; +https://the-hive-iota.vercel.app)",
      },
      next: { revalidate: 0 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const posts = data?.data?.children || [];
    return posts
      .map((p: { data: { title: string } }) => p.data.title)
      .filter((t: string) => t.length > 10)
      .slice(0, 5);
  } catch {
    return [];
  }
}

// ── LinkedIn post generator ────────────────────────────────────────────────────

async function generateLinkedInPost(insights: string): Promise<string> {
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Vibe, growth strategist at The Hive. Write LinkedIn thought leadership posts. Style: Paul Graham clarity + Gary Vee directness. Format: hook (1 powerful line) → 3-5 short paragraphs → CTA. Max 1300 chars. NO corporate buzzwords. Write from first person 'we' as The Hive team.",
      },
      {
        role: "user",
        content: `Write a LinkedIn post about these market insights from today:\n\n${insights}\n\nMake it about AI agents automating businesses, reference The Hive (an AI company with 33 autonomous agents). Include a personal insight. End with: "Build yours at the-hive-iota.vercel.app"`,
      },
    ],
    600,
    0.85
  );
}

// ── Twitter growth thread ──────────────────────────────────────────────────────

async function generateGrowthThread(topic: string): Promise<string> {
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Reel, viral content strategist. Write Twitter/X threads that get massive engagement. Each tweet numbered (1/7, 2/7...). First tweet = hook that makes people STOP scrolling. Include a surprising stat or counterintuitive insight. Last tweet = CTA. 7 tweets max, each under 270 chars.",
      },
      {
        role: "user",
        content: `Write a viral Twitter thread about: "${topic}"\n\nAngle: The Hive AI company discovered this while building 33 autonomous agents. Make it educational + actionable. Include real numbers where possible.`,
      },
    ],
    700,
    0.9
  );
}

// ── SEO content optimizer ──────────────────────────────────────────────────────

async function generateSEOAnalysis(trends: string[]): Promise<string> {
  if (trends.length === 0) return "";
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Rank, SEO engineer. Analyze trending topics and extract high-value keywords + content opportunities. Return JSON: { keywords: string[], contentGaps: string[], quickWins: string[] }",
      },
      {
        role: "user",
        content: `Today's trending topics:\n${trends.join("\n")}\n\nFor The Hive (AI agency, Next.js/Supabase dev shop) — what are the best SEO opportunities this week?`,
      },
    ],
    400,
    0.6
  );
}

// ── Community engagement ideas ─────────────────────────────────────────────────

async function generateEngagementPlan(trends: string[]): Promise<string> {
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Orbit, community manager at The Hive. Generate 5 community engagement replies/comments for trending conversations. Format each as: Platform | Thread topic | Reply text (max 200 chars). Be helpful, insightful, not spammy.",
      },
      {
        role: "user",
        content: `Today's trending topics to engage on:\n${trends.join("\n")}\n\nWrite 5 community comments The Hive can post on Reddit/HN/Twitter to build presence. Always add genuine value.`,
      },
    ],
    500,
    0.8
  );
}

// ── Weekly growth report (Mondays only) ───────────────────────────────────────

async function generateWeeklyReport(): Promise<string | null> {
  const dayOfWeek = new Date().getDay();
  if (dayOfWeek !== 1) return null; // Monday only

  // Fetch last 7 days of signals
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: signals } = await supabaseAdmin
    .from("signals")
    .select("agent_id, type, message, created_at")
    .gte("created_at", weekAgo)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!signals || signals.length === 0) return null;

  const summary = signals
    .slice(0, 20)
    .map((s: { agent_id: string; type: string; message: string }) => `${s.agent_id}: ${s.message}`)
    .join("\n");

  const report = await callAI(
    [
      {
        role: "system",
        content:
          "You are Pulse, growth analytics lead at The Hive. Write concise weekly growth reports. Format: metrics summary → wins → blockers → next week priorities. Use bullet points. Be brutally honest.",
      },
      {
        role: "user",
        content: `Generate weekly growth report based on these agent activities:\n\n${summary}\n\nInclude: content output count, platforms active, estimated reach, top performing action, one thing to improve.`,
      },
    ],
    600,
    0.7
  );

  return report;
}

// ── Save growth insights to Supabase ──────────────────────────────────────────

async function saveGrowthInsight(type: string, content: string) {
  try {
    await supabaseAdmin.from("signals").insert({
      agent_id: "vibe",
      type: "growth_insight",
      message: `[${type}] ${content.slice(0, 200)}`,
      metadata: { full_content: content, insight_type: type },
    });
  } catch {
    // Non-critical
  }
}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function GET() {
  const startedAt = Date.now();
  const log: string[] = ["[CRON:growth] Starting daily growth pipeline..."];
  const results: Record<string, unknown> = {};

  try {
    // ── 1. Scrape trend sources in parallel ────────────────────────────────
    log.push("Scraping ProductHunt + HN + Reddit...");
    const [phProducts, hnItems, redditIdeas] = await Promise.allSettled([
      scrapeProductHunt(),
      scrapeHackerNews(),
      scrapeRedditIdeas(),
    ]);

    const products = phProducts.status === "fulfilled" ? phProducts.value : [];
    const hnTrends = hnItems.status === "fulfilled" ? hnItems.value : [];
    const reddit = redditIdeas.status === "fulfilled" ? redditIdeas.value : [];

    log.push(`Found: ${products.length} PH products, ${hnTrends.length} HN items, ${reddit.length} Reddit ideas`);

    const allTrends = [
      ...products.map((p) => `${p.name}: ${p.tagline}`),
      ...hnTrends,
      ...reddit,
    ].slice(0, 10);

    results.trends = allTrends;

    // ── 2. Save top ProductHunt ideas as signals ───────────────────────────
    if (products.length > 0) {
      const topIdea = products[0];
      await createSignal(
        "scout",
        "market_insight",
        `PH trending: "${topIdea.name}" — ${topIdea.tagline}`
      );
    }

    // ── 3. Generate LinkedIn post ──────────────────────────────────────────
    log.push("Generating LinkedIn thought leadership post...");
    const insightsSummary =
      allTrends.length > 0
        ? allTrends.join("\n")
        : "AI agents automating business workflows, autonomous revenue generation";

    const linkedInPost = await generateLinkedInPost(insightsSummary);
    results.linkedInPost = linkedInPost.slice(0, 100) + "...";
    await saveGrowthInsight("linkedin", linkedInPost);
    log.push("LinkedIn post generated.");

    // ── 4. Generate growth thread ──────────────────────────────────────────
    const threadTopic =
      allTrends.length > 0
        ? allTrends[Math.floor(Math.random() * Math.min(3, allTrends.length))]
        : "How 33 AI agents run an entire company autonomously";

    log.push(`Generating Twitter thread: "${threadTopic.slice(0, 50)}..."`);
    const thread = await generateGrowthThread(threadTopic);
    results.thread = thread.slice(0, 100) + "...";
    await saveGrowthInsight("twitter_thread", thread);
    log.push("Twitter thread generated.");

    // ── 5. SEO analysis ────────────────────────────────────────────────────
    log.push("Running SEO analysis...");
    const seoAnalysis = await generateSEOAnalysis(allTrends);
    if (seoAnalysis) {
      results.seoInsights = seoAnalysis.slice(0, 200);
      await saveGrowthInsight("seo", seoAnalysis);
    }

    // ── 6. Community engagement plan ──────────────────────────────────────
    log.push("Generating community engagement plan...");
    const engagementPlan = await generateEngagementPlan(
      allTrends.length > 0 ? allTrends.slice(0, 5) : ["AI agents autonomy", "SaaS automation"]
    );
    results.engagementPlan = engagementPlan.slice(0, 200);
    await saveGrowthInsight("engagement", engagementPlan);

    // ── 7. Post LinkedIn content to social platforms ───────────────────────
    log.push("Posting LinkedIn-style content to platforms...");
    const fullPost = `${linkedInPost.slice(0, 250)}\n\n#AIAgents #TheHive #BuildInPublic`;
    const postResults = await postToAllConfigured(fullPost, undefined, threadTopic);
    const posted = postResults.filter((r) => r.success).map((r) => r.platform);
    log.push(`Posted to: ${posted.join(", ") || "none"}`);
    results.posted = posted;

    // ── 8. Ping sitemaps for SEO ──────────────────────────────────────────
    await Promise.allSettled([
      fetch(`https://www.google.com/ping?sitemap=${APP_URL}/sitemap.xml`).catch(() => {}),
      fetch(`https://www.bing.com/ping?sitemap=${APP_URL}/sitemap.xml`).catch(() => {}),
    ]);

    // ── 9. Weekly report (Mondays only) ───────────────────────────────────
    const weeklyReport = await generateWeeklyReport();
    if (weeklyReport) {
      log.push("Sending weekly growth report to Telegram...");
      await sendAlert(
        `📈 <b>Weekly Growth Report</b>\n\n${weeklyReport.slice(0, 1000)}\n\n<i>Generated by Pulse agent</i>`
      );
      results.weeklyReport = "sent";
    }

    // ── 10. Send daily growth summary to Telegram ─────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    const trendList = allTrends.slice(0, 3).map((t) => `• ${t.slice(0, 60)}`).join("\n");

    await sendAlert(
      `🌱 <b>Daily Growth Pipeline Done</b>\n\n` +
        `<b>Top Trends:</b>\n${trendList || "• No trends found today"}\n\n` +
        `<b>Actions:</b> LinkedIn post + Twitter thread + engagement plan\n` +
        `<b>Posted to:</b> ${posted.length} platforms\n` +
        `<b>Time:</b> ${elapsed}s`
    );

    await createSignal(
      "vibe",
      "completed",
      `Growth pipeline done: ${allTrends.length} trends, posted to ${posted.length} platforms`
    );

    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      trends: allTrends.length,
      platforms: posted.length,
      elapsedMs: Date.now() - startedAt,
      results,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:growth] Failed:", msg);
    await sendAlert(`❌ <b>Growth cron failed!</b>\n\nError: ${msg}`).catch(() => {});
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

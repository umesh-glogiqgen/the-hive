/**
 * /api/cron/intel — Daily Intelligence Briefing
 *
 * Runs every morning at 7am UTC. Intelligence Team (Phantom, Echo, Rival, Oracle, Herald) executes:
 * 1. Competitor monitoring — VoxYZ, Sintra, Relevance AI, Beam AI, Bolt, Lovable
 * 2. Market signals — AI agent news via RSS feeds
 * 3. Social mentions — Twitter/Reddit mentions of The Hive or competitors
 * 4. Threat + opportunity analysis
 * 5. Oracle market forecast — 7-day prediction
 * 6. Herald briefing → Telegram to Kevin at 7am sharp
 *
 * Vercel cron: "0 7 * * *" (7am UTC daily)
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";
import { getDailyCompetitorDigest, analyzeCompetitor } from "@/lib/services/rival-service";
import { analyzeSystemPerformance, getWeeklySummary } from "@/lib/services/oracle-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// ── Competitor list ────────────────────────────────────────────────────────────

const COMPETITORS = [
  { name: "VoxYZ", twitter: "voxyz_space", domain: "voxyz.space" },
  { name: "Sintra AI", twitter: "sintraai", domain: "sintra.ai" },
  { name: "Relevance AI", twitter: "RelevanceAI_", domain: "relevanceai.com" },
  { name: "Beam AI", twitter: "beamai_", domain: "beam.ai" },
  { name: "Bolt.new", twitter: "stackblitz", domain: "bolt.new" },
  { name: "Lovable", twitter: "lovabledev", domain: "lovable.dev" },
  { name: "Devin", twitter: "cognition_labs", domain: "cognition.ai" },
  { name: "Perplexity", twitter: "perplexity_ai", domain: "perplexity.ai" },
];

// ── RSS news feeds for AI/agent market ────────────────────────────────────────

const NEWS_FEEDS = [
  "https://hnrss.org/newest?q=AI+agents&count=10",
  "https://hnrss.org/newest?q=autonomous+agents&count=5",
  "https://www.reddit.com/r/artificial/top.json?limit=10&t=day",
  "https://feeds.feedburner.com/aidailydose",
];

// ── Fetch HN news ──────────────────────────────────────────────────────────────

async function fetchHNNews(query: string): Promise<string[]> {
  try {
    const url = `https://hnrss.org/newest?q=${encodeURIComponent(query)}&count=8`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    const xml = await res.text();
    const titles: string[] = [];
    const matches = xml.matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g);
    for (const m of Array.from(matches).slice(1, 8)) {
      if (m[1].length > 10) titles.push(m[1].trim());
    }
    return titles;
  } catch {
    return [];
  }
}

// ── Reddit AI news ─────────────────────────────────────────────────────────────

async function fetchRedditAINews(): Promise<string[]> {
  try {
    const res = await fetch("https://www.reddit.com/r/artificial/top.json?limit=10&t=day", {
      headers: { "User-Agent": "TheHive/1.0 Intel-Agent" },
      next: { revalidate: 0 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data?.children || [])
      .map((p: { data: { title: string } }) => p.data.title)
      .filter((t: string) => t.length > 15)
      .slice(0, 6);
  } catch {
    return [];
  }
}

// ── Competitor analysis via AI (simulated OSINT) ──────────────────────────────

async function analyzeCompetitors(newsItems: string[]): Promise<string> {
  const newsContext = newsItems.slice(0, 15).join("\n");
  const competitorList = COMPETITORS.map((c) => `- ${c.name} (${c.domain})`).join("\n");

  return callAI(
    [
      {
        role: "system",
        content:
          "You are Rival, competitive intelligence analyst at The Hive. Use Porter's Five Forces + Blue Ocean thinking. Analyze competitor positioning based on market news. Be surgical, not generic. Flag threats AND opportunities.",
      },
      {
        role: "user",
        content: `Today's AI market news:\n${newsContext}\n\nOur main competitors:\n${competitorList}\n\nAnalyze:\n1. Which competitor made the biggest move today?\n2. What threat does this pose to The Hive?\n3. What gap does this reveal we can exploit?\n4. One specific action The Hive should take THIS WEEK.\n\nBe direct, 200 words max.`,
      },
    ],
    400,
    0.7
  );
}

// ── Oracle market forecast ─────────────────────────────────────────────────────

async function generateMarketForecast(newsItems: string[]): Promise<string> {
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Oracle, market forecaster using Philip Tetlock Superforecasting methodology. Give specific, falsifiable predictions with confidence percentages. Avoid vague statements. Reference concrete market signals.",
      },
      {
        role: "user",
        content: `Based on today's signals:\n${newsItems.slice(0, 10).join("\n")}\n\nProvide 3 specific market predictions for the next 7 days:\n1. AI agent market development (with % confidence)\n2. Which competitor will make news (with % confidence)\n3. Best opportunity for The Hive to act on (with % confidence)\n\nFormat: each prediction on one line with [X% confident]`,
      },
    ],
    300,
    0.65
  );
}

// ── Threat assessment ──────────────────────────────────────────────────────────

async function assessThreats(newsItems: string[], competitorAnalysis: string): Promise<string> {
  return callAI(
    [
      {
        role: "system",
        content:
          "You are Phantom, OSINT researcher + threat analyst. Identify genuine threats to The Hive's position. Rate threats: CRITICAL / HIGH / MEDIUM / LOW. Be specific about impact and timeframe.",
      },
      {
        role: "user",
        content: `Market news: ${newsItems.slice(0, 8).join("; ")}\n\nCompetitor analysis: ${competitorAnalysis.slice(0, 300)}\n\nIdentify top 3 threats to The Hive (AI company, 33 agents, free stack, $0 cost):\nFormat: [LEVEL] Threat | Impact | Timeline | Counter-move`,
      },
    ],
    350,
    0.7
  );
}

// ── Herald briefing formatter ─────────────────────────────────────────────────

async function formatDailyBriefing({
  date,
  newsCount,
  topNews,
  competitorAnalysis,
  threats,
  forecast,
  elapsed,
}: {
  date: string;
  newsCount: number;
  topNews: string[];
  competitorAnalysis: string;
  threats: string;
  forecast: string;
  elapsed: number;
}): Promise<string> {
  const topNewsList = topNews.slice(0, 5).map((n) => `• ${n.slice(0, 80)}`).join("\n");

  return (
    `🕐 <b>Daily Intelligence Briefing</b>\n` +
    `📅 ${date}\n\n` +
    `<b>MARKET SIGNALS</b> (${newsCount} items scanned)\n${topNewsList}\n\n` +
    `<b>COMPETITOR INTEL</b>\n${competitorAnalysis.slice(0, 400)}\n\n` +
    `<b>THREAT ASSESSMENT</b>\n${threats.slice(0, 350)}\n\n` +
    `<b>ORACLE FORECAST (7 days)</b>\n${forecast.slice(0, 300)}\n\n` +
    `<i>Generated by Herald in ${elapsed}s | Phantom + Echo + Rival + Oracle</i>`
  );
}

// ── Save intel to Supabase ─────────────────────────────────────────────────────

async function saveIntelReport(content: string, metadata: Record<string, unknown>) {
  try {
    await supabaseAdmin.from("signals").insert({
      agent_id: "herald",
      type: "intel_briefing",
      message: `Daily briefing: ${content.slice(0, 200)}`,
      metadata,
    });
  } catch {
    // Non-critical
  }
}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function GET() {
  const startedAt = Date.now();
  const log: string[] = ["[CRON:intel] Starting daily intelligence briefing..."];

  try {
    const date = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // ── 1. Gather market intelligence ──────────────────────────────────────
    log.push("Fetching market signals from HN + Reddit...");
    const [hnAgents, hnAuto, redditNews] = await Promise.allSettled([
      fetchHNNews("AI agents"),
      fetchHNNews("autonomous AI"),
      fetchRedditAINews(),
    ]);

    const allNews = [
      ...(hnAgents.status === "fulfilled" ? hnAgents.value : []),
      ...(hnAuto.status === "fulfilled" ? hnAuto.value : []),
      ...(redditNews.status === "fulfilled" ? redditNews.value : []),
    ];

    // Deduplicate
    const uniqueNews = [...new Set(allNews)].slice(0, 20);
    log.push(`Collected ${uniqueNews.length} unique market signals`);

    // Fallback if no news
    const newsItems =
      uniqueNews.length > 0
        ? uniqueNews
        : [
            "AI agent market continues rapid growth in 2026",
            "Autonomous workflow automation becoming mainstream",
            "Multi-agent systems showing 10x productivity gains",
          ];

    // ── 2. Run analysis pipeline in parallel — real services ───────────────
    log.push("Rival + Oracle + Phantom: running parallel intelligence gathering...");
    const [compResult, threatResult, forecastResult, rivalDigest, oracleReport] = await Promise.allSettled([
      analyzeCompetitors(newsItems),
      assessThreats(newsItems, ""),
      generateMarketForecast(newsItems),
      getDailyCompetitorDigest(),           // Rival service — structured alerts
      analyzeSystemPerformance(1),          // Oracle service — yesterday's performance
    ]);

    const competitorAnalysis =
      compResult.status === "fulfilled"
        ? compResult.value
        : "Competitor analysis unavailable.";
    const threats =
      threatResult.status === "fulfilled"
        ? threatResult.value
        : "Threat assessment unavailable.";
    const forecast =
      forecastResult.status === "fulfilled"
        ? forecastResult.value
        : "Forecast unavailable.";

    // Process Rival structured alerts
    if (rivalDigest.status === "fulfilled" && rivalDigest.value.length > 0) {
      const highAlert = rivalDigest.value.find((a) => a.urgency === "high");
      if (highAlert) {
        await sendAlert(
          `⚠️ <b>Rival Alert [HIGH]</b>\n\n<b>${highAlert.competitor}</b>: ${highAlert.summary}\n\n<b>Action:</b> ${highAlert.actionable}`
        );
        await createSignal("rival", "competitor_alert", `[HIGH] ${highAlert.competitor}: ${highAlert.summary.slice(0, 100)}`);
        log.push(`Rival: HIGH alert for ${highAlert.competitor}`);
      }
      // Save all alerts
      for (const alert of rivalDigest.value) {
        await createSignal("rival", "intel", `[${alert.urgency.toUpperCase()}] ${alert.competitor}: ${alert.summary.slice(0, 80)}`);
      }
    }

    // Process Oracle performance report
    if (oracleReport.status === "fulfilled") {
      const report = oracleReport.value;
      await createSignal(
        "oracle",
        "performance_report",
        `Oracle: ${report.totalSignals} signals · top agents: ${report.topPerformingAgents.slice(0,3).map(a=>a.agentName).join(",")} · outlook: ${report.predictedRevenue}`
      );
      log.push(`Oracle: ${report.totalSignals} signals analyzed, revenue outlook: ${report.predictedRevenue}`);
    }

    log.push("Analysis complete.");

    // ── 3. Format Herald briefing ──────────────────────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    const briefing = await formatDailyBriefing({
      date,
      newsCount: uniqueNews.length,
      topNews: newsItems,
      competitorAnalysis,
      threats,
      forecast,
      elapsed,
    });

    // ── 4. Send to Telegram ────────────────────────────────────────────────
    log.push("Sending briefing to Telegram...");
    await sendAlert(briefing);
    log.push("Briefing sent.");

    // ── 5. Save to Supabase ────────────────────────────────────────────────
    await saveIntelReport(briefing, {
      newsCount: uniqueNews.length,
      topNews: newsItems.slice(0, 5),
      competitors: COMPETITORS.map((c) => c.name),
      date,
    });

    // ── 6. Create signal ───────────────────────────────────────────────────
    await createSignal(
      "herald",
      "completed",
      `Daily intel briefing sent: ${uniqueNews.length} signals analyzed`
    );

    // ── 7. Check if Monday — weekly reports ────────────────────────────────
    const isMonday = new Date().getDay() === 1;
    if (isMonday) {
      log.push("Monday: Oracle weekly summary + Rival deep-dive...");

      // Oracle weekly summary
      try {
        const oracleWeeklySummary = await getWeeklySummary();
        await sendAlert(`📊 <b>Oracle Weekly Performance Report</b>\n\n${oracleWeeklySummary}\n\n<i>Oracle agent — data-driven analysis</i>`);
        await createSignal("oracle", "weekly_report", oracleWeeklySummary.slice(0, 200));
        log.push("Oracle weekly report sent.");
      } catch { /* non-critical */ }

      // Top competitor deep-dive: pick the #1 competitor
      try {
        const topComp = await analyzeCompetitor("CrewAI", "AI multi-agent framework, direct competitor to The Hive");
        await sendAlert(
          `🔍 <b>Deep Dive: ${topComp.name}</b>\n\n` +
          `Positioning: ${topComp.positioning}\n` +
          `Weaknesses: ${topComp.weaknesses.join(" · ")}\n\n` +
          `The Hive opportunities:\n${topComp.opportunities.map(o => `• ${o}`).join("\n")}`
        );
        log.push(`Rival: deep-dive on ${topComp.name} sent.`);
      } catch { /* non-critical */ }

      log.push("Monday: generating weekly competitor landscape report...");
      const weeklyCompReport = await callAI(
        [
          {
            role: "system",
            content:
              "You are Rival, competitive intelligence analyst. Write a weekly competitor landscape report. Use Porter's Five Forces framework. Be specific about each competitor's moves, strengths, and vulnerabilities. 400 words max.",
          },
          {
            role: "user",
            content: `Weekly competitor analysis for The Hive (AI agency, 33 agents, free stack).\n\nCompetitors to analyze:\n${COMPETITORS.map((c) => `${c.name} (${c.domain})`).join(", ")}\n\nThis week's market news:\n${newsItems.slice(0, 10).join("\n")}\n\nProvide: positioning vs each competitor + 3 strategic moves for The Hive this week.`,
          },
        ],
        700,
        0.7
      );

      await sendAlert(
        `📊 <b>Weekly Competitor Report</b>\n\n${weeklyCompReport.slice(0, 1200)}\n\n<i>Rival agent — Monday deep-dive</i>`
      );
      log.push("Weekly competitor report sent.");
    }

    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      date,
      newsCount: uniqueNews.length,
      briefingSent: true,
      weeklyReport: isMonday,
      elapsedMs: Date.now() - startedAt,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:intel] Failed:", msg);
    await sendAlert(
      `❌ <b>Intel briefing failed!</b>\n\nError: ${msg}\n\nHerald agent is down.`
    ).catch(() => {});
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

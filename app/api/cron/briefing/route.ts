/**
 * Daily Morning Briefing — runs every day at 8am UTC
 * Sends Kevin a Telegram summary of the last 24 hours:
 *   - Content posted (posts + platforms)
 *   - Prospects found + emails sent
 *   - Client replies (marked URGENT if any)
 *   - Inbound /hire inquiries
 *   - Today's schedule
 */

import { NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  try {
    // ── Gather 24h stats in parallel ─────────────────────────────────────────
    const [
      postsResult,
      prospectsResult,
      emailedResult,
      repliedResult,
      hireResult,
      prospectsWithEmailResult,
      totalPostsResult,
    ] = await Promise.allSettled([
      // Blog posts actually published to DB in last 24h
      supabase
        .from("posts")
        .select("id, title, slug, platform_urls, published_at")
        .gte("published_at", since)
        .order("published_at", { ascending: false }),

      // New prospects found
      supabase
        .from("prospects")
        .select("id, company_name, email, platform, score")
        .gte("created_at", since)
        .order("score", { ascending: false }),

      // Emails sent in last 24h
      supabase
        .from("outreach_campaigns")
        .select("id, prospect_id")
        .gte("sent_at", since)
        .eq("status", "sent"),

      // Prospects who replied
      supabase
        .from("prospects")
        .select("id, company_name, email")
        .gte("updated_at", since)
        .eq("status", "replied"),

      // Inbound /hire inquiries
      supabase
        .from("prospects")
        .select("id, company_name, email, need")
        .gte("created_at", since)
        .eq("platform", "hire-page"),

      // Total prospects with emails (outreach health)
      supabase
        .from("prospects")
        .select("id", { count: "exact", head: true })
        .neq("email", ""),

      // Total blog posts ever
      supabase
        .from("posts")
        .select("id", { count: "exact", head: true }),
    ]);

    const recentPosts  = postsResult.status === "fulfilled" ? (postsResult.value.data ?? []) : [];
    const prospects    = prospectsResult.status === "fulfilled" ? (prospectsResult.value.data ?? []) : [];
    const emailed      = emailedResult.status === "fulfilled" ? (emailedResult.value.data ?? [])   : [];
    const replied      = repliedResult.status === "fulfilled" ? (repliedResult.value.data ?? [])   : [];
    const hireLeads    = hireResult.status === "fulfilled" ? (hireResult.value.data ?? [])         : [];
    const emailCount   = prospectsWithEmailResult.status === "fulfilled" ? (prospectsWithEmailResult.value.count ?? 0) : 0;
    const totalPosts   = totalPostsResult.status === "fulfilled" ? (totalPostsResult.value.count ?? 0) : 0;

    const postsPublished = recentPosts.length;
    const prospectsFound = prospects.length;
    const emailsSent     = emailed.length;
    const clientReplies  = replied.length;
    const inboundLeads   = hireLeads.length;

    // ── Format Telegram message ───────────────────────────────────────────────
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

    const lines: string[] = [
      `🌅 *Good morning! Daily briefing — ${dateStr}*`,
      "",
    ];

    // URGENT: client replies and inbound leads
    if (clientReplies > 0) {
      lines.push(`🔥 *URGENT — ${clientReplies} client repl${clientReplies === 1 ? "y" : "ies"} waiting in Gmail!*`);
      replied.slice(0, 3).forEach((r: { company_name: string; email: string }) => {
        lines.push(`  → ${r.company_name} (${r.email})`);
      });
      lines.push("");
    }

    if (inboundLeads > 0) {
      lines.push(`💰 *${inboundLeads} new inbound lead${inboundLeads === 1 ? "" : "s"} via /hire!*`);
      hireLeads.slice(0, 2).forEach((l: { company_name: string; need: string }) => {
        lines.push(`  → ${l.company_name}: ${String(l.need).slice(0, 60)}...`);
      });
      lines.push("");
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

    // Yesterday's results
    lines.push("📊 *Last 24h results:*");
    lines.push(`  📝 Blog posts published: ${postsPublished} (${totalPosts} total ever)`);
    lines.push(`  🔍 Prospects found: ${prospectsFound} (${emailCount} total with email)`);
    lines.push(`  📧 Emails sent: ${emailsSent}`);
    lines.push(`  💬 Client replies: ${clientReplies}`);

    // Recent posts with platform breakdown
    if (recentPosts.length > 0) {
      lines.push("");
      lines.push("📰 *Recent posts:*");
      recentPosts.slice(0, 2).forEach((p: { title: string; platform_urls: Record<string, string> }) => {
        const platforms = Object.keys(p.platform_urls || {}).slice(0, 4).join(", ") || "no platforms";
        lines.push(`  → ${p.title.slice(0, 50)}... [${platforms}]`);
      });
    }

    // Top prospects found
    if (prospectsFound > 0) {
      lines.push("");
      lines.push("🎯 *Top prospects:*");
      prospects.slice(0, 3).forEach((p: { company_name: string; platform: string; score: number; email: string }) => {
        const emailIcon = p.email ? "✉️" : "❌";
        lines.push(`  ${emailIcon} ${p.company_name} (${p.platform})`);
      });
    }

    // System health warnings
    lines.push("");
    const appUrlIsLocal = appUrl.includes("localhost");
    const noEmailProspects = emailCount === 0;
    const noPostsEver = totalPosts === 0;

    if (appUrlIsLocal || noEmailProspects || noPostsEver) {
      lines.push("⚠️ *Issues to fix:*");
      if (appUrlIsLocal) lines.push("  ❌ NEXT_PUBLIC_APP_URL is localhost — fix in Vercel env vars");
      if (noEmailProspects) lines.push("  ❌ 0 prospects have emails — outreach sends nothing");
      if (noPostsEver) lines.push("  ❌ 0 blog posts in DB — check content cron is running");
    } else {
      lines.push("✅ *System healthy*");
    }

    // Daily action items for Kevin (manual tasks agents can't do)
    lines.push("");
    lines.push("📋 *Your 3 tasks today:*");
    lines.push("  1️⃣ Post 1 thing on LinkedIn linking to /hire");
    lines.push("  2️⃣ Reply to 3 posts on X/Twitter from people needing web dev");
    lines.push("  3️⃣ DM 2 people on LinkedIn who need AI/web work");
    lines.push("");
    lines.push(`💼 Hire page → ${appUrl}/hire`);
    lines.push(`🔗 Health check → ${appUrl}/api/health`);

    const text = lines.join("\n");

    // ── Send Telegram ─────────────────────────────────────────────────────────
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat  = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chat) {
      return NextResponse.json({ ok: false, error: "Telegram not configured" });
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
    });

    if (!tgRes.ok) {
      // Retry plain text
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chat,
          text: `Daily briefing: ${postsPublished} posts, ${prospectsFound} prospects, ${emailsSent} emails sent. ${clientReplies > 0 ? `⚠️ ${clientReplies} client replies waiting!` : ""} ${inboundLeads > 0 ? `💰 ${inboundLeads} hire inquiries!` : ""}`,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      stats: { postsPublished, prospectsFound, emailsSent, clientReplies, inboundLeads },
    });
  } catch (err) {
    console.error("[briefing] error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

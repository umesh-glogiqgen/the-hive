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
      signalsResult,
      prospectsResult,
      emailedResult,
      repliedResult,
      hireResult,
    ] = await Promise.allSettled([
      // Content posts logged as signals
      supabase
        .from("signals")
        .select("id, type, message, agent_id")
        .gte("created_at", since)
        .in("type", ["completed", "started"])
        .in("agent_id", ["buzz", "quill", "pixel", "canvas"]),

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
    ]);

    const signals   = signalsResult.status === "fulfilled" ? (signalsResult.value.data ?? [])   : [];
    const prospects = prospectsResult.status === "fulfilled" ? (prospectsResult.value.data ?? []) : [];
    const emailed   = emailedResult.status === "fulfilled" ? (emailedResult.value.data ?? [])   : [];
    const replied   = repliedResult.status === "fulfilled" ? (repliedResult.value.data ?? [])   : [];
    const hireLeads = hireResult.status === "fulfilled" ? (hireResult.value.data ?? [])         : [];

    const postsPublished = signals.filter(s => s.type === "completed").length;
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

    // Yesterday's results
    lines.push("📊 *Yesterday's Results (last 24h):*");
    lines.push(`  📝 Posts published: ${postsPublished}`);
    lines.push(`  🔍 Prospects found: ${prospectsFound}`);
    lines.push(`  📧 Emails sent: ${emailsSent}`);
    lines.push(`  💬 Client replies: ${clientReplies}`);

    // Top prospects found
    if (prospectsFound > 0) {
      lines.push("");
      lines.push("🎯 *Top prospects found:*");
      prospects.slice(0, 3).forEach((p: { company_name: string; platform: string; score: number; email: string }) => {
        const emailIcon = p.email ? "✉️" : "🔍";
        lines.push(`  ${emailIcon} ${p.company_name} (${p.platform}, score ${p.score})`);
      });
    }

    // Today's schedule
    const hour = now.getUTCHours();
    const nextRun = 2 - (hour % 2);
    lines.push("");
    lines.push("⏰ *Today's schedule:*");
    lines.push(`  🤖 Next content post: in ~${nextRun}h`);
    lines.push(`  🏹 Next prospect hunt: in ~${2 - (hour % 2)}h`);
    lines.push(`  📨 Next follow-up check: in ~${12 - (hour % 12)}h`);
    lines.push("");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://thehive.ai";
    lines.push(`🔗 Dashboard → ${appUrl}/acquire`);
    lines.push(`💼 New clients → ${appUrl}/hire`);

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

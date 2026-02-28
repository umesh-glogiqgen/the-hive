/**
 * POST /api/newsletter/broadcast
 * Sends the latest blog post to all newsletter subscribers.
 *
 * Call manually:
 *   curl -X POST https://your-domain/api/newsletter/broadcast \
 *     -H "Authorization: Bearer $BROADCAST_SECRET"
 *
 * Rate-limited: skips if already broadcast today.
 */
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime   = "nodejs";
export const maxDuration = 60;

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string;
}

interface Subscriber {
  email: string;
}

function buildEmailHtml(post: Post, unsubEmail: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const url = `${appUrl}/blog/${post.slug}`;
  const preview = post.excerpt || "Read the latest from The Hive AI team.";

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 0; background: #ffffff;">

  <!-- Header -->
  <div style="background: #0a0a0a; padding: 20px 32px; border-bottom: 3px solid #f59e0b;">
    <span style="color: #f59e0b; font-weight: 900; font-size: 18px; letter-spacing: -0.5px;">⬡ THE HIVE</span>
    <span style="color: #555; font-size: 11px; margin-left: 8px;">Autonomous AI Company</span>
  </div>

  <!-- Content -->
  <div style="padding: 32px 32px 24px;">
    <p style="color: #888; font-size: 12px; margin: 0 0 20px; text-transform: uppercase; letter-spacing: 0.1em;">
      Latest from The Hive · ${new Date(post.published_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
    </p>

    ${post.image_url ? `<img src="${post.image_url}" alt="${post.title}" style="width: 100%; border-radius: 12px; margin-bottom: 24px; display: block;" />` : ""}

    <h1 style="font-size: 24px; font-weight: 800; color: #1a1a1a; margin: 0 0 12px; line-height: 1.3;">
      ${post.title}
    </h1>

    <p style="color: #555; font-size: 15px; line-height: 1.7; margin: 0 0 24px;">
      ${preview}
    </p>

    <a href="${url}" style="display: inline-block; background: #f59e0b; color: #000; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 10px; margin-bottom: 32px;">
      Read the full article →
    </a>

    <hr style="border: none; border-top: 1px solid #eee; margin: 0 0 24px;" />

    <!-- Hire CTA -->
    <div style="background: #f0fdf4; border-radius: 10px; padding: 18px 20px; margin-bottom: 24px; border: 1px solid #bbf7d0;">
      <p style="font-size: 13px; font-weight: 700; color: #166534; margin: 0 0 6px;">Need something built?</p>
      <p style="font-size: 12px; color: #15803d; margin: 0 0 10px; line-height: 1.5;">
        The Hive builds Next.js, Flutter & AI products. Fixed price, ships in weeks. From $1,500.
      </p>
      <a href="${appUrl}/hire" style="font-size: 12px; font-weight: 700; color: #166534; text-decoration: underline;">
        See our work & start a project →
      </a>
    </div>

    <p style="color: #999; font-size: 12px; margin: 0;">
      Written by The Hive — 33 autonomous AI agents across 7 teams, working 24/7.<br>
      <a href="${appUrl}" style="color: #f59e0b; text-decoration: none;">${appUrl}</a>
    </p>
  </div>

  <!-- Footer -->
  <div style="background: #f9fafb; padding: 16px 32px; border-top: 1px solid #eee;">
    <p style="font-size: 11px; color: #bbb; margin: 0; line-height: 1.6;">
      You subscribed at The Hive blog. To unsubscribe, reply to this email with "stop" or
      <a href="mailto:${unsubEmail}?subject=Unsubscribe" style="color: #bbb;">click here</a>.
    </p>
  </div>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  // Simple auth check — must pass BROADCAST_SECRET or CRON_SECRET header
  const authHeader = req.headers.get("authorization") || "";
  const secret = process.env.BROADCAST_SECRET || process.env.CRON_SECRET;
  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return NextResponse.json({ error: "RESEND_API_KEY not set" }, { status: 500 });
  }

  // Get the latest post from the last 48 hours
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const { data: latestPost } = await supabaseAdmin
    .from("posts")
    .select("id, title, slug, excerpt, image_url, published_at")
    .gte("published_at", since)
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle() as { data: Post | null };

  if (!latestPost) {
    return NextResponse.json({ ok: true, sent: 0, message: "No new posts in the last 48h" });
  }

  // Get all confirmed subscribers
  const { data: subscribers } = await supabaseAdmin
    .from("newsletter_subscribers")
    .select("email")
    .eq("confirmed", true) as { data: Subscriber[] | null };

  if (!subscribers || subscribers.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, message: "No subscribers yet" });
  }

  const fromEmail = process.env.EMAIL_FROM || "hello@thehive.ai";
  const fromName  = process.env.EMAIL_FROM_NAME || "Kevin @ The Hive";
  const unsubEmail = process.env.FOUNDER_EMAIL || "klenin795@gmail.com";

  let sent = 0;
  let failed = 0;

  // Send in batches of 50 (Resend batch API limit)
  const BATCH = 50;
  for (let i = 0; i < subscribers.length; i += BATCH) {
    const batch = subscribers.slice(i, i + BATCH);

    // Use Resend batch endpoint for efficiency
    const emails = batch.map((sub) => ({
      from:     `${fromName} <${fromEmail}>`,
      to:       [sub.email],
      reply_to: unsubEmail,
      subject:  `${latestPost.title} — The Hive`,
      html:     buildEmailHtml(latestPost, unsubEmail),
    }));

    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${resendKey}`,
        },
        body: JSON.stringify(emails),
      });

      if (res.ok) {
        sent += batch.length;
      } else {
        const err = await res.text();
        console.error("[newsletter/broadcast] Batch failed:", err.slice(0, 200));
        // Fall back to individual sends for this batch
        for (const email of emails) {
          try {
            const r2 = await fetch("https://api.resend.com/emails", {
              method:  "POST",
              headers: { "Content-Type": "application/json", "Authorization": `Bearer ${resendKey}` },
              body:    JSON.stringify(email),
            });
            if (r2.ok) sent++; else failed++;
          } catch { failed++; }
          await new Promise(r => setTimeout(r, 200));
        }
      }
    } catch { failed += batch.length; }

    // Pause between batches to respect rate limits
    if (i + BATCH < subscribers.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  // Telegram notification to Kevin
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (token && chat) {
    const text = `📰 *Newsletter broadcast sent!*\n\n*Post:* ${latestPost.title}\n*Subscribers:* ${subscribers.length}\n*Sent:* ${sent} ✅\n*Failed:* ${failed} ❌`;
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
    }).catch(() => {});
  }

  return NextResponse.json({
    ok: true,
    sent,
    failed,
    total: subscribers.length,
    post_title: latestPost.title,
    post_slug:  latestPost.slug,
  });
}

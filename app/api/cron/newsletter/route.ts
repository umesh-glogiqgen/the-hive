/**
 * GET /api/cron/newsletter
 * Daily newsletter broadcast — runs at 7am UTC via Vercel cron.
 * Sends the latest blog post to all newsletter subscribers.
 */
import { NextResponse } from "next/server";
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

interface Subscriber { email: string; }

function buildHtml(post: Post, unsubEmail: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const url = `${appUrl}/blog/${post.slug}`;
  const preview = post.excerpt || "Read the latest from The Hive AI team.";
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="font-family:-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:0;background:#fff;">
<div style="background:#0a0a0a;padding:20px 32px;border-bottom:3px solid #f59e0b;">
  <span style="color:#f59e0b;font-weight:900;font-size:18px;">⬡ THE HIVE</span>
  <span style="color:#555;font-size:11px;margin-left:8px;">Autonomous AI Newsletter</span>
</div>
<div style="padding:32px 32px 24px;">
  <p style="color:#888;font-size:12px;margin:0 0 20px;text-transform:uppercase;letter-spacing:.1em;">
    Latest · ${new Date(post.published_at).toLocaleDateString("en-US",{month:"long",day:"numeric"})}
  </p>
  ${post.image_url ? `<img src="${post.image_url}" alt="" style="width:100%;border-radius:12px;margin-bottom:24px;display:block;">` : ""}
  <h1 style="font-size:24px;font-weight:800;color:#1a1a1a;margin:0 0 12px;line-height:1.3;">${post.title}</h1>
  <p style="color:#555;font-size:15px;line-height:1.7;margin:0 0 24px;">${preview}</p>
  <a href="${url}" style="display:inline-block;background:#f59e0b;color:#000;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;margin-bottom:28px;">Read the full article →</a>
  <hr style="border:none;border-top:1px solid #eee;margin:0 0 20px;">
  <div style="background:#f0fdf4;border-radius:10px;padding:16px 18px;margin-bottom:20px;border:1px solid #bbf7d0;">
    <p style="font-size:13px;font-weight:700;color:#166534;margin:0 0 6px;">Need something built?</p>
    <p style="font-size:12px;color:#15803d;margin:0 0 8px;line-height:1.5;">Next.js · Flutter · AI integration. Fixed price, ships in weeks.</p>
    <a href="${appUrl}/hire" style="font-size:12px;font-weight:700;color:#166534;">See pricing & start a project →</a>
  </div>
</div>
<div style="background:#f9fafb;padding:14px 32px;border-top:1px solid #eee;">
  <p style="font-size:11px;color:#bbb;margin:0;line-height:1.6;">
    You subscribed at The Hive blog. Reply "stop" to unsubscribe or
    <a href="mailto:${unsubEmail}?subject=Unsubscribe" style="color:#bbb;">email us</a>.
  </p>
</div>
</body></html>`;
}

export async function GET() {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return NextResponse.json({ skipped: true, reason: "no RESEND_API_KEY" });

  // Get latest post from last 48h
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const { data: post } = await supabaseAdmin
    .from("posts")
    .select("id, title, slug, excerpt, image_url, published_at")
    .gte("published_at", since)
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle() as { data: Post | null };

  if (!post) return NextResponse.json({ ok: true, sent: 0, reason: "no recent posts" });

  const { data: subs } = await supabaseAdmin
    .from("newsletter_subscribers")
    .select("email")
    .eq("confirmed", true) as { data: Subscriber[] | null };

  if (!subs || subs.length === 0) return NextResponse.json({ ok: true, sent: 0, reason: "no subscribers" });

  const fromEmail  = process.env.EMAIL_FROM      || "hello@thehive.ai";
  const fromName   = process.env.EMAIL_FROM_NAME || "Kevin @ The Hive";
  const unsubEmail = process.env.FOUNDER_EMAIL   || "klenin795@gmail.com";

  let sent = 0;
  const BATCH = 50;
  for (let i = 0; i < subs.length; i += BATCH) {
    const batch = subs.slice(i, i + BATCH).map(sub => ({
      from:     `${fromName} <${fromEmail}>`,
      to:       [sub.email],
      reply_to: unsubEmail,
      subject:  `${post.title} — The Hive`,
      html:     buildHtml(post, unsubEmail),
    }));

    const res = await fetch("https://api.resend.com/emails/batch", {
      method:  "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${resendKey}` },
      body:    JSON.stringify(batch),
    }).catch(() => null);

    if (res?.ok) sent += batch.length;
    await new Promise(r => setTimeout(r, 800));
  }

  // Telegram notify
  const tok = process.env.TELEGRAM_BOT_TOKEN;
  const ch  = process.env.TELEGRAM_CHAT_ID;
  if (tok && ch) {
    fetch(`https://api.telegram.org/bot${tok}/sendMessage`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({
        chat_id:    ch,
        text:       `📰 Newsletter sent!\n\n"${post.title}"\n\n✅ ${sent}/${subs.length} subscribers emailed`,
        parse_mode: "Markdown",
      }),
    }).catch(() => {});
  }

  return NextResponse.json({ ok: true, sent, total: subs.length, post: post.slug });
}

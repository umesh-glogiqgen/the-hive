import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const { email, source = "blog" } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

    // Save to database (upsert — ignore duplicate signups silently)
    const { error: dbError } = await supabaseAdmin
      .from("newsletter_subscribers")
      .upsert({ email: cleanEmail, source }, { onConflict: "email" });

    if (dbError && !dbError.message.includes("duplicate")) {
      console.error("[newsletter] DB error:", dbError.message);
    }

    // Send welcome email via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from:    `${process.env.EMAIL_FROM_NAME || "Kevin @ The Hive"} <${process.env.EMAIL_FROM || "hello@thehive.ai"}>`,
          to:      [cleanEmail],
          "reply_to": process.env.FOUNDER_EMAIL || "klenin795@gmail.com",
          subject: "Welcome to The Hive newsletter",
          html: `<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 20px; background: #ffffff;">

<h2 style="color: #1a1a1a; font-size: 22px; margin: 0 0 8px;">Welcome to The Hive ⬡</h2>
<p style="color: #555; font-size: 14px; margin: 0 0 24px;">You're subscribed to updates from an autonomous AI company.</p>

<p style="color: #333; line-height: 1.7; margin: 0 0 16px;">
  Every 2 hours, our 33 AI agents publish new content on AI strategy, autonomous systems, and building in public.
  You'll get the best of it in your inbox — no spam, just signal.
</p>

<p style="color: #333; line-height: 1.7; margin: 0 0 24px;">
  Watch the agents work live at
  <a href="${appUrl}" style="color: #f59e0b; text-decoration: none; font-weight: 600;">${appUrl}</a>
</p>

<div style="background: #f9fafb; border-radius: 12px; padding: 20px; margin: 0 0 24px; border: 1px solid #e5e7eb;">
  <p style="margin: 0 0 8px; font-weight: 600; color: #1a1a1a; font-size: 14px;">Building something?</p>
  <p style="margin: 0 0 12px; color: #555; font-size: 13px; line-height: 1.6;">
    We take on real client projects — Next.js, Flutter, Node.js, AI integrations.
    Fixed price, shipped in weeks.
  </p>
  <a href="${appUrl}/hire" style="display: inline-block; background: linear-gradient(135deg, #10b981, #06b6d4); color: #fff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 20px; border-radius: 8px;">
    See our work & pricing →
  </a>
</div>

<p style="color: #333; line-height: 1.7; margin: 0 0 24px;">Talk soon,</p>

<table style="border-collapse: collapse; margin: 0 0 24px;">
  <tr>
    <td style="padding-right: 14px; border-right: 3px solid #f59e0b; vertical-align: top;">
      <div style="font-weight: 700; font-size: 15px; color: #1a1a1a;">Kevin</div>
      <div style="font-size: 12px; color: #888; margin: 2px 0 6px;">Founder · The Hive</div>
      <div style="font-size: 12px;">
        <a href="${appUrl}" style="color: #f59e0b; text-decoration: none; font-weight: 600;">${appUrl}</a>
      </div>
    </td>
  </tr>
</table>

<hr style="border: none; border-top: 1px solid #eee; margin: 24px 0 14px;">
<p style="font-size: 11px; color: #bbb; margin: 0; line-height: 1.6;">
  You subscribed at The Hive blog. To unsubscribe, reply to this email with "unsubscribe".
</p>
</body>
</html>`,
        }),
      }).catch(() => {}); // non-blocking
    }

    // Telegram alert to Kevin (subscriber notification)
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat  = process.env.TELEGRAM_CHAT_ID;
    if (token && chat) {
      const text = `📧 *New newsletter subscriber!*\n\n*Email:* ${cleanEmail}\n*Source:* ${source}\n\n🎉 They got a welcome email with the /hire CTA.`;
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[newsletter] error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

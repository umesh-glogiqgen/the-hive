import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";
import { callAI } from "@/lib/services/ai-service";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

async function generateProposal(name: string, company: string, project: string, budget: string): Promise<string> {
  try {
    const messages = [
      {
        role: "system" as const,
        content: `You are Kevin, founder of The Hive — an AI-powered dev agency that ships in weeks. Write a SHORT personalised proposal email (150-200 words). Acknowledge their specific project, describe your approach, mention timeline/price, end with "Reply or book a call — we can start next week." Confident, direct, NOT salesy.`,
      },
      {
        role: "user" as const,
        content: `Client: ${name}${company ? ` from ${company}` : ""}\nProject: ${project}\nBudget: ${budget || "not specified"}\n\nWrite the proposal now.`,
      },
    ];
    return await callAI(messages, 400, 0.8);
  } catch {
    return `Hi ${name},\n\nThanks for reaching out! I reviewed your project and I'd love to help.\n\nBased on what you've shared, I can see a clear path to shipping this with weekly milestones so you see progress immediately.\n\n${budget ? `Your budget (${budget}) works — ` : ""}let's get on a quick call and nail down the scope.\n\nReply here and we can start as early as next week.\n\nKevin\nFounder, The Hive`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, company, budget, project } = body;

    if (!name || !email || !project) {
      return NextResponse.json({ error: "name, email, and project are required" }, { status: 400 });
    }

    const notes = [company ? `Company: ${company}` : "", budget ? `Budget: ${budget}` : ""].filter(Boolean).join(" · ");

    // Save prospect
    const { error: dbErr } = await supabase.from("prospects").insert({
      company_name: company || name, contact_name: name, email, website: "",
      platform: "hire-page", source_url: "/hire", need: project.slice(0, 500),
      budget: budget || "", industry: "inbound-inquiry", location: "",
      score: 95, notes, found_by: "hunter", status: "replied",
    });
    if (dbErr) console.error("[hire] DB insert failed:", dbErr.message);

    // Generate proposal
    const proposal = await generateProposal(name, company || "", project, budget || "");

    // Telegram alert with proposal draft
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat  = process.env.TELEGRAM_CHAT_ID;
    if (token && chat) {
      const alertText = [
        "🔥 *New hire inquiry!*", "",
        `*From:* ${name}${company ? ` (${company})` : ""}`,
        `*Email:* ${email}`,
        budget ? `*Budget:* ${budget}` : "",
        "", `*Project:*\n${project.slice(0, 400)}`,
        "", "─────────────────────",
        "🤖 *AI Proposal Draft:*", "",
        proposal.slice(0, 800), "",
        `Reply: mailto:${email}`,
      ].filter(Boolean).join("\n");

      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: alertText, parse_mode: "Markdown", disable_web_page_preview: true }),
      }).catch(() => {
        fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat, text: `New hire inquiry from ${name} (${email})\n\n${project.slice(0, 300)}\n\nProposal:\n${proposal.slice(0, 400)}` }),
        }).catch(() => {});
      });
    }

    // HTML confirmation email to client
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="font-family:-apple-system,sans-serif;max-width:560px;margin:0 auto;background:#fff;">
<div style="background:linear-gradient(135deg,#0a0a0a,#1a1a1a);padding:32px;text-align:center;">
  <div style="color:#f59e0b;font-weight:900;font-size:22px;">⬡ THE HIVE</div>
  <div style="color:#666;font-size:12px;margin-top:4px;">AI-Powered Development Studio</div>
</div>
<div style="padding:32px;">
  <h2 style="color:#1a1a1a;font-size:22px;margin:0 0 16px;">Got your message, ${name.split(" ")[0]}.</h2>
  <p style="color:#444;line-height:1.7;margin:0 0 20px;">We received your project inquiry and Kevin is reviewing it now. Expect a personal reply within 24 hours — usually much faster.</p>
  <div style="background:#f9fafb;border-radius:12px;padding:20px;margin:0 0 24px;border-left:4px solid #f59e0b;">
    <p style="font-size:11px;color:#888;margin:0 0 8px;text-transform:uppercase;letter-spacing:.08em;">Your project</p>
    <p style="color:#333;margin:0;font-size:14px;line-height:1.6;">${project.slice(0, 400)}${project.length > 400 ? "..." : ""}</p>
    ${budget ? `<p style="margin:12px 0 0;font-size:13px;color:#666;"><strong>Budget:</strong> ${budget}</p>` : ""}
  </div>
  <h3 style="color:#1a1a1a;font-size:15px;margin:0 0 12px;">What happens next:</h3>
  <p style="color:#444;font-size:14px;line-height:1.8;margin:0 0 24px;">
    1️⃣ Kevin reviews your scope and prepares a personalised plan<br>
    2️⃣ You get a fixed-price proposal — no surprises<br>
    3️⃣ We start building — first deliverable within 48h of kickoff
  </p>
  <div style="text-align:center;margin:28px 0;">
    <a href="${APP_URL}/hire" style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#f97316);color:#000;text-decoration:none;font-weight:700;font-size:14px;padding:14px 32px;border-radius:10px;">See our work &amp; pricing →</a>
  </div>
  <p style="color:#333;font-size:14px;margin:0 0 2px;">Talk soon,</p>
  <p style="font-weight:700;margin:0;">Kevin</p>
  <p style="color:#888;font-size:12px;margin:2px 0 0;">Founder, The Hive</p>
</div>
<div style="background:#f9fafb;padding:14px 32px;border-top:1px solid #eee;text-align:center;">
  <p style="font-size:11px;color:#bbb;margin:0;">The Hive · <a href="${APP_URL}" style="color:#bbb;">${APP_URL}</a></p>
</div>
</body></html>`;

      let emailSent = false;
      let emailError = "";
      try {
        const emailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${resendKey}` },
          body: JSON.stringify({
            from: `${process.env.EMAIL_FROM_NAME || "Kevin @ The Hive"} <${process.env.EMAIL_FROM || "hello@thehive.ai"}>`,
            to: [email],
            reply_to: process.env.FOUNDER_EMAIL || "klenin795@gmail.com",
            subject: `Got your message, ${name.split(" ")[0]} — we'll reply within 24h`,
            html,
          }),
        });
        if (emailRes.ok) {
          emailSent = true;
          console.log(`[hire] Confirmation email sent to ${email}`);
        } else {
          emailError = await emailRes.text();
          console.error(`[hire] Email failed (${emailRes.status}):`, emailError);
          // Alert Kevin via Telegram so he can follow up manually
          const tToken = process.env.TELEGRAM_BOT_TOKEN;
          const tChat = process.env.TELEGRAM_CHAT_ID;
          if (tToken && tChat) {
            fetch(`https://api.telegram.org/bot${tToken}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: tChat,
                text: `⚠️ Hire form: email to ${email} failed!\nError: ${emailError.slice(0, 200)}\n\nManually follow up with ${name}.`,
              }),
            }).catch(() => {});
          }
        }
      } catch (e) {
        emailError = e instanceof Error ? e.message : String(e);
        console.error("[hire] Email exception:", emailError);
      }

      return NextResponse.json({ ok: true, emailSent, emailError: emailError || undefined });
    }

    return NextResponse.json({ ok: true, emailSent: false, emailError: "RESEND_API_KEY not set" });
  } catch (err) {
    console.error("[hire] error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

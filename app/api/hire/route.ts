import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, company, budget, project } = body;

    if (!name || !email || !project) {
      return NextResponse.json({ error: "name, email, and project are required" }, { status: 400 });
    }

    const notes = [
      company ? `Company: ${company}` : "",
      budget  ? `Budget: ${budget}`   : "",
    ].filter(Boolean).join(" · ");

    // Save as a prospect in the pipeline so Forge can follow up
    const { error: dbError } = await supabase.from("prospects").insert({
      company_name:  company || name,
      contact_name:  name,
      email,
      website:       "",
      platform:      "hire-page",
      source_url:    "/hire",
      need:          project.slice(0, 500),
      budget:        budget || "",
      industry:      "inbound-inquiry",
      location:      "",
      score:         95,  // inbound = highest intent
      notes,
      found_by:      "hunter",
      status:        "replied", // they reached out first — skip cold intro, just notify
    });

    if (dbError) {
      console.error("[hire] DB insert error:", dbError.message);
      // Don't fail the request — still send the Telegram alert
    }

    // Telegram alert to Kevin
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat  = process.env.TELEGRAM_CHAT_ID;
    if (token && chat) {
      const text = [
        "🔥 *New client inquiry via /hire!*",
        "",
        `*Name:* ${name}`,
        `*Email:* ${email}`,
        company ? `*Company:* ${company}` : "",
        budget  ? `*Budget:* ${budget}`   : "",
        "",
        `*Project:*\n${project.slice(0, 600)}`,
        "",
        "👆 Reply directly to their email to close the deal.",
      ].filter(l => l !== null && l !== undefined).join("\n");

      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
      }).catch(() => {
        // Retry with plain text if Markdown fails
        fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chat,
            text: `New hire inquiry from ${name} (${email})\n\n${project.slice(0, 400)}`,
          }),
        }).catch(() => {});
      });
    }

    // Also send a confirmation email via Resend if configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from:    `${process.env.EMAIL_FROM_NAME || "Kevin @ The Hive"} <${process.env.EMAIL_FROM || "hello@thehive.ai"}>`,
          to:      [email],
          subject: "Got your message — we'll reply within 24h",
          text: `Hi ${name},\n\nThanks for reaching out! We received your project inquiry and will reply within 24 hours.\n\nHere's what you sent us:\n\n${project}\n\nTalk soon,\nKevin\nFounder, The Hive`,
        }),
      }).catch(() => {}); // non-blocking
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[hire] error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

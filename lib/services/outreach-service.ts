/**
 * Outreach Service — automated cold email sequences for client acquisition
 * Based on Auto-Company's cold-email-sequence-generator pattern
 *
 * 7-email sequence (proven SaaS/freelance outreach framework):
 *   Email 1 (Day 0):  Introduction — personalized to their specific need
 *   Email 2 (Day 2):  Value Proof — relevant result/case study
 *   Email 3 (Day 5):  Different Angle — new perspective on their problem
 *   Email 4 (Day 9):  Social Proof — testimonial or review
 *   Email 5 (Day 14): Resource Share — free value (article/tool)
 *   Email 6 (Day 21): Direct Ask — clear CTA
 *   Email 7 (Day 28): Breakup — last email, creates urgency
 *
 * Sends via Resend API. Tracks in outreach_campaigns table.
 */

import { supabaseAdmin as supabase } from "@/lib/supabase/server";
import { callAI } from "./ai-service";
import { callCouncil } from "./council-service";
import { sendEmail } from "./email-service";
import { createSignal } from "./signal-service";
import { updateProspectStatus } from "./prospect-service";
import type { Prospect } from "./prospect-service";

export type EmailType =
  | "introduction"
  | "value_proof"
  | "different_angle"
  | "social_proof"
  | "resource_share"
  | "direct_ask"
  | "breakup";

export interface OutreachEmail {
  id: string;
  prospect_id: string;
  email_number: number;
  email_type: EmailType;
  subject: string;
  body: string;
  status: "draft" | "sent" | "opened" | "replied" | "bounced";
  sent_at: string | null;
  opened_at: string | null;
  replied_at: string | null;
  reply_text: string;
  created_at: string;
}

// ── AI prompt for generating personalized cold emails ────────────────────────
function buildEmailPrompt(
  emailType: EmailType,
  prospect: Pick<Prospect, "company_name" | "contact_name" | "need" | "industry" | "location" | "budget">,
  previousEmails: string[]
): string {
  const typeInstructions: Record<EmailType, string> = {
    introduction: `Write email #1 in a cold outreach sequence. Goal: Make a memorable first impression.
- Open with ONE sentence acknowledging their specific need
- 2-3 sentences on how The Hive can solve it (outcomes, not process)
- One relevant past result (e.g., "helped a SaaS in ${prospect.industry} increase signups 40%")
- Soft CTA: "Would a 15-minute call next week make sense?"
- Under 150 words, conversational tone`,

    value_proof: `Write email #2 (Day 2 follow-up). Goal: Show proof of results.
- Don't repeat the introduction
- Share a specific mini case study: client problem → what we built → measurable result
- Make it relevant to their industry: ${prospect.industry}
- Under 120 words`,

    different_angle: `Write email #3 (Day 5 follow-up). Goal: Approach from new angle.
- Assume they didn't respond because they're busy, not uninterested
- Offer a different value proposition (speed of delivery, AI-powered dev, low cost)
- Under 100 words`,

    social_proof: `Write email #4 (Day 9 follow-up). Goal: Build trust with social proof.
- Share a testimonial or positive outcome (can be generic but specific-sounding)
- Relate it to ${prospect.need}
- Under 100 words`,

    resource_share: `Write email #5 (Day 14 follow-up). Goal: Give free value, no ask.
- Share a helpful resource (article/checklist/template) relevant to their business
- Only at the end mention you can help implement the ideas
- Under 100 words`,

    direct_ask: `Write email #6 (Day 21 follow-up). Goal: Clear, direct CTA.
- No fluff — get straight to the ask
- Specific offer: "I can build [X] for you in [Y] weeks for [Z budget]"
- Under 80 words`,

    breakup: `Write the final breakup email (Day 28). Goal: Last attempt, creates urgency.
- Tell them this is the last email so they're not overwhelmed
- Leave door open in case timing changes
- Short and friendly: under 60 words`,
  };

  const context = previousEmails.length > 0
    ? `\n\nPrevious emails sent (don't repeat content):\n${previousEmails.slice(-2).join("\n\n---\n\n")}`
    : "";

  return `Generate a cold outreach email for a potential freelance web development client.

CLIENT DETAILS:
- Company/Person: ${prospect.company_name}
- Contact: ${prospect.contact_name || "Decision maker"}
- Their Need: ${prospect.need}
- Industry: ${prospect.industry || "Not specified"}
- Location: ${prospect.location || "Worldwide"}
- Budget: ${prospect.budget || "Not specified"}

SENDER: The Hive — AI-powered web development agency
Portfolio: ${process.env.NEXT_PUBLIC_APP_URL || 'https://the-hive-iota.vercel.app'}/hire
Stack: Next.js, React, TypeScript, AI integrations
Differentiator: 33 AI agents working 24/7, 3-5x faster delivery${context}

TASK: ${typeInstructions[emailType]}

Output format (JSON only):
{
  "subject": "email subject line",
  "body": "email body plain text"
}`;
}

// ── Generate a single email in the sequence ───────────────────────────────────
async function generateEmail(
  emailType: EmailType,
  emailNumber: number,
  prospect: Prospect,
  previousEmails: string[]
): Promise<{ subject: string; body: string }> {
  const prompt = buildEmailPrompt(emailType, prospect, previousEmails);

  // Council: Airforce + Pollinations + Groq draft → Gemini picks most human-sounding
  const result = await callCouncil(
    [
      { role: "system", content: "You write short, human-sounding cold emails that convert. Output ONLY valid JSON with 'subject' and 'body' keys." },
      { role: "user", content: prompt },
    ],
    500
  );

  try {
    const match = result.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");
    const parsed = JSON.parse(match[0]);
    return {
      subject: parsed.subject || `Following up — ${prospect.company_name}`,
      body: parsed.body || result.slice(0, 500),
    };
  } catch {
    return {
      subject: `Following up on your ${prospect.need} project`,
      body: result.slice(0, 500),
    };
  }
}

// ── Create full 7-email sequence for a prospect ───────────────────────────────
export async function createOutreachSequence(prospect: Prospect): Promise<OutreachEmail[]> {
  const sequence: Array<{ type: EmailType; number: number }> = [
    { type: "introduction",    number: 1 },
    { type: "value_proof",     number: 2 },
    { type: "different_angle", number: 3 },
    { type: "social_proof",    number: 4 },
    { type: "resource_share",  number: 5 },
    { type: "direct_ask",      number: 6 },
    { type: "breakup",         number: 7 },
  ];

  const createdEmails: OutreachEmail[] = [];
  const previousBodies: string[] = [];

  for (const { type, number } of sequence) {
    try {
      const { subject, body } = await generateEmail(type, number, prospect, previousBodies);
      previousBodies.push(body);

      const { data: row, error } = await supabase
        .from("outreach_campaigns")
        .insert({
          prospect_id:  prospect.id,
          email_number: number,
          email_type:   type,
          subject,
          body,
          status: "draft",
        })
        .select()
        .single();

      if (!error && row) {
        createdEmails.push(row as OutreachEmail);
      }
    } catch (err) {
      console.error(`[outreach-service] failed to create email ${number}:`, err);
    }
  }

  return createdEmails;
}

// ── Send the first email (introduction) immediately ──────────────────────────
export async function sendIntroductionEmail(prospectId: string): Promise<boolean> {
  try {
    // Get prospect
    const { data: prospect } = await supabase
      .from("prospects")
      .select("*")
      .eq("id", prospectId)
      .single();

    if (!prospect) return false;

    // Get or create introduction email
    let { data: intro } = await supabase
      .from("outreach_campaigns")
      .select("*")
      .eq("prospect_id", prospectId)
      .eq("email_type", "introduction")
      .single();

    if (!intro) {
      // Create sequence first
      const sequence = await createOutreachSequence(prospect as Prospect);
      intro = sequence.find(e => e.email_type === "introduction") || null;
    }

    if (!intro || !prospect.email) {
      // Log to signals that we don't have email
      await createSignal(
        "forge",
        "working",
        `Outreach prepared for ${prospect.company_name} — awaiting email address`,
        { prospect_id: prospectId, status: "no_email" }
      );
      return false;
    }

    // Send via Resend
    const html = buildEmailHtml(intro.subject, intro.body, prospect.company_name, prospect.contact_name);
    const result = await sendEmail(prospect.email, intro.subject, html);

    if (result.success) {
      // Update outreach record
      await supabase
        .from("outreach_campaigns")
        .update({
          status:  "sent",
          sent_at: new Date().toISOString(),
        })
        .eq("id", intro.id);

      // Update prospect status
      await updateProspectStatus(prospectId, "emailed");

      await createSignal(
        "forge",
        "completed",
        `Cold email sent to ${prospect.company_name} (${prospect.email})`,
        { prospect_id: prospectId, message_id: result.messageId }
      );

      // Notify Kevin on Telegram so he knows an email was sent
      await notifyFounder(prospect.company_name, prospect.email, intro.subject);

      return true;
    } else {
      console.error("[outreach-service] email failed:", result.error);
      await createSignal("forge", "error", `Email failed for ${prospect.company_name}: ${result.error}`);
      return false;
    }
  } catch (err) {
    console.error("[outreach-service] sendIntroductionEmail exception:", err);
    return false;
  }
}

// ── Send next follow-up in sequence ──────────────────────────────────────────
export async function sendNextFollowUp(prospectId: string): Promise<boolean> {
  try {
    const { data: sent } = await supabase
      .from("outreach_campaigns")
      .select("email_number")
      .eq("prospect_id", prospectId)
      .eq("status", "sent")
      .order("email_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextNumber = (sent?.email_number || 0) + 1;
    if (nextNumber > 7) return false; // sequence complete

    const { data: nextEmail } = await supabase
      .from("outreach_campaigns")
      .select("*")
      .eq("prospect_id", prospectId)
      .eq("email_number", nextNumber)
      .single();

    if (!nextEmail) return false;

    const { data: prospect } = await supabase
      .from("prospects")
      .select("*")
      .eq("id", prospectId)
      .single();

    if (!prospect?.email) return false;

    const html = buildEmailHtml(nextEmail.subject, nextEmail.body, prospect.company_name, prospect.contact_name);
    const result = await sendEmail(prospect.email, nextEmail.subject, html);

    if (result.success) {
      await supabase
        .from("outreach_campaigns")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", nextEmail.id);

      return true;
    }
    return false;
  } catch { return false; }
}

// ── Get outreach history for a prospect ──────────────────────────────────────
export async function getOutreachHistory(prospectId: string): Promise<OutreachEmail[]> {
  try {
    const { data, error } = await supabase
      .from("outreach_campaigns")
      .select("*")
      .eq("prospect_id", prospectId)
      .order("email_number", { ascending: true });

    if (error) return [];
    return (data || []) as OutreachEmail[];
  } catch { return []; }
}

// ── Get outreach stats ────────────────────────────────────────────────────────
export async function getOutreachStats(): Promise<{
  totalSent: number;
  opened: number;
  replied: number;
  sequences: number;
}> {
  try {
    const { data, error } = await supabase
      .from("outreach_campaigns")
      .select("status, prospect_id");

    if (error || !data) return { totalSent: 0, opened: 0, replied: 0, sequences: 0 };

    const uniqueProspects = new Set(data.map(r => r.prospect_id)).size;
    return {
      totalSent: data.filter(r => r.status === "sent" || r.status === "opened" || r.status === "replied").length,
      opened:    data.filter(r => r.status === "opened" || r.status === "replied").length,
      replied:   data.filter(r => r.status === "replied").length,
      sequences: uniqueProspects,
    };
  } catch { return { totalSent: 0, opened: 0, replied: 0, sequences: 0 }; }
}

// ── HTML email template ───────────────────────────────────────────────────────
function buildEmailHtml(
  subject: string,
  body: string,
  companyName: string,
  contactName?: string
): string {
  const greeting = contactName ? `Hi ${contactName.split(" ")[0]},` : `Hi there,`;
  const paragraphs = body
    .split("\n\n")
    .filter(p => p.trim())
    .map(p => `<p style="margin: 0 0 16px; line-height: 1.7; color: #333;">${p.trim()}</p>`)
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 20px; background: #ffffff;">

  <p style="margin: 0 0 16px; line-height: 1.7; color: #333;">${greeting}</p>

  ${paragraphs}

  <p style="margin: 24px 0 8px; line-height: 1.7; color: #333;">Best,</p>
  <table style="border-collapse: collapse; margin: 0;">
    <tr>
      <td style="padding-right: 14px; border-right: 3px solid #f59e0b; vertical-align: top;">
        <div style="font-weight: 700; font-size: 15px; color: #1a1a1a; margin: 0;">Kevin</div>
        <div style="font-size: 12px; color: #888; margin: 2px 0 6px;">Founder · The Hive</div>
        <div style="font-size: 12px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://the-hive-iota.vercel.app'}" style="color: #f59e0b; text-decoration: none; font-weight: 600;">the-hive-iota.vercel.app</a>
          &nbsp;·&nbsp;
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://the-hive-iota.vercel.app'}/hire" style="color: #10b981; text-decoration: none;">Book a call →</a>
        </div>
      </td>
      <td style="padding-left: 14px; vertical-align: top; font-size: 11px; color: #999; line-height: 1.6;">
        AI-assisted dev · Next.js · Flutter<br>
        Projects from $1,500 · Reply in 24h
      </td>
    </tr>
  </table>

  <hr style="border: none; border-top: 1px solid #eee; margin: 28px 0 12px;">
  <p style="font-size: 11px; color: #bbb; margin: 0; line-height: 1.6;">
    Found your listing online and thought we could help. Not interested?
    Just reply "stop" and I'll remove you immediately — no hard feelings.
  </p>
</body>
</html>`;
}

// ── Bulk: find prospects + start outreach in one pipeline call ────────────────
export async function startProspectOutreach(prospect: Prospect): Promise<void> {
  try {
    // Create 7-email sequence
    await createOutreachSequence(prospect);

    // Send introduction email immediately (if email known)
    if (prospect.email) {
      await sendIntroductionEmail(prospect.id);
    } else {
      // No email — log for manual follow-up
      await createSignal(
        "forge",
        "working",
        `New prospect: ${prospect.company_name} — need to find email before outreach`,
        { prospect_id: prospect.id, need: prospect.need, platform: prospect.platform }
      );
    }
  } catch (err) {
    console.error("[outreach-service] startProspectOutreach error:", err);
  }
}

// ── Telegram: notify Kevin when a cold email is sent ─────────────────────────
async function notifyFounder(company: string, email: string, subject: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  const text = [
    `📤 *Cold email sent by Forge!*`,
    ``,
    `*To:* ${company}`,
    `*Email:* ${email}`,
    `*Subject:* ${subject}`,
    ``,
    `✅ If they reply → lands in your Gmail (klenin795@gmail.com)`,
    `📊 Track in /acquire dashboard`,
  ].join("\n");

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
    signal:  AbortSignal.timeout(8000),
  }).catch(() => {}); // never throw — notification is best-effort
}

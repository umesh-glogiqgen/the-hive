/**
 * reply-tracker.ts
 * Checks Gmail for replies from prospects and updates their status.
 *
 * How client replies work:
 *   1. Forge sends cold email via Resend — Reply-To: klenin795@gmail.com
 *   2. Client hits Reply → email lands in Kevin's Gmail inbox
 *   3. This service polls Gmail every hour, finds new replies from known prospects
 *   4. Marks prospect as "replied" in DB
 *   5. Sends Kevin Telegram alert: "💬 Reply from TechCorp! Subject: Re: Your intro"
 *
 * Setup (one-time):
 *   1. Go to console.cloud.google.com → Create project
 *   2. Enable Gmail API
 *   3. Create OAuth credentials (type: Desktop app)
 *   4. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN in .env.local
 *
 * Get refresh token:
 *   node scripts/gmail-auth.mjs  (created below)
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "./signal-service";
import { updateProspectStatus } from "./prospect-service";

const GMAIL_CLIENT_ID     = process.env.GMAIL_CLIENT_ID;
const GMAIL_CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET;
const GMAIL_REFRESH_TOKEN = process.env.GMAIL_REFRESH_TOKEN;
const FOUNDER_EMAIL       = process.env.FOUNDER_EMAIL || "klenin795@gmail.com";

// ── Get Gmail access token from refresh token ────────────────────────────────

async function getAccessToken(): Promise<string | null> {
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN) return null;

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id:     GMAIL_CLIENT_ID,
        client_secret: GMAIL_CLIENT_SECRET,
        refresh_token: GMAIL_REFRESH_TOKEN,
        grant_type:    "refresh_token",
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.access_token || null;
  } catch {
    return null;
  }
}

// ── List recent emails in inbox ───────────────────────────────────────────────

interface GmailMessage {
  id: string;
  threadId: string;
}

async function listRecentInboxEmails(token: string, since: string): Promise<GmailMessage[]> {
  try {
    // Search for emails received after `since` date that are replies (have "Re:" subject)
    const query = encodeURIComponent(`in:inbox after:${since} subject:Re:`);
    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=20`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.messages || [];
  } catch {
    return [];
  }
}

// ── Get email details ─────────────────────────────────────────────────────────

interface EmailDetails {
  from: string;
  subject: string;
  snippet: string;
  date: string;
}

async function getEmailDetails(token: string, messageId: string): Promise<EmailDetails | null> {
  try {
    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return null;
    const data = await res.json();

    const headers: { name: string; value: string }[] = data.payload?.headers || [];
    const getHeader = (name: string) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || "";

    return {
      from:    getHeader("From"),
      subject: getHeader("Subject"),
      snippet: data.snippet || "",
      date:    getHeader("Date"),
    };
  } catch {
    return null;
  }
}

// ── Match email sender to known prospect ─────────────────────────────────────

async function findProspectByEmail(senderEmail: string): Promise<{ id: string; company_name: string; email: string } | null> {
  try {
    // Extract email address from "Name <email@domain.com>" format
    const emailMatch = senderEmail.match(/<(.+?)>/) || senderEmail.match(/([^\s]+@[^\s]+)/);
    const cleanEmail = emailMatch ? emailMatch[1] : senderEmail;

    const { data } = await supabaseAdmin
      .from("prospects")
      .select("id, company_name, email")
      .ilike("email", cleanEmail)
      .limit(1)
      .maybeSingle();

    return data || null;
  } catch {
    return null;
  }
}

// ── Generate AI-drafted response for Kevin to review/send ────────────────────

async function draftReplyWithAI(
  companyName: string,
  subject: string,
  snippet: string
): Promise<string> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey   = process.env.GROQ_API_KEY;

  const prompt = `You are Forge, the sales agent for The Hive — a boutique web development studio.
A potential client just replied to your cold email. Draft a SHORT, natural reply from Kevin (the founder).

Company: ${companyName}
Their reply preview: "${snippet}"
Subject thread: ${subject}

Write a reply email body (3-5 sentences max) that:
1. Thanks them for replying
2. Acknowledges what they said (based on the preview)
3. Proposes a quick 15-minute call or asks one clarifying question
4. Keeps it warm and human — not salesy

Only write the email body. No subject line. No signature needed. Start with "Hi [name]," if you can infer it, otherwise start naturally.`;

  // Try Gemini first (free, 2M tokens/day)
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 300, temperature: 0.7 },
          }),
          signal: AbortSignal.timeout(15_000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      }
    } catch { /* try Groq */ }
  }

  // Fallback to Groq
  if (groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${groqKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 300,
          temperature: 0.7,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() || "";
      }
    } catch { /* no draft */ }
  }

  return "";
}

// ── Alert Kevin via Telegram ──────────────────────────────────────────────────

async function alertKevinAboutReply(
  companyName: string,
  senderEmail: string,
  subject: string,
  snippet: string
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  // Generate AI draft in parallel with sending the initial alert
  const draftReply = await draftReplyWithAI(companyName, subject, snippet);

  const lines = [
    `💬 *Client replied to your cold email\\!*`,
    ``,
    `*Company:* ${companyName}`,
    `*From:* ${senderEmail}`,
    `*Subject:* ${subject}`,
    ``,
    `*Their message:*`,
    `_${snippet.slice(0, 250)}_`,
  ];

  if (draftReply) {
    lines.push(
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `🤖 *Forge suggests replying:*`,
      ``,
      draftReply.slice(0, 600),
      ``,
      `━━━━━━━━━━━━━━━━━━`,
    );
  }

  lines.push(
    ``,
    `📬 Reply in Gmail \\(${FOUNDER_EMAIL}\\)`,
    `📊 Status → "replied" in /acquire`,
  );

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: lines.join("\n"), parse_mode: "MarkdownV2" }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => {
    // MarkdownV2 might fail on special chars — retry with plain text
    const plain = `💬 Client replied: ${companyName}\n\nFrom: ${senderEmail}\nSubject: ${subject}\n\nPreview: ${snippet.slice(0, 200)}${draftReply ? `\n\n--- Forge's suggested reply ---\n${draftReply.slice(0, 500)}` : ""}`;
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: plain }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => {});
  });
}

// ── Track which emails we've already processed ────────────────────────────────

async function markEmailAsProcessed(messageId: string): Promise<void> {
  try {
    await supabaseAdmin.from("processed_emails").upsert({ message_id: messageId }, { onConflict: "message_id" });
  } catch { /* table may not exist yet */ }
}

async function isEmailProcessed(messageId: string): Promise<boolean> {
  try {
    const { data } = await supabaseAdmin
      .from("processed_emails")
      .select("message_id")
      .eq("message_id", messageId)
      .maybeSingle();
    return !!data;
  } catch { return false; }
}

// ── Main: check for replies ───────────────────────────────────────────────────

export async function checkForClientReplies(): Promise<{
  checked: number;
  newReplies: number;
  prospects: string[];
}> {
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN) {
    // Gmail not configured — skip silently
    return { checked: 0, newReplies: 0, prospects: [] };
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    await createSignal("hunter", "error", "Gmail auth failed — check GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN");
    return { checked: 0, newReplies: 0, prospects: [] };
  }

  // Check emails from last 48 hours
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString().split("T")[0].replace(/-/g, "/");
  const messages = await listRecentInboxEmails(accessToken, since);

  if (messages.length === 0) {
    return { checked: 0, newReplies: 0, prospects: [] };
  }

  let newReplies = 0;
  const repliedCompanies: string[] = [];

  for (const msg of messages) {
    // Skip if already processed
    const alreadyDone = await isEmailProcessed(msg.id);
    if (alreadyDone) continue;

    const details = await getEmailDetails(accessToken, msg.id);
    if (!details) continue;

    // Check if sender is a known prospect
    const prospect = await findProspectByEmail(details.from);
    if (prospect) {
      // Update status to "replied"
      await updateProspectStatus(prospect.id, "replied", `Reply: ${details.subject}\n${details.snippet}`);

      // Alert Kevin via Telegram
      await alertKevinAboutReply(prospect.company_name, details.from, details.subject, details.snippet);

      // Log to signals
      await createSignal(
        "forge",
        "response",
        `${prospect.company_name} replied to your cold email! Subject: ${details.subject}`,
        { prospect_id: prospect.id, email: details.from }
      );

      newReplies++;
      repliedCompanies.push(prospect.company_name);
    }

    // Mark as processed so we don't alert twice
    await markEmailAsProcessed(msg.id);
  }

  return {
    checked: messages.length,
    newReplies,
    prospects: repliedCompanies,
  };
}

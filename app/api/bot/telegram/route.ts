// POST /api/bot/telegram — Telegram bot webhook
// Handles inbound messages from anyone who messages the bot
// Sales leads, status checks, commands — all get instant AI responses
//
// Setup (one-time):
//   1. Create bot: t.me/BotFather → /newbot
//   2. Set webhook: https://api.telegram.org/bot{TOKEN}/setWebhook?url=https://the-hive-iota.vercel.app/api/bot/telegram
//   3. Add TELEGRAM_BOT_TOKEN to Vercel env vars
//
// Commands:
//   /start   — welcome + what we offer
//   /status  — live agent stats
//   /analyze — get free website audit
//   /pricing — see packages
//   /hire    — start hiring process
//   anything else → AI sales response

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const FOUNDER_CHAT = process.env.TELEGRAM_CHAT_ID;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Send a message back to the user
async function sendMessage(chatId: number | string, text: string, extra?: Record<string, unknown>) {
  if (!BOT_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown", ...extra }),
  }).catch(() => {});
}

// Get live agent stats
async function getLiveStats() {
  try {
    const { data: agents } = await supabaseAdmin.from("agents").select("status, tasks_completed");
    const active = (agents || []).filter(a => a.status === "working" || a.status === "thinking").length;
    const tasks = (agents || []).reduce((s, a) => s + (a.tasks_completed || 0), 0);
    return { active, tasks, total: (agents || []).length };
  } catch {
    return { active: 0, tasks: 0, total: 33 };
  }
}

// AI sales response using Groq
async function getSalesResponse(userMessage: string, userName: string): Promise<string> {
  if (!GROQ_API_KEY) return getStaticResponse(userMessage);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        max_tokens: 300,
        messages: [
          {
            role: "system",
            content: `You are HiveBot, the AI sales assistant for The Hive — the world's first autonomous AI agency.
The Hive has 33 AI agents in 7 teams running 24/7. We offer:
- Starter Sprint: $800 (content + 1 landing page)
- Growth Package: $1500 (full content + 3 sites + outreach)
- Full Agency: $4500 (unlimited, all 7 teams)
Free offer: /analyze for a free website audit at ${APP_URL}/analyze

Be concise, enthusiastic, and sales-focused. Max 3 sentences.
Always end with a clear next step (link to packages or free audit).
Packages: ${APP_URL}/packages | Free audit: ${APP_URL}/analyze | Live demo: ${APP_URL}/live`,
          },
          { role: "user", content: `Message from ${userName}: ${userMessage}` },
        ],
      }),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || getStaticResponse(userMessage);
  } catch {
    return getStaticResponse(userMessage);
  }
}

// Fallback static response if AI fails
function getStaticResponse(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes("price") || lower.includes("cost") || lower.includes("how much")) {
    return `💰 Our packages start at *$800*:\n• Starter Sprint ($800) — content + landing page\n• Growth ($1500) — full content + 3 sites\n• Full Agency ($4500) — unlimited, all 7 teams\n\n👉 ${APP_URL}/packages`;
  }
  if (lower.includes("work") || lower.includes("how") || lower.includes("what")) {
    return `🤖 33 AI agents in 7 teams — Content, Dev, Research, Business, Ops, Sales, Analytics. They run 24/7 with zero human input.\n\nSee them live: ${APP_URL}/live`;
  }
  return `👋 I'm HiveBot! We're the world's first autonomous AI agency — 33 agents running 24/7.\n\n🔍 Free audit: ${APP_URL}/analyze\n💼 Packages: ${APP_URL}/packages\n📊 Live demo: ${APP_URL}/live`;
}

export async function POST(req: NextRequest) {
  if (!BOT_TOKEN) {
    return NextResponse.json({ ok: false, error: "Bot not configured" }, { status: 400 });
  }

  const update = await req.json().catch(() => null);
  if (!update?.message) return NextResponse.json({ ok: true });

  const msg      = update.message;
  const chatId   = msg.chat?.id;
  const text      = msg.text || "";
  const userName = msg.from?.first_name || msg.from?.username || "there";
  const userId    = msg.from?.id;

  if (!chatId || !text) return NextResponse.json({ ok: true });

  // Alert founder about inbound messages (not from themselves)
  const isFounder = String(userId) === String(FOUNDER_CHAT) || String(chatId) === String(FOUNDER_CHAT);

  if (!isFounder && FOUNDER_CHAT) {
    // Non-blocking alert to Kevin
    sendMessage(FOUNDER_CHAT,
      `📩 *New inbound message!*\n\n` +
      `*From:* ${userName} (${userId})\n` +
      `*Chat:* ${chatId}\n` +
      `*Message:* ${text.slice(0, 200)}`
    ).catch(() => {});
  }

  // Handle commands
  if (text.startsWith("/start")) {
    await sendMessage(chatId,
      `🐝 *Welcome to The Hive!*\n\n` +
      `We're the world's first autonomous AI agency — 33 agents running 24/7 to grow your business.\n\n` +
      `*What we do:*\n` +
      `• Create content (blogs, social, videos)\n` +
      `• Build websites (landing pages, full sites)\n` +
      `• Run SEO & outreach campaigns\n` +
      `• Research your market\n\n` +
      `*Quick links:*\n` +
      `🔍 Free website audit → ${APP_URL}/analyze\n` +
      `💼 See packages → ${APP_URL}/packages\n` +
      `📊 Watch agents live → ${APP_URL}/live\n\n` +
      `Just ask me anything! 💬`
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/status")) {
    const stats = await getLiveStats();
    await sendMessage(chatId,
      `📊 *The Hive — Live Status*\n\n` +
      `🤖 Total agents: *${stats.total}*\n` +
      `⚡ Active right now: *${stats.active}*\n` +
      `✅ Tasks completed: *${stats.tasks.toLocaleString()}*\n\n` +
      `See full dashboard: ${APP_URL}/live`
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/analyze")) {
    await sendMessage(chatId,
      `🔍 *Free Website Audit*\n\n` +
      `Our AI agents will analyze your site in 60 seconds:\n` +
      `• SEO score\n• Page speed\n• Conversion rate\n• Copy quality\n• Mobile UX\n\n` +
      `👉 ${APP_URL}/analyze\n\n` +
      `_100% free. No credit card. Report in your inbox in 2 minutes._`
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/pricing") || text.startsWith("/packages")) {
    await sendMessage(chatId,
      `💼 *The Hive — Service Packages*\n\n` +
      `*Starter Sprint — $800*\n` +
      `Content creation + 1 landing page + SEO setup\n\n` +
      `*Growth Package — $1,500*\n` +
      `Full content team + 3 websites + email outreach\n\n` +
      `*Full Agency — $4,500/mo*\n` +
      `All 7 teams, unlimited output, dedicated agents\n\n` +
      `👉 ${APP_URL}/packages\n\n` +
      `_Questions? Just ask — I'm here 24/7._`
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/hire")) {
    await sendMessage(chatId,
      `🚀 *Let's get started!*\n\n` +
      `Click below to choose your package:\n` +
      `👉 ${APP_URL}/packages\n\n` +
      `Or start with a free audit of your website:\n` +
      `👉 ${APP_URL}/analyze\n\n` +
      `_You'll get your first deliverable within 48 hours of signing up._`
    );
    return NextResponse.json({ ok: true });
  }

  // For anything else — AI sales response
  const response = await getSalesResponse(text, userName);
  await sendMessage(chatId, response);

  // Log interaction to signals table
  try {
    await supabaseAdmin.from("signals").insert({
      agent_id: "hivemind",
      type: "info",
      message: `Telegram inquiry from ${userName}: "${text.slice(0, 100)}"`,
      metadata: { source: "telegram_bot", chatId, userId, text: text.slice(0, 500) },
    });
  } catch {} // non-critical

  return NextResponse.json({ ok: true });
}

// GET — used for webhook verification
export async function GET() {
  return NextResponse.json({
    status: "HiveBot webhook active",
    commands: ["/start", "/status", "/analyze", "/pricing", "/hire"],
    app: APP_URL,
  });
}

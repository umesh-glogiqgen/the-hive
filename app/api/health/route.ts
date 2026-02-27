// /api/health — Real-time status of every service Kevin cares about
// Visit this URL to instantly know what's working and what isn't.

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface Check {
  name: string;
  status: "ok" | "error" | "not_configured";
  detail?: string;
}

async function checkTelegram(): Promise<Check> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { name: "Telegram", status: "not_configured", detail: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing" };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: AbortSignal.timeout(5000) });
    const data = await res.json();
    if (data.ok) return { name: "Telegram", status: "ok", detail: `@${data.result.username}` };
    return { name: "Telegram", status: "error", detail: data.description };
  } catch (e) {
    return { name: "Telegram", status: "error", detail: String(e) };
  }
}

async function checkBluesky(): Promise<Check> {
  const handle = process.env.BLUESKY_HANDLE;
  const pw = process.env.BLUESKY_APP_PASSWORD;
  if (!handle || !pw) return { name: "Bluesky", status: "not_configured", detail: "BLUESKY_HANDLE or BLUESKY_APP_PASSWORD missing" };
  try {
    const res = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: handle, password: pw }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { name: "Bluesky", status: "ok", detail: handle };
    const err = await res.text();
    return { name: "Bluesky", status: "error", detail: err.slice(0, 80) };
  } catch (e) {
    return { name: "Bluesky", status: "error", detail: String(e) };
  }
}

async function checkSupabase(): Promise<Check> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || url.includes("placeholder") || !key || key.includes("placeholder")) {
    return { name: "Supabase", status: "not_configured", detail: "NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing" };
  }
  try {
    const { count, error } = await supabaseAdmin.from("agents").select("*", { count: "exact", head: true });
    if (error) return { name: "Supabase", status: "error", detail: error.message };
    return { name: "Supabase", status: "ok", detail: `${count} agents in DB` };
  } catch (e) {
    return { name: "Supabase", status: "error", detail: String(e) };
  }
}

async function checkResend(): Promise<Check> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { name: "Resend (Email)", status: "not_configured", detail: "RESEND_API_KEY missing" };
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json();
      const domains = (data.data as Array<{ name: string; status: string }> | undefined)?.map(d => `${d.name}(${d.status})`).join(", ") || "no domains";
      const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
      const warning = from.includes("onboarding@resend.dev") ? " ⚠️ using temp domain" : "";
      return { name: "Resend (Email)", status: "ok", detail: `FROM: ${from}${warning} | ${domains}` };
    }
    return { name: "Resend (Email)", status: "error", detail: `HTTP ${res.status}` };
  } catch (e) {
    return { name: "Resend (Email)", status: "error", detail: String(e) };
  }
}

async function checkNvidia(): Promise<Check> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return { name: "NVIDIA NIM (AI)", status: "not_configured", detail: "NVIDIA_API_KEY missing — get free key at build.nvidia.com" };
  try {
    const res = await fetch("https://integrate.api.nvidia.com/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return { name: "NVIDIA NIM (AI)", status: "ok", detail: "Kimi K2.5 ready" };
    return { name: "NVIDIA NIM (AI)", status: "error", detail: `HTTP ${res.status}` };
  } catch (e) {
    return { name: "NVIDIA NIM (AI)", status: "error", detail: String(e) };
  }
}

async function checkGroq(): Promise<Check> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return { name: "Groq (AI)", status: "not_configured", detail: "GROQ_API_KEY missing" };
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return { name: "Groq (AI)", status: "ok", detail: "API key valid" };
    return { name: "Groq (AI)", status: "error", detail: `HTTP ${res.status}` };
  } catch (e) {
    return { name: "Groq (AI)", status: "error", detail: String(e) };
  }
}

async function checkGemini(): Promise<Check> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { name: "Gemini (AI)", status: "not_configured", detail: "GEMINI_API_KEY missing" };
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return { name: "Gemini (AI)", status: "ok", detail: "API key valid" };
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    return { name: "Gemini (AI)", status: "error", detail: err?.error?.message || `HTTP ${res.status}` };
  } catch (e) {
    return { name: "Gemini (AI)", status: "error", detail: String(e) };
  }
}

async function checkTwitter(): Promise<Check> {
  const key = process.env.TWITTER_API_KEY;
  const secret = process.env.TWITTER_API_SECRET;
  const token = process.env.TWITTER_ACCESS_TOKEN;
  const tokenSecret = process.env.TWITTER_ACCESS_SECRET ?? process.env.TWITTER_ACCESS_TOKEN_SECRET;
  if (!key || !secret || !token || !tokenSecret) {
    const missing = [!key && "API_KEY", !secret && "API_SECRET", !token && "ACCESS_TOKEN", !tokenSecret && "ACCESS_SECRET"].filter(Boolean);
    return { name: "Twitter/X", status: "not_configured", detail: `Missing: ${missing.join(", ")}` };
  }
  return { name: "Twitter/X", status: "ok", detail: "All 4 keys present (not verified live)" };
}

async function checkDiscord(): Promise<Check> {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return { name: "Discord", status: "not_configured", detail: "DISCORD_WEBHOOK_URL missing" };
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) return { name: "Discord", status: "ok", detail: "Webhook valid" };
    return { name: "Discord", status: "error", detail: `HTTP ${res.status}` };
  } catch (e) {
    return { name: "Discord", status: "error", detail: String(e) };
  }
}

async function checkPollinations(): Promise<Check> {
  try {
    const res = await fetch(
      "https://image.pollinations.ai/prompt/test?width=64&height=64&seed=1&nologo=true",
      { signal: AbortSignal.timeout(15000) }
    );
    // Pollinations returns the image directly — any 2xx response means it's working
    // (content-type can be text/plain on some CDN edge responses, but the image loads fine)
    if (res.ok) return { name: "Pollinations (Images)", status: "ok", detail: "Generating images" };
    return { name: "Pollinations (Images)", status: "error", detail: `HTTP ${res.status}` };
  } catch (e) {
    return { name: "Pollinations (Images)", status: "error", detail: String(e) };
  }
}

async function checkAppUrl(): Promise<Check> {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url || url.includes("localhost")) {
    return {
      name: "App URL",
      status: "error",
      detail: `NEXT_PUBLIC_APP_URL=${url || "not set"} — set real Vercel URL in dashboard, else all email links go to localhost`,
    };
  }
  return { name: "App URL", status: "ok", detail: url };
}

async function checkPostsCount(): Promise<Check> {
  try {
    const { count, error } = await supabaseAdmin.from("posts").select("*", { count: "exact", head: true });
    if (error) return { name: "Blog Posts (DB)", status: "error", detail: error.message };
    return { name: "Blog Posts (DB)", status: "ok", detail: `${count} posts saved` };
  } catch (e) {
    return { name: "Blog Posts (DB)", status: "error", detail: String(e) };
  }
}

async function checkProspectsWithEmail(): Promise<Check> {
  try {
    const { count: total } = await supabaseAdmin.from("prospects").select("*", { count: "exact", head: true });
    const { count: withEmail } = await supabaseAdmin
      .from("prospects")
      .select("*", { count: "exact", head: true })
      .neq("email", "");
    if (withEmail === 0 || withEmail === null) {
      return { name: "Prospects (Outreach)", status: "error", detail: `${total} prospects, 0 have email — outreach sends nothing` };
    }
    return { name: "Prospects (Outreach)", status: "ok", detail: `${total} total, ${withEmail} with email` };
  } catch (e) {
    return { name: "Prospects (Outreach)", status: "error", detail: String(e) };
  }
}

export async function GET(req: NextRequest) {
  const forceAlert = req.nextUrl.searchParams.get("alert") === "1";
  const start = Date.now();

  // Run all checks in parallel
  const checks = await Promise.all([
    checkAppUrl(),
    checkSupabase(),
    checkTelegram(),
    checkBluesky(),
    checkTwitter(),
    checkDiscord(),
    checkNvidia(),
    checkGroq(),
    checkGemini(),
    checkResend(),
    checkPollinations(),
    checkPostsCount(),
    checkProspectsWithEmail(),
  ]);

  const ok           = checks.filter(c => c.status === "ok").length;
  const errors       = checks.filter(c => c.status === "error").length;
  const notConfigured = checks.filter(c => c.status === "not_configured").length;
  const elapsedMs    = Date.now() - start;

  // Send Telegram alert when errors exist OR forced via ?alert=1
  if (errors > 0 || forceAlert) {
    const token  = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ALERT_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
    if (token && chatId) {
      const statusIcon = errors > 0 ? "🔴" : "✅";
      const lines = checks.map(c => {
        const icon = c.status === "ok" ? "✅" : c.status === "error" ? "❌" : "⚙️";
        return `${icon} <b>${c.name}</b>${c.detail ? ` — ${c.detail}` : ""}`;
      });
      const msg = [
        `${statusIcon} <b>Hive Health Report</b>`,
        `${ok} OK · ${errors} errors · ${notConfigured} not configured`,
        `Ran ${checks.length} checks in ${elapsedMs}ms`,
        "",
        ...lines,
        "",
        `🕐 ${new Date().toUTCString()}`,
        `🔗 <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}/api/health">View live</a>`,
      ].join("\n");
      // Fire and forget — don't block the response
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: msg, parse_mode: "HTML", disable_web_page_preview: true }),
      }).catch(() => {});
    }
  }

  return NextResponse.json({
    summary: { ok, errors, not_configured: notConfigured, total: checks.length },
    checks,
    elapsedMs,
    timestamp: new Date().toISOString(),
  });
}

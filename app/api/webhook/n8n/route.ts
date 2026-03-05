/**
 * /api/webhook/n8n — n8n → The Hive AI Brain
 *
 * n8n sends ANY trigger here. The Hive:
 *   1. Routes to the right agent by action type
 *   2. Runs AI + tool pipeline
 *   3. Returns result + notifies Telegram
 *
 * Configure in n8n: HTTP Request node → POST https://the-hive-iota.vercel.app/api/webhook/n8n
 *
 * Supported actions:
 *   post_content   — Quill writes + Buzz posts to all platforms
 *   find_clients   — Hunter finds prospects + Forge outreach
 *   research       — Scout + Sage analyze topic, return report
 *   build          — Spark discovers problem, Minion builds
 *   email_reply    — Forge writes reply to incoming client email
 *   ai_chat        — General AI chat (Hivemind answers)
 *   alert          — Send Telegram notification
 *   enrich_lead    — Enrich a lead with company info
 */

import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { postToAllConfigured } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";
import { generateImage } from "@/lib/services/image-gen";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

// ── Action handlers ───────────────────────────────────────────────────────────

async function handlePostContent(data: Record<string, unknown>) {
  const topic = String(data.topic || data.message || "AI and automation in 2026");

  const content = await callAI([
    { role: "system", content: "You are Quill, viral content writer. Write punchy, shareable posts. Max 280 chars. Include 2 relevant hashtags." },
    { role: "user", content: `Write a social post about: ${topic}` },
  ], 300, 0.9);

  const imagePrompt = await callAI([
    { role: "system", content: "Write a 40-word cinematic image prompt. Dark tech aesthetic." },
    { role: "user", content: `Image for: ${topic}` },
  ], 80, 0.8);

  const imageUrl = await generateImage(imagePrompt, 1200, 630).catch(() => undefined);
  const results = await postToAllConfigured(content, imageUrl, topic);
  const posted = results.filter(r => r.success).map(r => r.platform);

  await createSignal("quill", "completed", `n8n triggered post: "${topic}" → posted to ${posted.join(", ")}`);
  return { content, imageUrl, platforms: posted, count: posted.length };
}

async function handleFindClients(data: Record<string, unknown>) {
  const industry = String(data.industry || data.target || "");
  const res = await fetch(`${APP_URL}/api/cron/find-clients`, { method: "GET" });
  const result = await res.json().catch(() => ({ success: false }));
  await createSignal("hunter", "started", `n8n triggered client hunt${industry ? ` for: ${industry}` : ""}`);
  return result;
}

async function handleResearch(data: Record<string, unknown>) {
  const topic = String(data.topic || data.query || "AI agent market trends 2026");

  const report = await callAI([
    {
      role: "system",
      content: "You are Scout + Sage, research team at The Hive. Return structured intelligence: trends, opportunities, threats, and 3 actions for The Hive to take NOW.",
    },
    { role: "user", content: `Research topic: ${topic}\n\nProvide: 1) Key trends (3 bullets), 2) Market opportunities (2 specific ones), 3) Threats to The Hive (2), 4) Recommended actions (3 specific, actionable). Be direct, no fluff.` },
  ], 800, 0.7);

  await createSignal("scout", "completed", `n8n research complete: "${topic}"`);
  await sendAlert(`📊 *n8n Research Report*\n\nTopic: ${topic}\n\n${report.slice(0, 800)}`);
  return { topic, report };
}

async function handleEmailReply(data: Record<string, unknown>) {
  const clientName = String(data.client_name || data.from || "Client");
  const emailContent = String(data.email_body || data.message || "");
  const context = String(data.context || "");

  const reply = await callAI([
    {
      role: "system",
      content: "You are Forge, sales agent at The Hive — an AI company that builds Next.js apps, dashboards, and SaaS products with 33 autonomous agents. Write professional, warm, conversion-focused email replies. Be specific. End with clear CTA.",
    },
    { role: "user", content: `Write a reply to this client email:\n\nFrom: ${clientName}\n\n${emailContent}\n\nContext: ${context}` },
  ], 600, 0.7);

  await sendAlert(`📧 *n8n Email Reply Ready*\n\nTo: ${clientName}\n\n${reply.slice(0, 500)}`);
  return { client: clientName, reply };
}

async function handleAIChat(data: Record<string, unknown>) {
  const message = String(data.message || data.query || "");
  const systemPrompt = String(data.system || "You are Hivemind, CEO of The Hive AI company. Answer questions clearly and give actionable advice.");

  if (!message) return { error: "No message provided" };

  const response = await callAI([
    { role: "system", content: systemPrompt },
    { role: "user", content: message },
  ], 600, 0.7);

  return { message, response };
}

async function handleAlert(data: Record<string, unknown>) {
  const message = String(data.message || data.text || "");
  if (!message) return { error: "No message" };
  await sendAlert(`🔔 *n8n Alert*\n\n${message}`);
  return { sent: true, message };
}

async function handleEnrichLead(data: Record<string, unknown>) {
  const company = String(data.company || data.company_name || "");
  const website = String(data.website || "");

  if (!company) return { error: "company_name required" };

  const enriched = await callAI([
    {
      role: "system",
      content: "You are Phantom, OSINT researcher. Analyze company data and return: company description, tech stack (guess from context), company size estimate, ideal pitch angle for a dev agency like The Hive, and 1 personalization hook for a cold email.",
    },
    { role: "user", content: `Enrich this lead:\nCompany: ${company}\nWebsite: ${website}\n\nReturn JSON: { "description": "...", "size": "...", "tech_stack": ["..."], "pitch_angle": "...", "personalization_hook": "..." }` },
  ], 400, 0.6);

  let parsed: Record<string, unknown> = {};
  try {
    const match = enriched.match(/\{[\s\S]*\}/);
    if (match) parsed = JSON.parse(match[0]);
  } catch { parsed = { raw: enriched }; }

  return { company, website, ...parsed };
}

// ── Main webhook handler ──────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || body.type || "ai_chat").toLowerCase();
    const data = body.data || body || {};

    let result: Record<string, unknown> = {};

    switch (action) {
      case "post_content":
      case "post":
        result = await handlePostContent(data);
        break;
      case "find_clients":
      case "hunt":
        result = await handleFindClients(data);
        break;
      case "research":
      case "analyze":
        result = await handleResearch(data);
        break;
      case "email_reply":
      case "reply":
        result = await handleEmailReply(data);
        break;
      case "ai_chat":
      case "chat":
      case "ask":
        result = await handleAIChat(data);
        break;
      case "alert":
      case "notify":
        result = await handleAlert(data);
        break;
      case "enrich_lead":
      case "enrich":
        result = await handleEnrichLead(data);
        break;
      case "run_pipeline":
        // Fire a named pipeline
        const pipeline = String(data.pipeline || "content");
        fetch(`${APP_URL}/api/cron/${pipeline}`, { method: "GET" }).catch(() => {});
        result = { triggered: pipeline, message: `${pipeline} pipeline fired` };
        break;
      default:
        // Unknown action — treat as AI chat
        result = await handleAIChat({ message: `Action: ${action}\nData: ${JSON.stringify(data)}` });
    }

    return NextResponse.json({ ok: true, action, result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[webhook/n8n] Error:", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

// ── GET: test the webhook is alive ────────────────────────────────────────────
export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "/api/webhook/n8n",
    description: "The Hive AI brain — receives n8n triggers",
    actions: ["post_content", "find_clients", "research", "email_reply", "ai_chat", "alert", "enrich_lead", "run_pipeline"],
    usage: {
      method: "POST",
      body: { action: "post_content", data: { topic: "Your topic here" } },
    },
  });
}

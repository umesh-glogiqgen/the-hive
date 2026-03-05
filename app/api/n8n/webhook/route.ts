import { NextResponse } from "next/server";
import { findProspectsWorldwide, saveProspect } from "@/lib/services/prospect-service";
import { startProspectOutreach, sendNextFollowUp } from "@/lib/services/outreach-service";
import { createTask } from "@/lib/services/task-service";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin as supabase } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";

/**
 * POST /api/n8n/webhook
 * Receives automation triggers from n8n workflows.
 *
 * Supported events:
 *   { event: "prospect_hunt" }                          → find new prospects
 *   { event: "send_followup", prospect_id }             → send next email in sequence
 *   { event: "prospect_found", prospect: {...} }        → save a found prospect
 *   { event: "outreach_start", prospect_id }            → start outreach for prospect
 *   { event: "reply_received", prospect_id, reply }     → mark prospect as replied
 *   { event: "daily_pipeline" }                         → full daily business pipeline
 *   { event: "mark_won", prospect_id, deal_value }      → mark prospect as won client
 *
 * Security: Basic token check via N8N_WEBHOOK_TOKEN env var
 */
export async function POST(req: Request) {
  // Optional token auth (set N8N_WEBHOOK_TOKEN in .env.local)
  const token = req.headers.get("x-webhook-token") || req.headers.get("authorization");
  const expectedToken = process.env.N8N_WEBHOOK_TOKEN;
  if (expectedToken && token !== expectedToken && token !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { event } = body;

  console.log(`[n8n webhook] event: ${event}`, body);

  // ── Run full prospect hunt ─────────────────────────────────────────────────
  if (event === "prospect_hunt") {
    const result = await findProspectsWorldwide();
    return NextResponse.json({ success: true, ...result });
  }

  // ── Send follow-up email for a specific prospect ──────────────────────────
  if (event === "send_followup") {
    const { prospect_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    const sent = await sendNextFollowUp(prospect_id);
    return NextResponse.json({ success: true, sent });
  }

  // ── Receive a prospect from external source (browser extension, manual, etc.) ─
  if (event === "prospect_found") {
    const { prospect } = body;
    if (!prospect?.company_name || !prospect?.need) {
      return NextResponse.json({ error: "prospect.company_name and prospect.need required" }, { status: 400 });
    }

    const saved = await saveProspect({
      company_name: prospect.company_name,
      contact_name: prospect.contact_name,
      email:        prospect.email,
      website:      prospect.website,
      platform:     prospect.platform || "n8n",
      source_url:   prospect.source_url,
      need:         prospect.need,
      budget:       prospect.budget,
      industry:     prospect.industry,
      location:     prospect.location,
      score:        prospect.score,
      found_by:     "hunter",
    });

    return NextResponse.json({ success: !!saved, prospect: saved });
  }

  // ── Start outreach for a prospect ─────────────────────────────────────────
  if (event === "outreach_start") {
    const { prospect_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    const { data: prospect } = await supabase
      .from("prospects")
      .select("*")
      .eq("id", prospect_id)
      .single();

    if (!prospect) return NextResponse.json({ error: "prospect not found" }, { status: 404 });

    await startProspectOutreach(prospect);
    return NextResponse.json({ success: true, message: "Outreach sequence started" });
  }

  // ── Mark prospect as replied ──────────────────────────────────────────────
  if (event === "reply_received") {
    const { prospect_id, reply, email_id } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    // Update outreach_campaigns record
    if (email_id) {
      await supabase
        .from("outreach_campaigns")
        .update({
          status:     "replied",
          replied_at: new Date().toISOString(),
          reply_text: reply || "",
        })
        .eq("id", email_id);
    } else {
      // Update most recent sent email
      await supabase
        .from("outreach_campaigns")
        .update({
          status:     "replied",
          replied_at: new Date().toISOString(),
          reply_text: reply || "",
        })
        .eq("prospect_id", prospect_id)
        .eq("status", "sent")
        .order("email_number", { ascending: false })
        .limit(1);
    }

    // Update prospect status
    await supabase
      .from("prospects")
      .update({ status: "replied", updated_at: new Date().toISOString() })
      .eq("id", prospect_id);

    await createSignal(
      "forge",
      "response",
      `Prospect replied — need to follow up with proposal`,
      { prospect_id, reply: (reply || "").slice(0, 200) }
    );

    return NextResponse.json({ success: true });
  }

  // ── Daily pipeline: find prospects + start sequences for new ones ─────────
  if (event === "daily_pipeline") {
    // 1. Find new prospects
    const result = await findProspectsWorldwide();

    // 2. Queue a forge task to write personalized proposals for replied prospects
    await createTask(
      "Write proposals for replied prospects",
      "Check prospects table for status='replied'. For each, write a detailed project proposal and send via email. Update status to 'proposal_sent'.",
      "forge",
      9
    );

    await createSignal(
      "hivemind",
      "completed",
      `Daily pipeline complete — ${result.saved} new prospects, proposals queued for replied leads`,
      { prospects_saved: result.saved, platforms: result.platforms }
    );

    return NextResponse.json({ success: true, ...result });
  }

  // ── Mark prospect as won (paying client) ─────────────────────────────────
  if (event === "mark_won") {
    const { prospect_id, deal_value } = body;
    if (!prospect_id) return NextResponse.json({ error: "prospect_id required" }, { status: 400 });

    await supabase
      .from("prospects")
      .update({
        status:     "won",
        notes:      deal_value ? `Deal value: $${deal_value}` : "Won",
        updated_at: new Date().toISOString(),
      })
      .eq("id", prospect_id);

    await createSignal(
      "ledger",
      "won",
      `New client won${deal_value ? ` — $${deal_value}` : ""}`,
      { prospect_id, deal_value }
    );

    return NextResponse.json({ success: true });
  }

  // ── V1 Pipeline events (new clean 7-agent pipeline) ─────────────────────
  if (event === "v1_run") {
    // Trigger full V1 pipeline: Scout→Quill→Pixel→Buzz→Hunter→Minion→Ledger
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const res = await fetch(`${APP_URL}/api/v1/run`, { signal: AbortSignal.timeout(290_000) });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: true, triggered: "v1_pipeline", ...data });
  }

  if (event === "v1_content") {
    // Just content: Scout+Quill+Pixel+Buzz (no Hunter/Minion)
    const { topic } = body;
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const url = topic ? `${APP_URL}/api/v1/run?topic=${encodeURIComponent(topic)}` : `${APP_URL}/api/v1/run`;
    const res = await fetch(url, { signal: AbortSignal.timeout(290_000) });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: true, triggered: "v1_content", ...data });
  }

  if (event === "v1_status") {
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const res = await fetch(`${APP_URL}/api/v1/status`, { signal: AbortSignal.timeout(10_000) });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: true, ...data });
  }

  if (event === "v1_hunt") {
    // Real Hunter — HN + Reddit leads with actual emails
    const { getHNLeads, getRedditLeads } = await import("@/lib/v1/hunter");
    const { sendEmail } = await import("@/lib/services/email-service");
    const { postToTelegram } = await import("@/lib/services/social-post");
    const [hnLeads, redditLeads] = await Promise.all([getHNLeads(), getRedditLeads()]);
    const leads = [...hnLeads, ...redditLeads];
    if (leads.length > 0) {
      const KEVIN = process.env.FOUNDER_EMAIL || "klenin795@gmail.com";
      const lead = leads[0];
      const html = `<p>Hi,</p><p>I saw your post looking for freelance help.</p><p>We're <b>The Hive</b> — AI-powered dev team. We build websites, apps, and automation fast.</p><p>Can we jump on a quick call?</p><p>Best,<br/>Kevin<br/>${KEVIN}</p>`;
      const emailResult = await sendEmail(lead.email, "Quick note from The Hive", html).catch(() => ({ success: false }));
      await postToTelegram(`🎯 n8n Hunter: ${leads.length} leads (HN:${hnLeads.length} Reddit:${redditLeads.length})\nEmailed: ${lead.email} ${emailResult.success ? "✅" : "❌"}`).catch(() => {});
      return NextResponse.json({ success: true, triggered: "v1_hunt", total: leads.length, emailed: lead.email, emailSent: emailResult.success });
    }
    return NextResponse.json({ success: true, triggered: "v1_hunt", total: 0, message: "No leads with emails found this run" });
  }

  if (event === "v1_build") {
    // Dev team: Spark→Flux→Minion→Lint→Xalt — builds a real app + sends code to Telegram
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const res = await fetch(`${APP_URL}/api/v1/build`, { signal: AbortSignal.timeout(290_000) });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: true, triggered: "v1_build", ...data });
  }

  if (event === "v1_money") {
    // MoneyPrinterV2: generate YouTube Shorts scripts → send all 3 to Telegram
    const { runMoneyPrinterPipeline } = await import("@/lib/v1/money-printer");
    const result = await runMoneyPrinterPipeline();
    return NextResponse.json({
      success: true, triggered: "v1_money",
      scripts: result.scripts.length, telegramSent: result.telegramSent,
      niches: result.scripts.map(s => s.niche),
    });
  }

  // ── Claws: ZeroClaw task router (local port 8080) ────────────────────────
  if (event === "claw_route") {
    const { task, priority = "normal" } = body;
    if (!task) return NextResponse.json({ error: "task required" }, { status: 400 });
    try {
      const res = await fetch("http://localhost:8080/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, priority }),
        signal: AbortSignal.timeout(10_000),
      });
      const data = await res.json().catch(() => ({}));
      return NextResponse.json({ success: true, triggered: "claw_route", zeroclaw: data });
    } catch {
      // ZeroClaw not running locally — fall back to V1 pipeline
      const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
      await fetch(`${APP_URL}/api/v1/run`, { signal: AbortSignal.timeout(30_000) }).catch(() => {});
      return NextResponse.json({ success: true, triggered: "claw_route", fallback: "v1_pipeline", note: "ZeroClaw not running locally" });
    }
  }

  // ── Claws: ClawDeck kanban status (local port 3010) ───────────────────────
  if (event === "claw_status") {
    try {
      const res = await fetch("http://localhost:3010/api/v1/tasks", { signal: AbortSignal.timeout(5_000) });
      const data = await res.json().catch(() => ({}));
      return NextResponse.json({ success: true, triggered: "claw_status", clawdeck: data });
    } catch {
      return NextResponse.json({ success: true, triggered: "claw_status", note: "ClawDeck not running locally — start it on port 3010" });
    }
  }

  // ── NEXUS: Voice command → route to best Hive event ─────────────────────
  if (event === "voice_command") {
    const { command } = body;
    if (!command) return NextResponse.json({ error: "command required" }, { status: 400 });

    // Natural language → Hive event mapping
    const eventMap: [string, string][] = [
      ["find client", "v1_hunt"],   ["hunt", "v1_hunt"],    ["outreach", "v1_hunt"],
      ["post content", "v1_content"], ["write", "v1_content"], ["publish", "v1_content"],
      ["build", "v1_build"],         ["code", "v1_build"],    ["develop", "v1_build"],
      ["run pipeline", "v1_run"],    ["full pipeline", "v1_run"],
      ["money printer", "v1_money"], ["youtube", "v1_money"], ["short", "v1_money"],
      ["daily", "daily_pipeline"],   ["pipeline", "v1_run"],
      ["status", "v1_status"],       ["how are", "v1_status"],
    ];

    const cmd = command.toLowerCase();
    const matched = eventMap.find(([keyword]) => cmd.includes(keyword));
    const targetEvent = matched ? matched[1] : "v1_status";

    // Recursively trigger the matched event
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const res = await fetch(`${APP_URL}/api/n8n/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: targetEvent }),
      signal: AbortSignal.timeout(60_000),
    }).catch(() => null);

    const data = res ? await res.json().catch(() => ({})) : {};
    return NextResponse.json({ success: true, triggered: targetEvent, from_command: command, ...data });
  }

  // ── NEXUS: Analyze a screenshot (Gemini Vision) ──────────────────────────
  if (event === "screen_analyze") {
    const { imageBase64, question = "What is on the screen?" } = body;
    if (!imageBase64) return NextResponse.json({ error: "imageBase64 required" }, { status: 400 });

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) return NextResponse.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: `${question}\n\nAnalyze this screenshot and answer concisely.` },
              { inline_data: { mime_type: "image/jpeg", data: imageBase64 } },
            ],
          }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.3 },
        }),
        signal: AbortSignal.timeout(20_000),
      }
    );

    const data = await res.json().catch(() => ({}));
    const analysis = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "Could not analyze screenshot";
    return NextResponse.json({ success: true, triggered: "screen_analyze", analysis });
  }

  // ── Ollama local AI (free, unlimited, offline) ────────────────────────────
  if (event === "ollama_ask") {
    const { prompt, model = "llama3.2" } = body;
    if (!prompt) return NextResponse.json({ error: "prompt required" }, { status: 400 });
    const host = process.env.OLLAMA_HOST || "http://localhost:11434";
    try {
      const res = await fetch(`${host}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt, stream: false }),
        signal: AbortSignal.timeout(60_000),
      });
      const data = await res.json();
      return NextResponse.json({ success: true, triggered: "ollama_ask", response: data.response, model });
    } catch {
      // Ollama not running — use callAI fallback chain (Gemini/Groq/etc)
      const { callAI } = await import("@/lib/services/ai-service");
      const response = await callAI([{ role: "user", content: prompt }], 800, 0.7).catch(() => "AI unavailable");
      return NextResponse.json({ success: true, triggered: "ollama_ask", response, model: "cloud_fallback" });
    }
  }

  // ── Phase 9: Perplexica search via n8n ───────────────────────────────────
  if (event === "perplexica_search") {
    const { query, mode = "balanced" } = body;
    if (!query) return NextResponse.json({ error: "query required" }, { status: 400 });
    const { smartSearch, formatForAgent } = await import("@/lib/services/perplexica-service");
    const result = await smartSearch(query, mode);
    return NextResponse.json({ success: true, query, answer: result.answer, sources: result.sources, formatted: formatForAgent(result) });
  }

  // ── Phase 9: AirLLM RAG query via n8n ────────────────────────────────────
  if (event === "airllm_query") {
    const { question } = body;
    if (!question) return NextResponse.json({ error: "question required" }, { status: 400 });
    const { isAirLLMAvailable, sageResearch } = await import("@/lib/services/airllm-rag-service");
    const running = await isAirLLMAvailable();
    if (!running) return NextResponse.json({ success: false, error: "AirLLM offline", startCommand: "cd _repos/airllm && python api_wrapper.py" });
    const answer = await sageResearch(question);
    return NextResponse.json({ success: true, question, answer });
  }

  // ── Phase 9: FOUNDERS scan via n8n ───────────────────────────────────────
  if (event === "founders_scan") {
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
    const res = await fetch(`${APP_URL}/api/cron/founders`, { signal: AbortSignal.timeout(290_000) });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: true, triggered: "founders_scan", ...data });
  }

  // ── Phase 9: Sovereign agent tick via n8n ────────────────────────────────
  if (event === "agent_tick") {
    const { agentId, task } = body;
    const { runAgentTurn } = await import("@/lib/services/automaton-service");
    if (!agentId || !task) return NextResponse.json({ error: "agentId and task required" }, { status: 400 });
    const result = await runAgentTurn(agentId, task);
    return NextResponse.json({ success: true, ...result });
  }

  // ── Phase 9: content_posted / content_failed log ─────────────────────────
  if (event === "content_posted" || event === "content_failed") {
    const { createSignal } = await import("@/lib/services/signal-service");
    const agent = event === "content_posted" ? "buzz" : "sentinel";
    const type = event === "content_posted" ? "completed" : "error";
    const msg = event === "content_posted"
      ? `n8n: Content posted successfully — ${body.platforms || "unknown"}`
      : `n8n: Content pipeline failed — ${body.error || "unknown error"}`;
    await createSignal(agent, type, msg);
    return NextResponse.json({ success: true, logged: event });
  }

  return NextResponse.json(
    {
      error: "Unknown event",
      supported: [
        "prospect_hunt", "send_followup", "prospect_found", "outreach_start",
        "reply_received", "daily_pipeline", "mark_won",
        "v1_run", "v1_content", "v1_status", "v1_hunt", "v1_build", "v1_money",
        "claw_route", "claw_status", "ollama_ask",
        "voice_command", "screen_analyze",
        // Phase 9
        "perplexica_search", "airllm_query", "founders_scan", "agent_tick",
        "content_posted", "content_failed",
      ],
    },
    { status: 400 }
  );
}

/**
 * GET /api/n8n/webhook
 * Health check + list of supported events (for n8n configuration)
 */
export async function GET() {
  return NextResponse.json({
    status: "ready",
    endpoint: "/api/n8n/webhook",
    events: [
      "prospect_hunt    — find new clients worldwide",
      "send_followup    — send next follow-up email",
      "prospect_found   — save a found prospect",
      "outreach_start   — start 7-email sequence",
      "reply_received   — mark prospect as replied",
      "daily_pipeline   — full daily business run",
      "mark_won         — mark prospect as won client",
    ],
    auth: process.env.N8N_WEBHOOK_TOKEN ? "token required (x-webhook-token header)" : "no auth (set N8N_WEBHOOK_TOKEN to secure)",
  });
}

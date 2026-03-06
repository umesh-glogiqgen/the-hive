/**
 * THE HIVE — V1 AGENTS
 * 7 agents, clean, correct, simple.
 * Uses: api.airforce (free AI, no key), Pollinations (free images), Telegram, Bluesky
 *
 * Agents:
 * 1. Scout   — finds a trending topic
 * 2. Quill   — writes social post + blog excerpt
 * 3. Pixel   — generates image
 * 4. Buzz    — posts to Telegram + Bluesky
 * 5. Hunter  — finds client leads
 * 6. Minion  — builds code templates
 * 7. Ledger  — logs all results
 */

import { callAI } from "@/lib/services/ai-service";
import { generateImage } from "@/lib/services/image-gen";
import { postToTelegram, postToBluesky, postToTwitter, postToDiscord } from "@/lib/services/social-post";
import { getHNLeads, getRedditLeads, formatLeadsForTelegram } from "@/lib/v1/hunter";
import { sendEmail } from "@/lib/services/email-service";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface V1Result {
  agent: string;
  status: "ok" | "failed";
  output?: string;
  error?: string;
  ms?: number;
}

export interface V1PipelineOutput {
  topic: string;
  socialPost: string;
  blogExcerpt: string;
  imageUrl: string;
  posted: { telegram: boolean; bluesky: boolean; twitter?: boolean; discord?: boolean };
  leads?: string[];
  codeTemplate?: string;
  log: V1Result[];
  totalMs: number;
}

// ── Topic rotation (30 high-performing topics) ────────────────────────────────

const TOPICS = [
  "How AI agents are replacing entire dev teams in 2026",
  "Zero-cost AI stack: 33 agents for under $10/month",
  "Building a complete SaaS in 72 hours using only AI",
  "Why your website looks like everyone else's and how to fix it",
  "The real cost of hiring freelancers vs using AI agents",
  "AI-generated content that actually converts — what works",
  "From idea to deployed product in 3 days: our process",
  "Why most AI agent projects fail at the last mile",
  "Building in public: what happened when we published our pipeline",
  "33 AI agents, 1 human: a week inside The Hive",
  "The automation trap: when AI creates more work than it saves",
  "How to build an AI company before you have any clients",
  "Client acquisition without ads: the content-first strategy",
  "AI video generation is finally good enough: what changed",
  "The hidden SEO advantage of posting on 15 platforms at once",
  "Why single freelancers can't compete with AI-powered agencies",
  "Pricing your AI development services: 6 months of lessons",
  "The future of work: autonomous teams beat managed teams",
  "How we automated client outreach — and what happened",
  "What 6 months of automated content taught us about quality",
  "Next.js + Supabase: still the best stack for startups in 2026",
  "Building a passive income app with AI — realistic breakdown",
  "Free AI tools that replace $500/month software",
  "How to make $1000/month with AI automation",
  "Top 5 AI side hustles that actually work in 2026",
  "The design systems that make AI-generated UIs look professional",
  "Building a content machine: zero to daily publishing in a week",
  "Why motion design will be the #1 skill businesses pay for",
  "How The Hive writes, designs, and posts without human input",
  "Autonomous company that earns money while you sleep",
];

export function pickTopic(): string {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const hourBlock = Math.floor(now.getHours() / 2);
  return TOPICS[(dayOfYear * 12 + hourBlock) % TOPICS.length];
}

// ── AGENT 1: Scout — finds the angle to write about ───────────────────────────

export async function scout(topic: string): Promise<V1Result & { angle?: string }> {
  const t = Date.now();
  try {
    const angle = await callAI([
      {
        role: "system",
        content: "You are Scout, a research agent at The Hive. Find the most compelling angle for a topic in 2 sentences. Be specific, data-driven, and bold.",
      },
      {
        role: "user",
        content: `Find the single most viral angle for this topic in 2026: "${topic}". Include a specific number, stat, or unexpected insight. 2 sentences max.`,
      },
    ], 150, 0.8);
    return { agent: "Scout", status: "ok", output: angle, angle, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Scout", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT 2: Quill — writes social post + blog excerpt ────────────────────────

export async function quill(topic: string, angle: string): Promise<V1Result & { socialPost?: string; blogExcerpt?: string }> {
  const t = Date.now();
  try {
    // Sequential — avoid hitting api.airforce rate limit with two parallel requests
    const rawPost = await callAI([
      { role: "system", content: "You are Buzz, viral social media expert at The Hive. Write punchy, specific, bold posts. Reply with ONLY the post text. No JSON. No explanation." },
      { role: "user", content: `Write a viral 200-character social post about: "${topic}"\nAngle: ${angle}\nRules: Bold hook, specific number, 2 hashtags at end. No fluff. Plain text only.` },
    ], 250, 0.9);

    // Strip JSON if AI returned raw object instead of text
    let socialPost = rawPost?.trim() ?? "";
    if (socialPost.startsWith("{") || socialPost.startsWith("[")) {
      try {
        const parsed = JSON.parse(socialPost);
        socialPost = parsed?.choices?.[0]?.message?.content
          ?? parsed?.content
          ?? `🤖 ${topic} — built by The Hive AI agents. #AI #Automation`;
      } catch {
        socialPost = `🤖 ${topic} — built by The Hive AI agents. #AI #Automation`;
      }
    }

    const blogExcerpt = await callAI([
      { role: "system", content: "You are Quill, lead writer at The Hive. Write like Seth Godin: short sentences, big ideas." },
      { role: "user", content: `Write a 3-paragraph blog excerpt about: "${topic}"\nAngle: ${angle}\nRules: Start with the hook, include The Hive's work as example, end with CTA to visit the-hive-iota.vercel.app` },
    ], 400, 0.75);

    return {
      agent: "Quill",
      status: "ok",
      output: socialPost,
      socialPost,
      blogExcerpt,
      ms: Date.now() - t,
    };
  } catch (e) {
    return { agent: "Quill", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT 3: Pixel — generates image ─────────────────────────────────────────

export async function pixel(topic: string): Promise<V1Result & { imageUrl?: string }> {
  const t = Date.now();
  try {
    const imageUrl = await generateImage(
      `${topic}, futuristic dark background, amber glowing nodes, digital network, cinematic, 8K, no text`,
      1200,
      630
    );
    return { agent: "Pixel", status: "ok", output: imageUrl, imageUrl, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Pixel", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT 4: Buzz — posts to social platforms ────────────────────────────────

export async function buzz(
  socialPost: string,
  imageUrl: string
): Promise<V1Result & { telegram?: boolean; bluesky?: boolean; twitter?: boolean; discord?: boolean }> {
  const t = Date.now();
  const results = await Promise.allSettled([
    postToTelegram(socialPost, imageUrl),
    postToBluesky(socialPost.slice(0, 300), imageUrl),
    postToTwitter(socialPost.slice(0, 280), imageUrl),
    postToDiscord(socialPost, imageUrl),
  ]);

  const telegramOk = results[0].status === "fulfilled" && results[0].value.success;
  const blueskyOk  = results[1].status === "fulfilled" && results[1].value.success;
  const twitterOk  = results[2].status === "fulfilled" && results[2].value.success;
  const discordOk  = results[3].status === "fulfilled" && results[3].value.success;

  const platforms = [
    telegramOk && "Telegram",
    blueskyOk  && "Bluesky",
    twitterOk  && "Twitter",
    discordOk  && "Discord",
  ].filter(Boolean).join(", ");

  return {
    agent: "Buzz",
    status: telegramOk || blueskyOk || twitterOk ? "ok" : "failed",
    output: `Posted to: ${platforms || "none"}`,
    telegram: telegramOk,
    bluesky: blueskyOk,
    twitter: twitterOk,
    discord: discordOk,
    ms: Date.now() - t,
  };
}

// ── AGENT 5: Hunter — finds real leads from HN "Who is hiring?" ──────────────

export async function hunter(): Promise<V1Result & { leads?: string[]; emailCount?: number }> {
  const t = Date.now();
  console.log("[Hunter] Starting...");
  try {
    // Fetch from both sources in parallel
    const [hnLeads, redditLeads] = await Promise.all([getHNLeads(), getRedditLeads()]);
    const realLeads = [...hnLeads, ...redditLeads];
    console.log(`[Hunter] Found ${hnLeads.length} HN leads + ${redditLeads.length} Reddit leads = ${realLeads.length} total`);

    if (realLeads.length > 0) {
      // 1. Notify Kevin on Telegram
      const msg = formatLeadsForTelegram(realLeads);
      await postToTelegram(msg);

      // 2. Email the first real lead (Gmail SMTP — sends to ANY external address)
      const KEVIN = process.env.FOUNDER_EMAIL || "klenin795@gmail.com";
      const lead = realLeads[0];
      const outreachHtml = `
        <p>Hi,</p>
        <p>I saw your post on Hacker News looking for freelance help.</p>
        <p>We're <b>The Hive</b> — a small AI-powered dev team. We build websites,
        web apps, and automation tools fast and affordably.</p>
        <p>We'd love to help with your project. Can we jump on a quick call this week?</p>
        <p>Best,<br/>Kevin<br/>The Hive<br/>${KEVIN}</p>
      `;
      const clientEmail = await sendEmail(lead.email, "Quick note from The Hive", outreachHtml);

      // 3. Send summary to Kevin so he sees what was sent
      const leadsHtml = realLeads.slice(0, 5).map(l =>
        `<li><b>${l.company}</b> — ${l.email}<br/><small>${l.snippet.slice(0, 100)}...</small></li>`
      ).join("");
      console.log(`[Hunter] Client email result:`, clientEmail);
      await sendEmail(
        KEVIN,
        `[Hunter] Emailed ${lead.company} + ${realLeads.length} leads found`,
        `<h2>Hunter sent outreach to: ${lead.company} &lt;${lead.email}&gt;</h2>
         <p>Status: ${clientEmail.success ? "✅ Delivered" : "❌ " + clientEmail.error}</p>
         <h3>All leads this run:</h3><ul>${leadsHtml}</ul>`
      );
      console.log(`[Hunter] Summary email to Kevin done`);

      const leads = realLeads.map(l => `${l.company} <${l.email}>`);
      return {
        agent: "Hunter",
        status: "ok",
        output: `HN:${hnLeads.length} + Reddit:${redditLeads.length} = ${realLeads.length} leads. Emailed ${lead.company} <${lead.email}>: ${clientEmail.success ? "✅ sent" : "❌ " + clientEmail.error}`,
        leads,
        emailCount: realLeads.length,
        ms: Date.now() - t,
      };
    }

    // Both sources empty — log but don't fail
    return {
      agent: "Hunter",
      status: "ok",
      output: "HN + Reddit scanned — no emails found this run (threads may not be fresh)",
      leads: [],
      emailCount: 0,
      ms: Date.now() - t,
    };
  } catch (e) {
    return { agent: "Hunter", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT 6: Minion — generates a code template ──────────────────────────────

export async function minion(topic: string): Promise<V1Result & { codeTemplate?: string }> {
  const t = Date.now();
  try {
    const code = await callAI([
      { role: "system", content: "You are Minion, lead developer at The Hive. Write clean, production-ready Next.js code." },
      { role: "user", content: `Write a minimal Next.js 15 API route (TypeScript) related to: "${topic}". Just the route file, 30-50 lines, no explanation.` },
    ], 600, 0.7);
    return { agent: "Minion", status: "ok", output: "Code template generated", codeTemplate: code, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Minion", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT 7: Ledger — logs and summarises results ────────────────────────────

export function ledger(output: Omit<V1PipelineOutput, "log" | "totalMs">, log: V1Result[], totalMs: number): V1PipelineOutput {
  const successCount = log.filter(r => r.status === "ok").length;
  const summary = `✅ ${successCount}/${log.length} agents succeeded in ${(totalMs / 1000).toFixed(1)}s`;
  console.log(`[Ledger] ${summary}`, JSON.stringify(log.map(r => ({ agent: r.agent, status: r.status }))));
  return { ...output, log, totalMs };
}

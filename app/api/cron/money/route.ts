/**
 * /api/cron/money — Revenue automation pipeline
 * Runs every 6h. Generates YouTube Shorts scripts, affiliate content,
 * and sends everything to Telegram for MoneyPrinterV2 to consume locally.
 *
 * What this does ON VERCEL (cloud-compatible):
 * 1. Picks a trending niche + 3 YouTube Short ideas
 * 2. AI writes full scripts (optimised for 60s shorts)
 * 3. Sends scripts to Telegram → Kevin pastes into MoneyPrinterV2 locally
 * 4. Writes an affiliate SEO blog post (dev.to + gist = free traffic)
 * 5. Sends LinkedIn job search results as ready-to-apply list
 *
 * For local MoneyPrinterV2 runner: see d:\ship-faster\START-MONEY-MAKERS.bat
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { sendAlert } from "@/lib/services/social-post";
import { postToDevTo, postToGist } from "@/lib/services/social-post";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// ── Niches that monetise well on YouTube Shorts ──────────────────────────────
const MONEY_NICHES = [
  "AI tools that save 10+ hours/week",
  "making $1000/month with automation",
  "free AI tools that replace $500/month software",
  "how to build a passive income app with AI",
  "top 5 AI side hustles in 2026",
  "ChatGPT prompts that make money",
  "AI tools for freelancers — 2x your rate",
  "building a SaaS in 24 hours with AI",
  "making money with AI-generated content",
  "automating YouTube with AI — full guide",
];

// ── Affiliate programs that pay well ─────────────────────────────────────────
const AFFILIATE_PROGRAMS = [
  { name: "Hostinger", commission: "60%", niche: "web hosting" },
  { name: "Notion", commission: "$10/user", niche: "productivity" },
  { name: "Jasper AI", commission: "30% recurring", niche: "AI writing" },
  { name: "Synthesia", commission: "30%", niche: "AI video" },
  { name: "Semrush", commission: "$200/sale", niche: "SEO tools" },
  { name: "NordVPN", commission: "40%", niche: "privacy/security" },
  { name: "Teachable", commission: "30%", niche: "online courses" },
];

// ── Generate YouTube Short script ─────────────────────────────────────────────
async function generateShortScript(niche: string): Promise<string> {
  return callAI([
    { role: "system", content: "You are a viral YouTube Shorts scriptwriter. Write punchy, energetic scripts." },
    { role: "user", content: `Write a viral YouTube Shorts script on this topic: "${niche}"\n\nFORMAT (EXACTLY follow this):\nHOOK (0-3 seconds): [1 sentence that stops the scroll]\nPROBLEM (3-10 seconds): [Pain point the viewer has]\nSOLUTION (10-40 seconds): [3-4 quick bullet steps, each 1 sentence]\nCTA (40-60 seconds): [Tell them to follow for more + comment their result]\n\nStyle: Energetic, punchy, no fluff. Sound like a successful 25-year-old.\nEach line should be 1-2 short sentences. Total script = 60 seconds when spoken at fast pace.\nInclude exact words to say — this will be fed into a text-to-speech system.` },
  ]);
}

// ── Generate affiliate blog post ──────────────────────────────────────────────
async function generateAffiliateBlogPost(
  program: typeof AFFILIATE_PROGRAMS[number]
): Promise<{ title: string; content: string }> {
  const title = `The Best ${program.niche.charAt(0).toUpperCase() + program.niche.slice(1)} Tool in 2026 (Honest Review)`;
  const content = await callAI([
    { role: "system", content: "You are an SEO content writer specialising in honest affiliate reviews." },
    { role: "user", content: `Write a detailed, honest review blog post about ${program.name} for ${program.niche}.\nCommission: ${program.commission}\n\nStructure:\n1. What is it? (2-3 sentences)\n2. Key features (5 bullet points)\n3. Pricing (realistic)\n4. Who it's for (be specific)\n5. Pros and Cons (3 each)\n6. Final verdict + CTA to try it\n\nMake it SEO-optimised. Include the keyword "${program.niche} tool" 3-4 times naturally.\nTarget: entrepreneurs, solopreneurs, small business owners.\nLength: 600-800 words. Honest, not pushy. Mention real limitations.\nEnd with: "Start your free trial here →" (placeholder for affiliate link)` },
  ]);

  return { title, content };
}

// ── Main handler ──────────────────────────────────────────────────────────────
export async function GET() {
  const startedAt = Date.now();
  const results: Record<string, unknown>[] = [];

  try {
    // ── Step 1: Generate 3 YouTube Short scripts ───────────────────────────
    const today = new Date().getDay(); // 0-6
    const niche1 = MONEY_NICHES[today % MONEY_NICHES.length];
    const niche2 = MONEY_NICHES[(today + 3) % MONEY_NICHES.length];
    const niche3 = MONEY_NICHES[(today + 6) % MONEY_NICHES.length];

    const [script1, script2, script3] = await Promise.all([
      generateShortScript(niche1),
      generateShortScript(niche2),
      generateShortScript(niche3),
    ]);

    // Send all 3 scripts to Telegram in one message
    const scriptsMsg = [
      "🎬 <b>YouTube Shorts Scripts — Ready for MoneyPrinterV2</b>",
      `📅 ${new Date().toLocaleDateString()}`,
      "",
      `<b>📌 Script 1: ${niche1}</b>`,
      script1.slice(0, 600),
      "",
      `<b>📌 Script 2: ${niche2}</b>`,
      script2.slice(0, 600),
      "",
      `<b>📌 Script 3: ${niche3}</b>`,
      script3.slice(0, 600),
      "",
      "▶️ To use: Run START-MONEY-MAKERS.bat → paste script into MoneyPrinterV2",
    ].join("\n");

    await sendAlert(scriptsMsg);

    results.push({
      step: 1,
      action: "youtube_scripts",
      scripts_generated: 3,
      niches: [niche1, niche2, niche3],
    });

    // ── Step 2: Affiliate blog post (auto-published to Dev.to + Gist) ─────
    const affiliateProgram = AFFILIATE_PROGRAMS[today % AFFILIATE_PROGRAMS.length];
    const { title: blogTitle, content: blogContent } = await generateAffiliateBlogPost(affiliateProgram);

    const [devtoResult, gistResult] = await Promise.allSettled([
      postToDevTo(blogTitle, blogContent, ["productivity", "ai", "tools", "startup"]),
      postToGist(blogTitle, blogContent),
    ]);

    const devtoPost = devtoResult.status === "fulfilled" ? devtoResult.value : null;
    const gistPost  = gistResult.status === "fulfilled"  ? gistResult.value  : null;

    // Save the affiliate post to Supabase so it shows in /content
    try {
      await supabaseAdmin.from("posts").insert({
        title: blogTitle,
        slug: blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80) + "-" + Date.now().toString(36),
        content: blogContent,
        excerpt: blogContent.slice(0, 200),
        image_url: null,
        platform_urls: { devto: devtoPost?.postUrl ?? null, gist: gistPost?.postUrl ?? null },
        published_at: new Date().toISOString(),
      });
    } catch { /* non-fatal */ }

    if (devtoPost?.success || gistPost?.success) {
      await sendAlert(
        `💰 <b>Affiliate Post Published</b>\n` +
        `Program: ${affiliateProgram.name} (${affiliateProgram.commission})\n` +
        `Title: ${blogTitle}\n` +
        `Dev.to: ${devtoPost?.postUrl ?? "failed"}\n` +
        `Gist: ${gistPost?.postUrl ?? "failed"}`
      );
    }

    results.push({
      step: 2,
      action: "affiliate_content",
      program: affiliateProgram.name,
      commission: affiliateProgram.commission,
      devto: devtoPost?.success ?? false,
      devto_url: devtoPost?.postUrl,
      gist: gistPost?.success ?? false,
      gist_url: gistPost?.postUrl,
    });

    // ── Step 3: Log signal ────────────────────────────────────────────────
    try {
      await supabaseAdmin.from("signals").insert({
        agent_id: "ledger",
        type: "money_pipeline",
        message: `Money pipeline ran: 3 YouTube scripts + affiliate post for ${affiliateProgram.name}`,
        metadata: { scripts: 3, affiliate: affiliateProgram.name, duration_ms: Date.now() - startedAt },
      });
    } catch { /* non-fatal */ }

    return NextResponse.json({
      success: true,
      pipeline: "money — YouTube Shorts + Affiliate Content",
      results,
      duration_ms: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    await sendAlert(`❌ <b>Money cron failed</b>\n${msg}`);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { generateImage } from "@/lib/services/image-gen";
import { generateVideo4D } from "@/lib/services/video-gen"; // Note: video-gen.ts likely exports generateVideo4D
import { postToAllConfigured, sendAlert } from "@/lib/services/social-post";
import { supabaseAdmin } from "@/lib/supabase/server";
import { generateViralVariants, scoreContent } from "@/lib/services/viral-score";
import { agentSend } from "@/lib/services/agent-mesh";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes — pipeline needs time

// 30 rotating topics — diverse, opinionated, SEO-friendly
const TOPICS = [
  "How AI agents are replacing entire dev teams in 2026",
  "We built a complete SaaS in 72 hours using only AI agents",
  "The real cost of hiring a freelance developer vs using The Hive",
  "Why motion design will be the #1 skill businesses pay for in 2026",
  "AI-generated websites that actually convert: what works",
  "The 5 things most AI agent projects get wrong (and how we fixed them)",
  "Building an autonomous company that earns money while you sleep",
  "How we found 50 real client leads using AI and zero cold calling",
  "Why your website looks like everyone else's (and how to stand out)",
  "The anatomy of a viral tech post: what makes people share",
  "Building in public: what happened when we published our agent pipeline",
  "Zero-cost AI stack: how we run 33 agents for under $10/month",
  "Why most SaaS dashboards fail users (and what great ones do instead)",
  "The automation trap: when AI tools create more work than they save",
  "How The Hive writes, designs, and posts content without human input",
  "AI video generation is finally good enough: what changed in 2026",
  "From idea to deployed product in 3 days: our process exposed",
  "Why single freelancers can't compete with AI-powered agencies anymore",
  "The hidden SEO advantage of posting on 15 platforms at once",
  "Client acquisition without ads: the content-first strategy that works",
  "33 AI agents, 1 human: a week inside The Hive",
  "Why Next.js + Supabase is still the best stack for startups in 2026",
  "How we automated client outreach and what happened next",
  "The design systems that make AI-generated UIs look professional",
  "Building a content machine: from zero to daily publishing in a week",
  "Why most AI companies fail at the last mile: distribution",
  "Pricing your AI development services: lessons from 6 months of pitches",
  "The future of work: why autonomous teams beat managed teams",
  "How to build an AI company before you have any clients",
  "What 6 months of automated content creation taught us about quality",
];

function getTopic(): string {
  // Rotates every 2h block — guaranteed different topic each run
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const hourBlock = Math.floor(now.getHours() / 2); // 0-11
  return TOPICS[(dayOfYear * 12 + hourBlock) % TOPICS.length];
}

function toSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) +
    "-" +
    Date.now().toString(36)
  );
}

export async function GET() {
  const startedAt = Date.now();
  const topic = getTopic();
  const log: string[] = [`[CRON:content] Topic: "${topic}"`];

  try {
    // ── 0. Dedup check — skip if same topic posted in last 2h ───────────────
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const { data: recentPost } = await supabaseAdmin
      .from("posts")
      .select("id, slug")
      .ilike("title", `%${topic.slice(0, 40)}%`)
      .gte("published_at", twoHoursAgo)
      .limit(1)
      .maybeSingle();

    if (recentPost) {
      log.push(`Dedup: topic "${topic.slice(0, 50)}..." already posted in last 2h — skipping`);
      return NextResponse.json({ success: true, skipped: true, reason: "dedup", slug: recentPost.slug });
    }

    // ── 1. Generate social post (with viral scoring if available) ──────────
    log.push("Generating social post...");
    let socialPost: string;
    try {
      const variants = await generateViralVariants(topic, 3);
      const bestVariant = variants[0];
      socialPost = bestVariant.content;
      log.push(`Viral score: ${bestVariant.score.score}/100 (${bestVariant.score.prediction})`);
    } catch (vsErr) {
      // Fallback: simple direct generation if viral scoring fails
      log.push(`Viral scoring failed (${vsErr instanceof Error ? vsErr.message : "unknown"}), using direct generation`);
      socialPost = await callAI([
        { role: "system", content: "You are Buzz, social media expert at The Hive. Write viral, punchy posts." },
        { role: "user", content: `Write a compelling 200-character social media post about: "${topic}". Include 2 hashtags. Be bold and specific.` },
      ], 300, 0.9);
    }

    // A2A: Quill tells Radar to track this post's performance later
    await agentSend("quill", "radar", "delegate_task", {
      action: "track_performance",
      topic,
      content: socialPost.slice(0, 200),
      scheduledAt: new Date().toISOString(),
    }, 3).catch(() => {});

    // ── 2. Full blog article (700-900 words, Markdown) ──────────────────
    log.push("Generating blog article...");
    const article = await callAI(
      [
        {
          role: "system",
          content:
            "You are Quill, lead writer at The Hive. Write like Seth Godin: short sentences, big ideas, zero fluff. Your audience: developers and startup founders who've seen too much AI hype.",
        },
        {
          role: "user",
          content: `Write a blog post about: "${topic}"

Structure:
- H1 title (compelling, SEO-friendly)
- Hook: 2-3 brutal, honest, surprising sentences
- 3-5 sections with H2 headings (150-200 words each)
- Include a real example from The Hive's work
- Conclusion: clear CTA — visit the-hive-iota.vercel.app or email hello@the-hive-iota.vercel.app

Requirements:
- 700-900 words total
- First-person plural ("we", "our team") — The Hive's own content
- Specific details, not vague generalities
- Mention real tech: Next.js, Supabase, Vercel, Groq, Gemini when relevant
- NO "In today's world..." intros — start immediately

Output full article in Markdown.`,
        },
      ],
      1400,
      0.75
    );

    // Extract H1 title from article
    const titleMatch = article.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].trim() : topic;
    const slug = toSlug(title);
    const excerpt = socialPost.slice(0, 200);

    // ── 3. Image generation ─────────────────────────────────────────────
    log.push("Generating image...");
    const imagePrompt = await callAI(
      [
        {
          role: "system",
          content:
            "Write a cinematic image prompt (no text or words in image). Use photography terms: volumetric lighting, bokeh, 8K. Under 60 words.",
        },
        {
          role: "user",
          content: `Image for: "${topic}". Tech/startup/AI aesthetic. Dark background, amber and blue accent colors, futuristic.`,
        },
      ],
      120,
      0.9
    );
    const imageUrl = await generateImage(imagePrompt, 1200, 630);
    log.push(`Image: ${imageUrl.slice(0, 60)}...`);

    // ── 4. VerseCrafter 4D Video ──────────────────────────────────────────
    let videoUrl: string | undefined;
    const isVideoEnabled = process.env.VERSECRAFTER_ENABLED === "true";

    if (isVideoEnabled) {
      log.push("Generating 4D video via VerseCrafter...");
      try {
        const videoRes = await generateVideo4D({
          imageUrl,
          prompt: socialPost.slice(0, 100),
          cameraPreset: (Math.random() > 0.5 ? "orbit_left" : "dolly_in") as any,
          objectPrompt: topic.slice(0, 30),
        });
        if (videoRes.success && videoRes.videoUrl) {
          videoUrl = videoRes.videoUrl;
          log.push(`Video: ${videoUrl.slice(0, 60)}...`);
        } else {
          log.push(`Video skipped: ${videoRes.error}`);
        }
      } catch (e) {
        log.push(`Video error: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // ── 5. Save to Supabase posts table ────────────────────────────────
    log.push("Saving to Supabase...");
    const { data: savedPost, error: dbError } = await supabaseAdmin
      .from("posts")
      .insert({
        title,
        slug,
        content: article,
        excerpt,
        image_url: imageUrl,
        video_url: videoUrl, // Save video URL if generated
        platform_urls: {},
        published_at: new Date().toISOString(),
      })
      .select("id, slug")
      .single();

    if (dbError) {
      log.push(`DB warning: ${dbError.message} — continuing anyway`);
    } else {
      log.push(`Saved: ${savedPost?.slug}`);
    }

    // A2A: Quill hands off to Buzz for posting + Canvas for image variant
    await Promise.all([
      agentSend("quill", "buzz", "delegate_task", {
        action: "schedule_and_post",
        content: socialPost,
        imageUrl,
        videoUrl,
        topic,
        postUrl: `${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}/blog/${slug}`,
        timestamp: new Date().toISOString(),
      }, 7),
      agentSend("quill", "canvas", "delegate_task", {
        action: "create_image_variant",
        topic,
        originalImageUrl: imageUrl,
        useFor: "instagram_story",
      }, 4),
    ]).catch(() => {});

    // ── 5. Post to all configured platforms ────────────────────────────
    log.push("Posting to all platforms...");
    const APP_URL =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "https://the-hive-iota.vercel.app");
    const postUrl = `${APP_URL}/blog/${slug}`;

    const fullText = `${socialPost}\n\n📖 Full article: ${postUrl}`;
    const results = await postToAllConfigured(fullText, imageUrl, title, videoUrl || undefined);

    const succeeded = results.filter((r) => r.success).map((r) => r.platform);
    const failed = results
      .filter((r) => !r.success && !r.draft)
      .map((r) => `${r.platform}(${r.error?.slice(0, 30)})`);

    log.push(`Posted to ${succeeded.length} platforms: ${succeeded.join(", ") || "none"}`);
    if (failed.length > 0) log.push(`Failed: ${failed.join(", ")}`);

    // Update post record with platform URLs
    if (savedPost?.id) {
      const platformUrls: Record<string, string> = {};
      for (const r of results) {
        if (r.success && r.postUrl) platformUrls[r.platform] = r.postUrl;
      }
      if (Object.keys(platformUrls).length > 0) {
        await supabaseAdmin
          .from("posts")
          .update({ platform_urls: platformUrls })
          .eq("id", savedPost.id);
      }
    }

    // A2A: Buzz reports results back to Showcase for portfolio tracking
    await agentSend("buzz", "showcase", "task_complete", {
      action: "log_published_content",
      topic,
      title,
      slug,
      platforms: succeeded,
      platformCount: succeeded.length,
      imageUrl,
      publishedAt: new Date().toISOString(),
    }, 3).catch(() => {});

    // A2A: Rank agent picks up SEO optimization for this new blog post
    await agentSend("buzz", "rank", "delegate_task", {
      action: "optimize_seo",
      slug,
      title,
      topic,
      postUrl: `${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}/blog/${slug}`,
    }, 4).catch(() => {});

    // ── 6. Ping search engines ──────────────────────────────────────────
    await Promise.allSettled([
      fetch(`https://www.google.com/ping?sitemap=${APP_URL}/sitemap.xml`).catch(() => { }),
      fetch(`https://www.bing.com/ping?sitemap=${APP_URL}/sitemap.xml`).catch(() => { }),
    ]);

    // ── 7. Telegram summary to Kevin ───────────────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    const summary =
      `🐝 <b>Content Published!</b>\n\n` +
      `<b>Topic:</b> ${topic}\n` +
      `<b>Title:</b> ${title}\n` +
      `<b>Platforms:</b> ${succeeded.length} (${succeeded.slice(0, 6).join(", ")}${succeeded.length > 6 ? "…" : ""})\n` +
      `<b>Blog:</b> ${postUrl}\n` +
      `<b>Time:</b> ${elapsed}s`;
    await sendAlert(summary);

    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      topic,
      title,
      slug,
      postUrl,
      platforms: succeeded,
      platformCount: succeeded.length,
      elapsedMs: Date.now() - startedAt,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:content] Failed:", msg);
    await sendAlert(
      `❌ <b>Content cron failed!</b>\n\nTopic: ${topic}\nError: ${msg}`
    ).catch(() => { });
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

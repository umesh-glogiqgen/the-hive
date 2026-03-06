import { NextResponse } from "next/server";
import {
  postToTelegram,
  postToBluesky,
  postToTwitter,
  postToDiscord,
  postToMastodon,
  postToDevTo,
} from "@/lib/services/social-post";

export const dynamic = "force-dynamic";

/**
 * POST /api/test-social
 * Immediately tests all configured social platforms with a real post.
 * Use this to verify everything is working without waiting for cron.
 *
 * Usage: POST /api/test-social
 * Optional body: { "message": "custom test message" }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const customMessage = body?.message as string | undefined;

  const timestamp = new Date().toLocaleString("en-US", { timeZone: "UTC" });
  const testMessage = customMessage
    ?? `🐝 The Hive is LIVE. 33 AI agents running autonomously — researching, building, and posting. Cycle: ${timestamp} UTC\n\n#AI #Automation #BuildInPublic #TheHive`;

  const results = await Promise.allSettled([
    postToTelegram(testMessage),
    postToBluesky(testMessage.slice(0, 300)),
    postToTwitter(testMessage.slice(0, 280)),
    postToDiscord(testMessage),
    postToMastodon(testMessage.slice(0, 500)),
    postToDevTo(
      `The Hive — 40 AI Agents Running Autonomously (${new Date().toLocaleDateString()})`,
      testMessage + "\n\nBuilt with Next.js + Groq + Supabase + Pollinations.ai",
      ["ai", "automation", "buildinpublic", "agents"]
    ),
  ]);

  const platforms = ["telegram", "bluesky", "twitter", "discord", "mastodon", "devto"];
  const summary = results.map((r, i) => {
    if (r.status === "fulfilled") {
      return {
        platform: platforms[i],
        success: r.value.success,
        url: r.value.postUrl,
        error: r.value.error,
        draft: r.value.draft,
      };
    }
    return { platform: platforms[i], success: false, error: String(r.reason) };
  });

  const successCount = summary.filter(r => r.success).length;
  const failCount = summary.filter(r => !r.success && !r.draft).length;
  const draftCount = summary.filter(r => r.draft).length;

  return NextResponse.json({
    message: testMessage.slice(0, 80) + "...",
    summary,
    stats: {
      posted: successCount,
      failed: failCount,
      not_configured: draftCount,
    },
    action: successCount === 0
      ? "⚠️ Nothing posted. Check your env vars. Run: pnpm dev and check console."
      : `✅ Posted to ${successCount} platform(s)!`,
  });
}

/**
 * GET /api/test-social
 * Shows which platforms are configured (without posting)
 */
export async function GET() {
  const checks = {
    telegram: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    bluesky: !!(process.env.BLUESKY_HANDLE && process.env.BLUESKY_APP_PASSWORD),
    discord: !!process.env.DISCORD_WEBHOOK_URL,
    mastodon: !!(process.env.MASTODON_INSTANCE && process.env.MASTODON_ACCESS_TOKEN),
    twitter: !!(process.env.TWITTER_API_KEY && process.env.TWITTER_ACCESS_TOKEN),
    linkedin: !!process.env.LINKEDIN_ACCESS_TOKEN,
    reddit: !!(process.env.REDDIT_CLIENT_ID && process.env.REDDIT_USERNAME),
    instagram: !!(process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID && process.env.INSTAGRAM_ACCESS_TOKEN),
    devto: !!process.env.DEVTO_API_KEY,
    medium: !!process.env.MEDIUM_INTEGRATION_TOKEN,
    hashnode: !!(process.env.HASHNODE_TOKEN && process.env.HASHNODE_PUBLICATION_ID &&
      process.env.HASHNODE_TOKEN !== process.env.HASHNODE_PUBLICATION_ID), // detect wrong config
  };

  const configured = Object.entries(checks).filter(([, v]) => v).map(([k]) => k);
  const missing = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);

  return NextResponse.json({
    configured,
    missing,
    hashnodeIssue: process.env.HASHNODE_TOKEN === process.env.HASHNODE_PUBLICATION_ID
      ? "⚠️ HASHNODE_TOKEN and HASHNODE_PUBLICATION_ID are identical — fix this in .env.local"
      : null,
    readyToPost: configured.length,
    action: `POST /api/test-social to send a real test post to all ${configured.length} configured platform(s)`,
  });
}

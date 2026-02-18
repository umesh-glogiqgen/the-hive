import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Returns which env vars are configured (never exposes actual values)
export async function GET() {
  const env = process.env;

  const status = {
    ai: {
      gemini: !!env.GEMINI_API_KEY,
      groq: !!env.GROQ_API_KEY,
      cerebras: !!env.CEREBRAS_API_KEY,
      openrouter: !!env.OPENROUTER_API_KEY,
      huggingface: !!env.HF_API_KEY,
      ollama: env.OLLAMA_ENABLED === "true",
    },
    database: {
      supabase_url: !!env.NEXT_PUBLIC_SUPABASE_URL,
      supabase_anon: !!env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      supabase_service: !!env.SUPABASE_SERVICE_ROLE_KEY,
    },
    social: {
      telegram: !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
      bluesky: !!(env.BLUESKY_HANDLE && env.BLUESKY_APP_PASSWORD),
      twitter: !!(env.TWITTER_API_KEY && env.TWITTER_API_SECRET && env.TWITTER_ACCESS_TOKEN),
      discord: !!env.DISCORD_WEBHOOK_URL,
      linkedin: !!env.LINKEDIN_ACCESS_TOKEN,
      mastodon: !!(env.MASTODON_INSTANCE && env.MASTODON_ACCESS_TOKEN),
      reddit: !!(env.REDDIT_CLIENT_ID && env.REDDIT_CLIENT_SECRET),
      devto: !!env.DEVTO_API_KEY,
      medium: !!env.MEDIUM_INTEGRATION_TOKEN,
      hashnode: !!(env.HASHNODE_TOKEN && env.HASHNODE_PUBLICATION_ID),
    },
    design: {
      figma: !!env.FIGMA_API_TOKEN,
    },
    app: {
      app_url: env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app",
    },
  };

  const totalSocial = Object.values(status.social).length;
  const activeSocial = Object.values(status.social).filter(Boolean).length;
  const totalAI = Object.values(status.ai).length;
  const activeAI = Object.values(status.ai).filter(Boolean).length;

  return NextResponse.json({ status, summary: { activeSocial, totalSocial, activeAI, totalAI } });
}

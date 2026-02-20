#!/usr/bin/env node
/**
 * THE HIVE — Platform Setup Checker
 * Run: node scripts/check-setup.mjs
 * Shows which platforms are configured and ready to post.
 */

import { readFileSync, existsSync } from "node:fs";

// Load .env.local
const envFile = new URL("../.env.local", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && !process.env[key]) process.env[key] = val;
  }
}

const e = process.env;

const platforms = [
  {
    name: "Telegram",
    status: e.TELEGRAM_BOT_TOKEN && e.TELEGRAM_CHAT_ID,
    keys: ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"],
    note: "✅ Works — posts text + images",
  },
  {
    name: "Discord",
    status: e.DISCORD_WEBHOOK_URL,
    keys: ["DISCORD_WEBHOOK_URL"],
    note: "✅ Works — posts with image embeds",
  },
  {
    name: "Bluesky",
    status: e.BLUESKY_HANDLE && e.BLUESKY_APP_PASSWORD,
    keys: ["BLUESKY_HANDLE", "BLUESKY_APP_PASSWORD"],
    note: "✅ Works — posts with images",
  },
  {
    name: "Dev.to",
    status: e.DEVTO_API_KEY,
    keys: ["DEVTO_API_KEY"],
    note: "✅ Works — publishes full articles",
  },
  {
    name: "Twitter/X",
    status: e.TWITTER_API_KEY && e.TWITTER_API_SECRET && e.TWITTER_ACCESS_TOKEN && e.TWITTER_ACCESS_TOKEN_SECRET,
    keys: ["TWITTER_API_KEY", "TWITTER_API_SECRET", "TWITTER_ACCESS_TOKEN", "TWITTER_ACCESS_TOKEN_SECRET"],
    note: "❌ Requires $100/month Basic plan for write access",
  },
  {
    name: "Mastodon",
    status: e.MASTODON_ACCESS_TOKEN && e.MASTODON_INSTANCE,
    keys: ["MASTODON_INSTANCE", "MASTODON_ACCESS_TOKEN"],
    note: "⚠️  Account suspended — create new account at fosstodon.org",
  },
  {
    name: "LinkedIn",
    status: e.LINKEDIN_ACCESS_TOKEN,
    keys: ["LINKEDIN_ACCESS_TOKEN"],
    note: "ℹ️  Get token: linkedin.com/developers → OAuth 2.0 tools → w_member_social scope",
  },
  {
    name: "Reddit",
    status: e.REDDIT_CLIENT_ID && e.REDDIT_CLIENT_SECRET && e.REDDIT_USERNAME && e.REDDIT_PASSWORD,
    keys: ["REDDIT_CLIENT_ID", "REDDIT_CLIENT_SECRET", "REDDIT_USERNAME", "REDDIT_PASSWORD"],
    note: "ℹ️  Create app at reddit.com/prefs/apps (accept API terms first)",
  },
  {
    name: "Medium",
    status: e.MEDIUM_INTEGRATION_TOKEN,
    keys: ["MEDIUM_INTEGRATION_TOKEN"],
    note: "ℹ️  Get token: medium.com/me/settings → Integration tokens",
  },
  {
    name: "Hashnode",
    status: e.HASHNODE_TOKEN,
    keys: ["HASHNODE_TOKEN"],
    note: e.HASHNODE_PUBLICATION_ID
      ? "✅ Token + publication ID set"
      : "⚠️  Token set but no blog created yet — go to hashnode.com/onboard",
  },
  {
    name: "Resend (cold email)",
    status: e.RESEND_API_KEY,
    keys: ["RESEND_API_KEY"],
    note: e.RESEND_API_KEY ? "✅ Client outreach emails ready — 3000/month free" : "ℹ️  Get key at resend.com → needed for Forge cold emails",
  },
  {
    name: "AI (Gemini)",
    status: e.GEMINI_API_KEY,
    keys: ["GEMINI_API_KEY"],
    note: "✅ Primary AI model — 2M tokens/day free",
  },
  {
    name: "AI (Groq)",
    status: e.GROQ_API_KEY,
    keys: ["GROQ_API_KEY"],
    note: "✅ Fallback AI model — fast, free tier",
  },
  {
    name: "AI (HuggingFace)",
    status: e.HUGGINGFACE_API_KEY,
    keys: ["HUGGINGFACE_API_KEY"],
    note: "ℹ️  Free video generation — huggingface.co/settings/tokens (read access)",
  },
  {
    name: "Tumblr",
    status: e.TUMBLR_CONSUMER_KEY && e.TUMBLR_CONSUMER_SECRET && e.TUMBLR_OAUTH_TOKEN && e.TUMBLR_OAUTH_SECRET && e.TUMBLR_BLOG_NAME,
    keys: ["TUMBLR_CONSUMER_KEY", "TUMBLR_CONSUMER_SECRET", "TUMBLR_OAUTH_TOKEN", "TUMBLR_OAUTH_SECRET", "TUMBLR_BLOG_NAME"],
    note: "ℹ️  Create app at tumblr.com/oauth/apps → OAuth 1.0a → get tokens",
  },
  {
    name: "Rentry.co",
    status: true, // always available — no credentials needed
    keys: [],
    note: "✅ Zero-setup — markdown blog, no credentials needed",
  },
  {
    name: "GitHub Gist",
    status: true, // works for public gists without token
    keys: [],
    note: e.GITHUB_TOKEN ? "✅ Authenticated — gists attributed to your account" : "✅ Zero-setup — anonymous public gists (optional: add GITHUB_TOKEN for attribution)",
  },
  {
    name: "Nostr (decentralized)",
    status: e.NOSTR_PRIVATE_KEY,
    keys: ["NOSTR_PRIVATE_KEY"],
    note: e.NOSTR_PRIVATE_KEY
      ? "✅ Nostr identity set — posts to damus.io, nos.lol, nostr.band"
      : "ℹ️  Generate: node -e \"const c=require('node:crypto');console.log(c.randomBytes(32).toString('hex'))\" → save as NOSTR_PRIVATE_KEY",
  },
  {
    name: "Pinterest",
    status: e.PINTEREST_ACCESS_TOKEN && e.PINTEREST_BOARD_ID,
    keys: ["PINTEREST_ACCESS_TOKEN", "PINTEREST_BOARD_ID"],
    note: "ℹ️  Get token: developers.pinterest.com → create app → OAuth 2.0 (boards:write pins:write)",
  },
];

console.log("\n🐝 THE HIVE — Platform Setup Status");
console.log("=====================================\n");

let configured = 0;
let notConfigured = 0;

for (const p of platforms) {
  const icon = p.status ? "✅" : "⚪";
  const label = p.status ? "READY   " : "NOT SET ";
  console.log(`${icon} ${label} ${p.name}`);
  if (!p.status) {
    const missing = p.keys.filter(k => !e[k]);
    if (missing.length > 0) {
      console.log(`         Missing: ${missing.join(", ")}`);
    }
    notConfigured++;
  } else {
    configured++;
  }
  console.log(`         ${p.note}`);
  console.log();
}

console.log("─".repeat(45));
console.log(`✅ Ready: ${configured} platforms`);
console.log(`⚪ Not set: ${notConfigured} platforms`);
console.log();

// GitHub Actions check
console.log("📦 GITHUB ACTIONS (24/7 automation)");
console.log("─".repeat(45));
console.log("Add these secrets to GitHub → Settings → Secrets → Actions:");
console.log();

const githubSecrets = [
  ["GEMINI_API_KEY", e.GEMINI_API_KEY],
  ["GROQ_API_KEY", e.GROQ_API_KEY],
  ["TELEGRAM_BOT_TOKEN", e.TELEGRAM_BOT_TOKEN],
  ["TELEGRAM_CHAT_ID", e.TELEGRAM_CHAT_ID],
  ["BLUESKY_HANDLE", e.BLUESKY_HANDLE],
  ["BLUESKY_APP_PASSWORD", e.BLUESKY_APP_PASSWORD],
  ["DISCORD_WEBHOOK_URL", e.DISCORD_WEBHOOK_URL],
  ["DEVTO_API_KEY", e.DEVTO_API_KEY],
  ["HASHNODE_TOKEN", e.HASHNODE_TOKEN],
  ["HASHNODE_PUBLICATION_ID", e.HASHNODE_PUBLICATION_ID],
  ["TWITTER_API_KEY", e.TWITTER_API_KEY],
  ["TWITTER_API_SECRET", e.TWITTER_API_SECRET],
  ["TWITTER_ACCESS_TOKEN", e.TWITTER_ACCESS_TOKEN],
  ["TWITTER_ACCESS_TOKEN_SECRET", e.TWITTER_ACCESS_TOKEN_SECRET],
  ["REDDIT_CLIENT_ID", e.REDDIT_CLIENT_ID],
  ["REDDIT_CLIENT_SECRET", e.REDDIT_CLIENT_SECRET],
  ["REDDIT_USERNAME", e.REDDIT_USERNAME],
  ["REDDIT_PASSWORD", e.REDDIT_PASSWORD],
  ["REDDIT_SUBREDDIT", e.REDDIT_SUBREDDIT],
  ["LINKEDIN_ACCESS_TOKEN", e.LINKEDIN_ACCESS_TOKEN],
  ["MASTODON_INSTANCE", e.MASTODON_INSTANCE],
  ["MASTODON_ACCESS_TOKEN", e.MASTODON_ACCESS_TOKEN],
  ["MEDIUM_INTEGRATION_TOKEN", e.MEDIUM_INTEGRATION_TOKEN],
  ["RESEND_API_KEY", e.RESEND_API_KEY],
  ["NOSTR_PRIVATE_KEY", e.NOSTR_PRIVATE_KEY],
  ["HUGGINGFACE_API_KEY", e.HUGGINGFACE_API_KEY],
  ["TUMBLR_CONSUMER_KEY", e.TUMBLR_CONSUMER_KEY],
  ["TUMBLR_CONSUMER_SECRET", e.TUMBLR_CONSUMER_SECRET],
  ["TUMBLR_OAUTH_TOKEN", e.TUMBLR_OAUTH_TOKEN],
  ["TUMBLR_OAUTH_SECRET", e.TUMBLR_OAUTH_SECRET],
  ["TUMBLR_BLOG_NAME", e.TUMBLR_BLOG_NAME],
  ["PINTEREST_ACCESS_TOKEN", e.PINTEREST_ACCESS_TOKEN],
  ["PINTEREST_BOARD_ID", e.PINTEREST_BOARD_ID],
  ["GITHUB_TOKEN", e.GITHUB_TOKEN],
];

const toAdd = githubSecrets.filter(([, val]) => val);
const toSkip = githubSecrets.filter(([, val]) => !val);

console.log(`Add these ${toAdd.length} secrets (they have values):`);
for (const [key] of toAdd) {
  console.log(`  ✅ ${key}`);
}

if (toSkip.length > 0) {
  console.log(`\nSkip these ${toSkip.length} (not configured yet):`);
  for (const [key] of toSkip) {
    console.log(`  ⚪ ${key}`);
  }
}

console.log("\n🚀 Once secrets are added, the workflow runs every 2 hours automatically.");
console.log("   Trigger a manual run: GitHub → Actions → '🐝 The Hive — Auto Post' → Run workflow\n");

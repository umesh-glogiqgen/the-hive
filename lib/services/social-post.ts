// Social media posting service — powered by @humanwhocodes/crosspost
// Platforms: Telegram, Bluesky, Twitter/X, Discord, LinkedIn, Mastodon, Reddit
// GitHub: https://github.com/humanwhocodes/crosspost

import {
  Client,
  TwitterStrategy,
  BlueskyStrategy,
  TelegramStrategy,
  DiscordWebhookStrategy,
  LinkedInStrategy,
  MastodonStrategy,
} from "@humanwhocodes/crosspost";

export interface PostResult {
  platform: string;
  success: boolean;
  postUrl?: string;
  error?: string;
  draft?: boolean;
}

// ── Fetch image bytes from a URL ──────────────────────────────────────

async function fetchImageBuffer(imageUrl: string): Promise<Buffer | undefined> {
  try {
    const res = await fetch(imageUrl);
    const arr = await res.arrayBuffer();
    return Buffer.from(arr);
  } catch {
    return undefined;
  }
}

// ── Post via crosspost (single-strategy client) ───────────────────────

async function postWith(
  platform: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  strategy: any,
  text: string,
  imageUrl?: string,
): Promise<PostResult> {
  try {
    const client = new Client({ strategies: [strategy] });

    const options: Record<string, unknown> = {};

    if (imageUrl) {
      const data = await fetchImageBuffer(imageUrl);
      if (data) {
        options.images = [{ data, alt: text.slice(0, 100) }];
      }
    }

    await client.post(text, options);
    return { platform, success: true };
  } catch (err) {
    return {
      platform,
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

// ── Telegram ──────────────────────────────────────────────────────────

export async function postToTelegram(text: string, imageUrl?: string): Promise<PostResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { platform: "telegram", success: false, draft: true, error: "Telegram bot not configured" };
  }

  return postWith("telegram", new TelegramStrategy({ botToken, chatId }), text.slice(0, 4096), imageUrl);
}

// ── Bluesky ───────────────────────────────────────────────────────────

export async function postToBluesky(text: string, imageUrl?: string): Promise<PostResult> {
  const identifier = process.env.BLUESKY_HANDLE;
  const password = process.env.BLUESKY_APP_PASSWORD;

  if (!identifier || !password) {
    return { platform: "bluesky", success: false, draft: true, error: "Bluesky not configured" };
  }

  // Derive PDS host from handle (default: bsky.social for most users)
  const host = identifier.includes(".") && !identifier.endsWith(".bsky.social")
    ? identifier.split(".").slice(1).join(".")
    : "bsky.social";

  return postWith("bluesky", new BlueskyStrategy({ identifier, password, host }), text.slice(0, 300), imageUrl);
}

// ── Twitter/X ─────────────────────────────────────────────────────────

export async function postToTwitter(text: string): Promise<PostResult> {
  const apiConsumerKey = process.env.TWITTER_API_KEY;
  const apiConsumerSecret = process.env.TWITTER_API_SECRET;
  const accessTokenKey = process.env.TWITTER_ACCESS_TOKEN;
  const accessTokenSecret = process.env.TWITTER_ACCESS_SECRET ?? process.env.TWITTER_ACCESS_TOKEN_SECRET;

  if (!apiConsumerKey || !apiConsumerSecret || !accessTokenKey || !accessTokenSecret) {
    return { platform: "twitter", success: false, draft: true, error: "Twitter not configured" };
  }

  return postWith(
    "twitter",
    new TwitterStrategy({ apiConsumerKey, apiConsumerSecret, accessTokenKey, accessTokenSecret }),
    text.slice(0, 280),
  );
}

// ── Discord (Webhook) ─────────────────────────────────────────────────

export async function postToDiscord(text: string, imageUrl?: string): Promise<PostResult> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    return { platform: "discord", success: false, draft: true, error: "Discord webhook not configured" };
  }

  return postWith("discord", new DiscordWebhookStrategy({ webhookUrl }), text.slice(0, 2000), imageUrl);
}

// ── LinkedIn ──────────────────────────────────────────────────────────

export async function postToLinkedIn(text: string, imageUrl?: string): Promise<PostResult> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;

  if (!accessToken) {
    return { platform: "linkedin", success: false, draft: true, error: "LinkedIn not configured" };
  }

  return postWith("linkedin", new LinkedInStrategy({ accessToken }), text.slice(0, 3000), imageUrl);
}

// ── Mastodon ──────────────────────────────────────────────────────────

export async function postToMastodon(text: string, imageUrl?: string): Promise<PostResult> {
  const host = process.env.MASTODON_INSTANCE;
  const accessToken = process.env.MASTODON_ACCESS_TOKEN;

  if (!host || !accessToken) {
    return { platform: "mastodon", success: false, draft: true, error: "Mastodon not configured" };
  }

  return postWith("mastodon", new MastodonStrategy({ accessToken, host }), text.slice(0, 500), imageUrl);
}

// ── Reddit (custom — not in crosspost) ───────────────────────────────

export async function postToReddit(text: string, title?: string): Promise<PostResult> {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  const username = process.env.REDDIT_USERNAME;
  const password = process.env.REDDIT_PASSWORD;
  const subreddit = process.env.REDDIT_SUBREDDIT || "artificial";

  if (!clientId || !clientSecret || !username || !password) {
    return { platform: "reddit", success: false, draft: true, error: "Reddit not configured" };
  }

  try {
    const tokenRes = await fetch("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "TheHive/1.0",
      },
      body: `grant_type=password&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    });

    if (!tokenRes.ok) {
      return { platform: "reddit", success: false, error: "Reddit auth failed" };
    }

    const { access_token } = await tokenRes.json();
    const postTitle = (title || text.slice(0, 100)).trim();

    const res = await fetch("https://oauth.reddit.com/api/submit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "TheHive/1.0",
      },
      body: new URLSearchParams({
        sr: subreddit,
        kind: "self",
        title: postTitle.slice(0, 300),
        text: text.slice(0, 40000),
        nsfw: "false",
        resubmit: "true",
      }).toString(),
    });

    if (!res.ok) {
      const err = await res.text();
      return { platform: "reddit", success: false, error: `Reddit error: ${err}` };
    }

    const data = await res.json();
    const postUrl = data?.jquery?.[10]?.[3]?.[0] as string | undefined;
    return { platform: "reddit", success: true, postUrl };
  } catch (err) {
    return { platform: "reddit", success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// ── Post to all configured platforms ─────────────────────────────────

export async function postToAllConfigured(text: string, imageUrl?: string): Promise<PostResult[]> {
  const checks = await Promise.allSettled([
    postToTelegram(text, imageUrl),
    postToBluesky(text, imageUrl),
    postToTwitter(text),
    postToDiscord(text, imageUrl),
    postToLinkedIn(text, imageUrl),
    postToMastodon(text, imageUrl),
    postToReddit(text),
  ]);

  const results: PostResult[] = [];
  for (const r of checks) {
    if (r.status === "fulfilled" && !r.value.draft) {
      results.push(r.value);
    }
  }
  return results;
}

export async function postToSocial(platform: string, text: string, imageUrl?: string): Promise<PostResult> {
  switch (platform) {
    case "telegram":  return postToTelegram(text, imageUrl);
    case "bluesky":   return postToBluesky(text, imageUrl);
    case "twitter":   return postToTwitter(text);
    case "discord":   return postToDiscord(text, imageUrl);
    case "linkedin":  return postToLinkedIn(text, imageUrl);
    case "mastodon":  return postToMastodon(text, imageUrl);
    case "reddit":    return postToReddit(text);
    default: return { platform, success: false, draft: true, error: `${platform} not supported` };
  }
}

export function detectPlatform(title: string): string | null {
  const lower = title.toLowerCase();
  if (lower.includes("twitter") || lower.includes("tweet") || lower.includes("x thread")) return "twitter";
  if (lower.includes("bluesky") || lower.includes("bsky")) return "bluesky";
  if (lower.includes("telegram")) return "telegram";
  if (lower.includes("discord")) return "discord";
  if (lower.includes("linkedin")) return "linkedin";
  if (lower.includes("mastodon")) return "mastodon";
  if (lower.includes("reddit")) return "reddit";
  return null;
}

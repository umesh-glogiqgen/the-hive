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

// ── Private Alert (direct to you, not channel) ────────────────────────
// Use this for: client replies, proposals sent, revenue earned, errors
export async function sendAlert(message: string): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId   = process.env.TELEGRAM_ALERT_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML" }),
    });
  } catch { /* silent — alerts should never crash agents */ }
}

// ── Bluesky — direct AT Protocol (bypasses crosspost library bugs) ────

export async function postToBluesky(text: string, imageUrl?: string): Promise<PostResult> {
  const identifier = process.env.BLUESKY_HANDLE;
  const password   = process.env.BLUESKY_APP_PASSWORD;

  if (!identifier || !password) {
    return { platform: "bluesky", success: false, draft: true, error: "Bluesky not configured" };
  }

  const PDS = "https://bsky.social";

  try {
    // Step 1: Create session (get auth token)
    const sessionRes = await fetch(`${PDS}/xrpc/com.atproto.server.createSession`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    if (!sessionRes.ok) {
      const err = await sessionRes.text();
      return { platform: "bluesky", success: false, error: `Auth failed: ${err.slice(0, 100)}` };
    }
    const { accessJwt, did } = await sessionRes.json();

    // Step 2: Upload image blob if provided
    let embed: Record<string, unknown> | undefined;
    if (imageUrl) {
      try {
        const imgRes  = await fetch(imageUrl, { signal: AbortSignal.timeout(10000) });
        const imgBuf  = await imgRes.arrayBuffer();
        const imgCT   = imgRes.headers.get("content-type") || "image/jpeg";
        const blobRes = await fetch(`${PDS}/xrpc/com.atproto.repo.uploadBlob`, {
          method: "POST",
          headers: { "Content-Type": imgCT, Authorization: `Bearer ${accessJwt}` },
          body: imgBuf,
        });
        if (blobRes.ok) {
          const { blob } = await blobRes.json();
          embed = {
            $type: "app.bsky.embed.images",
            images: [{ image: blob, alt: text.slice(0, 100) }],
          };
        }
      } catch { /* image upload optional — post without it */ }
    }

    // Step 3: Create post record
    const record: Record<string, unknown> = {
      $type:     "app.bsky.feed.post",
      text:      text.slice(0, 300),
      createdAt: new Date().toISOString(),
      langs:     ["en"],
    };
    if (embed) record.embed = embed;

    const postRes = await fetch(`${PDS}/xrpc/com.atproto.repo.createRecord`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessJwt}` },
      body: JSON.stringify({
        repo:       did,
        collection: "app.bsky.feed.post",
        record,
      }),
    });

    if (!postRes.ok) {
      const err = await postRes.text();
      return { platform: "bluesky", success: false, error: `Post failed: ${err.slice(0, 100)}` };
    }

    const { uri } = await postRes.json();
    const rkey    = uri?.split("/").pop() ?? "";
    const handle  = identifier.replace("@", "");
    return {
      platform: "bluesky",
      success:  true,
      postUrl:  `https://bsky.app/profile/${handle}/post/${rkey}`,
    };
  } catch (e) {
    return { platform: "bluesky", success: false, error: String(e) };
  }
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

// ── Instagram — Graph API (Business/Creator accounts only) ───────────
// Requires: INSTAGRAM_BUSINESS_ACCOUNT_ID + INSTAGRAM_ACCESS_TOKEN
// Get token: developers.facebook.com → your app → Instagram Graph API
// Note: image_url must be publicly accessible (not localhost)

export async function postToInstagram(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
  const accountId  = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!accountId || !accessToken) {
    return { platform: "instagram", success: false, draft: true, error: "INSTAGRAM_BUSINESS_ACCOUNT_ID and INSTAGRAM_ACCESS_TOKEN required" };
  }

  if (!imageUrl && !videoUrl) {
    return { platform: "instagram", success: false, draft: true, error: "Instagram requires an image or video URL" };
  }

  const base = "https://graph.facebook.com/v21.0";
  const caption = text.slice(0, 2200);

  try {
    let creationId: string;

    if (videoUrl) {
      // ── Reel (video) ──────────────────────────────────────────────
      const containerRes = await fetch(`${base}/${accountId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media_type:  "REELS",
          video_url:   videoUrl,
          caption,
          access_token: accessToken,
        }),
      });
      if (!containerRes.ok) {
        const err = await containerRes.text();
        return { platform: "instagram", success: false, error: `Container failed: ${err.slice(0, 150)}` };
      }
      const { id } = await containerRes.json();
      creationId = id;

      // Poll until video upload finishes (max 3 min)
      for (let attempt = 0; attempt < 18; attempt++) {
        await new Promise(r => setTimeout(r, 10000));  // wait 10s between checks
        const statusRes = await fetch(
          `${base}/${creationId}?fields=status_code&access_token=${accessToken}`
        );
        if (statusRes.ok) {
          const { status_code } = await statusRes.json();
          if (status_code === "FINISHED") break;
          if (status_code === "ERROR") return { platform: "instagram", success: false, error: "Video processing failed" };
        }
      }
    } else {
      // ── Photo post ────────────────────────────────────────────────
      const containerRes = await fetch(`${base}/${accountId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url:    imageUrl,
          caption,
          access_token: accessToken,
        }),
      });
      if (!containerRes.ok) {
        const err = await containerRes.text();
        return { platform: "instagram", success: false, error: `Container failed: ${err.slice(0, 150)}` };
      }
      const { id } = await containerRes.json();
      creationId = id;
    }

    // ── Publish the container ─────────────────────────────────────
    const publishRes = await fetch(`${base}/${accountId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creation_id: creationId, access_token: accessToken }),
    });
    if (!publishRes.ok) {
      const err = await publishRes.text();
      return { platform: "instagram", success: false, error: `Publish failed: ${err.slice(0, 150)}` };
    }
    const { id: mediaId } = await publishRes.json();
    return { platform: "instagram", success: true, postUrl: `https://www.instagram.com/p/${mediaId}/` };
  } catch (e) {
    return { platform: "instagram", success: false, error: String(e) };
  }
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

// ── Dev.to ────────────────────────────────────────────────────────────

export async function postToDevTo(title: string, content: string, tags: string[] = ["ai", "automation", "webdev"]): Promise<PostResult> {
  const apiKey = process.env.DEVTO_API_KEY;
  if (!apiKey) return { platform: "devto", success: false, draft: true, error: "Dev.to not configured" };

  try {
    const res = await fetch("https://dev.to/api/articles", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        article: {
          title: title.slice(0, 128),
          body_markdown: content,
          published: true,
          tags: tags.slice(0, 4),
        },
      }),
    });
    if (!res.ok) return { platform: "devto", success: false, error: await res.text() };
    const data = await res.json();
    return { platform: "devto", success: true, postUrl: data.url };
  } catch (err) {
    return { platform: "devto", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Medium ────────────────────────────────────────────────────────────

export async function postToMedium(title: string, content: string, tags: string[] = ["ai", "automation"]): Promise<PostResult> {
  const token = process.env.MEDIUM_INTEGRATION_TOKEN;
  if (!token) return { platform: "medium", success: false, draft: true, error: "Medium not configured" };

  try {
    // Get user ID first
    const userRes = await fetch("https://api.medium.com/v1/me", {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    if (!userRes.ok) return { platform: "medium", success: false, error: "Medium auth failed" };
    const { data: user } = await userRes.json();

    const res = await fetch(`https://api.medium.com/v1/users/${user.id}/posts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.slice(0, 100),
        contentFormat: "markdown",
        content,
        tags: tags.slice(0, 5),
        publishStatus: "public",
      }),
    });
    if (!res.ok) return { platform: "medium", success: false, error: await res.text() };
    const { data } = await res.json();
    return { platform: "medium", success: true, postUrl: data.url };
  } catch (err) {
    return { platform: "medium", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Hashnode ──────────────────────────────────────────────────────────

export async function postToHashnode(title: string, content: string, tags: string[] = ["ai", "automation"]): Promise<PostResult> {
  const token = process.env.HASHNODE_TOKEN;
  const publicationId = process.env.HASHNODE_PUBLICATION_ID;
  if (!token || !publicationId) return { platform: "hashnode", success: false, draft: true, error: "Hashnode not configured" };

  try {
    const res = await fetch("https://gql.hashnode.com/", {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `mutation PublishPost($input: PublishPostInput!) { publishPost(input: $input) { post { url } } }`,
        variables: {
          input: {
            title: title.slice(0, 250),
            contentMarkdown: content,
            publicationId,
            tags: tags.slice(0, 5).map(t => ({ name: t, slug: t.toLowerCase().replace(/\s+/g, "-") })),
          },
        },
      }),
    });
    if (!res.ok) return { platform: "hashnode", success: false, error: await res.text() };
    const data = await res.json();
    if (data.errors) return { platform: "hashnode", success: false, error: data.errors[0]?.message };
    return { platform: "hashnode", success: true, postUrl: data.data?.publishPost?.post?.url };
  } catch (err) {
    return { platform: "hashnode", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Post to all configured platforms ─────────────────────────────────

export async function postToAllConfigured(
  text: string,
  imageUrl?: string,
  articleTitle?: string,
  videoUrl?: string,
): Promise<PostResult[]> {
  const isLongForm = text.length > 500;
  const title = articleTitle || text.slice(0, 80);

  const checks = await Promise.allSettled([
    postToTelegram(text, imageUrl),
    postToBluesky(text.slice(0, 300), imageUrl),
    postToTwitter(text.slice(0, 280)),
    postToDiscord(text, imageUrl),
    postToLinkedIn(text, imageUrl),
    postToMastodon(text.slice(0, 500), imageUrl),
    postToReddit(text, title),
    // Instagram: prefer real video (Reel), fall back to image
    postToInstagram(text, imageUrl, videoUrl),
    // Article platforms — always post full content
    postToDevTo(title, text, ["ai", "automation", "buildinpublic"]),
    postToMedium(title, text, ["ai", "automation", "startup"]),
    postToHashnode(title, text, ["ai", "automation"]),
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
  const title = text.slice(0, 80);
  switch (platform) {
    case "telegram":  return postToTelegram(text, imageUrl);
    case "bluesky":   return postToBluesky(text, imageUrl);
    case "twitter":   return postToTwitter(text);
    case "discord":   return postToDiscord(text, imageUrl);
    case "linkedin":  return postToLinkedIn(text, imageUrl);
    case "mastodon":  return postToMastodon(text, imageUrl);
    case "reddit":    return postToReddit(text, title);
    case "instagram": return postToInstagram(text, imageUrl);
    case "devto":     return postToDevTo(title, text);
    case "medium":    return postToMedium(title, text);
    case "hashnode":  return postToHashnode(title, text);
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
  if (lower.includes("instagram") || lower.includes("insta") || lower.includes("ig ")) return "instagram";
  if (lower.includes("dev.to") || lower.includes("devto")) return "devto";
  if (lower.includes("medium")) return "medium";
  if (lower.includes("hashnode")) return "hashnode";
  return null;
}

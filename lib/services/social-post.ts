// Social media posting service
// Platforms: Telegram (free), Bluesky (free), Twitter/X (free tier)

export interface PostResult {
  platform: string;
  success: boolean;
  postUrl?: string;
  error?: string;
  draft?: boolean;
}

// ── Telegram (Completely Free — Bot API) ─────────────────────────────

async function postToTelegram(text: string, imageUrl?: string): Promise<PostResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { platform: "telegram", success: false, draft: true, error: "Telegram bot not configured" };
  }

  try {
    const base = `https://api.telegram.org/bot${botToken}`;

    if (imageUrl) {
      // Send photo with caption
      const res = await fetch(`${base}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          photo: imageUrl,
          caption: text.slice(0, 1024),
          parse_mode: "HTML",
        }),
      });

      if (!res.ok) {
        // Fallback: send text + image URL separately
        await fetch(`${base}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: `${text.slice(0, 3900)}\n\n🖼 ${imageUrl}`,
            parse_mode: "HTML",
          }),
        });
      }
    } else {
      await fetch(`${base}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: text.slice(0, 4096),
          parse_mode: "HTML",
        }),
      });
    }

    return { platform: "telegram", success: true };
  } catch (err) {
    return { platform: "telegram", success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// ── Bluesky (Completely Free) ────────────────────────────────────────

async function postToBluesky(text: string, imageUrl?: string): Promise<PostResult> {
  const handle = process.env.BLUESKY_HANDLE;
  const appPassword = process.env.BLUESKY_APP_PASSWORD;

  if (!handle || !appPassword) {
    return { platform: "bluesky", success: false, draft: true, error: "Bluesky not configured" };
  }

  try {
    // Create session
    const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: handle, password: appPassword }),
    });

    if (!sessionRes.ok) {
      return { platform: "bluesky", success: false, error: "Bluesky auth failed" };
    }

    const session = await sessionRes.json();
    const { did, accessJwt } = session;

    // Upload image if provided
    let imageBlob: unknown;
    if (imageUrl) {
      try {
        const imgResponse = await fetch(imageUrl);
        const imgBuffer = await imgResponse.arrayBuffer();

        const uploadRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.uploadBlob", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessJwt}`,
            "Content-Type": "image/png",
          },
          body: Buffer.from(imgBuffer),
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageBlob = uploadData.blob;
        }
      } catch {
        // Post without image
      }
    }

    // Create post
    const record: Record<string, unknown> = {
      $type: "app.bsky.feed.post",
      text: text.slice(0, 300),
      createdAt: new Date().toISOString(),
    };

    if (imageBlob) {
      record.embed = {
        $type: "app.bsky.embed.images",
        images: [{ alt: text.slice(0, 100), image: imageBlob }],
      };
    }

    const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessJwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ repo: did, collection: "app.bsky.feed.post", record }),
    });

    if (!postRes.ok) {
      const err = await postRes.text();
      return { platform: "bluesky", success: false, error: `Post failed: ${err}` };
    }

    const postData = await postRes.json();
    const rkey = postData.uri?.split("/").pop();
    return {
      platform: "bluesky",
      success: true,
      postUrl: rkey ? `https://bsky.app/profile/${handle}/post/${rkey}` : undefined,
    };
  } catch (err) {
    return { platform: "bluesky", success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// ── Twitter/X (Free Tier) ────────────────────────────────────────────

async function postToTwitter(text: string): Promise<PostResult> {
  const apiKey = process.env.TWITTER_API_KEY;
  const apiSecret = process.env.TWITTER_API_SECRET;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN;
  const accessSecret = process.env.TWITTER_ACCESS_TOKEN_SECRET;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    return { platform: "twitter", success: false, draft: true, error: "Twitter not configured" };
  }

  try {
    const crypto = require("crypto");
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = crypto.randomBytes(16).toString("hex");
    const url = "https://api.twitter.com/2/tweets";

    const oauthParams: Record<string, string> = {
      oauth_consumer_key: apiKey,
      oauth_nonce: nonce,
      oauth_signature_method: "HMAC-SHA1",
      oauth_timestamp: timestamp,
      oauth_token: accessToken,
      oauth_version: "1.0",
    };

    const sortedKeys = Object.keys(oauthParams).sort();
    const paramString = sortedKeys.map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(oauthParams[k])}`).join("&");
    const baseString = `POST&${encodeURIComponent(url)}&${encodeURIComponent(paramString)}`;
    const signingKey = `${encodeURIComponent(apiSecret)}&${encodeURIComponent(accessSecret)}`;
    const signature = crypto.createHmac("sha1", signingKey).update(baseString).digest("base64");
    oauthParams.oauth_signature = signature;

    const authHeader = "OAuth " + Object.keys(oauthParams).sort()
      .map((k) => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
      .join(", ");

    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 280) }),
    });

    if (!res.ok) {
      const err = await res.text();
      return { platform: "twitter", success: false, error: `Twitter error: ${err}` };
    }

    const data = await res.json();
    const tweetId = data.data?.id;
    return {
      platform: "twitter",
      success: true,
      postUrl: tweetId ? `https://x.com/i/status/${tweetId}` : undefined,
    };
  } catch (err) {
    return { platform: "twitter", success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// ── Post to all configured platforms ─────────────────────────────────

export async function postToAllConfigured(text: string, imageUrl?: string): Promise<PostResult[]> {
  const results: PostResult[] = [];

  // Try each platform — only include if configured (not draft)
  const telegram = await postToTelegram(text, imageUrl);
  if (!telegram.draft) results.push(telegram);

  const bluesky = await postToBluesky(text, imageUrl);
  if (!bluesky.draft) results.push(bluesky);

  const twitter = await postToTwitter(text);
  if (!twitter.draft) results.push(twitter);

  return results;
}

export async function postToSocial(platform: string, text: string, imageUrl?: string): Promise<PostResult> {
  switch (platform) {
    case "telegram": return postToTelegram(text, imageUrl);
    case "bluesky": return postToBluesky(text, imageUrl);
    case "twitter": return postToTwitter(text);
    default: return { platform, success: false, draft: true, error: `${platform} not supported` };
  }
}

export function detectPlatform(title: string): string | null {
  const lower = title.toLowerCase();
  if (lower.includes("twitter") || lower.includes("tweet")) return "twitter";
  if (lower.includes("bluesky") || lower.includes("bsky")) return "bluesky";
  if (lower.includes("telegram")) return "telegram";
  if (lower.includes("instagram") || lower.includes("linkedin")) return null; // Not supported free
  return null;
}

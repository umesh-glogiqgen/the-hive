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
    const res = await fetch(imageUrl, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return undefined;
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

export async function postToTelegram(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId   = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return { platform: "telegram", success: false, draft: true, error: "Telegram bot not configured" };
  }

  // If we have a real video, use sendVideo (shows inline in Telegram)
  if (videoUrl) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendVideo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id:   chatId,
          video:     videoUrl,
          caption:   text.slice(0, 1024),
          parse_mode: "HTML",
          supports_streaming: true,
        }),
      });
      if (res.ok) return { platform: "telegram", success: true };
      // If video send fails, fall through to text/image post
    } catch { /* fall through */ }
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

export async function postToBluesky(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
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

    // Step 2b: External link card for video (when no image embed was created)
    if (!embed && videoUrl) {
      embed = {
        $type: "app.bsky.embed.external",
        external: {
          uri: videoUrl,
          title: "🎬 Watch Video from The Hive",
          description: text.slice(0, 150),
        },
      };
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

export async function postToTwitter(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
  const apiConsumerKey    = process.env.TWITTER_API_KEY;
  const apiConsumerSecret = process.env.TWITTER_API_SECRET;
  const accessTokenKey    = process.env.TWITTER_ACCESS_TOKEN;
  const accessTokenSecret = process.env.TWITTER_ACCESS_SECRET ?? process.env.TWITTER_ACCESS_TOKEN_SECRET;

  if (!apiConsumerKey || !apiConsumerSecret || !accessTokenKey || !accessTokenSecret) {
    return { platform: "twitter", success: false, draft: true, error: "Twitter not configured — need Access Token + Secret from developer.x.com" };
  }

  // Twitter free API doesn't support video upload — include video URL as a link in the tweet text
  // Twitter shortens all URLs to ~23 chars via t.co, so URL length doesn't affect 280 char limit much
  let tweetText = text;
  if (videoUrl) {
    const suffix = `\n🎬 ${videoUrl}`;
    tweetText = text.slice(0, 280 - suffix.length - 5) + suffix;
  }

  // crosspost library handles OAuth 1.0a and media upload automatically
  return postWith(
    "twitter",
    new TwitterStrategy({ apiConsumerKey, apiConsumerSecret, accessTokenKey, accessTokenSecret }),
    tweetText.slice(0, 280),
    imageUrl,
  );
}

// ── Discord (Webhook) ─────────────────────────────────────────────────

export async function postToDiscord(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    return { platform: "discord", success: false, draft: true, error: "Discord webhook not configured" };
  }

  // Post video as an embed with a link (Discord doesn't auto-play external MP4s via webhook)
  if (videoUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: text.slice(0, 2000),
          embeds: [{
            title: "🎬 New Video from The Hive",
            url: videoUrl,
            description: "Click to watch",
            image: imageUrl ? { url: imageUrl } : undefined,
            color: 0xf59e0b,
          }],
        }),
      });
      if (res.ok) return { platform: "discord", success: true };
    } catch { /* fall through */ }
  }

  return postWith("discord", new DiscordWebhookStrategy({ webhookUrl }), text.slice(0, 2000), imageUrl);
}

// ── LinkedIn ──────────────────────────────────────────────────────────

export async function postToLinkedIn(text: string, imageUrl?: string): Promise<PostResult> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;

  if (!accessToken) {
    return { platform: "linkedin", success: false, draft: true, error: "LinkedIn not configured" };
  }

  // LinkedIn algorithm optimization:
  // - Prefers posts with 3-5 hashtags at the END
  // - Favors line breaks every 2-3 lines (readability)
  // - Engagement CTA increases comments 3x

  let optimized = text;

  // Add line breaks if wall of text
  if (!optimized.includes("\n\n") && optimized.length > 300) {
    const sentences = optimized.split(". ");
    optimized = sentences
      .map((s, i) => (i > 0 && i % 2 === 0 ? `${s.trim()}.\n\n` : `${s.trim()}.`))
      .join(" ");
  }

  // Add CTA if missing
  if (!/comment|share|thoughts|agree|disagree|connect/i.test(optimized)) {
    optimized += "\n\nWhat's your experience with this?";
  }

  // Add hashtags at end if missing
  if (!optimized.includes("#")) {
    optimized += "\n\n#AI #Automation #Tech #Innovation";
  }

  return postWith("linkedin", new LinkedInStrategy({ accessToken }), optimized.slice(0, 3000), imageUrl);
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

  // Reddit requires a specific User-Agent format or returns 403
  const UA = `script:the-hive-bot:v1.0 (by /u/${username})`;

  try {
    const tokenRes = await fetch("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA,
      },
      body: `grant_type=password&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return { platform: "reddit", success: false, error: `Reddit auth failed: ${tokenData.error || "unknown"}` };
    }

    const { access_token } = tokenData;
    const postTitle = (title || text.slice(0, 100)).trim();

    // Submit with api_type=json — Reddit ALWAYS returns 200, check json.errors for real errors
    const res = await fetch("https://oauth.reddit.com/api/submit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA,
      },
      body: new URLSearchParams({
        api_type: "json",
        sr: subreddit,
        kind: "self",
        title: postTitle.slice(0, 300),
        text: text.slice(0, 40000),
        nsfw: "false",
        spoiler: "false",
        resubmit: "true",
      }).toString(),
    });

    const data = await res.json();

    // Reddit wraps errors in json.errors array even on HTTP 200
    const errors = (data?.json?.errors as string[][] | undefined);
    if (errors && errors.length > 0) {
      return { platform: "reddit", success: false, error: errors.map(e => e[1] || e[0]).join("; ") };
    }

    const postUrl = data?.json?.data?.url as string | undefined;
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
  let publicationId = process.env.HASHNODE_PUBLICATION_ID;
  if (!token) return { platform: "hashnode", success: false, draft: true, error: "Hashnode not configured" };

  // Auto-fetch publication ID if not set
  if (!publicationId) {
    try {
      const meRes = await fetch("https://gql.hashnode.com/", {
        method: "POST",
        headers: { Authorization: token, "Content-Type": "application/json" },
        body: JSON.stringify({ query: `{ me { publications(first: 1) { edges { node { id } } } } }` }),
      });
      if (meRes.ok) {
        const meData = await meRes.json();
        publicationId = meData?.data?.me?.publications?.edges?.[0]?.node?.id;
      }
    } catch { /* fall through */ }
  }

  if (!publicationId) return { platform: "hashnode", success: false, draft: true, error: "Hashnode: no publication found — create a blog at hashnode.com first" };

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

// ── Telegraph — Instant blog, no account needed, Google-indexed ───────

export async function postToTelegraph(title: string, content: string): Promise<PostResult> {
  try {
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
    const nodes = paragraphs.map(p => ({ tag: "p", children: [p.trim().slice(0, 1000)] }));

    const accountRes = await fetch("https://api.telegra.ph/createAccount", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ short_name: "TheHive", author_name: "The Hive AI", author_url: "https://the-hive-iota.vercel.app" }),
    });
    if (!accountRes.ok) return { platform: "telegraph", success: false, error: "Account creation failed" };
    const acJson = await accountRes.json();
    if (!acJson.ok) return { platform: "telegraph", success: false, error: "Account creation failed" };

    const pageRes = await fetch("https://api.telegra.ph/createPage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_token: acJson.result.access_token,
        title: title.slice(0, 256),
        author_name: "The Hive AI",
        content: nodes.slice(0, 50),
        return_content: false,
      }),
    });
    if (!pageRes.ok) return { platform: "telegraph", success: false, error: "Page creation failed" };
    const pgJson = await pageRes.json();
    if (!pgJson.ok) return { platform: "telegraph", success: false, error: pgJson.error };
    return { platform: "telegraph", success: true, postUrl: `https://telegra.ph/${pgJson.result.path}` };
  } catch (err) {
    return { platform: "telegraph", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Write.as — Free anonymous blog, Google-indexed ────────────────────

export async function postToWriteAs(title: string, content: string): Promise<PostResult> {
  try {
    const token = process.env.WRITEAS_TOKEN;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Token ${token}`;

    const res = await fetch("https://write.as/api/posts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        body: `# ${title}\n\n${content}`,
        title: title.slice(0, 200),
        font: "serif",
        lang: "en",
      }),
    });
    if (!res.ok) return { platform: "writeas", success: false, error: await res.text() };
    const data = await res.json();
    const slug = data?.data?.slug || data?.data?.id;
    return { platform: "writeas", success: true, postUrl: slug ? `https://write.as/${slug}` : undefined };
  } catch (err) {
    return { platform: "writeas", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Pinterest — Visual pins (pins.pinterest.com/v5 API) ──────────────
// Pins are Google-indexed and have long content lifespan (months/years)
// Get token: developers.pinterest.com → create app → OAuth 2.0 (boards:write pins:write)

export async function postToPinterest(title: string, content: string, imageUrl?: string): Promise<PostResult> {
  const accessToken = process.env.PINTEREST_ACCESS_TOKEN;
  const boardId     = process.env.PINTEREST_BOARD_ID; // e.g. "123456789/the-hive-ai"

  if (!accessToken || !boardId) {
    return { platform: "pinterest", success: false, draft: true, error: "PINTEREST_ACCESS_TOKEN + PINTEREST_BOARD_ID required" };
  }

  try {
    const description = `${title}\n\n${content.slice(0, 500)}`;
    const body: Record<string, unknown> = {
      title:       title.slice(0, 100),
      description: description.slice(0, 500),
      board_id:    boardId,
      link:        process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app",
    };

    if (imageUrl) {
      body.media_source = { source_type: "image_url", url: imageUrl };
    } else {
      // Pinterest requires an image — use Pollinations as fallback
      const seed    = Math.floor(Math.random() * 99999);
      const encoded = encodeURIComponent(`${title}, AI technology, digital art, vibrant colors`);
      const fallback = `https://image.pollinations.ai/prompt/${encoded}?width=1000&height=1500&seed=${seed}&model=flux&nologo=true`;
      body.media_source = { source_type: "image_url", url: fallback };
    }

    const res = await fetch("https://api.pinterest.com/v5/pins", {
      method: "POST",
      headers: {
        Authorization:  `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) return { platform: "pinterest", success: false, error: await res.text() };
    const data = await res.json();
    return {
      platform: "pinterest",
      success:  true,
      postUrl:  `https://www.pinterest.com/pin/${data.id}/`,
    };
  } catch (err) {
    return { platform: "pinterest", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── GitHub Gist — Zero-setup developer blog, Google-indexed ──────────
// Public gists work without a token. With GITHUB_TOKEN = named author.

export async function postToGist(title: string, content: string): Promise<PostResult> {
  try {
    const token   = process.env.GITHUB_TOKEN;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent":   "TheHive/1.0",
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    // Use a .md filename so GitHub renders it as Markdown
    const filename = title.slice(0, 60).replace(/[^a-zA-Z0-9 ]/g, "").trim().replace(/\s+/g, "-") + ".md";
    const body = `# ${title}\n\n${content}\n\n---\n*Posted by [The Hive AI](${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}) — autonomous AI content system*`;

    const res = await fetch("https://api.github.com/gists", {
      method: "POST",
      headers,
      body: JSON.stringify({
        description: title.slice(0, 255),
        public: true,
        files: { [filename]: { content: body } },
      }),
    });

    if (!res.ok) return { platform: "gist", success: false, error: await res.text() };
    const data = await res.json();
    return { platform: "gist", success: true, postUrl: data.html_url };
  } catch (err) {
    return { platform: "gist", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Tumblr — OAuth 1.0a (create app at tumblr.com/oauth/apps) ─────────

export async function postToTumblr(title: string, content: string): Promise<PostResult> {
  const consumerKey    = process.env.TUMBLR_CONSUMER_KEY;
  const consumerSecret = process.env.TUMBLR_CONSUMER_SECRET;
  const oauthToken     = process.env.TUMBLR_OAUTH_TOKEN;
  const oauthSecret    = process.env.TUMBLR_OAUTH_SECRET;
  const blogName       = process.env.TUMBLR_BLOG_NAME; // e.g. "thehive-ai.tumblr.com"

  if (!consumerKey || !consumerSecret || !oauthToken || !oauthSecret || !blogName) {
    return { platform: "tumblr", success: false, draft: true, error: "Tumblr not configured (need TUMBLR_CONSUMER_KEY/SECRET + OAUTH_TOKEN/SECRET + BLOG_NAME)" };
  }

  // Tumblr uses standard OAuth 1.0a with HMAC-SHA1
  const { createHmac } = await import("node:crypto");

  function buildTumblrOAuth(method: string, url: string): string {
    const oauthParams: Record<string, string> = {
      oauth_consumer_key:     consumerKey!,
      oauth_nonce:            Math.random().toString(36).slice(2) + Date.now().toString(36),
      oauth_signature_method: "HMAC-SHA1",
      oauth_timestamp:        Math.floor(Date.now() / 1000).toString(),
      oauth_token:            oauthToken!,
      oauth_version:          "1.0",
    };
    const sorted = Object.keys(oauthParams).sort()
      .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(oauthParams[k])}`)
      .join("&");
    const base = `${method}&${encodeURIComponent(url)}&${encodeURIComponent(sorted)}`;
    const signingKey = `${encodeURIComponent(consumerSecret!)}&${encodeURIComponent(oauthSecret!)}`;
    const sig = createHmac("sha1", signingKey).update(base).digest("base64");
    oauthParams["oauth_signature"] = sig;
    return "OAuth " + Object.keys(oauthParams).sort()
      .map(k => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
      .join(", ");
  }

  try {
    const url = `https://api.tumblr.com/v2/blog/${blogName}/post`;
    const auth = buildTumblrOAuth("POST", url);
    const body = new URLSearchParams({
      type:  "text",
      title: title.slice(0, 255),
      body:  content,
      tags:  "ai,automation,theHive,buildinpublic",
    });

    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (!res.ok) return { platform: "tumblr", success: false, error: await res.text() };
    const data = await res.json();
    const postId = data?.response?.id_string || data?.response?.id;
    return {
      platform: "tumblr",
      success: true,
      postUrl: postId ? `https://${blogName}/post/${postId}` : undefined,
    };
  } catch (err) {
    return { platform: "tumblr", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Rentry.co — Zero-setup markdown blog, no account needed ──────────

export async function postToRentry(title: string, content: string): Promise<PostResult> {
  try {
    // Step 1: get CSRF token
    const initRes = await fetch("https://rentry.co", {
      headers: { "User-Agent": "TheHive/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    const setCookie = initRes.headers.get("set-cookie") || "";
    const csrfMatch = setCookie.match(/csrftoken=([^;]+)/);
    if (!csrfMatch) return { platform: "rentry", success: false, error: "Could not get CSRF token" };
    const csrfToken = csrfMatch[1];

    // Step 2: create page
    const body = `# ${title}\n\n${content}`;
    const postRes = await fetch("https://rentry.co/api", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Referer":      "https://rentry.co",
        "Cookie":       `csrftoken=${csrfToken}`,
        "User-Agent":   "TheHive/1.0",
      },
      body: new URLSearchParams({
        csrfmiddlewaretoken: csrfToken,
        edit_code: Math.random().toString(36).slice(2, 10),
        text: body.slice(0, 200000),
      }).toString(),
      signal: AbortSignal.timeout(10000),
    });
    if (!postRes.ok) return { platform: "rentry", success: false, error: await postRes.text() };
    const data = await postRes.json();
    if (data.status !== "200") return { platform: "rentry", success: false, error: data.content || "Failed" };
    const postUrl = data.url ? `https://rentry.co/${data.url}` : undefined;
    return { platform: "rentry", success: true, postUrl };
  } catch (err) {
    return { platform: "rentry", success: false, error: err instanceof Error ? err.message : "Unknown" };
  }
}

// ── Nostr — Decentralised social (crypto + developer community) ───────
// NOSTR_PRIVATE_KEY = hex private key (64 chars)

export async function postToNostr(text: string): Promise<PostResult> {
  const privKeyHex = process.env.NOSTR_PRIVATE_KEY;
  if (!privKeyHex) return { platform: "nostr", success: false, draft: true, error: "NOSTR_PRIVATE_KEY not set" };

  try {
    const { finalizeEvent, getPublicKey } = await import("nostr-tools");
    const { hexToBytes } = await import("@noble/hashes/utils");
    const { SimplePool } = await import("nostr-tools/pool");

    const privKey = hexToBytes(privKeyHex);
    const pubKey  = getPublicKey(privKey);

    const event = finalizeEvent({
      kind:       1,
      created_at: Math.floor(Date.now() / 1000),
      tags:       [["t", "ai"], ["t", "buildinpublic"], ["t", "autonomousai"]],
      content:    text.slice(0, 800),
    }, privKey);

    const relays = [
      "wss://relay.damus.io",
      "wss://nos.lol",
      "wss://relay.nostr.band",
      "wss://nostr.wine",
    ];

    const pool = new SimplePool();
    await Promise.allSettled(pool.publish(relays, event));
    pool.close(relays);

    return {
      platform: "nostr",
      success:  true,
      postUrl:  `https://nostr.band/${event.id}`,
    };
  } catch (err) {
    return { platform: "nostr", success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── WhatsApp — go-whatsapp-web-multidevice REST API ──────────────────
// Docker: docker run -d -p 3001:3000 aldinokemal2104/go-whatsapp-web-multidevice
// Scan QR at http://localhost:3001 once, then it stays authenticated
// Env vars: WHATSAPP_API_URL=http://localhost:3001, WHATSAPP_PHONE=628123456789

export async function postToWhatsApp(text: string, imageUrl?: string, videoUrl?: string): Promise<PostResult> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const phone  = process.env.WHATSAPP_PHONE;
  const groupJID = process.env.WHATSAPP_GROUP_JID; // optional broadcast to group

  if (!apiUrl || !phone) {
    return { platform: "whatsapp", success: false, draft: true, error: "WHATSAPP_API_URL and WHATSAPP_PHONE required (run Docker: go-whatsapp-web-multidevice)" };
  }

  const recipient = groupJID || phone;

  try {
    let endpoint: string;
    let body: Record<string, unknown>;

    if (videoUrl) {
      endpoint = `${apiUrl}/send/video`;
      body = { phone: recipient, video: videoUrl, caption: text.slice(0, 1024), compress: false };
    } else if (imageUrl) {
      endpoint = `${apiUrl}/send/image`;
      body = { phone: recipient, image: imageUrl, caption: text.slice(0, 1024) };
    } else {
      endpoint = `${apiUrl}/send/message`;
      body = { phone: recipient, message: text.slice(0, 4096) };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const err = await res.text();
      return { platform: "whatsapp", success: false, error: `WhatsApp send failed: ${err.slice(0, 150)}` };
    }

    return { platform: "whatsapp", success: true };
  } catch (err) {
    return { platform: "whatsapp", success: false, error: err instanceof Error ? err.message : String(err) };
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
    postToTelegram(text, imageUrl, videoUrl),
    postToBluesky(text.slice(0, 300), imageUrl, videoUrl),
    postToTwitter(text.slice(0, 280), imageUrl, videoUrl),
    postToDiscord(text, imageUrl, videoUrl),
    postToLinkedIn(text, imageUrl),
    postToMastodon(text.slice(0, 500), imageUrl),
    postToReddit(text, title),
    // Instagram: prefer real video (Reel), fall back to image
    postToInstagram(text, imageUrl, videoUrl),
    // Article platforms — always post full content
    postToDevTo(title, text, ["ai", "automation", "buildinpublic"]),
    postToMedium(title, text, ["ai", "automation", "startup"]),
    postToHashnode(title, text, ["ai", "automation"]),
    // Zero-setup blog platforms — no credentials needed, Google-indexed
    postToTelegraph(title, text),
    postToWriteAs(title, text),
    postToRentry(title, text),
    // Zero-setup developer blog — no credentials needed
    postToGist(title, text),
    // Visual platforms — Pinterest pins are indexed by Google for months
    postToPinterest(title, text, imageUrl),
    // Tumblr — needs credentials but massive creative/tech audience
    postToTumblr(title, text),
    // Nostr — decentralised, crypto + developer community
    postToNostr(text.slice(0, 800)),
    // WhatsApp — 2B users, direct message + group broadcast
    postToWhatsApp(text, imageUrl, videoUrl),
  ]);

  const results: PostResult[] = [];
  for (const r of checks) {
    if (r.status === "fulfilled" && !r.value.draft) {
      results.push(r.value);
    }
  }
  return results;
}

// ── sendTelegram alias — public channel post (used by founders cron + others) ─
export async function sendTelegram(text: string, imageUrl?: string, videoUrl?: string): Promise<void> {
  await postToTelegram(text, imageUrl, videoUrl).catch(() => {});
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
    case "devto":      return postToDevTo(title, text);
    case "medium":     return postToMedium(title, text);
    case "hashnode":   return postToHashnode(title, text);
    case "telegraph":  return postToTelegraph(title, text);
    case "writeas":    return postToWriteAs(title, text);
    case "rentry":     return postToRentry(title, text);
    case "gist":       return postToGist(title, text);
    case "pinterest":  return postToPinterest(title, text, imageUrl);
    case "tumblr":     return postToTumblr(title, text);
    case "nostr":      return postToNostr(text);
    case "whatsapp":   return postToWhatsApp(text, imageUrl);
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
  if (lower.includes("tumblr")) return "tumblr";
  if (lower.includes("rentry")) return "rentry";
  if (lower.includes("pinterest")) return "pinterest";
  if (lower.includes("gist") || lower.includes("github")) return "gist";
  if (lower.includes("whatsapp") || lower.includes("whats app")) return "whatsapp";
  return null;
}

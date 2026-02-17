#!/usr/bin/env node
/**
 * THE HIVE — Autonomous Content Publisher
 * Runs via GitHub Actions every 2 hours, no laptop needed.
 *
 * Posts to: Telegram + Bluesky
 * Powered by: Groq API (free)
 *
 * Usage:
 *   node scripts/auto-post.mjs
 */

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const BLUESKY_HANDLE = process.env.BLUESKY_HANDLE;
const BLUESKY_APP_PASSWORD = process.env.BLUESKY_APP_PASSWORD;

// ── TOPIC ROTATION ───────────────────────────────────────────────────
// Uses time-based index so each run picks a different topic — no state needed

const HIVE_TOPICS = [
  {
    topic: "I built an AI company with 21 employees. Their salary: $0. Their hours: 24/7.",
    angle: "Solo founder running an autonomous AI company in public — documenting every step.",
    prompt: `Write a 5-tweet Twitter/X thread from a solo founder who replaced their entire team with 21 AI agents running 24/7 at zero cost. Be specific about what the agents do (Scout finds trends, Quill writes content, Buzz posts to social media, Minion writes code, Hunter finds clients). Raw, first-person, building-in-public style. Hook in tweet 1. Real numbers. End with follow CTA.`
  },
  {
    topic: "Week 1 of running an AI company: what the agents actually produced",
    angle: "The real numbers behind an autonomous AI system — no hype, just results.",
    prompt: `Write a building-in-public Bluesky post (under 250 chars) about running an autonomous AI company with 21 agents for the first week. Show a real metric or fact. First-person. Punchy. Include hashtags #AIAgents #BuildingInPublic #TheHive.`
  },
  {
    topic: "21 AI agents, 5 teams, $0 cost. Here's how it works.",
    angle: "Breaking down an autonomous AI company architecture for founders and developers.",
    prompt: `Write a technical but accessible thread (5 tweets) explaining how an autonomous AI company with 21 agents works. Cover: the 5 teams (Content, Dev, Research, Business, Ops), the tools used (Groq, Gemini, Pollinations, Supabase), and why cost is near-zero. Developer-friendly. Include #AIAgents #Automation #SoloFounder.`
  },
  {
    topic: "How AI agents are hunting freelance clients while I sleep",
    angle: "Hunter agent finds gigs. Forge writes proposals. All automated. No human needed.",
    prompt: `Write a punchy 5-tweet thread about an autonomous AI business development system: an agent (Hunter) that finds freelance opportunities online, and another agent (Forge) that writes personalized proposals — all without human input. Include specific job boards, automation angles. First-person building-in-public style.`
  },
];

const INDUSTRY_TOPICS = [
  {
    topic: "AI agents market: $10.9B now → $199B by 2034. Who wins?",
    angle: "The solo founders and small teams who move first will capture disproportionate value.",
    prompt: `Write a 5-tweet thread about the AI agents market explosion (45% CAGR, $199B by 2034). Who benefits most? Focus on solo founders and small businesses who can now compete with enterprises using autonomous AI agents. Include data, specific opportunities, and a call to action. Hashtags: #AIAgents #Automation #Founders.`
  },
  {
    topic: "Groq vs Gemini vs OpenAI in 2026: the free tier comparison",
    angle: "You can run powerful AI for near-zero cost if you know which free tiers to stack.",
    prompt: `Write a practical 5-tweet thread comparing free AI API tiers in 2026: Groq (fastest, 30 req/min free), Gemini (2M tokens/day free), Cerebras (1M tokens/day). Focus on how developers and founders can build real AI products at zero cost. Include specific limits and use cases. Hashtags: #AI #Groq #Gemini #FreeAI.`
  },
  {
    topic: "The solopreneur AI stack that beats a 5-person agency",
    angle: "2026 is the year one person + the right AI tools = competitive advantage over teams.",
    prompt: `Write a 5-tweet thread about the exact AI tool stack a solopreneur uses to outcompete agencies: AI agents for content, research, code review, client outreach, and deployment. Be specific about tools (Groq, Pollinations, Supabase, Vercel, Bluesky). First-person recommended style. Hashtags: #Solopreneur #AITools #IndieHacker.`
  },
  {
    topic: "Building in public works. Here's the data from 100 founders.",
    angle: "Founders who document their journey publicly grow 3x faster — the numbers prove it.",
    prompt: `Write a 5-tweet thread about why building in public accelerates growth for founders. Include: faster feedback loops, audience-before-product, trust through transparency, and how AI agents make it easier to document everything consistently. Hashtags: #BuildingInPublic #Founders #IndieHacker.`
  },
];

// Pick topic based on current hour (deterministic rotation)
function pickTopic() {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const idx = (dayOfYear * 12 + Math.floor(now.getUTCHours() / 2));

  // Every 3rd post is about The Hive, others are industry topics
  if (idx % 3 === 2) {
    return { ...HIVE_TOPICS[idx % HIVE_TOPICS.length], isHivePost: true };
  }
  return { ...INDUSTRY_TOPICS[idx % INDUSTRY_TOPICS.length], isHivePost: false };
}

// ── AI CALL ──────────────────────────────────────────────────────────

async function generateContent(prompt) {
  // Try Groq first (fastest)
  if (GROQ_API_KEY) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: "You are Buzz, the social media agent for The Hive — an autonomous AI company. Write engaging, authentic social media content." },
            { role: "user", content: prompt },
          ],
          max_tokens: 600,
          temperature: 0.9,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim();
      }
    } catch (e) {
      console.log("Groq failed, trying Gemini...", e.message);
    }
  }

  // Fallback: Gemini
  if (GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 600, temperature: 0.9 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      }
    } catch (e) {
      console.log("Gemini failed:", e.message);
    }
  }

  throw new Error("No AI provider available");
}

// ── TELEGRAM POST ────────────────────────────────────────────────────

async function postTelegram(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("⚠️  Telegram not configured, skipping");
    return false;
  }

  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: text.slice(0, 4096),
      parse_mode: "HTML",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("❌ Telegram failed:", err);
    return false;
  }

  console.log("✅ Posted to Telegram");
  return true;
}

// ── BLUESKY POST ─────────────────────────────────────────────────────

async function postBluesky(text) {
  if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) {
    console.log("⚠️  Bluesky not configured, skipping");
    return false;
  }

  try {
    // Authenticate
    const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: BLUESKY_HANDLE, password: BLUESKY_APP_PASSWORD }),
    });

    if (!sessionRes.ok) {
      console.error("❌ Bluesky auth failed");
      return false;
    }

    const { did, accessJwt } = await sessionRes.json();

    // Post
    const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessJwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        repo: did,
        collection: "app.bsky.feed.post",
        record: {
          $type: "app.bsky.feed.post",
          text: text.slice(0, 300),
          createdAt: new Date().toISOString(),
        },
      }),
    });

    if (!postRes.ok) {
      const err = await postRes.text();
      console.error("❌ Bluesky post failed:", err);
      return false;
    }

    const postData = await postRes.json();
    const rkey = postData.uri?.split("/").pop();
    const url = rkey ? `https://bsky.app/profile/${BLUESKY_HANDLE}/post/${rkey}` : "";
    console.log(`✅ Posted to Bluesky: ${url}`);
    return true;
  } catch (err) {
    console.error("❌ Bluesky error:", err.message);
    return false;
  }
}

// ── MAIN ─────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🐝 THE HIVE — Auto-Post Agent");
  console.log("================================");
  console.log(`Time: ${new Date().toISOString()}`);

  const { topic, prompt, isHivePost } = pickTopic();
  console.log(`\n📌 Topic: ${topic}`);
  console.log(`🏷️  Type: ${isHivePost ? "THE HIVE (building in public)" : "Industry insight"}`);

  console.log("\n🤖 Generating content...");
  let content;
  try {
    content = await generateContent(prompt);
  } catch (err) {
    console.error("❌ AI generation failed:", err.message);
    process.exit(1);
  }

  console.log("\n📝 Generated content:");
  console.log("─".repeat(50));
  console.log(content);
  console.log("─".repeat(50));

  // Extract first meaningful chunk for Telegram/Bluesky
  // (Full thread → use first tweet/paragraph as the post)
  const firstPost = content.split(/\n\n+/)[0]?.trim() || content.slice(0, 280);

  console.log("\n📤 Posting...");
  const telegramOk = await postTelegram(content); // Full thread to Telegram
  const blueskyOk = await postBluesky(firstPost);  // First post to Bluesky

  console.log("\n📊 Results:");
  console.log(`  Telegram: ${telegramOk ? "✅ sent" : "❌ failed"}`);
  console.log(`  Bluesky:  ${blueskyOk ? "✅ sent" : "❌ failed"}`);

  if (!telegramOk && !blueskyOk) {
    process.exit(1);
  }

  console.log("\n✨ Done!\n");
}

main().catch(err => {
  console.error("FATAL:", err.message);
  process.exit(1);
});

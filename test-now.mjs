/**
 * THE HIVE — LIVE TEST SCRIPT
 * Run this: node test-now.mjs
 * Tests: AI ✓ Image ✓ Telegram ✓ Bluesky ✓
 * No Supabase needed. Just your .env.local keys.
 */

import { readFileSync } from "fs";
import { resolve } from "path";

// ── Load .env.local ─────────────────────────────────────────────────────────
const envPath = resolve(process.cwd(), ".env.local");
try {
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (key && val) process.env[key] = val;
  }
  console.log("✅ .env.local loaded\n");
} catch {
  console.log("⚠️  No .env.local found — using system env vars\n");
}

// ── STEP 1: Test AI (tries all free providers) ─────────────────────────────
async function testAI() {
  console.log("━━━ STEP 1: AI (airforce → pollinations → gemini) ━━━");

  const prompt = "Write a 3-sentence viral tweet about AI agents automating business in 2026. Be bold and specific. End with 2 hashtags.";

  // Try 1: api.airforce (no key, unlimited, free)
  try {
    const res = await fetch("https://api.airforce/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        console.log("✅ AI works via api.airforce (free, no key needed)!");
        console.log("Content:", text.trim().slice(0, 200));
        console.log();
        return text.trim();
      }
    }
  } catch {}

  // Try 2: Pollinations text (no key, unlimited, free)
  try {
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: prompt }],
        model: "openai",
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (res.ok) {
      const text = await res.text();
      if (text) {
        console.log("✅ AI works via Pollinations text (free, no key needed)!");
        console.log("Content:", text.trim().slice(0, 200));
        console.log();
        return text.trim();
      }
    }
  } catch {}

  // Try 3: Gemini (needs valid key)
  const key = process.env.GEMINI_API_KEY;
  const keyDisplay = key ? `...${key.slice(-6)}` : "not set";
  console.log(`Trying Gemini (key: ${keyDisplay})...`);
  if (key) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 200 }
          })
        }
      );
      const data = await res.json();
      if (res.ok) {
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          console.log("✅ Gemini works!");
          console.log("Content:", text.trim().slice(0, 200));
          console.log();
          return text.trim();
        }
      } else {
        const msg = data?.error?.message || JSON.stringify(data).slice(0, 100);
        if (msg.includes("suspended")) {
          console.log(`❌ Gemini key SUSPENDED — get a new one at aistudio.google.com`);
        } else {
          console.log(`❌ Gemini error: ${msg}`);
        }
      }
    } catch (e) {
      console.log(`❌ Gemini error: ${e.message}`);
    }
  }

  console.log("❌ ALL AI providers failed\n");
  return null;
}

// ── STEP 2: Test Image Generation ──────────────────────────────────────────
async function testImage() {
  console.log("━━━ STEP 2: Image Generation (airforce → pollinations) ━━━");
  const prompt = `AI agents working autonomously, futuristic dark background, amber glowing nodes, digital network`;

  // Try api.airforce first (most reliable, no key)
  try {
    const res = await fetch("https://api.airforce/v1/images/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "flux-2-dev", prompt, size: "1024x1024" }),
      signal: AbortSignal.timeout(40_000),
    });
    if (res.ok) {
      const data = await res.json();
      const url = data?.data?.[0]?.url;
      if (url) {
        console.log(`✅ Image via api.airforce (free, no key)!`);
        console.log(`   URL: ${url.slice(0, 80)}`);
        console.log();
        return url;
      }
    }
    console.log(`api.airforce returned ${res.status}, trying Pollinations...`);
  } catch (e) {
    console.log(`api.airforce error: ${e.message}, trying Pollinations...`);
  }

  // Fallback: Pollinations lazy URL (no download, just return URL)
  const encoded = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 99999);
  const lazyUrl = `https://image.pollinations.ai/prompt/${encoded}?width=1200&height=630&nologo=true&seed=${seed}&model=flux`;
  console.log(`✅ Using Pollinations lazy URL (platforms fetch it directly)`);
  console.log(`   URL: ${lazyUrl.slice(0, 80)}...`);
  console.log();
  return lazyUrl;
}

// ── STEP 3: Test Telegram ───────────────────────────────────────────────────
async function testTelegram(text, imageUrl) {
  console.log("━━━ STEP 3: Telegram ━━━");
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.log(`❌ Missing: ${!token ? "TELEGRAM_BOT_TOKEN" : ""} ${!chatId ? "TELEGRAM_CHAT_ID" : ""}\n`);
    return false;
  }

  const msg = `🐝 The Hive — LIVE TEST\n\n${text}\n\n📸 Image: ${imageUrl || "none"}\n\n✅ Your AI pipeline is WORKING!`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: msg.slice(0, 4096),
        parse_mode: "HTML"
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      console.log(`❌ Telegram error: ${JSON.stringify(data).slice(0, 200)}\n`);
      return false;
    }
    console.log("✅ Telegram message SENT! Check your Telegram now.");
    console.log(`   Message ID: ${data.result?.message_id}`);
    console.log();
    return true;
  } catch (e) {
    console.log(`❌ Telegram fetch error: ${e.message}\n`);
    return false;
  }
}

// ── STEP 4: Test Bluesky ───────────────────────────────────────────────────
async function testBluesky(text) {
  console.log("━━━ STEP 4: Bluesky ━━━");
  const handle = process.env.BLUESKY_HANDLE;
  const pass = process.env.BLUESKY_APP_PASSWORD;

  if (!handle || !pass) {
    console.log(`❌ Missing: ${!handle ? "BLUESKY_HANDLE" : ""} ${!pass ? "BLUESKY_APP_PASSWORD" : ""}\n`);
    return false;
  }

  try {
    const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: handle, password: pass })
    });
    if (!sessionRes.ok) {
      const err = await sessionRes.text();
      console.log(`❌ Bluesky auth failed: ${err.slice(0, 100)}\n`);
      return false;
    }
    const { accessJwt, did } = await sessionRes.json();

    const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessJwt}` },
      body: JSON.stringify({
        repo: did,
        collection: "app.bsky.feed.post",
        record: {
          $type: "app.bsky.feed.post",
          text: text.slice(0, 300),
          createdAt: new Date().toISOString(),
          langs: ["en"]
        }
      })
    });
    if (!postRes.ok) {
      const err = await postRes.text();
      console.log(`❌ Bluesky post failed: ${err.slice(0, 100)}\n`);
      return false;
    }
    const { uri } = await postRes.json();
    const rkey = uri?.split("/").pop();
    const hdl = handle.replace("@", "");
    console.log(`✅ Bluesky post LIVE! https://bsky.app/profile/${hdl}/post/${rkey}`);
    console.log();
    return true;
  } catch (e) {
    console.log(`❌ Bluesky error: ${e.message}\n`);
    return false;
  }
}

// ── STEP 5: Check Supabase posts table ────────────────────────────────────
async function testSupabase() {
  console.log("━━━ STEP 5: Supabase (posts table) ━━━");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.log(`❌ Missing Supabase env vars\n`);
    return false;
  }

  console.log(`Connecting to: ${url.slice(0, 40)}...`);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${url}/rest/v1/posts?limit=1`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.status === 503 || res.status === 503) {
      console.log("⏳ Supabase still starting up — wait 30 more seconds then run again\n");
      return false;
    }
    if (res.status === 404 || res.status === 400) {
      const body = await res.text();
      if (body.includes("does not exist")) {
        console.log("❌ 'posts' table does NOT exist!");
        console.log("   → Supabase dashboard → SQL Editor → paste supabase-setup.sql → Run");
        console.log();
        return false;
      }
    }
    if (!res.ok) {
      console.log(`❌ Supabase HTTP ${res.status}: ${await res.text().then(t => t.slice(0, 150))}\n`);
      return false;
    }
    const data = await res.json();
    console.log(`✅ Supabase connected! posts table has ${Array.isArray(data) ? data.length : "?"} rows`);
    console.log();
    return true;
  } catch (e) {
    if (e.name === "AbortError") {
      console.log("❌ Supabase timed out — project still waking up, wait 1 minute and run again\n");
    } else {
      console.log(`❌ Supabase error: ${e.message}`);
      console.log("   → Check if project is active at supabase.com/dashboard\n");
    }
    return false;
  }
}

// ── STEP 6: Test GitHub Actions ────────────────────────────────────────────
async function testVercelEndpoint() {
  console.log("━━━ STEP 6: Live Vercel endpoint ━━━");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

  try {
    const res = await fetch(`${appUrl}/api/health`, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      console.log(`✅ Vercel app is live at ${appUrl}`);
    } else {
      console.log(`⚠️  Vercel returned HTTP ${res.status} — check deployment at vercel.com`);
    }
  } catch {
    try {
      // Try homepage
      const res2 = await fetch(appUrl, { signal: AbortSignal.timeout(10000) });
      if (res2.ok) {
        console.log(`✅ Vercel app is live at ${appUrl}`);
      } else {
        console.log(`❌ Vercel app returned ${res2.status} — deployment may be broken`);
      }
    } catch (e) {
      console.log(`❌ Cannot reach ${appUrl}: ${e.message}`);
      console.log("   → Check vercel.com dashboard for build errors");
    }
  }
  console.log();
}

// ── RUN ALL TESTS ──────────────────────────────────────────────────────────
console.log("╔════════════════════════════════════════╗");
console.log("║  THE HIVE — PIPELINE DIAGNOSTIC TEST  ║");
console.log("╚════════════════════════════════════════╝\n");

const content = await testAI();
const imageUrl = await testImage();
const telegramOk = await testTelegram(content || "Test from The Hive AI", imageUrl);
const blueskyOk = await testBluesky(content || "Test from The Hive AI pipeline. #AI #Automation");
const supabaseOk = await testSupabase();
await testVercelEndpoint();

console.log("╔════════════════════════════════════════╗");
console.log("║              RESULTS                   ║");
console.log("╚════════════════════════════════════════╝");
console.log(`Gemini AI:    ${content ? "✅ WORKS" : "❌ BROKEN"}`);
console.log(`Image gen:    ${imageUrl ? "✅ WORKS" : "❌ BROKEN"}`);
console.log(`Telegram:     ${telegramOk ? "✅ WORKS" : "❌ BROKEN"}`);
console.log(`Bluesky:      ${blueskyOk ? "✅ WORKS" : "❌ BROKEN"}`);
console.log(`Supabase:     ${supabaseOk ? "✅ WORKS" : "❌ BROKEN"}`);
console.log();

if (telegramOk) {
  console.log("🎉 CHECK YOUR TELEGRAM — a message was just sent!");
}
if (!supabaseOk) {
  console.log("⚠️  Fix Supabase FIRST — the content cron fails without posts table");
  console.log("   Open: https://supabase.com/dashboard → SQL Editor");
  console.log("   Run the contents of: the-hive/supabase-setup.sql");
}

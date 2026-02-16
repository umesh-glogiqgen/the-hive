// Quick API Health Check Script
// Run: node test-apis.js

require('dotenv').config({ path: '.env.local' });
const https = require('https');

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log("❌ GEMINI_API_KEY not set");
    return false;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Say 'working'" }] }]
        })
      }
    );

    if (response.ok) {
      console.log("✅ Gemini AI - Working");
      return true;
    } else {
      console.log(`❌ Gemini AI - Failed (${response.status})`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Gemini AI - Error: ${err.message}`);
    return false;
  }
}

async function testGroq() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.log("❌ GROQ_API_KEY not set");
    return false;
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: "Say 'working'" }],
        max_tokens: 10
      })
    });

    if (response.ok) {
      console.log("✅ Groq AI - Working");
      return true;
    } else {
      console.log(`❌ Groq AI - Failed (${response.status})`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Groq AI - Error: ${err.message}`);
    return false;
  }
}

async function testSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.log("❌ Supabase credentials not set");
    return false;
  }

  try {
    const response = await fetch(`${url}/rest/v1/agents?select=count`, {
      headers: {
        "apikey": key,
        "Authorization": `Bearer ${key}`
      }
    });

    if (response.ok) {
      console.log("✅ Supabase Database - Working");
      return true;
    } else {
      console.log(`❌ Supabase Database - Failed (${response.status})`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Supabase Database - Error: ${err.message}`);
    return false;
  }
}

async function testPollinations() {
  try {
    const url = "https://image.pollinations.ai/prompt/test?width=512&height=512&nologo=true";
    const response = await fetch(url, { method: "HEAD" });

    if (response.ok) {
      console.log("✅ Pollinations.ai - Working");
      return true;
    } else {
      console.log(`❌ Pollinations.ai - Failed (${response.status})`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Pollinations.ai - Error: ${err.message}`);
    return false;
  }
}

async function testTelegram() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.log("⚠️  Telegram Bot Token not set (optional)");
    return true; // Not critical
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    if (response.ok) {
      console.log("✅ Telegram Bot - Working");
      return true;
    } else {
      console.log(`❌ Telegram Bot - Failed (${response.status})`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Telegram Bot - Error: ${err.message}`);
    return false;
  }
}

async function runTests() {
  console.log("\n🔍 API HEALTH CHECK\n");
  console.log("=".repeat(50));

  const results = await Promise.all([
    testGemini(),
    testGroq(),
    testSupabase(),
    testPollinations(),
    testTelegram()
  ]);

  console.log("=".repeat(50));

  const passed = results.filter(Boolean).length;
  const total = results.length;

  console.log(`\n📊 Results: ${passed}/${total} APIs working\n`);

  if (passed === total) {
    console.log("✅ ALL SYSTEMS GO - Ready for deployment!\n");
  } else {
    console.log("⚠️  Some APIs need attention\n");
  }
}

runTests();
/**
 * THE HIVE — V1 STATUS
 * GET /api/v1/status
 *
 * Shows V1 pipeline status and last run info.
 * Also shows which agents are available and what keys are configured.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const agents = [
    { id: "scout",  name: "Scout",  role: "Research & topic finding",   status: "ready" },
    { id: "quill",  name: "Quill",  role: "Content writing",            status: "ready" },
    { id: "pixel",  name: "Pixel",  role: "Image generation",           status: "ready" },
    { id: "buzz",   name: "Buzz",   role: "Social media posting",       status: process.env.TELEGRAM_BOT_TOKEN ? "ready" : "no-key" },
    { id: "hunter", name: "Hunter", role: "Client lead finding",        status: "ready" },
    { id: "minion", name: "Minion", role: "Code generation",            status: "ready" },
    { id: "ledger", name: "Ledger", role: "Logging & reporting",        status: "ready" },
  ];

  const platforms = {
    telegram: !!process.env.TELEGRAM_BOT_TOKEN && !!process.env.TELEGRAM_CHAT_ID,
    bluesky:  !!process.env.BLUESKY_HANDLE && !!process.env.BLUESKY_APP_PASSWORD,
    twitter:  !!process.env.TWITTER_API_KEY,
    discord:  !!process.env.DISCORD_WEBHOOK_URL,
  };

  const ai = {
    gemini:  !!process.env.GEMINI_API_KEY,
    groq:    !!process.env.GROQ_API_KEY,
    ollama:  !!process.env.OLLAMA_HOST,
    airforce: true, // always available — no key needed
  };

  const readyAgents = agents.filter(a => a.status === "ready").length;

  return NextResponse.json({
    version: "v1",
    pipeline: "Scout → Quill → Pixel → Buzz → Hunter → Minion → Ledger",
    agents: {
      total: agents.length,
      ready: readyAgents,
      list: agents,
    },
    platforms,
    ai,
    endpoints: {
      run:    "/api/v1/run",
      status: "/api/v1/status",
    },
    note: "V1 is clean, simple, and uses only free services. V2 (33 agents) builds on top of this.",
    timestamp: new Date().toISOString(),
  });
}

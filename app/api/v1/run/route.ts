/**
 * THE HIVE — V1 PIPELINE
 * GET /api/v1/run
 *
 * Clean 7-agent pipeline. Works on Vercel. No setup needed.
 * Runs: Scout → Quill → Pixel → Buzz → Hunter → Minion → Ledger
 *
 * All free:
 * - AI: api.airforce (no key) → Gemini → Groq fallback
 * - Images: api.airforce flux-2-dev → Pollinations fallback
 * - Social: Telegram + Bluesky (keys already in .env.local)
 */

import { NextResponse } from "next/server";
import { pickTopic, scout, quill, pixel, buzz, hunter, minion, ledger } from "@/lib/v1/agents";
import type { V1Result } from "@/lib/v1/agents";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  const startedAt = Date.now();
  const log: V1Result[] = [];

  // 1. Pick topic
  const topic = pickTopic();
  console.log(`[V1] Starting pipeline — topic: "${topic}"`);

  // 2. SCOUT — find the best angle (parallel-safe, doesn't block)
  const scoutResult = await scout(topic);
  log.push(scoutResult);
  const angle = scoutResult.angle ?? topic;

  // 3. QUILL + PIXEL — run in parallel (saves ~15s)
  const [quillResult, pixelResult] = await Promise.all([
    quill(topic, angle),
    pixel(topic),
  ]);
  log.push(quillResult, pixelResult);

  const socialPost = quillResult.socialPost ?? `🤖 ${topic} — The Hive AI agents are on it. #AI #Automation`;
  const imageUrl = pixelResult.imageUrl ?? "";

  // 4. BUZZ — post to social platforms
  const buzzResult = await buzz(socialPost, imageUrl);
  log.push(buzzResult);

  // 5. HUNTER + MINION — run in parallel (non-blocking, informational)
  const [hunterResult, minionResult] = await Promise.all([
    hunter(),
    minion(topic),
  ]);
  log.push(hunterResult, minionResult);

  // 6. LEDGER — compile results
  const output = ledger(
    {
      topic,
      socialPost,
      blogExcerpt: quillResult.blogExcerpt ?? "",
      imageUrl,
      posted: {
        telegram: buzzResult.telegram ?? false,
        bluesky: buzzResult.bluesky ?? false,
      },
      leads: hunterResult.leads,
      codeTemplate: minionResult.codeTemplate,
    },
    log,
    Date.now() - startedAt
  );

  const successCount = log.filter(r => r.status === "ok").length;

  return NextResponse.json({
    version: "v1",
    success: successCount >= 4, // at least 4/7 agents must succeed
    topic,
    socialPost,
    imageUrl,
    posted: output.posted,
    agents: {
      total: log.length,
      succeeded: successCount,
      results: log.map(r => ({ agent: r.agent, status: r.status, ms: r.ms })),
    },
    leads: hunterResult.leads,
    totalMs: output.totalMs,
    timestamp: new Date().toISOString(),
  });
}

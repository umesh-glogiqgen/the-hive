/**
 * THE HIVE — V1 PIPELINE
 * GET /api/v1/run
 *
 * 7-agent pipeline with all 5 claws wired in.
 * Scout → Quill → Pixel → Buzz → Hunter → Minion → Ledger
 *
 * Claws (all optional — pipeline works without them):
 * - TinyClaw   → logs result to local queue
 * - OpenClaw   → Scout browses real web for trends
 * - ClawDeck   → shows progress on kanban board
 * - ZeroClaw   → local AI fallback when cloud rate-limits
 * - ClawCursor → future: Probe tests built pages
 *
 * Triggered by:
 * - Vercel cron: daily at 7am UTC
 * - GitHub Actions: every 2h
 * - n8n webhook: { event: "v1_run" }
 * - Manual: GET /api/v1/run
 */

import { NextResponse } from "next/server";
import { pickTopic, scout, quill, pixel, buzz, hunter, minion, ledger } from "@/lib/v1/agents";
import {
  logToTinyClaw,
  scoutWithOpenClaw,
  clawDeckStart,
  clawDeckProgress,
  clawDeckDone,
} from "@/lib/v1/claws";
import type { V1Result } from "@/lib/v1/agents";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  const startedAt = Date.now();
  const log: V1Result[] = [];

  // ── 1. Pick topic (OpenClaw enhancement: browse real trends) ──────────────
  const rotationTopic = pickTopic();
  const topic = await scoutWithOpenClaw(rotationTopic); // uses OpenClaw if running, else rotation

  console.log(`[V1] Pipeline start — topic: "${topic}"`);

  // ── ClawDeck: create kanban card for this pipeline run ───────────────────
  const deckHandle = await clawDeckStart(topic);

  // ── 2. Scout — research the best angle ───────────────────────────────────
  await clawDeckProgress(deckHandle, "Scout researching...");
  const scoutResult = await scout(topic);
  log.push(scoutResult);
  const angle = scoutResult.angle ?? topic;

  // ── 3. Quill + Pixel — content + image (Pixel can run in parallel) ───────
  await clawDeckProgress(deckHandle, "Quill writing + Pixel generating image...");
  const [quillResult, pixelResult] = await Promise.all([
    quill(topic, angle),   // sequential AI calls inside (no rate limit issues)
    pixel(topic),          // image gen runs in parallel — different API
  ]);
  log.push(quillResult, pixelResult);

  const socialPost = quillResult.socialPost ?? `🤖 ${topic} — built by The Hive AI agents. #AI #Automation`;
  const imageUrl = pixelResult.imageUrl ?? "";

  // ── 4. Buzz — post to all social platforms ────────────────────────────────
  await clawDeckProgress(deckHandle, "Buzz posting to social platforms...");
  const buzzResult = await buzz(socialPost, imageUrl);
  log.push(buzzResult);

  // ── 5. Hunter + Minion — parallel (informational, non-blocking) ──────────
  await clawDeckProgress(deckHandle, "Hunter + Minion running...");
  const [hunterResult, minionResult] = await Promise.all([
    hunter(),
    minion(topic),
  ]);
  log.push(hunterResult, minionResult);

  // ── 6. Ledger — compile and log ───────────────────────────────────────────
  const posted = {
    telegram: buzzResult.telegram ?? false,
    bluesky:  buzzResult.bluesky ?? false,
    twitter:  buzzResult.twitter  ?? false,
    discord:  buzzResult.discord  ?? false,
  };

  const output = ledger(
    { topic, socialPost, blogExcerpt: quillResult.blogExcerpt ?? "", imageUrl, posted, leads: hunterResult.leads, codeTemplate: minionResult.codeTemplate },
    log,
    Date.now() - startedAt
  );

  // ── TinyClaw: log to local queue (fire & forget) ─────────────────────────
  logToTinyClaw(topic, socialPost, imageUrl, posted).catch(() => {});

  // ── ClawDeck: mark pipeline complete ─────────────────────────────────────
  const successCount = log.filter(r => r.status === "ok").length;
  await clawDeckDone(deckHandle, `Done — ${successCount}/${log.length} agents ok`);

  return NextResponse.json({
    version: "v1",
    success: successCount >= 4,
    topic,
    socialPost,
    imageUrl,
    posted,
    agents: {
      total: log.length,
      succeeded: successCount,
      results: log.map(r => ({ agent: r.agent, status: r.status, ms: r.ms, error: r.error, output: r.output })),
    },
    leads: hunterResult.leads,
    claws: {
      tinyclaw: "fire-and-forget logging",
      openclaw: "topic research (if running locally)",
      clawdeck: "kanban progress tracking",
      zeroclaw: "AI fallback (via agents.ts callAI chain)",
      clawcursor: "future: page testing",
    },
    totalMs: output.totalMs,
    timestamp: new Date().toISOString(),
  });
}

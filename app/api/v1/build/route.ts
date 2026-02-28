/**
 * THE HIVE V1 — DEV PIPELINE
 * GET /api/v1/build
 *
 * 6-agent dev team builds a real app idea from scratch.
 * Spark → Flux → Minion → Lint → Probe → Xalt
 *
 * Output:
 * - App name + idea
 * - UI/UX design (colors, components, v0.dev prompt)
 * - Full Next.js code (page.tsx + API route)
 * - Code quality score (Lint)
 * - GitHub Gist URL (live, shareable code)
 * - Telegram notification with everything
 *
 * Triggered by:
 * - GET /api/v1/build
 * - n8n: { event: "v1_build" }
 * - GitHub Actions
 */

import { NextResponse } from "next/server";
import { spark, flux, minionBuild, lint, xalt, notifyDevResult } from "@/lib/v1/dev-team";
import { clawDeckStart, clawDeckProgress, clawDeckDone } from "@/lib/v1/claws";
import type { V1Result } from "@/lib/v1/agents";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  const startedAt = Date.now();
  const log: V1Result[] = [];

  console.log("[V1/Build] Dev team pipeline starting...");

  // ClawDeck: track this build
  const deck = await clawDeckStart("Dev Build Pipeline");

  // ── 1. Spark — find the problem ──────────────────────────────────────────
  await clawDeckProgress(deck, "Spark finding problem...");
  const sparkResult = await spark();
  log.push(sparkResult);

  const appName = sparkResult.appName ?? "HiveApp";
  const appIdea = sparkResult.appIdea ?? "AI-powered productivity tool";
  const problem = sparkResult.problem ?? appIdea;

  // ── 2. Flux — design the UI ──────────────────────────────────────────────
  await clawDeckProgress(deck, "Flux designing UI/UX...");
  const fluxResult = await flux(appName, appIdea);
  log.push(fluxResult);

  // ── 3. Minion — write the code ────────────────────────────────────────────
  await clawDeckProgress(deck, "Minion coding...");
  const minionResult = await minionBuild(appName, appIdea, fluxResult.design);
  log.push(minionResult);

  const code = minionResult.code ?? `// ${appName} — code generation failed, retry`;

  // ── 4. Lint — review code quality ────────────────────────────────────────
  await clawDeckProgress(deck, "Lint reviewing code...");
  const lintResult = await lint(code);
  log.push(lintResult);

  const lintScore = lintResult.score ?? 0;

  // ── 5. Xalt — deploy to Gist ─────────────────────────────────────────────
  await clawDeckProgress(deck, "Xalt deploying to Gist...");
  const xaltResult = await xalt(appName, code);
  log.push(xaltResult);

  // ── 6. Notify Kevin via Telegram ─────────────────────────────────────────
  const totalMs = Date.now() - startedAt;
  await notifyDevResult(appName, appIdea, fluxResult.design, lintScore, xaltResult.gistUrl, totalMs);

  await clawDeckDone(deck, `Built ${appName} — Lint: ${lintScore}/100`);

  const successCount = log.filter(r => r.status === "ok").length;

  return NextResponse.json({
    version: "v1",
    pipeline: "dev",
    success: successCount >= 3,
    app: {
      name: appName,
      idea: appIdea,
      problem,
    },
    design: fluxResult.design,
    code: {
      length: code.length,
      lintScore,
      lintReview: lintResult.review,
    },
    deployment: {
      gistUrl: xaltResult.gistUrl,
      platform: "GitHub Gist",
    },
    agents: {
      total: log.length,
      succeeded: successCount,
      results: log.map(r => ({ agent: r.agent, status: r.status, ms: r.ms })),
    },
    totalMs,
    timestamp: new Date().toISOString(),
  });
}

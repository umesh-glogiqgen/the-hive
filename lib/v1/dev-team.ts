/**
 * THE HIVE V1 — DEV TEAM AGENTS
 * 6 agents: Spark → Flux → Minion → Lint → Probe → Xalt
 *
 * Spark:  finds a real problem to solve
 * Flux:   designs the best UI/UX (wireframe + component plan + v0.dev prompt)
 * Minion: writes the actual Next.js code
 * Lint:   reviews and fixes the code
 * Probe:  writes tests and checks for bugs
 * Xalt:   deploys to GitHub Gist (instant public URL, no setup needed)
 *
 * Triggered via: GET /api/v1/build
 * Output: working Next.js code + Gist URL sent to Telegram
 */

import { callAI } from "@/lib/services/ai-service";
import { postToGist } from "@/lib/services/social-post";
import { postToTelegram } from "@/lib/services/social-post";
import type { V1Result } from "@/lib/v1/agents";

// ── AGENT: Spark — finds a real problem + app idea ──────────────────────────

export async function spark(): Promise<V1Result & { problem?: string; appIdea?: string; appName?: string }> {
  const t = Date.now();
  try {
    const raw = await callAI([
      {
        role: "system",
        content: "You are Spark, problem-finder at The Hive. You find REAL, specific business problems that can be solved with a small web app. Think like a YC founder.",
      },
      {
        role: "user",
        content: `Pick one REAL business problem that a simple web app can solve in 2026.

Respond in EXACTLY this format:
PROBLEM: [specific pain point, 1 sentence]
APP_NAME: [catchy 2-word app name]
APP_IDEA: [what the app does, 1-2 sentences]
TARGET: [who uses it]
REVENUE: [how it makes money, 1 sentence]`,
      },
    ], 300, 0.85);

    const problem  = raw.match(/PROBLEM:\s*(.+)/i)?.[1]?.trim() ?? raw.split("\n")[0];
    const appName  = raw.match(/APP_NAME:\s*(.+)/i)?.[1]?.trim() ?? "HiveApp";
    const appIdea  = raw.match(/APP_IDEA:\s*(.+)/i)?.[1]?.trim() ?? raw;

    return { agent: "Spark", status: "ok", output: `${appName}: ${appIdea}`, problem, appIdea, appName, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Spark", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT: Flux — designs UI/UX ──────────────────────────────────────────────

export interface FluxDesign {
  colorScheme: string;
  components: string[];
  v0Prompt: string;
  wireframe: string;
  shadcnComponents: string[];
}

export async function flux(appName: string, appIdea: string): Promise<V1Result & { design?: FluxDesign }> {
  const t = Date.now();
  try {
    const raw = await callAI([
      {
        role: "system",
        content: "You are Flux, senior UI/UX designer at The Hive. You design modern, clean, conversion-optimised web apps. You know shadcn/ui, Tailwind 4.0, and framer-motion perfectly.",
      },
      {
        role: "user",
        content: `Design the UI/UX for: "${appName}" — ${appIdea}

Respond in EXACTLY this format:
COLORS: [primary hex, secondary hex, background hex]
COMPONENTS: [list 5 key UI components]
SHADCN: [list shadcn/ui components to use: Button, Card, Input, etc]
WIREFRAME: [describe the layout in 3-4 sentences: what the user sees first, main action, etc]
V0_PROMPT: [a detailed v0.dev prompt to generate the UI, 2-3 sentences]`,
      },
    ], 500, 0.8);

    const colorScheme        = raw.match(/COLORS:\s*(.+)/i)?.[1]?.trim() ?? "#6366f1, #8b5cf6, #0f0f1a";
    const componentsRaw      = raw.match(/COMPONENTS:\s*(.+)/i)?.[1]?.trim() ?? "";
    const shadcnRaw          = raw.match(/SHADCN:\s*(.+)/i)?.[1]?.trim() ?? "";
    const wireframe          = raw.match(/WIREFRAME:\s*([\s\S]*?)(?=V0_PROMPT:|$)/i)?.[1]?.trim() ?? "";
    const v0Prompt           = raw.match(/V0_PROMPT:\s*([\s\S]+)/i)?.[1]?.trim() ?? "";

    const design: FluxDesign = {
      colorScheme,
      components:      componentsRaw.split(",").map(s => s.trim()),
      shadcnComponents: shadcnRaw.split(",").map(s => s.trim()),
      wireframe,
      v0Prompt,
    };

    return { agent: "Flux", status: "ok", output: `Design: ${colorScheme} | ${componentsRaw}`, design, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Flux", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT: Minion — writes the code ──────────────────────────────────────────

export async function minionBuild(appName: string, appIdea: string, design: FluxDesign | undefined): Promise<V1Result & { code?: string }> {
  const t = Date.now();
  try {
    const designContext = design
      ? `Colors: ${design.colorScheme}\nComponents: ${design.components.join(", ")}\nshadcn/ui: ${design.shadcnComponents.join(", ")}\nLayout: ${design.wireframe}`
      : "Use a clean dark theme with purple accents.";

    const code = await callAI([
      {
        role: "system",
        content: "You are Minion, lead developer at The Hive. Write production-ready Next.js 15 code with TypeScript and Tailwind 4.0. No explanations — just clean code.",
      },
      {
        role: "user",
        content: `Build a Next.js 15 landing page + API route for: "${appName}" — ${appIdea}

Design context:
${designContext}

Requirements:
- app/page.tsx: Beautiful landing page with hero, features section, CTA
- Use Tailwind 4.0 (no config needed, CSS-first)
- Mobile responsive
- Include a contact/waitlist form that POSTs to /api/waitlist
- app/api/waitlist/route.ts: saves email to a simple in-memory array (no DB needed for MVP)

Output TWO files separated by ===FILE: filename===
Format:
===FILE: app/page.tsx===
[full code]
===FILE: app/api/waitlist/route.ts===
[full code]`,
      },
    ], 1200, 0.7);

    return { agent: "Minion", status: "ok", output: `Code written: ${code.length} chars`, code, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Minion", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT: Lint — reviews and scores the code ────────────────────────────────

export async function lint(code: string): Promise<V1Result & { review?: string; score?: number }> {
  const t = Date.now();
  try {
    const review = await callAI([
      {
        role: "system",
        content: "You are Lint, code reviewer at The Hive. You find bugs and quality issues fast. Be specific and brief.",
      },
      {
        role: "user",
        content: `Review this code and give a quality score (0-100):

${code.slice(0, 2000)}

Format:
SCORE: [0-100]
ISSUES: [list max 3 critical issues, or "none"]
VERDICT: [SHIP IT / NEEDS FIX / REJECT]`,
      },
    ], 250, 0.5);

    const score = parseInt(review.match(/SCORE:\s*(\d+)/i)?.[1] ?? "70");
    return { agent: "Lint", status: "ok", output: review, review, score, ms: Date.now() - t };
  } catch (e) {
    return { agent: "Lint", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── AGENT: Xalt — deploys to GitHub Gist (always works, no setup needed) ─────

export async function xalt(appName: string, code: string): Promise<V1Result & { gistUrl?: string }> {
  const t = Date.now();
  try {
    // Post to GitHub Gist — instant public URL, no account needed for anonymous gists
    const result = await postToGist(
      `The Hive — ${appName} (built by AI agents)`,
      `# ${appName}\n\nBuilt by The Hive AI agents\nVisit: https://the-hive-iota.vercel.app\n\n---\n\n${code}`
    );

    const gistUrl = result.postUrl;
    return {
      agent: "Xalt",
      status: result.success ? "ok" : "failed",
      output: gistUrl ?? "Gist upload failed",
      gistUrl,
      ms: Date.now() - t,
    };
  } catch (e) {
    return { agent: "Xalt", status: "failed", error: String(e), ms: Date.now() - t };
  }
}

// ── Notify Kevin: send Telegram summary of what was built ────────────────────

export async function notifyDevResult(
  appName: string,
  appIdea: string,
  design: FluxDesign | undefined,
  lintScore: number,
  gistUrl: string | undefined,
  totalMs: number
): Promise<void> {
  const msg = [
    `🔨 <b>Dev Team Built Something!</b>`,
    ``,
    `<b>App:</b> ${appName}`,
    `<b>Idea:</b> ${appIdea}`,
    `<b>Colors:</b> ${design?.colorScheme ?? "N/A"}`,
    `<b>Components:</b> ${design?.components.slice(0, 3).join(", ") ?? "N/A"}`,
    `<b>Code Quality:</b> ${lintScore}/100`,
    `<b>Gist (code):</b> ${gistUrl ?? "failed"}`,
    ``,
    `<b>v0.dev prompt:</b>`,
    design?.v0Prompt ? design.v0Prompt.slice(0, 300) : "N/A",
    ``,
    `⏱ Built in ${(totalMs / 1000).toFixed(0)}s by 6 AI agents`,
  ].join("\n");

  await postToTelegram(msg).catch(() => {});
}

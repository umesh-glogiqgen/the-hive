/**
 * Coder Service — Autonomous coding for Minion, Spark, Lint, Probe
 *
 * Uses Aider (open source, free) with Gemini API (already configured).
 * Falls back to direct Gemini API if Aider is not installed.
 * ZERO cost — no Claude, no OpenAI, no paid subscriptions.
 *
 * Install Aider (one-time):
 *   pip install aider-chat
 *   (uses GEMINI_API_KEY already in .env.local)
 *
 * Aider docs: https://aider.chat
 */

import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import { GoogleGenerativeAI } from "@google/generative-ai";

const execAsync = promisify(exec);

const WORK_DIR      = process.env.CODER_WORK_DIR || path.join(os.tmpdir(), "hive-coder");
const GEMINI_KEY    = process.env.GEMINI_API_KEY || "";
// Aider model: gemini/gemini-2.0-flash is free, fast, and works great for code
const AIDER_MODEL   = process.env.AIDER_MODEL || "gemini/gemini-2.0-flash";

// ── Check if Aider is installed ───────────────────────────────────────────────
export async function isAiderAvailable(): Promise<boolean> {
  try {
    await execAsync("aider --version", { timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

// Keep old name for backwards compat
export const isKiloCodeAvailable = isAiderAvailable;

// ── Run Aider autonomously on a coding task ───────────────────────────────────
export async function aiderBuild(
  task: string,
  options?: {
    workDir?: string;
    model?: string;
    files?: string[];
  }
): Promise<{ success: boolean; output: string; files: string[] }> {
  const dir = options?.workDir || path.join(WORK_DIR, `task-${Date.now()}`);
  fs.mkdirSync(dir, { recursive: true });

  const model = options?.model || AIDER_MODEL;
  const taskFile = path.join(dir, "TASK.md");
  fs.writeFileSync(taskFile, `# Task\n\n${task}\n`, "utf-8");

  const fileArgs = (options?.files || []).map(f => `"${f}"`).join(" ");

  // --yes: auto-confirm, --no-git: don't init git, --message: single task mode
  const cmd = [
    "aider",
    `--model ${model}`,
    "--yes",
    "--no-git",
    "--no-pretty",
    "--message", `"${task.slice(0, 800).replace(/"/g, "'")}"`,
    fileArgs,
  ].filter(Boolean).join(" ");

  try {
    const { stdout, stderr } = await execAsync(cmd, {
      cwd: dir,
      timeout: 120_000,
      env: {
        ...process.env,
        GEMINI_API_KEY: GEMINI_KEY,
        GROQ_API_KEY: process.env.GROQ_API_KEY,
      },
    });

    const files = fs.readdirSync(dir)
      .filter(f => f !== "TASK.md")
      .map(f => path.join(dir, f));

    return { success: true, output: stdout || stderr || "Task completed", files };
  } catch (err: unknown) {
    const e = err as { stdout?: string; stderr?: string };
    const files = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter(f => f !== "TASK.md").map(f => path.join(dir, f))
      : [];
    return {
      success: false,
      output: e.stdout || e.stderr || String(err),
      files,
    };
  }
}

// ── Fallback: direct Gemini API call (no CLI needed) ─────────────────────────
async function geminiCode(prompt: string): Promise<string> {
  if (!GEMINI_KEY) return "No GEMINI_API_KEY set";
  try {
    const genai = new GoogleGenerativeAI(GEMINI_KEY);
    const model = genai.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (e) {
    return `Gemini error: ${String(e)}`;
  }
}

// ── Main entry: Aider first, Gemini fallback ──────────────────────────────────
async function runCodingTask(
  prompt: string,
  workDir?: string,
  files?: string[]
): Promise<{ success: boolean; output: string; files: string[] }> {
  const aiderAvailable = await isAiderAvailable();

  if (aiderAvailable) {
    return aiderBuild(prompt, { workDir, files });
  }

  // Fallback: direct Gemini API
  console.log("[coder] Aider not installed — using Gemini API directly");
  const output = await geminiCode(prompt);
  return { success: !!output, output, files: [] };
}

// ── Agent-specific wrappers (same API as before) ──────────────────────────────

// Minion: build a feature
export async function kiloMinion(featureDescription: string, projectDir?: string): Promise<string> {
  const result = await runCodingTask(
    `You are Minion, a senior full-stack developer at The Hive.

Task: ${featureDescription}

Requirements:
- Write clean, production-ready TypeScript/Next.js code
- Include proper error handling
- Output ONLY the code, no explanations
- Save to the appropriate file`,
    projectDir
  );
  return result.output;
}

// Spark: discover problem + scaffold full solution
export async function kiloSpark(problemDomain: string): Promise<{ code: string; files: string[] }> {
  const result = await runCodingTask(
    `You are Spark, a product discovery agent at The Hive.

Domain: ${problemDomain}

1. Identify a specific unsolved problem in this domain
2. Design a minimal viable solution
3. Build a complete Next.js/React app with:
   - Tailwind CSS styling
   - Working functionality
4. Write ALL files needed to run the solution`
  );
  return { code: result.output, files: result.files };
}

// Lint: review and fix code quality
export async function kiloLint(code: string, language = "typescript"): Promise<string> {
  const result = await runCodingTask(
    `You are Lint, a code review agent at The Hive.

Review and fix this ${language} code:

\`\`\`${language}
${code.slice(0, 8000)}
\`\`\`

Fix: type errors, security issues, performance problems, best practices.
Return ONLY the fixed code.`
  );
  return result.output;
}

// Probe: generate test cases
export async function kiloProbe(code: string): Promise<string> {
  const result = await runCodingTask(
    `You are Probe, a QA agent at The Hive.

Generate comprehensive tests for this code:
\`\`\`
${code.slice(0, 6000)}
\`\`\`

Use Jest/Vitest. Cover: happy path, edge cases, error cases.
Return ONLY the test file.`
  );
  return result.output;
}

// Keep old name for backwards compat
export const kiloBuild = aiderBuild;

export const FREE_SETUP = `
Coder (Aider) FREE setup — no paid keys needed:

  Option 1 — Gemini free tier (already configured):
    pip install aider-chat
    aider --model gemini/gemini-2.0-flash
    (uses GEMINI_API_KEY from .env.local automatically)

  Option 2 — Groq free tier:
    pip install aider-chat
    aider --model groq/llama-3.3-70b-versatile

  Option 3 — Ollama (completely offline, zero cost):
    pip install aider-chat
    aider --model ollama/llama3.2

  Option 4 — No Aider? Direct Gemini API used automatically as fallback.
`;

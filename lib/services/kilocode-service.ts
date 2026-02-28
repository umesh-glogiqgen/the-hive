/**
 * KiloCode Service — Autonomous coding agent for Minion, Spark, Lint, Probe
 *
 * KiloCode CLI runs autonomously (no user prompts needed) — perfect for agents.
 * 500+ models: use Gemini (free) or OpenAI Codex OAuth (free, no key needed).
 *
 * Install (one-time):
 *   npm install -g kilocode   (or: npx kilocode)
 *
 * Free setup — NO API KEY:
 *   kilocode auth login --provider gemini    (uses GEMINI_API_KEY already set)
 *   kilocode auth login --provider openai-codex  (browser OAuth, totally free)
 *
 * Env: KILOCODE_MODEL=gemini-2.0-flash  (or openai-codex, ollama/llama3.2)
 *      KILOCODE_PROVIDER=gemini          (default)
 */

import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

const KILOCODE_MODEL    = process.env.KILOCODE_MODEL    || "gemini-2.0-flash";
const KILOCODE_PROVIDER = process.env.KILOCODE_PROVIDER || "gemini";
const WORK_DIR          = process.env.KILOCODE_WORK_DIR || path.join(os.tmpdir(), "hive-kilocode");

// Check if KiloCode CLI is installed
export async function isKiloCodeAvailable(): Promise<boolean> {
  try {
    await execAsync("kilocode --version", { timeout: 5000 });
    return true;
  } catch {
    try {
      await execAsync("npx kilocode --version", { timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }
}

function getKiloCmd(): string {
  // Try global first, fallback to npx
  return "kilocode";
}

// Run KiloCode autonomously on a coding task
// Returns the generated code/output
export async function kiloBuild(
  task: string,
  options?: {
    workDir?: string;
    model?: string;
    provider?: string;
    files?: string[];       // existing files to provide as context
    maxTurns?: number;
  }
): Promise<{ success: boolean; output: string; files: string[] }> {
  const dir = options?.workDir || path.join(WORK_DIR, `task-${Date.now()}`);
  fs.mkdirSync(dir, { recursive: true });

  const model    = options?.model    || KILOCODE_MODEL;
  const provider = options?.provider || KILOCODE_PROVIDER;
  const maxTurns = options?.maxTurns || 10;

  // Write task to file so KiloCode can read it
  const taskFile = path.join(dir, "TASK.md");
  fs.writeFileSync(taskFile, `# Task\n\n${task}\n`, "utf-8");

  const cmd = [
    getKiloCmd(),
    "agent",
    `--provider ${provider}`,
    `--model ${model}`,
    `--max-turns ${maxTurns}`,
    "--no-interactive",   // autonomous mode, no user prompts
    `"${task.slice(0, 500).replace(/"/g, "'')}"`,
  ].join(" ");

  try {
    const { stdout, stderr } = await execAsync(cmd, {
      cwd: dir,
      timeout: 120_000,
      env: {
        ...process.env,
        GEMINI_API_KEY: process.env.GEMINI_API_KEY,
        GROQ_API_KEY: process.env.GROQ_API_KEY,
      },
    });

    // Collect generated files
    const files = fs.readdirSync(dir)
      .filter(f => f !== "TASK.md")
      .map(f => path.join(dir, f));

    const output = stdout || stderr || "Task completed";
    return { success: true, output, files };
  } catch (err: unknown) {
    const error = err as { stdout?: string; stderr?: string; message?: string };
    // Even on "error", KiloCode may have generated files
    const files = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter(f => f !== "TASK.md").map(f => path.join(dir, f))
      : [];
    return {
      success: false,
      output: error.stdout || error.stderr || String(err),
      files,
    };
  }
}

// Minion agent: build a specific feature/file
export async function kiloMinion(featureDescription: string, projectDir?: string): Promise<string> {
  const result = await kiloBuild(
    `You are Minion, a senior full-stack developer at The Hive.
    
    Task: ${featureDescription}
    
    Requirements:
    - Write clean, production-ready TypeScript/Next.js code
    - Include proper error handling
    - Output ONLY the code, no explanations
    - Save to the appropriate file`,
    { workDir: projectDir, provider: KILOCODE_PROVIDER, maxTurns: 15 }
  );
  return result.output;
}

// Spark agent: discover problem + scaffold full solution
export async function kiloSpark(problemDomain: string): Promise<{ code: string; files: string[] }> {
  const result = await kiloBuild(
    `You are Spark, a product discovery agent at The Hive.
    
    Domain: ${problemDomain}
    
    1. Identify a specific unsolved problem in this domain
    2. Design a minimal viable solution
    3. Build a complete Next.js/React app with:
       - index.html (if simple) OR full Next.js structure
       - Tailwind CSS styling
       - Working functionality
    4. Write ALL files needed to run the solution`,
    { maxTurns: 20 }
  );
  return { code: result.output, files: result.files };
}

// Lint agent: review and fix code quality
export async function kiloLint(code: string, language = "typescript"): Promise<string> {
  const result = await kiloBuild(
    `You are Lint, a code review agent at The Hive.
    
    Review and fix this ${language} code:
    
    \`\`\`${language}
    ${code.slice(0, 8000)}
    \`\`\`
    
    Fix: type errors, security issues, performance problems, best practices.
    Return ONLY the fixed code.`,
    { maxTurns: 5 }
  );
  return result.output;
}

// Probe agent: generate test cases for code
export async function kiloProbe(code: string): Promise<string> {
  const result = await kiloBuild(
    `You are Probe, a QA agent at The Hive.
    
    Generate comprehensive tests for this code:
    \`\`\`
    ${code.slice(0, 6000)}
    \`\`\`
    
    Use Jest/Vitest. Cover: happy path, edge cases, error cases.
    Return ONLY the test file.`,
    { maxTurns: 8 }
  );
  return result.output;
}

// Free setup instructions (no API key needed)
export const FREE_SETUP = `
KiloCode FREE setup (no API key needed):
  Option 1 — Gemini free tier (already configured):
    kilocode auth login --provider gemini
    
  Option 2 — OpenAI Codex OAuth (browser login, completely free):
    kilocode auth login --provider openai-codex
    
  Option 3 — GitHub Copilot OAuth (free with GitHub account):
    kilocode auth login --provider github-copilot
    
  Option 4 — Ollama local (completely offline):
    kilocode auth login --provider ollama
`;

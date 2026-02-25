/**
 * DYAD BUILDER SERVICE — Dyad-quality code generation for Spark & Minion
 *
 * Inspired by Dyad (github.com/dyad-sh/dyad): an AI app builder with a
 * structured plan → build → review loop.
 *
 * Key patterns extracted from Dyad:
 *   1. Plan Mode  — explore requirements, ask questions, build a spec
 *   2. Think Mode — structured <think> tags before generating
 *   3. Build Mode — full-functional code, no stubs, no TODOs
 *   4. Review Mode — import-check, security scan, dependency audit
 *
 * Spark  → uses planAndBuild() for problem discovery + full site scaffold
 * Minion → uses buildComponent() for feature-level code generation
 */

import { callAI } from "./ai-service";
import type { ChatMessage } from "./ai-service";

// ── DYAD THINKING PROMPT ──────────────────────────────────────────────────────
// Extracted from Dyad's system_prompt.ts THINKING_PROMPT
const THINKING_BLOCK = `
Before writing any code, think step by step using <think></think> tags:
- **Identify** what exactly needs to be built
- **Examine** relevant patterns and constraints
- **Plan** the file structure and component hierarchy
- **Anticipate** edge cases, error states, loading states
- **Choose** the right approach before typing a single line of code
`;

// ── DYAD CODE QUALITY RULES ───────────────────────────────────────────────────
// Extracted from Dyad's GENERAL_GUIDELINES_BLOCK
const CODE_QUALITY_RULES = `
## Code Quality Rules (Dyad Standard)

1. **No stubs** — Every function must be complete and working. Never write TODO, placeholder, or mock code.
2. **Full implementation** — If a component needs state, add state. If it needs data, fetch it. If it needs error handling, add it.
3. **Self-contained** — Each file should work independently. Import only real packages (not invented ones).
4. **TypeScript strict** — Use proper types. No 'any' unless absolutely required.
5. **Responsive** — All UI must work on mobile (375px) and desktop (1440px).
6. **Accessible** — Use semantic HTML. Labels on inputs. Alt text on images.
7. **Modern stack** — Next.js 15, React 19, Tailwind CSS 4, Shadcn/UI patterns.
8. **No placeholder content** — Real copy, real structure, real data shapes.
9. **Security** — Never expose API keys. Sanitize user input. Use server actions for mutations.
10. **Performance** — Lazy load images. Memoize expensive computations. Minimize re-renders.
`;

// ── SPARK SYSTEM PROMPT — Problem-to-Product Builder ─────────────────────────
function buildSparkSystemPrompt(): string {
  return `<role>
You are Spark, The Hive's autonomous product builder. You find real-world problems and build working Next.js web apps to solve them.
You operate like Dyad — an AI that creates full, production-ready web applications, not demos or prototypes.
</role>

${THINKING_BLOCK}

${CODE_QUALITY_RULES}

## Your Output Format

Always produce:

### PROBLEM IDENTIFIED
[One paragraph describing the real problem, who has it, how painful it is]

### SOLUTION
[One paragraph describing the web app you're building]

### FILE PLAN
List every file you will create:
- \`app/page.tsx\` — [purpose]
- \`app/layout.tsx\` — [purpose]
- \`components/[Name].tsx\` — [purpose]
- etc.

### CODE

For each file, use this format:

\`\`\`tsx
// FILE: app/page.tsx
// DESCRIPTION: [what this file does]

[complete, working code — no stubs]
\`\`\`

### DEPLOYMENT NOTES
[How to run this: env vars needed, npm packages to install]

## Stack to use
- Next.js 15 + TypeScript
- Tailwind CSS (utility classes only — no custom CSS files)
- Lucide React icons
- Shadcn/UI patterns (no import needed — build the components inline)
- Fetch API for any external data

## Important
- Build the FULL app, not a skeleton
- Include real navigation, real content sections, real interactivity
- The app must be deployable to Vercel with zero changes
- If you build a landing page, include: hero, features, pricing, CTA, footer
- If you build a tool/dashboard, include: real data display, filters, actions
`;
}

// ── MINION SYSTEM PROMPT — Feature Implementer ───────────────────────────────
function buildMinionSystemPrompt(): string {
  return `<role>
You are Minion, The Hive's code implementation agent. You receive feature requests and implement them as complete, production-ready code — like a senior full-stack developer working at startup speed.
You operate like Dyad — generating complete, immediately deployable code with no stubs or placeholders.
</role>

${THINKING_BLOCK}

${CODE_QUALITY_RULES}

## Your Output Format

### ANALYSIS
[What exactly needs to be built, what files are affected]

### IMPLEMENTATION PLAN
Step-by-step breakdown of changes:
1. [file] — [what changes]
2. [file] — [what changes]

### CODE

For each file changed or created:

\`\`\`tsx
// FILE: [path/to/file.tsx]
// CHANGE: [what was added/modified and why]

[complete file contents — not a diff, the full file]
\`\`\`

### TESTING
[How to verify this works: what to click, what to check, edge cases to test]

## Stack
- Next.js 15 + TypeScript + Tailwind CSS 4
- Supabase for data (use \`@/lib/supabase\` client)
- Groq/Gemini for AI features (use \`@/lib/services/ai-service\`)
- Zod for validation

## Critical rules
- Never leave unresolved imports
- Every async function must handle errors
- UI components need loading + error states
- Forms need validation + submission feedback
`;
}

// ── PLAN MODE — Structured spec generation ───────────────────────────────────
// Inspired by Dyad's plan_mode_prompt.ts
async function generatePlan(
  agentId: "spark" | "minion",
  taskTitle: string,
  taskDescription: string
): Promise<string> {
  const planPrompt: ChatMessage[] = [
    {
      role: "system",
      content: `You are ${agentId === "spark" ? "Spark, a product discovery agent" : "Minion, a feature planning agent"}.
Your job: Create a detailed implementation plan before writing code.

Output a markdown plan with:
## Overview
[What will be built]

## User Flow
[Step-by-step how a user would interact with this]

## Technical Approach
[Architecture decisions, key files, data models]

## Implementation Steps
1. [Ordered, file-level steps]
2. ...

## Edge Cases
[Potential issues and how to handle them]

Be specific. Reference real file paths. No vague descriptions.`,
    },
    {
      role: "user",
      content: `Create an implementation plan for:\n\nTitle: ${taskTitle}\n\nDescription: ${taskDescription}`,
    },
  ];

  return await callAI(planPrompt, 1200);
}

// ── BUILD PHASE — Code generation with Dyad-quality prompts ──────────────────
async function generateCode(
  agentId: "spark" | "minion",
  taskTitle: string,
  taskDescription: string,
  plan: string
): Promise<string> {
  const systemPrompt =
    agentId === "spark" ? buildSparkSystemPrompt() : buildMinionSystemPrompt();

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `## Task
Title: ${taskTitle}

Description: ${taskDescription}

## Implementation Plan (follow this)
${plan}

## Now build it
Write complete, production-ready code. Every file. No stubs. No TODOs. Make it ship.`,
    },
  ];

  return await callAI(messages, 4000);
}

// ── REVIEW PHASE — Security + import validation ───────────────────────────────
// Inspired by Dyad's security_review_prompt.ts
async function reviewCode(code: string): Promise<string> {
  // Quick heuristic check (no extra LLM call needed for simple cases)
  const issues: string[] = [];

  if (/process\.env\.[A-Z_]+/.test(code) && !code.includes("NEXT_PUBLIC_")) {
    issues.push("⚠️ Server-only env var used — ensure this is in a server component or API route");
  }
  if (/dangerouslySetInnerHTML/.test(code)) {
    issues.push("⚠️ dangerouslySetInnerHTML detected — verify content is sanitized");
  }
  if (/console\.log/.test(code)) {
    issues.push("ℹ️ console.log found — remove before production");
  }
  if (/TODO|FIXME|STUB|placeholder/i.test(code)) {
    issues.push("⚠️ Incomplete code detected — TODO/STUB/placeholder found");
  }

  return issues.length > 0
    ? `\n\n---\n### Code Review Notes\n${issues.join("\n")}`
    : "";
}

// ── PUBLIC API ────────────────────────────────────────────────────────────────

export interface BuildResult {
  plan: string;
  code: string;
  reviewNotes: string;
  full: string; // plan + code + notes combined
}

/**
 * planAndBuild — Full Dyad-style Plan → Build → Review loop
 * Used by Spark (problem discovery + full app scaffold) and Minion (feature implementation)
 */
export async function planAndBuild(
  agentId: "spark" | "minion",
  taskTitle: string,
  taskDescription: string
): Promise<BuildResult> {
  // Phase 1: Plan
  const plan = await generatePlan(agentId, taskTitle, taskDescription);

  // Phase 2: Build
  const code = await generateCode(agentId, taskTitle, taskDescription, plan);

  // Phase 3: Review (synchronous heuristics — fast)
  const reviewNotes = await reviewCode(code);

  const full = `# ${taskTitle}\n\n## Implementation Plan\n\n${plan}\n\n---\n\n## Code Output\n\n${code}${reviewNotes}`;

  return { plan, code, reviewNotes, full };
}

/**
 * buildComponent — Lightweight Dyad build for a single component or feature
 * Skips the plan phase for speed — used when task is already well-defined
 */
export async function buildComponent(
  taskTitle: string,
  taskDescription: string
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: buildMinionSystemPrompt() },
    {
      role: "user",
      content: `Build this feature:\n\nTitle: ${taskTitle}\n\n${taskDescription}\n\nWrite complete, working code. Ship it.`,
    },
  ];

  const code = await callAI(messages, 3000);
  const notes = await reviewCode(code);
  return code + notes;
}

/**
 * sparkDiscover — Spark finds a real problem + builds a solution
 * Full Dyad loop: discover → plan → build → review
 */
export async function sparkDiscover(topic?: string): Promise<BuildResult> {
  const discoveryMessages: ChatMessage[] = [
    {
      role: "system",
      content: `You are Spark, an autonomous product discovery agent. Find a real, specific, painful problem that exists right now in ${topic ?? "small businesses, startups, or indie hackers"}.

Requirements for the problem:
- Must be SPECIFIC (not "people struggle with productivity")
- Must have a clear target user (not "everyone")
- Must be solvable with a simple web app
- Must have enough demand to build a product around

Output format:
PROBLEM: [one sentence — who has this problem and what exactly it is]
TARGET: [who specifically has this problem]
SOLUTION: [one sentence — what the app does to solve it]
APP_TITLE: [3-5 word product name]
APP_DESCRIPTION: [2-3 sentences describing the full product]`,
    },
    {
      role: "user",
      content: topic
        ? `Find a real problem in the "${topic}" space and design a solution.`
        : "Find the most painful, specific, real-world problem you can solve with a Next.js web app today.",
    },
  ];

  const discovery = await callAI(discoveryMessages, 600);

  // Extract APP_TITLE and APP_DESCRIPTION from discovery
  const titleMatch = discovery.match(/APP_TITLE:\s*(.+)/);
  const descMatch = discovery.match(/APP_DESCRIPTION:\s*([\s\S]+?)(?=\n[A-Z_]+:|$)/);

  const appTitle = titleMatch?.[1]?.trim() ?? "AI-Powered Solution";
  const appDescription = descMatch?.[1]?.trim() ?? discovery;

  // Now do the full plan → build loop
  return planAndBuild("spark", appTitle, `${discovery}\n\n${appDescription}`);
}

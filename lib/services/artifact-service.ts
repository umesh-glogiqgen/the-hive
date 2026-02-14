// Artifact Service — Ship Faster methodology for The Hive
// Manages resumable runs with proposal.md, tasks.md, context.json

import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

export interface RunContext {
  runId: string;
  team: string;
  scope: "full" | "deploy-only" | "design-only" | "feature-only";
  problemDoc?: {
    problem: string;
    solution: string;
    reasoning: string;
    targetAudience: string;
    impact: string;
    designStyle: string;
    features: string;
    category: string;
  };
  needDatabase?: boolean;
  needBilling?: boolean;
  needDeploy?: boolean;
  needSEO?: boolean;
}

export interface RunArtifacts {
  runDir: string;
  proposalPath: string;
  tasksPath: string;
  contextPath: string;
  evidenceDir: string;
  logsDir: string;
}

// Get runs directory (Ship Faster convention)
export function getRunsDir(): string {
  return path.join(process.cwd(), "runs", "dev-pipeline");
}

// Create a new run with unique ID
export async function createRun(team: string = "dev"): Promise<RunArtifacts> {
  const runId = `${team}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const runsDir = getRunsDir();
  const runDir = path.join(runsDir, "active", runId);
  const evidenceDir = path.join(runDir, "evidence");
  const logsDir = path.join(runDir, "logs");

  // Create directory structure
  await mkdir(runDir, { recursive: true });
  await mkdir(evidenceDir, { recursive: true });
  await mkdir(logsDir, { recursive: true });

  return {
    runDir,
    proposalPath: path.join(runDir, "proposal.md"),
    tasksPath: path.join(runDir, "tasks.md"),
    contextPath: path.join(runDir, "context.json"),
    evidenceDir,
    logsDir,
  };
}

// Write proposal.md (stable context)
export async function writeProposal(
  artifacts: RunArtifacts,
  problemDoc: RunContext["problemDoc"]
): Promise<void> {
  if (!problemDoc) return;

  const proposal = `# Dev Pipeline — ${problemDoc.solution}

## Problem Statement

${problemDoc.problem}

## Proposed Solution

${problemDoc.solution}

## Why This Matters

${problemDoc.reasoning}

## Target Audience

${problemDoc.targetAudience}

## Expected Impact

${problemDoc.impact}

## Design Direction

${problemDoc.designStyle}

## Key Features

${problemDoc.features}

## Category

${problemDoc.category}

---

*Generated: ${new Date().toISOString()}*
*Run ID: ${path.basename(artifacts.runDir)}*
`;

  await writeFile(artifacts.proposalPath, proposal, "utf-8");
}

// Write tasks.md (executable checklist)
export async function writeTasks(
  artifacts: RunArtifacts,
  steps: { agent: string; title: string; status: "pending" | "in_progress" | "completed" }[],
  approvalInfo?: {
    id: string;
    type: string;
    agent: string;
    action: string;
    risk: string;
    preview?: string;
    status: "pending" | "approved" | "denied";
  }
): Promise<void> {
  const currentStatus = steps.filter((s) => s.status === "in_progress").length > 0
    ? "in_progress"
    : approvalInfo?.status === "pending"
    ? "pending_approval"
    : "pending";

  let approvalsSection = "";
  if (approvalInfo) {
    const checkbox = approvalInfo.status === "approved" ? "[x]" : approvalInfo.status === "denied" ? "[X]" : "[ ]";
    const statusBadge =
      approvalInfo.status === "approved" ? "✅ APPROVED" :
      approvalInfo.status === "denied" ? "❌ DENIED" :
      "⏳ PENDING";

    approvalsSection = `
## Approvals

${checkbox} **${approvalInfo.action}** — ${statusBadge}
  - ID: \`${approvalInfo.id}\`
  - Type: ${approvalInfo.type}
  - Agent: ${approvalInfo.agent}
  - Risk: ${approvalInfo.risk}
  - Preview: ${approvalInfo.preview || "N/A"}
  - Status: ${approvalInfo.status.toUpperCase()}
${approvalInfo.status === "pending" ? `  - **Action Required:** Approve or deny this deployment to continue pipeline` : ""}
`;
  } else {
    approvalsSection = `
## Approvals

No approvals required yet.
`;
  }

  const tasks = `# Dev Pipeline Tasks

## Status

Current: ${currentStatus}

## Pipeline Steps

${steps
  .map((step, i) => {
    const checkbox = step.status === "completed" ? "[x]" : step.status === "in_progress" ? "[~]" : "[ ]";
    return `${checkbox} **Step ${i + 1}: ${step.title}** (${step.agent})`;
  })
  .join("\n")}

${approvalsSection}

---

*Last updated: ${new Date().toISOString()}*
`;

  await writeFile(artifacts.tasksPath, tasks, "utf-8");
}

// Write context.json (machine-readable)
export async function writeContext(artifacts: RunArtifacts, context: RunContext): Promise<void> {
  await writeFile(artifacts.contextPath, JSON.stringify(context, null, 2), "utf-8");
}

// Read context.json
export async function readContext(artifacts: RunArtifacts): Promise<RunContext | null> {
  try {
    if (!existsSync(artifacts.contextPath)) return null;
    const content = await readFile(artifacts.contextPath, "utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

// Write evidence file
export async function writeEvidence(
  artifacts: RunArtifacts,
  filename: string,
  content: string
): Promise<string> {
  const evidencePath = path.join(artifacts.evidenceDir, filename);
  await writeFile(evidencePath, content, "utf-8");
  return evidencePath;
}

// Log an event
export async function logEvent(
  artifacts: RunArtifacts,
  level: "info" | "warn" | "error",
  message: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const logPath = path.join(artifacts.logsDir, "autopilot.log");
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] [${level.toUpperCase()}] ${message}${
    metadata ? ` ${JSON.stringify(metadata)}` : ""
  }\n`;

  await writeFile(logPath, logLine, { encoding: "utf-8", flag: "a" });
}

// Get active runs
export async function getActiveRuns(): Promise<string[]> {
  const activeDir = path.join(getRunsDir(), "active");
  if (!existsSync(activeDir)) return [];

  const { readdir } = await import("fs/promises");
  return readdir(activeDir);
}

// Archive a completed run
export async function archiveRun(runId: string): Promise<void> {
  const { rename } = await import("fs/promises");
  const activeDir = path.join(getRunsDir(), "active", runId);
  const archiveDir = path.join(getRunsDir(), "archive", `${new Date().toISOString().split("T")[0]}-${runId}`);

  await rename(activeDir, archiveDir);
}

export const runtime = 'edge';
// Approval API — Handle approval requests during pipeline execution
export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import {
  getPendingApprovals,
  grantApproval,
  denyApproval,
  loadApprovals,
} from "@/lib/services/approval-service";
import { getRunsDir } from "@/lib/services/artifact-service";
import { existsSync } from "fs";
import { readdir } from "fs/promises";
import path from "path";

// GET /api/approvals — Get all pending approvals across active runs
export async function GET(request: NextRequest) {
  try {
    const runsDir = getRunsDir();
    const activeDir = path.join(runsDir, "active");

    if (!existsSync(activeDir)) {
      return NextResponse.json({ approvals: [] });
    }

    const runDirs = await readdir(activeDir);
    const allPendingApprovals = [];

    for (const runId of runDirs) {
      const runDir = path.join(activeDir, runId);
      const artifacts = {
        runDir,
        proposalPath: path.join(runDir, "proposal.md"),
        tasksPath: path.join(runDir, "tasks.md"),
        contextPath: path.join(runDir, "context.json"),
        evidenceDir: path.join(runDir, "evidence"),
        logsDir: path.join(runDir, "logs"),
      };

      const pending = await getPendingApprovals(artifacts);
      allPendingApprovals.push(
        ...pending.map((approval) => ({ ...approval, runId }))
      );
    }

    return NextResponse.json({
      approvals: allPendingApprovals,
      count: allPendingApprovals.length,
    });
  } catch (error: any) {
    console.error("Error fetching approvals:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch approvals" },
      { status: 500 }
    );
  }
}

// POST /api/approvals — Grant or deny an approval
// Body: { runId: string, approvalId: string, action: "approve" | "deny", reason?: string }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { runId, approvalId, action, reason } = body;

    if (!runId || !approvalId || !action) {
      return NextResponse.json(
        { error: "Missing required fields: runId, approvalId, action" },
        { status: 400 }
      );
    }

    if (action !== "approve" && action !== "deny") {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'deny'" },
        { status: 400 }
      );
    }

    const runsDir = getRunsDir();
    const runDir = path.join(runsDir, "active", runId);

    if (!existsSync(runDir)) {
      return NextResponse.json(
        { error: `Run ${runId} not found` },
        { status: 404 }
      );
    }

    const artifacts = {
      runDir,
      proposalPath: path.join(runDir, "proposal.md"),
      tasksPath: path.join(runDir, "tasks.md"),
      contextPath: path.join(runDir, "context.json"),
      evidenceDir: path.join(runDir, "evidence"),
      logsDir: path.join(runDir, "logs"),
    };

    if (action === "approve") {
      await grantApproval(artifacts, approvalId);
      return NextResponse.json({
        success: true,
        message: "Approval granted",
        approvalId,
      });
    } else {
      await denyApproval(artifacts, approvalId, reason);
      return NextResponse.json({
        success: true,
        message: "Approval denied",
        approvalId,
        reason,
      });
    }
  } catch (error: any) {
    console.error("Error processing approval:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process approval" },
      { status: 500 }
    );
  }
}

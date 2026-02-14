// Approval Service — Ship Faster approval gates for The Hive
// Manages approval requests before side effects (deploy, DB, payments)

import { writeFile, readFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import type { RunArtifacts } from "./artifact-service";

export type ApprovalType = "deploy" | "database" | "payment" | "destructive";

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  agent: string;
  action: string;
  risk: string;
  preview?: string;
  status: "pending" | "approved" | "denied";
  createdAt: string;
  respondedAt?: string;
}

// Get approvals file path
function getApprovalsPath(artifacts: RunArtifacts): string {
  return path.join(artifacts.runDir, "approvals.json");
}

// Create approval request
export async function requestApproval(
  artifacts: RunArtifacts,
  type: ApprovalType,
  agent: string,
  action: string,
  risk: string,
  preview?: string
): Promise<ApprovalRequest> {
  const approval: ApprovalRequest = {
    id: `approval-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    agent,
    action,
    risk,
    preview,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  // Load existing approvals
  const approvals = await loadApprovals(artifacts);
  approvals.push(approval);

  // Save to approvals.json
  await writeFile(getApprovalsPath(artifacts), JSON.stringify(approvals, null, 2), "utf-8");

  return approval;
}

// Load all approvals
export async function loadApprovals(artifacts: RunArtifacts): Promise<ApprovalRequest[]> {
  const approvalsPath = getApprovalsPath(artifacts);
  if (!existsSync(approvalsPath)) {
    return [];
  }

  const content = await readFile(approvalsPath, "utf-8");
  return JSON.parse(content);
}

// Check if approval is granted
export async function isApprovalGranted(
  artifacts: RunArtifacts,
  approvalId: string
): Promise<boolean> {
  const approvals = await loadApprovals(artifacts);
  const approval = approvals.find((a) => a.id === approvalId);
  return approval?.status === "approved";
}

// Grant approval
export async function grantApproval(
  artifacts: RunArtifacts,
  approvalId: string
): Promise<void> {
  const approvals = await loadApprovals(artifacts);
  const approval = approvals.find((a) => a.id === approvalId);

  if (!approval) {
    throw new Error(`Approval ${approvalId} not found`);
  }

  approval.status = "approved";
  approval.respondedAt = new Date().toISOString();

  await writeFile(getApprovalsPath(artifacts), JSON.stringify(approvals, null, 2), "utf-8");
}

// Deny approval
export async function denyApproval(
  artifacts: RunArtifacts,
  approvalId: string,
  reason?: string
): Promise<void> {
  const approvals = await loadApprovals(artifacts);
  const approval = approvals.find((a) => a.id === approvalId);

  if (!approval) {
    throw new Error(`Approval ${approvalId} not found`);
  }

  approval.status = "denied";
  approval.respondedAt = new Date().toISOString();

  await writeFile(getApprovalsPath(artifacts), JSON.stringify(approvals, null, 2), "utf-8");
}

// Get pending approvals
export async function getPendingApprovals(
  artifacts: RunArtifacts
): Promise<ApprovalRequest[]> {
  const approvals = await loadApprovals(artifacts);
  return approvals.filter((a) => a.status === "pending");
}

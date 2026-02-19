import { NextResponse } from "next/server";
import { getJobApplications, getJobStats, updateApplicationStatus } from "@/lib/services/job-application-service";
import { createTask } from "@/lib/services/task-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/jobs
 * Returns all job applications + stats for the /jobs dashboard
 */
export async function GET() {
  const [applications, stats] = await Promise.all([
    getJobApplications(100),
    getJobStats(),
  ]);

  return NextResponse.json({ applications, stats });
}

/**
 * POST /api/jobs
 * Actions:
 *   { action: "hunt" }          → trigger Hunter agent to find new jobs
 *   { action: "status", id, status } → update application status
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === "hunt") {
    // Queue a Hunter task — engine will call huntForJobs() on next tick
    try {
      await createTask(
        "Find freelance jobs — Next.js, React, AI, full-stack",
        "Scan Upwork, RemoteOK, Freelancer, LinkedIn, Arbeitnow and similar platforms. Find 3-5 quality freelance opportunities. Write tailored proposals for each. Log all findings to job_applications table.",
        "hunter",
        10 // high priority
      );
      await createSignal("hunter", "started", "🎯 Manual job hunt triggered — scanning platforms...");
      return NextResponse.json({ success: true, message: "Hunt started — check /jobs in 30 seconds" });
    } catch (err) {
      return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
    }
  }

  if (action === "status") {
    const { id, status, client_response, notes } = body;
    if (!id || !status) {
      return NextResponse.json({ error: "id and status required" }, { status: 400 });
    }
    const ok = await updateApplicationStatus(id, status, { client_response, notes });
    return NextResponse.json({ success: ok });
  }

  return NextResponse.json({ error: "Unknown action. Use: hunt | status" }, { status: 400 });
}

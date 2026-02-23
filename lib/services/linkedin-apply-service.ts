/**
 * LinkedIn Auto-Apply Service
 * Connects to Auto_job_applier_linkedIn Flask app
 *
 * Setup (user runs once):
 *   cd _repos/Auto_job_applier_linkedIn && pip install -r requirements.txt
 *   python app.py   (starts on port 5000)
 *
 * Env vars:
 *   LINKEDIN_APPLIER_URL=http://localhost:5000
 *   LINKEDIN_APPLIER_ENABLED=true
 *   LINKEDIN_DAILY_APPLY_LIMIT=50
 */

export interface LinkedInApplication {
  jobUrl: string;
  jobTitle: string;
  company?: string;
  coverLetter?: string;
}

export interface ApplicationResult {
  success: boolean;
  applicationId?: string;
  error?: string;
  status?: string;
}

export interface ApplicationStats {
  today: number;
  total: number;
  successRate: number;
  lastApplied?: string;
}

/**
 * Trigger auto-apply for a specific LinkedIn job URL.
 * Calls the Flask app which uses Selenium to apply.
 */
export async function applyToLinkedInJob(app: LinkedInApplication): Promise<ApplicationResult> {
  const applierUrl = process.env.LINKEDIN_APPLIER_URL;
  const enabled    = process.env.LINKEDIN_APPLIER_ENABLED === "true";

  if (!enabled || !applierUrl) {
    return { success: false, error: "LinkedIn auto-apply not enabled. Set LINKEDIN_APPLIER_URL and LINKEDIN_APPLIER_ENABLED=true" };
  }

  // Check daily limit
  const limit = parseInt(process.env.LINKEDIN_DAILY_APPLY_LIMIT || "50", 10);
  const stats = await getLinkedInStats();
  if (stats.today >= limit) {
    return { success: false, error: `Daily limit reached (${limit} applications). Try again tomorrow.` };
  }

  try {
    const res = await fetch(`${applierUrl}/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        job_url:      app.jobUrl,
        job_title:    app.jobTitle,
        company:      app.company || "",
        cover_letter: app.coverLetter || "",
      }),
      signal: AbortSignal.timeout(120000), // 2 min — Selenium takes time
    });

    if (!res.ok) {
      const err = await res.text();
      return { success: false, error: `Applier returned ${res.status}: ${err.slice(0, 200)}` };
    }

    const data = await res.json();
    return {
      success:       data.status === "applied" || data.success === true,
      applicationId: data.id || data.application_id,
      status:        data.status,
      error:         data.error,
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Check the status of an application (polling).
 */
export async function getApplicationStatus(applicationId: string): Promise<{ status: string; error?: string }> {
  const applierUrl = process.env.LINKEDIN_APPLIER_URL;
  if (!applierUrl) return { status: "unknown" };

  try {
    const res = await fetch(`${applierUrl}/status/${applicationId}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { status: "unknown" };
    const data = await res.json();
    return { status: data.status || "unknown" };
  } catch {
    return { status: "unknown" };
  }
}

/**
 * Get today's application stats from the Flask app.
 */
export async function getLinkedInStats(): Promise<ApplicationStats> {
  const applierUrl = process.env.LINKEDIN_APPLIER_URL;
  if (!applierUrl) return { today: 0, total: 0, successRate: 0 };

  try {
    const res = await fetch(`${applierUrl}/stats`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return { today: 0, total: 0, successRate: 0 };
    const data = await res.json();
    return {
      today:       data.today || 0,
      total:       data.total || 0,
      successRate: data.success_rate || 0,
      lastApplied: data.last_applied,
    };
  } catch {
    return { today: 0, total: 0, successRate: 0 };
  }
}

/**
 * Health check — is the LinkedIn applier running?
 */
export async function isLinkedInApplierRunning(): Promise<boolean> {
  const applierUrl = process.env.LINKEDIN_APPLIER_URL;
  if (!applierUrl) return false;
  try {
    const res = await fetch(`${applierUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

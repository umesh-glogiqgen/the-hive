/**
 * Job Application Service — tracks every job Hunter finds + Forge applies to
 * Stores in dedicated job_applications table (not just signals)
 * Powers the /jobs dashboard with real-time live data
 */

import { supabaseAdmin as supabase } from "@/lib/supabase/server";

export interface JobApplication {
  id: string;
  agent_id: string;
  job_title: string;
  platform: string;
  link: string;
  budget: string;
  skills: string;
  proposal: string;
  status: "found" | "applied" | "response" | "won" | "lost";
  match_score: number;
  match_label: string;
  client_name: string;
  client_response: string;
  notes: string;
  created_at: string;
  applied_at: string | null;
  updated_at: string;
}

export interface NewJobApplication {
  agent_id: string;
  job_title: string;
  platform: string;
  link?: string;
  budget?: string;
  skills?: string;
  proposal?: string;
  status?: "found" | "applied" | "response" | "won" | "lost";
  match_score?: number;
  match_label?: string;
  client_name?: string;
}

// ── Save a new job application ────────────────────────────────────────
export async function saveJobApplication(data: NewJobApplication): Promise<JobApplication | null> {
  try {
    // supabase is the module-level admin client
    const { data: row, error } = await supabase
      .from("job_applications")
      .insert({
        agent_id:    data.agent_id,
        job_title:   data.job_title,
        platform:    data.platform,
        link:        data.link || "",
        budget:      data.budget || "",
        skills:      data.skills || "",
        proposal:    data.proposal || "",
        status:      data.status || (data.proposal ? "applied" : "found"),
        match_score: data.match_score || 0,
        match_label: data.match_label || "",
        client_name: data.client_name || "",
        applied_at:  data.proposal ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error) {
      console.error("[job-application-service] save error:", error.message);
      return null;
    }
    return row as JobApplication;
  } catch (err) {
    console.error("[job-application-service] save exception:", err);
    return null;
  }
}

// ── Update status of an application ──────────────────────────────────
export async function updateApplicationStatus(
  id: string,
  status: JobApplication["status"],
  extras?: { client_response?: string; notes?: string }
): Promise<boolean> {
  try {
    // supabase is the module-level admin client
    const { error } = await supabase
      .from("job_applications")
      .update({
        status,
        ...(extras?.client_response ? { client_response: extras.client_response } : {}),
        ...(extras?.notes ? { notes: extras.notes } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    return !error;
  } catch { return false; }
}

// ── Attach proposal to an existing application ────────────────────────
export async function attachProposal(
  jobTitle: string,
  platform: string,
  proposalText: string
): Promise<boolean> {
  try {
    // supabase is the module-level admin client
    // Find the most recent 'found' application matching this job
    const { data: existing } = await supabase
      .from("job_applications")
      .select("id")
      .eq("job_title", jobTitle)
      .eq("platform", platform)
      .eq("status", "found")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (existing?.id) {
      // Update existing record
      const { error } = await supabase
        .from("job_applications")
        .update({
          proposal:   proposalText,
          status:     "applied",
          applied_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
      return !error;
    }
    return false;
  } catch { return false; }
}

// ── Fetch all job applications (newest first) ─────────────────────────
export async function getJobApplications(limit = 50): Promise<JobApplication[]> {
  try {
    // supabase is the module-level admin client
    const { data, error } = await supabase
      .from("job_applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) return [];
    return (data || []) as JobApplication[];
  } catch { return []; }
}

// ── Get stats for dashboard header ────────────────────────────────────
export async function getJobStats(): Promise<{
  totalFound: number;
  applied: number;
  responses: number;
  won: number;
}> {
  try {
    // supabase is the module-level admin client
    const { data, error } = await supabase
      .from("job_applications")
      .select("status");

    if (error || !data) return { totalFound: 0, applied: 0, responses: 0, won: 0 };

    return {
      totalFound: data.length,
      applied:    data.filter(r => r.status === "applied" || r.status === "response" || r.status === "won").length,
      responses:  data.filter(r => r.status === "response").length,
      won:        data.filter(r => r.status === "won").length,
    };
  } catch { return { totalFound: 0, applied: 0, responses: 0, won: 0 }; }
}

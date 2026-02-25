import { callCouncil } from "./council-service";
import { createSignal } from "./signal-service";
import { saveJobApplication } from "./job-application-service";
import type { AgentId } from "@/lib/agents/types";

// System prompt optimized for concise, human-sounding freelance proposals
const PROPOSAL_SYSTEM_PROMPT = `You are an expert freelance proposal writer. Write a winning proposal that:

STRUCTURE (under 200 words total):
1. Opening: One sentence acknowledging their specific need
2. Value: 2-3 sentences on how you'll solve it (focus on outcomes, not process)
3. Credibility: One relevant achievement from bio
4. CTA: Soft invitation to discuss (not pushy)

TONE RULES:
- Sound human and conversational (not corporate)
- Use "I" not "we" (freelancer voice)
- Mirror 2-3 keywords from job description naturally
- No buzzwords: "leverage", "synergy", "holistic", "cutting-edge"
- No generic AI phrases: "I hope this message finds you well"
- No exclamation marks

QUALITY CHECKS:
✓ Client outcomes mentioned (revenue, time saved, users gained)
✓ Specific to THIS job (not copy-paste template)
✓ Under 200 words
✓ Ends with question or soft invitation
✗ No pricing mentioned (save for discussion)
✗ No timeline promises yet

Output ONLY the proposal text, nothing else.`;

function buildUserPrompt(jobDescription: string, freelancerBio: string): string {
  return `JOB DESCRIPTION:
${jobDescription}

FREELANCER BIO:
${freelancerBio}

Write a concise, persuasive proposal for this job.`;
}

export async function generateProposal(
  jobDescription: string,
  freelancerBio: string
): Promise<string> {
  const userPrompt = buildUserPrompt(jobDescription, freelancerBio);

  // Council: 3 providers draft the proposal → Gemini synthesizes the best version
  const proposal = await callCouncil(
    [
      { role: "system", content: PROPOSAL_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    400
  );

  return proposal.trim();
}

// ── Client CRM auto-logging ────────────────────────────────────────────

export interface ProposalData {
  jobTitle: string;
  platform: string;
  link: string;
  budget: string;
  skills: string;
  proposalText: string;
}

/**
 * Log structured proposals into BOTH:
 * 1. job_applications table (dedicated, queryable, real-time)
 * 2. signals table (activity feed, backwards compat)
 */
export async function logProposals(
  agentId: AgentId,
  proposals: ProposalData[],
  matchScores?: Record<string, { score: number; label: string }>
): Promise<void> {
  const agentName = agentId === "hunter" ? "Hunter" : "Forge";
  for (const p of proposals) {
    try {
      const scoreInfo = matchScores?.[p.jobTitle];
      // Save to dedicated job_applications table
      await saveJobApplication({
        agent_id:    agentId,
        job_title:   p.jobTitle,
        platform:    p.platform,
        link:        p.link,
        budget:      p.budget,
        skills:      p.skills,
        proposal:    p.proposalText,
        status:      p.proposalText ? "applied" : "found",
        match_score: scoreInfo?.score ?? 0,
        match_label: scoreInfo?.label ?? "",
      });
      // Also log to signals (activity feed)
      await createSignal(
        agentId,
        "client_proposal",
        `${agentName} applied: ${p.jobTitle} on ${p.platform}`,
        {
          job_title:   p.jobTitle,
          platform:    p.platform,
          link:        p.link,
          budget:      p.budget,
          skills:      p.skills,
          proposal:    p.proposalText,
          auto_logged: true,
        }
      );
    } catch { /* best-effort — never crash the agent */ }
  }
}

/**
 * Parse Forge's free-form output (pitch decks, outreach emails)
 * into structured ProposalData entries.
 */
export function parseForgeOutput(output: string): ProposalData[] {
  const proposals: ProposalData[] = [];

  const sections = output
    .split(/(?:\n---+\n|\n#{1,3}\s|\n\d+\.\s)/)
    .map(s => s.trim())
    .filter(s => s.length > 40);

  for (const section of sections.slice(0, 5)) {
    const clientMatch   = section.match(/(?:client|company|to|for|prospect):\s*(.+)/i);
    const budgetMatch   = section.match(/(?:budget|value|deal|price|rate):\s*(.+)/i);
    const platformMatch = section.match(/(?:platform|channel|via|source|on):\s*(.+)/i);

    const title = clientMatch?.[1]?.trim() || section.split("\n")[0].slice(0, 60).trim();
    if (title.length < 5) continue;

    proposals.push({
      jobTitle:     title,
      platform:     platformMatch?.[1]?.trim().split(/[\s,]/)[0] || "Direct",
      link:         "",
      budget:       budgetMatch?.[1]?.trim() || "",
      skills:       "Next.js, React, AI Integration",
      proposalText: section.slice(0, 500).trim(),
    });
  }

  return proposals.slice(0, 3);
}

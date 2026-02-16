import { callAI } from "./ai-service";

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

  const proposal = await callAI(
    [
      { role: "system", content: PROPOSAL_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    300, // Lower token limit for concise output
    0.7  // Standard temperature
  );

  return proposal.trim();
}

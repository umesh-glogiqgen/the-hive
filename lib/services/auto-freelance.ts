/**
 * AUTO-FREELANCE: Full automation for getting freelance clients
 *
 * Flow:
 * 1. Find REAL jobs (Upwork, Freelancer, PPH, etc.)
 * 2. Generate personalized proposal
 * 3. Send proposal via EMAIL (not manual)
 * 4. Monitor inbox for replies
 * 5. Auto-reply to questions
 * 6. Alert you ONLY when client wants to hire
 */

import { callAI } from "./ai-service";
import { sendAlert } from "./social-post";

export interface FreelanceJob {
  id: string;
  platform: string;
  title: string;
  description: string;
  budget: string;
  clientEmail?: string;
  clientContact?: string;
  jobUrl: string;
  skills: string[];
  postedDate: string;
}

export interface ProposalStatus {
  jobId: string;
  status: "draft" | "sent" | "replied" | "interview" | "hired" | "rejected";
  sentAt?: string;
  lastReply?: string;
  clientInterest?: number; // 0-100
}

/**
 * STEP 1: Find REAL freelance jobs with contact info
 */
export async function findRealJobsWithContacts(): Promise<FreelanceJob[]> {
  // These platforms allow direct email contact (no approval needed)
  const sources = [
    {
      name: "RemoteOK",
      rss: "https://remoteok.com/remote-dev-jobs.rss",
      hasEmail: true,
    },
    {
      name: "Arbeitnow",
      api: "https://www.arbeitnow.com/api/job-board-api",
      hasEmail: true,
    },
    {
      name: "RemoteRocketship",
      rss: "https://remoterocketship.com/jobs/feed",
      hasEmail: false, // Apply via form
    },
    {
      name: "WeWorkRemotely",
      url: "https://weworkremotely.com/categories/remote-programming-jobs",
      hasEmail: false,
    },
  ];

  const jobs: FreelanceJob[] = [];

  // RemoteOK RSS (has email in description)
  try {
    const res = await fetch("https://remoteok.com/remote-dev-jobs.rss", {
      signal: AbortSignal.timeout(10000),
    });
    const xml = await res.text();

    // Extract jobs from RSS
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];

    for (const item of items.slice(0, 10)) {
      const title = item.match(/<title>(.*?)<\/title>/)?.[1] || "";
      const link = item.match(/<link>(.*?)<\/link>/)?.[1] || "";
      const desc = item.match(/<description>(.*?)<\/description>/)?.[1] || "";
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";

      // Extract email if present (some jobs have it)
      const emailMatch = desc.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      const email = emailMatch ? emailMatch[1] : undefined;

      // Extract budget
      const budgetMatch = desc.match(/\$[\d,]+(?:k)?(?:-\$[\d,]+k?)?/);
      const budget = budgetMatch ? budgetMatch[0] : "Not listed";

      if (title.toLowerCase().includes("react") || title.toLowerCase().includes("node") ||
          title.toLowerCase().includes("next") || title.toLowerCase().includes("typescript")) {
        jobs.push({
          id: `remoteok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          platform: "RemoteOK",
          title: title.replace(/<[^>]*>/g, "").trim(),
          description: desc.replace(/<[^>]*>/g, "").slice(0, 500).trim(),
          budget,
          clientEmail: email,
          jobUrl: link,
          skills: extractSkills(title + " " + desc),
          postedDate: pubDate,
        });
      }
    }
  } catch (e) {
    console.error("[AutoFreelance] RemoteOK failed:", e);
  }

  // Arbeitnow API (has email field)
  try {
    const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();

    if (data.data && Array.isArray(data.data)) {
      for (const job of data.data.slice(0, 10)) {
        if (job.tags?.some((t: string) => ["react", "node", "typescript", "nextjs", "frontend", "backend"].includes(t.toLowerCase()))) {
          jobs.push({
            id: `arbeitnow-${job.slug || Date.now()}`,
            platform: "Arbeitnow",
            title: job.title || "",
            description: job.description || "",
            budget: "Not listed",
            clientEmail: job.company_email || undefined,
            clientContact: job.url || undefined,
            jobUrl: job.url || `https://www.arbeitnow.com/jobs/${job.slug}`,
            skills: job.tags || [],
            postedDate: job.created_at || new Date().toISOString(),
          });
        }
      }
    }
  } catch (e) {
    console.error("[AutoFreelance] Arbeitnow failed:", e);
  }

  return jobs;
}

function extractSkills(text: string): string[] {
  const skills = ["React", "Next.js", "Node.js", "TypeScript", "JavaScript", "Python", "Flutter", "React Native",
                  "Vue", "Angular", "PostgreSQL", "MongoDB", "GraphQL", "Docker", "Kubernetes", "AWS", "Supabase"];
  const found: string[] = [];
  const lower = text.toLowerCase();

  for (const skill of skills) {
    if (lower.includes(skill.toLowerCase().replace(".js", ""))) {
      found.push(skill);
    }
  }

  return found;
}

/**
 * STEP 2: Generate personalized proposal
 */
export async function generatePersonalizedProposal(job: FreelanceJob): Promise<string> {
  const proposal = await callAI(
    [
      {
        role: "system",
        content: `You are a senior full-stack developer writing a cold email proposal for a freelance job.

Your Background:
- 7+ years building Next.js, React, Node.js, TypeScript applications
- Built 40+ production apps (SaaS dashboards, e-commerce, landing pages)
- Expert in: Supabase, PostgreSQL, Tailwind CSS, Vercel deployment
- Portfolio: https://the-hive-iota.vercel.app/gallery

Writing Style:
- SHORT (100-150 words max)
- Personal (mention specific detail from job)
- Confident but not arrogant
- Include 1 relevant example from your work
- End with clear CTA ("When can we schedule a 15-min call?")

DO NOT:
- Use generic templates
- List all your skills
- Write long paragraphs
- Use "I am very interested" (boring)

DO:
- Start with their problem
- Show you understand their needs
- Mention 1 specific relevant project
- Give a timeframe ("I can deliver this in 2 weeks")`,
      },
      {
        role: "user",
        content: `Write a cold email proposal for this job:

Title: ${job.title}
Description: ${job.description.slice(0, 300)}
Budget: ${job.budget}
Required Skills: ${job.skills.join(", ")}

Output ONLY the email body (no subject line), ready to send.`,
      },
    ],
    400,
    0.7
  );

  return proposal.trim();
}

/**
 * STEP 3: Send proposal via EMAIL
 */
export async function sendProposalEmail(
  job: FreelanceJob,
  proposal: string
): Promise<{ success: boolean; error?: string }> {
  if (!job.clientEmail) {
    return { success: false, error: "No email found for this job" };
  }

  // Use Resend API (3000 emails/month free)
  const RESEND_API_KEY = process.env.RESEND_API_KEY;

  if (!RESEND_API_KEY) {
    return { success: false, error: "RESEND_API_KEY not set" };
  }

  try {
    const subject = `Re: ${job.title.slice(0, 50)} — Full-Stack Developer Available`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL || "proposals@thehive.ai",
        to: job.clientEmail,
        subject,
        text: proposal,
        html: `<div style="font-family: sans-serif; line-height: 1.6;">${proposal.replace(/\n/g, "<br>")}</div>`,
        reply_to: process.env.REPLY_TO_EMAIL || process.env.FROM_EMAIL,
      }),
    });

    if (!res.ok) {
      const error = await res.text();
      return { success: false, error: `Resend failed: ${error}` };
    }

    // Alert via Telegram
    await sendAlert(
      `📧 <b>Proposal Sent!</b>\n\n` +
      `<b>Job:</b> ${job.title}\n` +
      `<b>Platform:</b> ${job.platform}\n` +
      `<b>Budget:</b> ${job.budget}\n` +
      `<b>To:</b> ${job.clientEmail}\n` +
      `<b>Link:</b> ${job.jobUrl}`
    );

    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

/**
 * STEP 4: Check inbox for replies
 * (Needs Gmail API setup — will add in next version)
 */
export async function checkForReplies(): Promise<Array<{ from: string; subject: string; body: string }>> {
  // TODO: Integrate Gmail API to check for replies
  // For now, return empty array
  return [];
}

/**
 * STEP 5: Auto-reply to client questions
 */
export async function autoReplyToClient(clientMessage: string, jobContext: FreelanceJob): Promise<string> {
  const reply = await callAI(
    [
      {
        role: "system",
        content: `You are responding to a client's reply about a freelance job.

Be:
- Professional but friendly
- Answer their question directly
- Suggest next steps (call, meeting, start date)
- Keep it SHORT (50-100 words)

If they ask about:
- Availability: "I can start within 3-5 days"
- Rate: Match their budget or slightly below
- Experience: Mention 1 specific relevant project
- Timeline: Be realistic (2-4 weeks for most projects)`,
      },
      {
        role: "user",
        content: `Job: ${jobContext.title}\nClient wrote: "${clientMessage}"\n\nWrite a short reply:`,
      },
    ],
    200,
    0.6
  );

  return reply.trim();
}

/**
 * FULL AUTOMATION: Find → Propose → Reply → Alert
 */
export async function runFullFreelanceAutomation(): Promise<{
  jobsFound: number;
  proposalsSent: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let proposalsSent = 0;

  // 1. Find jobs with emails
  const jobs = await findRealJobsWithContacts();

  if (jobs.length === 0) {
    errors.push("No jobs found with contact emails");
    return { jobsFound: 0, proposalsSent: 0, errors };
  }

  // 2. Send proposals (max 5 per run to avoid spam)
  for (const job of jobs.slice(0, 5)) {
    if (!job.clientEmail) continue;

    try {
      const proposal = await generatePersonalizedProposal(job);
      const result = await sendProposalEmail(job, proposal);

      if (result.success) {
        proposalsSent++;
        // Wait 30s between sends to avoid spam detection
        await new Promise(r => setTimeout(r, 30000));
      } else {
        errors.push(`${job.platform}: ${result.error}`);
      }
    } catch (e) {
      errors.push(`${job.platform}: ${String(e)}`);
    }
  }

  // 3. Alert summary
  await sendAlert(
    `🤖 <b>Freelance Automation Complete</b>\n\n` +
    `<b>Jobs Found:</b> ${jobs.length}\n` +
    `<b>Proposals Sent:</b> ${proposalsSent}\n` +
    `<b>Errors:</b> ${errors.length}\n\n` +
    `Next check: 6 hours`
  );

  return { jobsFound: jobs.length, proposalsSent, errors };
}

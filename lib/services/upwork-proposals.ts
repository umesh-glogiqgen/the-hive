/**
 * upwork-proposals.ts
 * Finds real Upwork jobs via Camofox → AI generates personalized proposal
 * → Kevin gets Telegram alert with job link + ready-to-paste proposal.
 *
 * Since Camofox can browse but NOT fill forms, Kevin just:
 *   1. Gets Telegram: "New $500 Upwork job! React + Next.js"
 *   2. Opens the job link
 *   3. Pastes the proposal (pre-written by Forge AI)
 *   4. Clicks Submit → done in 30 seconds
 *
 * Skills: Next.js, React, Flutter, Kubernetes, Node.js, TypeScript,
 *         React Native, MongoDB, GraphQL, PostgreSQL, SaaS, Mobile Apps
 */

import { callAI } from "./ai-service";
import { createSignal } from "./signal-service";
import { browseWebsite, isCamofoxRunning } from "./camofox-search";
import { supabaseAdmin } from "@/lib/supabase/server";

// ── Skill categories to search ────────────────────────────────────────────────
const UPWORK_SEARCHES = [
  { query: "next.js react full stack developer",     label: "Next.js / React Full Stack" },
  { query: "react.js frontend developer nextjs",     label: "React Frontend" },
  { query: "flutter mobile app developer",           label: "Flutter Mobile" },
  { query: "react native mobile app",                label: "React Native Mobile" },
  { query: "node.js typescript backend api",         label: "Node.js Backend" },
  { query: "kubernetes devops docker aws",           label: "Kubernetes / DevOps" },
  { query: "next.js supabase saas app",              label: "Next.js SaaS" },
  { query: "full stack developer typescript postgresql", label: "Full Stack TypeScript" },
];

const FREELANCER_SEARCHES = [
  "https://www.freelancer.com/jobs/react-next-js/?languages=en",
  "https://www.freelancer.com/jobs/flutter-mobile/?languages=en",
  "https://www.freelancer.com/jobs/node-js/?languages=en",
  "https://www.freelancer.com/jobs/typescript/?languages=en",
  "https://www.freelancer.com/jobs/react-native/?languages=en",
  "https://www.freelancer.com/jobs/kubernetes/?languages=en",
  "https://www.freelancer.com/jobs/full-stack-development/?languages=en",
  "https://www.freelancer.com/jobs/graphql/?languages=en",
];

const PPH_SEARCHES = [
  "https://www.peopleperhour.com/freelance-jobs/technology-programming/web-development",
  "https://www.peopleperhour.com/freelance-jobs/technology-programming/mobile-development",
  "https://www.peopleperhour.com/freelance-jobs/technology-programming/javascript",
  "https://www.peopleperhour.com/freelance-jobs/technology-programming/react",
  "https://www.peopleperhour.com/freelance-jobs/technology-programming/node-js",
];

const FIVERR_SEARCHES = [
  "https://www.fiverr.com/search/gigs?query=nextjs+react+developer&source=top-bar",
  "https://www.fiverr.com/search/gigs?query=flutter+mobile+app&source=top-bar",
  "https://www.fiverr.com/search/gigs?query=react+native+app&source=top-bar",
  "https://www.fiverr.com/search/gigs?query=nodejs+typescript+backend&source=top-bar",
  "https://www.fiverr.com/search/gigs?query=full+stack+web+developer&source=top-bar",
  "https://www.fiverr.com/search/gigs?query=saas+app+development&source=top-bar",
];

const GURU_SEARCHES = [
  "https://www.guru.com/d/jobs/q/nextjs-react/",
  "https://www.guru.com/d/jobs/q/flutter-mobile/",
  "https://www.guru.com/d/jobs/q/react-native/",
  "https://www.guru.com/d/jobs/q/nodejs-typescript/",
  "https://www.guru.com/d/jobs/q/full-stack-developer/",
  "https://www.guru.com/d/jobs/q/kubernetes-docker/",
];

const TOPTAL_SEARCHES = [
  "https://www.toptal.com/developers/react",
  "https://www.toptal.com/developers/flutter",
  "https://www.toptal.com/developers/nodejs",
];

// ── Extract jobs from page snapshot ──────────────────────────────────────────

interface JobListing {
  title: string;
  description: string;
  budget: string;
  skills: string[];
  clientRating?: string;
  jobUrl: string;
  platform: string;
}

async function extractJobsFromSnapshot(snapshot: string, platform: string, baseUrl: string): Promise<JobListing[]> {
  const result = await callAI(
    [
      {
        role: "system",
        content: `Extract freelance job listings from this page snapshot. Return ONLY a JSON array.
Each job must have:
{
  "title": "job title",
  "description": "job description (first 200 chars)",
  "budget": "$X fixed or $X/hr",
  "skills": ["React", "Next.js", etc],
  "clientRating": "4.9 stars" or "",
  "jobUrl": "full URL to the job if visible, else empty string"
}

Only include jobs matching: Next.js, React, Flutter, React Native, Node.js, TypeScript, Kubernetes, Docker, PostgreSQL, MongoDB, GraphQL, SaaS, Mobile development.

Return [] if no matching jobs found. Max 5 jobs.`,
      },
      {
        role: "user",
        content: `Platform: ${platform}\nPage: ${baseUrl}\n\nSnapshot:\n${snapshot.slice(0, 5000)}`,
      },
    ],
    600,
    0.2
  );

  try {
    const match = result.match(/\[[\s\S]*\]/);
    if (!match) return [];
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((j: Record<string, unknown>) => j.title && j.description)
      .map((j: Record<string, unknown>) => ({
        title:        String(j.title || ""),
        description:  String(j.description || "").slice(0, 300),
        budget:       String(j.budget || "Budget not listed"),
        skills:       Array.isArray(j.skills) ? j.skills.map(String) : [],
        clientRating: String(j.clientRating || ""),
        jobUrl:       String(j.jobUrl || baseUrl),
        platform,
      }));
  } catch {
    return [];
  }
}

// ── Generate personalized proposal ───────────────────────────────────────────

async function generateProposal(job: JobListing): Promise<string> {
  const result = await callAI(
    [
      {
        role: "system",
        content: `You are Forge, a senior full-stack developer writing a freelance proposal.
Write a SHORT, personalized proposal (150-200 words max) for this Upwork/freelance job.

Your background:
- 5+ years building Next.js, React, Node.js applications
- Expert in: TypeScript, Supabase/PostgreSQL, GraphQL, REST APIs
- Mobile: Flutter and React Native
- DevOps: Kubernetes, Docker, AWS, Vercel, Cloudflare
- Built 50+ production SaaS apps and websites
- Fast delivery, clean code, available now

Rules:
- Address their SPECIFIC need in the first line
- Mention 1-2 relevant past projects (can be fictional but realistic)
- Short and confident — no fluff
- End with: "Available to start immediately. Happy to discuss your requirements."
- Do NOT use generic openers like "Hello" or "I am interested"`,
      },
      {
        role: "user",
        content: `Write a proposal for this job:

Title: ${job.title}
Description: ${job.description}
Budget: ${job.budget}
Skills needed: ${job.skills.join(", ")}
Platform: ${job.platform}`,
      },
    ],
    400,
    0.7
  );
  return result.trim();
}

// ── Send Telegram alert to Kevin ──────────────────────────────────────────────

async function alertKevin(job: JobListing, proposal: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat  = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;

  const skillBadges = job.skills.slice(0, 4).join(" • ");
  const text = [
    `🎯 *New Freelance Job — Ready to Apply!*`,
    ``,
    `*${job.title}*`,
    `💰 *Budget:* ${job.budget}`,
    `🛠 *Skills:* ${skillBadges || "Full-stack"}`,
    `🏢 *Platform:* ${job.platform}`,
    job.clientRating ? `⭐ *Client rating:* ${job.clientRating}` : "",
    ``,
    `📝 *Forge's Proposal (ready to paste):*`,
    `\`\`\``,
    proposal.slice(0, 800),
    `\`\`\``,
    ``,
    `🔗 *Apply here:* ${job.jobUrl || "Search on " + job.platform}`,
    ``,
    `⚡ Just open the link, paste the proposal, click Submit!`,
  ].filter(Boolean).join("\n");

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: "Markdown" }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { /* best effort */ }
}

// ── Save proposal to DB ───────────────────────────────────────────────────────

async function saveProposal(job: JobListing, proposal: string): Promise<void> {
  try {
    await supabaseAdmin.from("freelance_jobs").insert({
      title:       job.title,
      description: job.description,
      budget:      job.budget,
      skills:      job.skills.join(", "),
      platform:    job.platform,
      job_url:     job.jobUrl,
      proposal,
      status:      "proposal_ready",
      score:       80,
    });
  } catch {
    // Table might not have all columns yet — log and continue
    console.log("[upwork-proposals] Could not save to DB:", job.title);
  }
}

// ── Main: search all platforms + generate proposals ───────────────────────────

export async function findJobsAndGenerateProposals(): Promise<{
  jobsFound: number;
  proposalsGenerated: number;
  platforms: string[];
}> {
  const camofoxRunning = await isCamofoxRunning();

  if (!camofoxRunning) {
    await createSignal("forge", "completed", "Camofox not running — skipping job search. Start camofox to enable Upwork/Freelancer search.");
    return { jobsFound: 0, proposalsGenerated: 0, platforms: [] };
  }

  await createSignal("forge", "started", "Searching Upwork, Freelancer, PeoplePerHour, Fiverr, Guru, Toptal for freelance gigs via Camofox...");

  const allJobs: JobListing[] = [];
  const platformsSearched: string[] = [];

  // ── Search Upwork ────────────────────────────────────────────────────────
  for (const { query, label } of UPWORK_SEARCHES) {
    try {
      const url = `https://www.upwork.com/nx/jobs/search/?q=${encodeURIComponent(query)}&sort=recency`;
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "Upwork", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("Upwork")) platformsSearched.push("Upwork");
        console.log(`[upwork-proposals] Upwork "${label}": ${jobs.length} jobs`);
      }
      await new Promise(r => setTimeout(r, 2000)); // polite delay
    } catch (e) {
      console.log(`[upwork-proposals] Upwork search failed: ${e}`);
    }
  }

  // ── Search Freelancer.com ────────────────────────────────────────────────
  for (const url of FREELANCER_SEARCHES) {
    try {
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "Freelancer", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("Freelancer")) platformsSearched.push("Freelancer");
      }
    } catch { /* best effort */ }
  }

  // ── Search PeoplePerHour ─────────────────────────────────────────────────
  for (const url of PPH_SEARCHES) {
    try {
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "PeoplePerHour", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("PeoplePerHour")) platformsSearched.push("PeoplePerHour");
      }
    } catch { /* best effort */ }
  }

  // ── Search Fiverr ────────────────────────────────────────────────────────
  for (const url of FIVERR_SEARCHES) {
    try {
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "Fiverr", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("Fiverr")) platformsSearched.push("Fiverr");
      }
      await new Promise(r => setTimeout(r, 1500));
    } catch { /* best effort */ }
  }

  // ── Search Guru ──────────────────────────────────────────────────────────
  for (const url of GURU_SEARCHES) {
    try {
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "Guru", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("Guru")) platformsSearched.push("Guru");
      }
      await new Promise(r => setTimeout(r, 1500));
    } catch { /* best effort */ }
  }

  // ── Search Toptal ────────────────────────────────────────────────────────
  for (const url of TOPTAL_SEARCHES) {
    try {
      const snapshot = await browseWebsite(url);
      const jobs = await extractJobsFromSnapshot(snapshot, "Toptal", url);
      if (jobs.length > 0) {
        allJobs.push(...jobs);
        if (!platformsSearched.includes("Toptal")) platformsSearched.push("Toptal");
      }
    } catch { /* best effort */ }
  }

  if (allJobs.length === 0) {
    await createSignal("forge", "completed", "No matching jobs found this run. Will retry next cycle.");
    return { jobsFound: 0, proposalsGenerated: 0, platforms: platformsSearched };
  }

  await createSignal("forge", "working", `Found ${allJobs.length} jobs across ${platformsSearched.join(", ")}. Generating proposals...`);

  // ── Generate proposals for top jobs ─────────────────────────────────────
  let proposalsGenerated = 0;
  // Take top 5 jobs (sorted by budget presence)
  const topJobs = allJobs
    .sort((a, b) => (b.budget.includes("$") ? 1 : 0) - (a.budget.includes("$") ? 1 : 0))
    .slice(0, 5);

  for (const job of topJobs) {
    try {
      const proposal = await generateProposal(job);
      await saveProposal(job, proposal);
      await alertKevin(job, proposal);
      proposalsGenerated++;
      await new Promise(r => setTimeout(r, 1500)); // avoid rate limits
    } catch (e) {
      console.log(`[upwork-proposals] Proposal failed for "${job.title}":`, e);
    }
  }

  await createSignal(
    "forge",
    "completed",
    `Job hunt complete — found ${allJobs.length} jobs, generated ${proposalsGenerated} proposals. Check Telegram to apply!`,
    { jobs_found: allJobs.length, proposals: proposalsGenerated, platforms: platformsSearched }
  );

  return {
    jobsFound: allJobs.length,
    proposalsGenerated,
    platforms: platformsSearched,
  };
}

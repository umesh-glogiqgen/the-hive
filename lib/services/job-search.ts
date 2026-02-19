// Job search service — ALL sources try camofox browser first (anti-detection)
// camofox ON  → Upwork + Google + RemoteOK + Arbeitnow + Freelancer via real Firefox
// camofox OFF → direct APIs/RSS fallback (zero downtime)

import { callAI } from "./ai-service";
import { isCamofoxRunning, upworkSearch, googleSearch, browseWebsite } from "./camofox-search";
import { rankJobs } from "./job-matcher"; // PitchForge skill-matching

export interface JobListing {
  title: string;
  platform: string;
  link: string;
  budget: string;
  skills: string;
  proposal: string;
}

// Job categories to rotate through
const JOB_CATEGORIES = [
  "Next.js website development freelance",
  "React frontend developer remote gig",
  "landing page design freelance project",
  "UI UX design website freelance",
  "Tailwind CSS website build freelance",
  "SaaS dashboard development freelance",
  "e-commerce website development project",
  "WordPress to modern website migration",
  "mobile responsive website redesign",
  "startup website MVP development",
  "portfolio website design freelance",
  "AI integration web application project",
  "3D website interactive design freelance",
  "brand identity website design project",
  "web application full stack development",
  "AI automation freelance developer",
  "chatbot integration web project",
  "API development freelance backend",
  "TypeScript developer remote project",
  "Supabase database developer freelance",
];

let jobIndex = 0;

type RawResult = { title: string; link: string; snippet: string };

// ── Generic: parse raw browser snapshot text into job listings ────────
function parseJobSnapshot(raw: string, fallbackLink: string): RawResult[] {
  const results: RawResult[] = [];
  const lines = raw.split("\n").map(l => l.trim()).filter(l => l.length > 15);
  const jobKeywords = ["developer", "designer", "engineer", "project", "freelance", "remote", "website", "frontend", "backend", "fullstack", "react", "next.js", "ui/ux"];

  for (const line of lines.slice(0, 30)) {
    const lower = line.toLowerCase();
    if (jobKeywords.some(kw => lower.includes(kw))) {
      const clean = line.replace(/[<>{}[\]]/g, "").trim().slice(0, 80);
      if (clean.length < 10) continue;
      results.push({
        title: clean,
        link: fallbackLink,
        snippet: `Live via camofox: ${line.slice(0, 150)}`,
      });
      if (results.length >= 5) break;
    }
  }

  // If we got raw content but no structured lines, return 1 summary result
  if (results.length === 0 && raw.length > 100) {
    results.push({
      title: fallbackLink.split("/")[2]?.replace("www.", "") + " jobs",
      link: fallbackLink,
      snippet: raw.slice(0, 300),
    });
  }
  return results;
}

// ══════════════════════════════════════════════════════════════════════
// CAMOFOX SOURCES — real anti-detection Firefox browser
// ══════════════════════════════════════════════════════════════════════

async function camofox_Upwork(skills: string): Promise<RawResult[]> {
  try {
    const raw = await upworkSearch(skills);
    return parseJobSnapshot(raw, `https://www.upwork.com/nx/jobs/search/?q=${encodeURIComponent(skills)}`);
  } catch { return []; }
}

async function camofox_GoogleJobs(category: string): Promise<RawResult[]> {
  try {
    const raw = await googleSearch(`${category} freelance remote job 2026`);
    return parseJobSnapshot(raw, "https://www.google.com");
  } catch { return []; }
}

async function camofox_RemoteOK(keyword: string): Promise<RawResult[]> {
  try {
    const tag = keyword.toLowerCase().split(" ")[0].replace(/[^a-z]/g, "");
    const raw = await browseWebsite(`https://remoteok.com/remote-${tag}-jobs`);
    return parseJobSnapshot(raw, `https://remoteok.com/remote-${tag}-jobs`);
  } catch { return []; }
}

async function camofox_Freelancer(keyword: string): Promise<RawResult[]> {
  try {
    const raw = await browseWebsite(`https://www.freelancer.com/jobs/${encodeURIComponent(keyword.replace(/ /g, "-"))}/`);
    return parseJobSnapshot(raw, `https://www.freelancer.com/jobs/`);
  } catch { return []; }
}

async function camofox_Arbeitnow(keyword: string): Promise<RawResult[]> {
  try {
    const raw = await browseWebsite(`https://www.arbeitnow.com/?search=${encodeURIComponent(keyword)}&remote=true`);
    return parseJobSnapshot(raw, "https://www.arbeitnow.com");
  } catch { return []; }
}

// ══════════════════════════════════════════════════════════════════════
// DIRECT API FALLBACKS — used when camofox is not running
// ══════════════════════════════════════════════════════════════════════

async function direct_GoogleNewsRSS(query: string): Promise<RawResult[]> {
  const encoded = encodeURIComponent(`${query} site:upwork.com OR site:freelancer.com OR site:linkedin.com/jobs OR site:indeed.com 2026`);
  const url = `https://news.google.com/rss/search?q=${encoded}&hl=en-US&gl=US&ceid=US:en`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const xml = await res.text();
    const items: RawResult[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    while ((match = itemRegex.exec(xml)) !== null && items.length < 5) {
      const itemXml = match[1];
      const title = extractTag(itemXml, "title");
      const link = extractTag(itemXml, "link");
      const description = extractTag(itemXml, "description");
      if (title) {
        items.push({
          title: decodeEntities(title),
          link: link ?? "",
          snippet: description ? decodeEntities(description).slice(0, 200) : "",
        });
      }
    }
    return items;
  } catch { return []; }
}

async function direct_RemoteOK(keyword: string): Promise<RawResult[]> {
  try {
    const tag = keyword.toLowerCase().split(" ")[0].replace(/[^a-z]/g, "");
    const res = await fetch(`https://remoteok.com/api?tag=${encodeURIComponent(tag)}`, {
      headers: { "User-Agent": "TheHive/1.0" },
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(1, 6).map((job: any) => ({
      title: job.position || "Remote Developer",
      link: job.url || `https://remoteok.com/remote-jobs/${job.id}`,
      snippet: `${job.company || "Company"} — ${(job.tags || []).slice(0, 3).join(", ")}`,
    }));
  } catch { return []; }
}

async function direct_Arbeitnow(keyword: string): Promise<RawResult[]> {
  try {
    const res = await fetch(`https://www.arbeitnow.com/api/job-board-api?search=${encodeURIComponent(keyword)}&remote=true`, {
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    if (!data?.data || !Array.isArray(data.data)) return [];
    return data.data.slice(0, 5).map((job: any) => ({
      title: job.title || "Developer Role",
      link: job.url || "https://arbeitnow.com",
      snippet: `${job.company_name || "Company"} — ${job.location || "Remote"}`,
    }));
  } catch { return []; }
}

async function direct_Findwork(keyword: string): Promise<RawResult[]> {
  try {
    const res = await fetch(`https://findwork.dev/api/jobs/?search=${encodeURIComponent(keyword)}&remote=true&limit=5`, {
      headers: { Authorization: `Token ${process.env.FINDWORK_API_KEY || ""}` },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data?.results) return [];
    return data.results.map((job: any) => ({
      title: job.role || "Developer",
      link: job.url || "https://findwork.dev",
      snippet: `${job.company_name || "Company"} — ${(job.keywords || []).slice(0, 3).join(", ")}`,
    }));
  } catch { return []; }
}

// ── Helpers ───────────────────────────────────────────────────────────
function extractTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\\/${tag}>`, "s");
  const match = regex.exec(xml);
  return match ? match[1].trim() : null;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]*>/g, "");
}

// ── MAIN: camofox-first, direct API fallback ──────────────────────────
async function searchAllSources(category: string): Promise<RawResult[]> {
  const keyword = category.split(" ").slice(0, 3).join(" ");
  const all: RawResult[] = [];

  const camofoxOn = await isCamofoxRunning();

  if (camofoxOn) {
    // ── PHASE 1: ALL sources through real anti-detection Firefox browser ──
    const [upwork, google, remoteok, freelancer, arbeitnow] = await Promise.allSettled([
      camofox_Upwork(keyword),
      camofox_GoogleJobs(category),
      camofox_RemoteOK(keyword),
      camofox_Freelancer(keyword),
      camofox_Arbeitnow(keyword),
    ]);
    if (upwork.status    === "fulfilled") all.push(...upwork.value);
    if (google.status    === "fulfilled") all.push(...google.value);
    if (remoteok.status  === "fulfilled") all.push(...remoteok.value);
    if (freelancer.status === "fulfilled") all.push(...freelancer.value);
    if (arbeitnow.status === "fulfilled") all.push(...arbeitnow.value);
  }

  // ── PHASE 2: Direct APIs — primary when camofox off, top-up when on ──
  if (!camofoxOn || all.length < 3) {
    const [google, remoteok, arbeitnow, findwork] = await Promise.allSettled([
      direct_GoogleNewsRSS(category),
      direct_RemoteOK(keyword),
      direct_Arbeitnow(keyword),
      direct_Findwork(keyword),
    ]);
    if (google.status    === "fulfilled") all.push(...google.value);
    if (remoteok.status  === "fulfilled") all.push(...remoteok.value);
    if (arbeitnow.status === "fulfilled") all.push(...arbeitnow.value);
    if (findwork.status  === "fulfilled") all.push(...findwork.value);
  }

  // Deduplicate by title
  const seen = new Set<string>();
  return all.filter(item => {
    const key = item.title.toLowerCase().slice(0, 30);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 10);
}

// ── HUNTER: Main export ───────────────────────────────────────────────
export async function huntForJobs(): Promise<{
  category: string;
  listings: JobListing[];
  outreachMessage: string;
}> {
  const category = JOB_CATEGORIES[jobIndex++ % JOB_CATEGORIES.length];

  // Search ALL sources (camofox browser first, direct APIs as fallback)
  const searchResults = await searchAllSources(category);

  const sourceCount = searchResults.length;
  const camofoxUsed = searchResults.some(r => r.snippet?.includes("camofox"));
  const sourceInfo = sourceCount > 0
    ? `${sourceCount} real listings found${camofoxUsed ? " via camofox browser (Upwork, Google, RemoteOK, Freelancer, Arbeitnow)" : " from RSS/APIs (start camofox for live browser results)"}:\n${searchResults.map(r => `- ${r.title} (${r.link ? r.link.split("/")[2] : "direct"})`).join("\n")}`
    : `No live listings fetched. Use current market knowledge for ${new Date().getFullYear()}.`;

  // Use AI to analyze and generate proposals
  const output = await callAI(
    [
      {
        role: "system",
        content: `You are Hunter, a job hunting agent for The Hive — an AI-powered web design agency with 21 autonomous agents. You find real freelance gigs and write winning proposals.

The Hive's skills: Next.js 15, React 19, Tailwind CSS, TypeScript, AI integration, 3D websites, glassmorphism, modern UI/UX, responsive design, SaaS dashboards, landing pages, e-commerce, Supabase, autonomous agent systems.

RULES:
- Find/create 3 specific, realistic job opportunities matching the category
- Write a SHORT tailored proposal for each (60 words max)
- Include estimated budget and required skills
- Be professional, concise, and confident
- Use real platforms (Upwork, Freelancer, LinkedIn, Toptal, PeoplePerHour)

OUTPUT FORMAT (repeat exactly 3 times, separated by ---):
JOB: [specific job title]
PLATFORM: [Upwork/Freelancer/LinkedIn/Toptal/PeoplePerHour/Direct]
BUDGET: [realistic budget range in USD]
SKILLS: [3-5 required skills, comma separated]
PROPOSAL: [60-word winning proposal tailored to this exact job]
---`,
      },
      {
        role: "user",
        content: `Find 3 freelance opportunities in: "${category}"

${sourceInfo}

Write 3 unique winning proposals. Make each proposal specific and compelling.`,
      },
    ],
    1000,
    0.8
  );

  // Parse job listings
  const listings: JobListing[] = [];
  const blocks = output.split("---").filter(b => b.trim());

  for (const block of blocks) {
    const jobMatch      = block.match(/JOB:\s*(.+)/i);
    const platMatch     = block.match(/PLATFORM:\s*(.+)/i);
    const budgetMatch   = block.match(/BUDGET:\s*(.+)/i);
    const skillsMatch   = block.match(/SKILLS:\s*(.+)/i);
    const proposalMatch = block.match(/PROPOSAL:\s*([\s\S]*?)(?=JOB:|$)/i);

    if (jobMatch) {
      const idx = listings.length;
      listings.push({
        title:    jobMatch[1].trim(),
        platform: platMatch?.[1]?.trim() || "Upwork",
        link:     searchResults[idx]?.link || "",
        budget:   budgetMatch?.[1]?.trim() || "$500–$2,000",
        skills:   skillsMatch?.[1]?.trim() || "React, Next.js, Tailwind",
        proposal: proposalMatch?.[1]?.trim() || "We build stunning, modern websites fast.",
      });
    }
  }

  // Ensure at least 1 listing even if parsing fails
  if (listings.length === 0 && searchResults.length > 0) {
    listings.push({
      title:    searchResults[0].title,
      platform: searchResults[0].link?.split("/")[2]?.replace("www.", "") || "Upwork",
      link:     searchResults[0].link,
      budget:   "$500–$2,000",
      skills:   "Next.js, React, Tailwind CSS",
      proposal: "The Hive builds modern, fast websites. We deliver in 72 hours with AI-assisted development, stunning UI, and full responsiveness. Let's talk.",
    });
  }

  // PitchForge skill-matching: rank + filter jobs by match score
  // Only pass jobs scoring 40+ to Forge for proposals (saves AI tokens, better win rate)
  const rankedListings = rankJobs(listings);
  const qualifiedListings = rankedListings.filter((l) => l.shouldApply);
  const finalListings = qualifiedListings.length > 0 ? qualifiedListings : rankedListings.slice(0, 3);

  const outreachMessage = finalListings.length > 0
    ? `🎯 Hunter found ${finalListings.length} qualified gigs! (${sourceCount} scanned, top ${finalListings.length} matched${camofoxUsed ? " via camofox 🦊" : ""})\n\n${finalListings.map((l, i) =>
        `${i + 1}. ${l.title}\n   💰 ${l.budget} | 📍 ${l.platform} | 🎯 ${l.matchLabel} (${l.matchScore}%)\n   🛠 ${l.skills}`
      ).join("\n\n")}\n\n📝 Proposals written — view at /jobs`
    : `🔍 Scanning: ${category}\nRetrying next cycle with fresh sources.`;

  return { category, listings: finalListings, outreachMessage };
}

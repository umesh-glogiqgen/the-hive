/**
 * Prospect Service — finds FREELANCE CLIENTS worldwide (not job listings)
 * Searches Reddit, Twitter, Google, ProductHunt, LinkedIn, AngelList for
 * businesses/startups that NEED web development, React, AI integration, etc.
 *
 * This is OUTBOUND client acquisition, not job hunting.
 * Hunter uses this to fill the prospects pipeline → Forge sends cold emails.
 */

import { supabaseAdmin as supabase } from "@/lib/supabase/server";
import { callAI } from "./ai-service";
import { createSignal } from "./signal-service";
import {
  googleSearch,
  redditSearch,
  twitterSearch,
  isCamofoxRunning,
  browseWebsite,
  extractEmailFromWebsite,
} from "./camofox-search";
import { sendIntroductionEmail } from "./outreach-service";
import { validateEmail, isBusinessEmail, fetchGraphQLJobs, fetchDevITJobs } from "./free-apis-service";

export interface Prospect {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  website: string;
  platform: string;
  source_url: string;
  need: string;
  budget: string;
  industry: string;
  location: string;
  score: number;
  status: string;
  notes: string;
  found_by: string;
  created_at: string;
  last_contact_at: string | null;
  updated_at: string;
}

export interface NewProspect {
  company_name: string;
  contact_name?: string;
  email?: string;
  website?: string;
  platform: string;
  source_url?: string;
  need: string;
  budget?: string;
  industry?: string;
  location?: string;
  score?: number;
  notes?: string;
  found_by?: string;
}

// ── Full-stack skills we offer ────────────────────────────────────────────────
export const OUR_SKILLS = [
  "Next.js", "React", "Node.js", "TypeScript", "Flutter", "React Native",
  "Kubernetes", "Docker", "PostgreSQL", "MongoDB", "GraphQL", "REST API",
  "Tailwind CSS", "Supabase", "Firebase", "Vercel", "AWS", "Python",
  "Full-stack web development", "Mobile app development", "SaaS", "E-commerce",
];

// ── AI parse raw search results into structured prospects ─────────────────────
const PARSE_PROMPT = `You are a freelance client acquisition specialist. Parse this search result and extract potential clients who need web development services.

Our skills: Next.js, React, Node.js, TypeScript, Flutter, React Native, Kubernetes, Docker, PostgreSQL, MongoDB, GraphQL, Full-stack web development, Mobile apps, SaaS, E-commerce.

For each prospect found, output a JSON array (ONLY JSON, no markdown):
[
  {
    "company_name": "Company or person name",
    "contact_name": "Person name if mentioned",
    "email": "email if visible",
    "website": "URL if mentioned",
    "need": "What they need exactly (be specific: Next.js app, Flutter app, etc.)",
    "budget": "Budget if mentioned",
    "industry": "Their industry/niche",
    "location": "Country/city if mentioned",
    "source_url": "Direct link to the post/listing",
    "score": 0-100 (how likely they'll hire a developer, 100=actively looking)
  }
]

Only include people/companies that ACTUALLY need web/mobile development. Skip if they already have a developer. Max 5 prospects per search.

If no good prospects found, return: []`;

async function parsePossibleProspects(
  rawContent: string,
  platform: string
): Promise<NewProspect[]> {
  try {
    const result = await callAI(
      [
        { role: "system", content: PARSE_PROMPT },
        { role: "user", content: `Platform: ${platform}\n\nSearch Results:\n${rawContent.slice(0, 4000)}` },
      ],
      600,
      0.3
    );

    // Extract JSON array from response
    const match = result.match(/\[[\s\S]*\]/);
    if (!match) return [];

    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((p: Record<string, unknown>) => p.company_name && p.need)
      .map((p: Record<string, unknown>) => ({
        company_name: String(p.company_name || ""),
        contact_name: String(p.contact_name || ""),
        email:        String(p.email || ""),
        website:      String(p.website || ""),
        need:         String(p.need || ""),
        budget:       String(p.budget || ""),
        industry:     String(p.industry || ""),
        location:     String(p.location || ""),
        source_url:   String(p.source_url || ""),
        score:        Number(p.score) || 50,
        platform,
        found_by:     "hunter",
      }));
  } catch {
    return [];
  }
}

// ── Save a prospect to DB ─────────────────────────────────────────────────────
export async function saveProspect(data: NewProspect): Promise<Prospect | null> {
  try {
    // Avoid duplicates by company_name + platform
    const { data: existing } = await supabase
      .from("prospects")
      .select("id")
      .eq("company_name", data.company_name)
      .eq("platform", data.platform)
      .limit(1)
      .maybeSingle();

    if (existing?.id) return null; // already found

    const { data: row, error } = await supabase
      .from("prospects")
      .insert({
        company_name: data.company_name,
        contact_name: data.contact_name || "",
        email:        data.email || "",
        website:      data.website || "",
        platform:     data.platform,
        source_url:   data.source_url || "",
        need:         data.need,
        budget:       data.budget || "",
        industry:     data.industry || "",
        location:     data.location || "",
        score:        data.score || 0,
        notes:        data.notes || "",
        found_by:     data.found_by || "hunter",
        status:       "found",
      })
      .select()
      .single();

    if (error) {
      console.error("[prospect-service] save error:", error.message);
      return null;
    }
    return row as Prospect;
  } catch (err) {
    console.error("[prospect-service] save exception:", err);
    return null;
  }
}

// ── Get all prospects ─────────────────────────────────────────────────────────
export async function getProspects(limit = 100): Promise<Prospect[]> {
  try {
    const { data, error } = await supabase
      .from("prospects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) return [];
    return (data || []) as Prospect[];
  } catch { return []; }
}

// ── Get prospect pipeline stats ───────────────────────────────────────────────
export async function getProspectStats(): Promise<{
  found: number;
  emailed: number;
  replied: number;
  won: number;
  revenue: number;
}> {
  try {
    const { data, error } = await supabase
      .from("prospects")
      .select("status");

    if (error || !data) return { found: 0, emailed: 0, replied: 0, won: 0, revenue: 0 };

    return {
      found:   data.length,
      emailed: data.filter(r => ["emailed", "replied", "call_booked", "proposal_sent", "won"].includes(r.status)).length,
      replied: data.filter(r => ["replied", "call_booked", "proposal_sent", "won"].includes(r.status)).length,
      won:     data.filter(r => r.status === "won").length,
      revenue: 0, // tracked separately via won deals
    };
  } catch { return { found: 0, emailed: 0, replied: 0, won: 0, revenue: 0 }; }
}

// ── Update prospect status ────────────────────────────────────────────────────
export async function updateProspectStatus(
  id: string,
  status: string,
  notes?: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("prospects")
      .update({
        status,
        ...(notes ? { notes } : {}),
        last_contact_at: ["emailed", "replied", "call_booked"].includes(status) ? new Date().toISOString() : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    return !error;
  } catch { return false; }
}

// ── Platform searches ─────────────────────────────────────────────────────────

/** Reddit — r/forhire, r/entrepreneur, r/startups, r/webdev */
async function searchReddit(): Promise<NewProspect[]> {
  const searches: { sub: string; query: string }[] = [
    { sub: "forhire",        query: "need developer website" },
    { sub: "forhire",        query: "need react nextjs developer" },
    { sub: "forhire",        query: "need flutter mobile app" },
    { sub: "forhire",        query: "need full stack developer" },
    { sub: "forhire",        query: "need node.js typescript developer" },
    { sub: "forhire",        query: "need kubernetes devops engineer" },
    { sub: "entrepreneur",   query: "hiring developer freelance" },
    { sub: "startups",       query: "looking for web developer" },
    { sub: "webdev",         query: "looking to hire developer" },
    { sub: "reactjs",        query: "hire developer project" },
  ];

  const prospects: NewProspect[] = [];
  for (const { sub, query } of searches) {
    try {
      const content = await redditSearch(sub, query);
      const found = await parsePossibleProspects(content, "Reddit");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 800));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Twitter/X — all skill searches */
async function searchTwitter(): Promise<NewProspect[]> {
  const queries = [
    "need a React Next.js developer freelance",
    "looking for Flutter mobile developer",
    "need full stack developer hire",
    "building startup need web developer",
    "need Kubernetes DevOps engineer",
    "hire React developer project",
    "need Node.js backend developer",
    "looking for TypeScript developer freelance",
    "need mobile app developer Flutter",
    "hire SaaS developer Next.js",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const content = await twitterSearch(q);
      const found = await parsePossibleProspects(content, "Twitter");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 600));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Google — all skill + location combinations */
async function searchGoogle(): Promise<NewProspect[]> {
  const queries = [
    "startup hiring freelance Next.js React developer 2026",
    "small business need custom website Next.js developer",
    "company need Flutter mobile app developer freelance",
    "startup need full stack developer TypeScript Node.js",
    "ecommerce need React developer custom store",
    "saas company need React frontend developer freelance",
    "startup need Kubernetes DevOps engineer freelance",
    "business need React Native mobile app developer",
    "company need GraphQL API developer freelance",
    "startup need Supabase Next.js developer freelance",
    "need website developer India startup hire",
    "hire flutter developer startup mobile app",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const content = await googleSearch(q);
      const found = await parsePossibleProspects(content, "Google");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1000));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** ProductHunt — recent launches needing dev work */
async function searchProductHunt(): Promise<NewProspect[]> {
  const urls = [
    "https://www.producthunt.com/",
    "https://www.producthunt.com/topics/developer-tools",
    "https://www.producthunt.com/topics/saas",
  ];
  const prospects: NewProspect[] = [];
  for (const url of urls) {
    try {
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "ProductHunt");
      prospects.push(...found);
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Upwork — all skill categories */
async function searchUpwork(): Promise<NewProspect[]> {
  const skillQueries = [
    "next.js react full stack developer",
    "flutter mobile app developer",
    "react node.js developer",
    "typescript nextjs web app",
    "kubernetes devops engineer",
    "react native mobile developer",
    "node.js backend api developer",
    "graphql postgresql developer",
    "supabase next.js developer",
    "full stack saas developer",
  ];

  const prospects: NewProspect[] = [];
  for (const skill of skillQueries) {
    try {
      const url = `https://www.upwork.com/nx/jobs/search/?q=${encodeURIComponent(skill)}&sort=recency&job_type=hourly,fixed`;
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "Upwork");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1500));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Freelancer.com — all skill categories */
async function searchFreelancer(): Promise<NewProspect[]> {
  const urls = [
    "https://www.freelancer.com/jobs/react-next-js/?languages=en",
    "https://www.freelancer.com/jobs/flutter-mobile/?languages=en",
    "https://www.freelancer.com/jobs/node-js/?languages=en",
    "https://www.freelancer.com/jobs/typescript/?languages=en",
    "https://www.freelancer.com/jobs/kubernetes/?languages=en",
    "https://www.freelancer.com/jobs/react-native/?languages=en",
    "https://www.freelancer.com/jobs/graphql/?languages=en",
    "https://www.freelancer.com/jobs/full-stack-development/?languages=en",
  ];

  const prospects: NewProspect[] = [];
  for (const url of urls) {
    try {
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "Freelancer");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1200));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** PeoplePerHour — all categories */
async function searchPeoplePerHour(): Promise<NewProspect[]> {
  const urls = [
    "https://www.peopleperhour.com/freelance-jobs/technology-programming/web-development",
    "https://www.peopleperhour.com/freelance-jobs/technology-programming/mobile-development",
    "https://www.peopleperhour.com/freelance-jobs/technology-programming/javascript",
    "https://www.peopleperhour.com/freelance-jobs/technology-programming/react",
    "https://www.peopleperhour.com/freelance-jobs/technology-programming/node-js",
  ];

  const prospects: NewProspect[] = [];
  for (const url of urls) {
    try {
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "PeoplePerHour");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1000));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Fiverr — buyer requests for all skills */
async function searchFiverr(): Promise<NewProspect[]> {
  const urls = [
    "https://www.fiverr.com/search/gigs?query=next.js+react+developer",
    "https://www.fiverr.com/search/gigs?query=flutter+mobile+app",
    "https://www.fiverr.com/search/gigs?query=full+stack+developer",
    "https://www.fiverr.com/search/gigs?query=node.js+backend+developer",
    "https://www.fiverr.com/search/gigs?query=react+native+developer",
    "https://www.fiverr.com/search/gigs?query=kubernetes+devops",
  ];

  const prospects: NewProspect[] = [];
  for (const url of urls) {
    try {
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "Fiverr");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1000));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** LinkedIn — remote jobs for all skills */
async function searchLinkedIn(): Promise<NewProspect[]> {
  const queries = [
    "next.js react developer freelance remote",
    "flutter developer remote freelance",
    "full stack developer contract remote",
    "node.js typescript developer freelance",
    "react native developer remote contract",
    "kubernetes devops engineer freelance",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&f_WT=2&f_JT=C`;
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "LinkedIn");
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1500));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** IndieHackers + Wellfound — indie founders and startups */
async function searchIndieHackers(): Promise<NewProspect[]> {
  const urls = [
    "https://www.indiehackers.com/jobs",
    "https://wellfound.com/jobs?role=eng&remote=true",
    "https://remoteok.com/remote-react-jobs",
    "https://remoteok.com/remote-nextjs-jobs",
    "https://remoteok.com/remote-flutter-jobs",
  ];
  const prospects: NewProspect[] = [];
  for (const url of urls) {
    try {
      const content = await browseWebsite(url);
      const found = await parsePossibleProspects(content, "IndieHackers");
      prospects.push(...found);
    } catch { /* best effort */ }
  }
  return prospects;
}

// ── Direct free APIs — work on Vercel/GitHub Actions WITHOUT Camofox ─────────

/** Reddit JSON API — r/forhire public posts, no auth, no browser needed */
async function searchRedditDirect(): Promise<NewProspect[]> {
  const searches = [
    { sub: "forhire",      q: "hiring developer" },
    { sub: "forhire",      q: "need react nextjs developer" },
    { sub: "forhire",      q: "need flutter mobile app" },
    { sub: "forhire",      q: "need full stack developer" },
    { sub: "entrepreneur", q: "looking for developer freelance" },
  ];

  const prospects: NewProspect[] = [];
  for (const { sub, q } of searches) {
    try {
      const url = `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(q)}&sort=new&limit=10&restrict_sr=true`;
      const res = await fetch(url, {
        headers: { "User-Agent": "TheHive/1.0 client-acquisition" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) continue;

      const json  = await res.json();
      const posts = (json?.data?.children ?? []) as Array<{ data: Record<string, unknown> }>;
      if (posts.length === 0) continue;

      const content = posts.map(p => {
        const d = p.data;
        return `Title: ${d.title}\nAuthor: u/${d.author}\nURL: https://reddit.com${d.permalink}\nBody: ${String(d.selftext || "").slice(0, 400)}`;
      }).join("\n\n---\n\n");

      const found = await parsePossibleProspects(content, "Reddit");
      found.forEach((f, i) => {
        if (!f.source_url && posts[i]?.data.permalink) {
          f.source_url = `https://reddit.com${posts[i].data.permalink}`;
        }
      });
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 1200)); // respect Reddit rate limits
    } catch { /* best effort */ }
  }
  return prospects;
}

/** HN Algolia API — Hacker News "Who is hiring" posts, public, no auth */
async function searchHackerNewsDirect(): Promise<NewProspect[]> {
  const queries = [
    "hiring fullstack react nextjs",
    "hiring flutter mobile developer",
    "hiring node typescript developer",
    "remote developer contract",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=job&hitsPerPage=10`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
      if (!res.ok) continue;

      const json = await res.json();
      const hits = (json?.hits ?? []) as Array<Record<string, unknown>>;
      if (hits.length === 0) continue;

      const content = hits.map(h => {
        const hnUrl = h.url ? String(h.url) : `https://news.ycombinator.com/item?id=${h.objectID}`;
        return `Company: ${String(h.author || "")}\nTitle: ${String(h.title || "")}\nURL: ${hnUrl}`;
      }).join("\n\n---\n\n");

      const found = await parsePossibleProspects(content, "HackerNews");
      found.forEach((f, i) => {
        if (!f.source_url && hits[i]) {
          f.source_url = String(hits[i].url || `https://news.ycombinator.com/item?id=${hits[i].objectID}`);
        }
      });
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 600));
    } catch { /* best effort */ }
  }
  return prospects;
}

/** RemoteOK API — real remote job listings, public JSON endpoint, no auth */
async function searchRemoteOKDirect(): Promise<NewProspect[]> {
  const tags = ["react", "nextjs", "flutter", "node", "typescript", "fullstack"];
  const prospects: NewProspect[] = [];

  for (const tag of tags) {
    try {
      const res = await fetch(`https://remoteok.io/api?tag=${tag}`, {
        headers: { "User-Agent": "TheHive/1.0 job-aggregator" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) continue;

      const json = await res.json();
      // First element is legal/metadata — skip it
      const jobs = Array.isArray(json) ? (json.slice(1, 8) as Array<Record<string, unknown>>) : [];

      for (const job of jobs) {
        if (!job.company || !job.position) continue;
        const jobTags = Array.isArray(job.tags) ? (job.tags as string[]).join(", ") : "";
        // apply_url is often the ATS link — try to get the real company site
        const remoteOKSite = inferCompanyWebsiteFromATS(String(job.apply_url || ""))
          || guessCompanyWebsite(String(job.company))
          || String(job.company_url || "");
        prospects.push({
          company_name: String(job.company),
          contact_name: "",
          email:        "",   // RemoteOK never exposes emails — will be enriched later
          website:      remoteOKSite,
          platform:     "RemoteOK",
          source_url:   String(job.url || `https://remoteok.io/l/${job.slug}`),
          need:         `${String(job.position)} — ${jobTags}`,
          budget:       String(job.salary || ""),
          industry:     jobTags,
          location:     "Remote",
          score:        80,   // Active listings = highly motivated to hire
          found_by:     "hunter",
        });
      }
      await new Promise(r => setTimeout(r, 600));
    } catch { /* best effort */ }
  }
  return prospects;
}

// ── Email text extraction — handles plain, [at], (at), AT obfuscation ────────
function extractEmailsFromText(text: string): string[] {
  const SKIP = [/noreply/i, /no-reply/i, /example\./i, /@sentry/i, /wixpress/i, /schema\.org/i];
  const results = new Set<string>();

  // 1. Standard emails
  for (const m of text.matchAll(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g)) {
    if (!SKIP.some(p => p.test(m[0]))) results.add(m[0].toLowerCase());
  }

  // 2. Obfuscated: user [at] domain [dot] com, user (at) domain, user AT domain DOT com
  const deobfuscated = text
    .replace(/\s*\[at\]\s*/gi, "@").replace(/\s*\(at\)\s*/gi, "@")
    .replace(/(?<=[a-z0-9])\s+AT\s+(?=[a-z])/g, "@")
    .replace(/\s*\[dot\]\s*/gi, ".").replace(/\s*\(dot\)\s*/gi, ".")
    .replace(/(?<=[a-z0-9])\s+DOT\s+(?=[a-z])/g, ".");
  for (const m of deobfuscated.matchAll(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g)) {
    if (!SKIP.some(p => p.test(m[0]))) results.add(m[0].toLowerCase());
  }

  return [...results];
}

// ── Infer company website from company name (for job board prospects) ─────────
function guessCompanyWebsite(companyName: string): string | null {
  if (!companyName || companyName.length < 2) return null;
  // Clean: lowercase, remove punctuation, collapse whitespace
  const slug = companyName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+(gmbh|llc|inc|ltd|co|corp|technologies|tech|solutions|group|ag|bv|sas|sarl|ug)$/gi, "")
    .trim()
    .replace(/\s+/g, "");
  if (!slug || slug.length < 2) return null;
  return `https://${slug}.com`;
}

// ── Infer real company website from ATS tracker URLs ─────────────────────────
function inferCompanyWebsiteFromATS(url: string): string | null {
  try {
    const u = new URL(url);
    // Lever: jobs.lever.co/companyname/...
    if (u.hostname === "jobs.lever.co") {
      const slug = u.pathname.split("/").filter(Boolean)[0];
      if (slug) return `https://${slug}.com`;
    }
    // Greenhouse: boards.greenhouse.io/companyname/jobs/...
    if (u.hostname === "boards.greenhouse.io") {
      const slug = u.pathname.split("/").filter(Boolean)[0];
      if (slug) return `https://${slug}.com`;
    }
    // Workday: company.wd5.myworkdayjobs.com
    const wdMatch = u.hostname.match(/^([a-z0-9\-]+)\.wd\d+\.myworkdayjobs\.com$/i);
    if (wdMatch) return `https://${wdMatch[1]}.com`;
    // Ashby: app.ashbyhq.com/companyname
    if (u.hostname === "app.ashbyhq.com") {
      const slug = u.pathname.split("/").filter(Boolean)[0];
      if (slug) return `https://${slug}.com`;
    }
    return null;
  } catch { return null; }
}

/** HN "Who is hiring?" monthly thread — companies post directly, often with emails */
async function searchHNHiringThread(): Promise<NewProspect[]> {
  const prospects: NewProspect[] = [];
  try {
    // 1. Find the latest "Ask HN: Who is hiring?" thread via Algolia
    const searchRes = await fetch(
      `https://hn.algolia.com/api/v1/search?query=Ask+HN+Who+is+hiring&tags=story,author_whoishiring&hitsPerPage=1`,
      { signal: AbortSignal.timeout(8_000) }
    );
    if (!searchRes.ok) return prospects;

    const searchData = await searchRes.json();
    const threadId = searchData?.hits?.[0]?.objectID;
    if (!threadId) return prospects;

    // 2. Get the thread item to find top-level comment IDs
    const threadRes = await fetch(
      `https://hacker-news.firebaseio.com/v0/item/${threadId}.json`,
      { signal: AbortSignal.timeout(8_000) }
    );
    if (!threadRes.ok) return prospects;
    const thread = await threadRes.json();
    const commentIds: number[] = (thread.kids || []).slice(0, 60); // top 60 company posts

    // 3. Fetch each comment (company posting) in batches of 10
    const commentTexts: string[] = [];
    const directEmails: Map<string, string> = new Map(); // author → email

    for (let i = 0; i < commentIds.length; i += 10) {
      const batch = commentIds.slice(i, i + 10);
      const batchResults = await Promise.allSettled(
        batch.map(id =>
          fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
            signal: AbortSignal.timeout(5_000),
          }).then(r => r.json())
        )
      );
      for (const r of batchResults) {
        if (r.status === "fulfilled" && r.value?.text) {
          const raw   = String(r.value.text);
          const clean = raw
            .replace(/<[^>]*>/g, " ")
            .replace(/&#x27;/g, "'").replace(/&amp;/g, "&")
            .replace(/&#64;/g, "@").replace(/&#x40;/g, "@") // HTML-encoded @
            .replace(/\s+/g, " ")
            .slice(0, 800);
          const author = String(r.value.by || "");

          // Extract emails — including [at], (at), AT obfuscation patterns
          const emails = extractEmailsFromText(clean);
          if (emails.length > 0 && author) {
            directEmails.set(author, emails[0]);
          }

          commentTexts.push(`Author: ${author}\nEmail: ${emails[0] || "not listed"}\n${clean}\nHN: https://news.ycombinator.com/user?id=${author}`);
        }
      }
      await new Promise(r => setTimeout(r, 300));
    }

    if (commentTexts.length === 0) return prospects;

    // 4. Parse in chunks of 10 to avoid prompt overflow
    for (let i = 0; i < commentTexts.length; i += 10) {
      const chunk = commentTexts.slice(i, i + 10).join("\n\n---\n\n");
      const found = await parsePossibleProspects(
        `Source: HN "Ask HN: Who is Hiring?" monthly thread\n\n${chunk}`,
        "HackerNews-Hiring"
      );
      // Apply directly-extracted emails as fallback (AI sometimes misses them)
      found.forEach(f => {
        if (!f.email) {
          // Try matching by contact_name or company_name against HN author
          const emailFromAuthor = directEmails.get(f.contact_name || "") || directEmails.get(f.company_name || "");
          if (emailFromAuthor) f.email = emailFromAuthor;
        }
      });
      prospects.push(...found);
      await new Promise(r => setTimeout(r, 500));
    }
  } catch (e) {
    console.log("[prospect-service] HN hiring thread failed:", e instanceof Error ? e.message : e);
  }
  return prospects;
}

/** Arbeitnow API — curated remote jobs, free public JSON endpoint, no auth */
async function searchArbeitnowDirect(): Promise<NewProspect[]> {
  const prospects: NewProspect[] = [];
  try {
    const res = await fetch("https://arbeitnow.com/api/job-board-api?page=1", {
      headers: { "User-Agent": "TheHive/1.0 job-aggregator" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return prospects;

    const json = await res.json();
    const jobs = (json?.data ?? []) as Array<Record<string, unknown>>;

    for (const job of jobs.slice(0, 20)) {
      if (!job.company_name || !job.title) continue;
      const tags = Array.isArray(job.tags) ? (job.tags as string[]).join(", ") : "";
      // Only include contract/freelance/startup jobs relevant to our stack
      const titleStr = String(job.title).toLowerCase();
      const tagStr = tags.toLowerCase();
      const isRelevant = ["react", "next", "node", "flutter", "typescript", "fullstack", "full-stack", "frontend", "backend", "saas", "api"].some(
        t => titleStr.includes(t) || tagStr.includes(t)
      );
      if (!isRelevant) continue;

      // Use company_url if available, else guess from company name
      const arbeitnowSite = String(job.company_url || guessCompanyWebsite(String(job.company_name)) || "");
      prospects.push({
        company_name: String(job.company_name),
        contact_name: "",
        email:        "",  // Arbeitnow doesn't expose emails — will be enriched later
        website:      arbeitnowSite,
        platform:     "Arbeitnow",
        source_url:   String(job.url || "https://arbeitnow.com"),
        need:         `${String(job.title)} — ${tags}`,
        budget:       "",
        industry:     tags,
        location:     String(job.location || "Remote"),
        score:        75,
        found_by:     "hunter",
      });
    }
  } catch { /* best effort */ }
  return prospects;
}

/** Remotive API — curated remote jobs for devs, free public JSON, no auth */
async function searchRemotiveDirect(): Promise<NewProspect[]> {
  const categories = ["software-dev", "devops-sysadmin"];
  const prospects: NewProspect[] = [];

  for (const cat of categories) {
    try {
      const res = await fetch(`https://remotive.com/api/remote-jobs?category=${cat}&limit=15`, {
        headers: { "User-Agent": "TheHive/1.0 job-aggregator" },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) continue;

      const json = await res.json();
      const jobs = (json?.jobs ?? []) as Array<Record<string, unknown>>;

      for (const job of jobs) {
        if (!job.company_name || !job.title) continue;
        const tags = Array.isArray(job.tags) ? (job.tags as string[]).join(", ") : "";
        const titleStr = String(job.title).toLowerCase();
        const tagStr = tags.toLowerCase();
        const isRelevant = ["react", "next", "node", "flutter", "typescript", "full", "frontend", "backend", "api", "mobile"].some(
          t => titleStr.includes(t) || tagStr.includes(t)
        );
        if (!isRelevant) continue;

        const remotiveSite = String(job.company_website || "")
          || guessCompanyWebsite(String(job.company_name));
        prospects.push({
          company_name: String(job.company_name),
          contact_name: "",
          email:        "",  // Remotive doesn't expose contact emails — will be enriched
          website:      remotiveSite || "",
          platform:     "Remotive",
          source_url:   String(job.url || "https://remotive.com"),
          need:         `${String(job.title)} — ${tags}`,
          budget:       String(job.salary || ""),
          industry:     String(job.category || cat),
          location:     String(job.candidate_required_location || "Remote"),
          score:        78,
          found_by:     "hunter",
        });
      }
      await new Promise(r => setTimeout(r, 500));
    } catch { /* best effort */ }
  }
  return prospects;
}

// ── Email extractor — tries 8 pages, parses mailto: links, JSON-LD, regex ────
// Works on Vercel without Camofox. Times out fast. Never blocks the pipeline.
async function extractEmailFromWebsiteDirect(websiteUrl: string): Promise<string | null> {
  if (!websiteUrl || !websiteUrl.startsWith("http")) return null;

  let domain: string;
  try {
    domain = new URL(websiteUrl).origin;
  } catch {
    return null;
  }

  const skipDomains = [
    "remoteok.io", "arbeitnow.com", "remotive.com", "lever.co",
    "greenhouse.io", "workday.com", "indeed.com", "linkedin.com",
    "glassdoor.com", "reddit.com", "news.ycombinator.com", "twitter.com",
    "x.com", "github.com", "npmjs.com", "producthunt.com",
  ];
  if (skipDomains.some(d => domain.includes(d))) return null;

  const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
  const SKIP_RE  = [/noreply/i, /no-reply/i, /\.png/i, /\.jpg/i, /\.gif/i,
    /@sentry/i, /example\./i, /test@/i, /user@/i, /email@/i, /schema\.org/i,
    /wixpress/i, /squarespace/i, /wordpress/i];

  function score(email: string): number {
    if (/^(contact|hello|hi|hey|info|team|business|work|jobs|hire|apply|founders?)@/i.test(email)) return 3;
    if (/^[a-z]+@/i.test(email)) return 2;
    return 1;
  }

  function extractFromHtml(html: string): string | null {
    // 1. Parse mailto: href links — most reliable source
    const mailtoLinks = [...html.matchAll(/href\s*=\s*["']mailto:([^"'?\s]+)/gi)]
      .map(m => m[1].trim())
      .filter(e => e.includes("@") && !SKIP_RE.some(p => p.test(e)));

    // 2. Extract JSON-LD email fields
    const jsonldEmails: string[] = [];
    for (const m of html.matchAll(/"email"\s*:\s*"([^"]+@[^"]+)"/gi)) {
      if (!SKIP_RE.some(p => p.test(m[1]))) jsonldEmails.push(m[1]);
    }

    // 3. General regex scan
    const regexEmails = [...html.matchAll(EMAIL_RE)]
      .map(m => m[0])
      .filter(e => !SKIP_RE.some(p => p.test(e)));

    const all = [...new Set([...mailtoLinks, ...jsonldEmails, ...regexEmails])];
    if (all.length === 0) return null;

    // Return highest-scored email
    return all.sort((a, b) => score(b) - score(a))[0] || null;
  }

  const pagesToTry = [
    `${domain}/contact`,
    `${domain}/contact-us`,
    `${domain}/about`,
    `${domain}/team`,
    `${domain}/about-us`,
    `${domain}/get-in-touch`,
    domain,
    `${domain}/reach-us`,
  ];

  for (const url of pagesToTry) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" },
        signal: AbortSignal.timeout(7_000),
        redirect: "follow",
      });
      if (!res.ok) continue;
      const html = await res.text();
      const found = extractFromHtml(html);
      if (found) return found;
    } catch { /* try next page */ }
  }
  return null;
}

// ── Email finder via Hunter.io (free: 25/month) ───────────────────────────────
// Get free key: https://hunter.io → Sign Up → API
// Set HUNTER_API_KEY in .env.local
async function lookupEmailViaHunterIO(websiteUrl: string): Promise<string | null> {
  const apiKey = process.env.HUNTER_API_KEY;
  if (!apiKey) return null;

  let domain: string;
  try {
    domain = new URL(websiteUrl).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }

  try {
    const res = await fetch(
      `https://api.hunter.io/v2/domain-search?domain=${domain}&api_key=${apiKey}&limit=5`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const emails: string[] = data?.data?.emails ?? [];
    if (emails.length === 0) return null;
    // Prefer generic business emails, then any
    const sorted = emails
      .map((e: any) => e.value || e)
      .filter((e: string) => e && e.includes("@"))
      .sort((a: string, b: string) => {
        const aScore = /^(contact|hello|hi|info|team|hello|founders?)@/i.test(a) ? 3
          : /^(ceo|cto|founder|owner|director|head)@/i.test(a) ? 2 : 1;
        const bScore = /^(contact|hello|hi|info|team|hello|founders?)@/i.test(b) ? 3
          : /^(ceo|cto|founder|owner|director|head)@/i.test(b) ? 2 : 1;
        return bScore - aScore;
      });
    return sorted[0] ?? null;
  } catch {
    return null;
  }
}

// ── Email finder via Tomba.io (free: 25/month) ───────────────────────────────
// Get free key: https://app.tomba.io → Sign Up
// Set TOMBA_API_KEY in .env.local
async function lookupEmailViaTomba(websiteUrl: string): Promise<string | null> {
  const apiKey = process.env.TOMBA_API_KEY;
  if (!apiKey) return null;

  let domain: string;
  try {
    domain = new URL(websiteUrl).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }

  try {
    const res = await fetch(
      `https://api.tomba.io/v1/domain-search?domain=${domain}`,
      {
        headers: { "x-tomain-key": apiKey, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const emails: any[] = data?.data?.emails ?? [];
    if (emails.length === 0) return null;
    const sorted = emails
      .filter((e: any) => e.value && e.value.includes("@"))
      .sort((a: any, b: any) => (b.score ?? 0) - (a.score ?? 0));
    return sorted[0]?.value ?? null;
  } catch {
    return null;
  }
}

// ── Email finder via Apollo.io (1000+ lookups/month — most powerful free B2B DB)
// Get key: apollo.io → Sign Up → API → Key: U_OwJFeMWE_u9YHSXTVm2Q
// Set APOLLO_API_KEY in Vercel + .env.local
async function lookupEmailViaApollo(websiteUrl: string): Promise<string | null> {
  const key = process.env.APOLLO_API_KEY;
  if (!key) return null;
  let domain: string;
  try { domain = new URL(websiteUrl).hostname.replace(/^www\./, ""); } catch { return null; }
  try {
    const res = await fetch("https://api.apollo.io/v1/mixed_people/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({ api_key: key, q_organization_domains: domain, per_page: 5, page: 1 }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const people: { email?: string; title?: string }[] = data?.people ?? [];
    const withEmail = people.filter(p => p.email?.includes("@"));
    // Prefer founders/executives, fall back to first result
    const exec = withEmail.find(p => /founder|ceo|cto|owner|co-founder|director|president/i.test(p.title ?? ""));
    return (exec ?? withEmail[0])?.email ?? null;
  } catch { return null; }
}

// ── Main: find prospects across ALL platforms ─────────────────────────────────
export async function findProspectsWorldwide(): Promise<{
  found: number;
  saved: number;
  platforms: string[];
}> {
  const camofoxAvailable = await isCamofoxRunning();
  const allProspects: NewProspect[] = [];
  const platformsSearched: string[] = [];

  // ── PHASE 1: Direct free APIs — always work on Vercel/GitHub Actions ─────
  await createSignal("hunter", "started", "Searching Reddit, HN, RemoteOK via direct APIs (no browser needed)...");

  const [hnResult, remoteOKResult, redditDirectResult, arbeitnowResult, remotiveResult, hnHiringResult, graphqlJobsResult, devitJobsResult] = await Promise.allSettled([
    searchHackerNewsDirect(),
    searchRemoteOKDirect(),
    searchRedditDirect(),
    searchArbeitnowDirect(),
    searchRemotiveDirect(),
    searchHNHiringThread(),  // monthly "Who is hiring?" thread — companies post emails directly
    // NEW: free public APIs from github.com/public-apis/public-apis
    fetchGraphQLJobs(["react", "nextjs", "typescript", "node"]).then(jobs => jobs.map(j => ({
      company_name: j.company, contact_name: "", email: "", website: `https://${j.company.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
      platform: "GraphQL Jobs", source_url: j.url, need: j.title, budget: j.salary ?? "",
      industry: j.tags?.join(", ") ?? "", location: j.location, score: 82, found_by: "hunter",
    } as NewProspect))),
    fetchDevITJobs().then(jobs => jobs.map(j => ({
      company_name: j.company, contact_name: "", email: "", website: guessCompanyWebsite(j.company) ?? "",
      platform: "DevITjobs", source_url: j.url, need: j.title, budget: "",
      industry: "Tech", location: j.location, score: 78, found_by: "hunter",
    } as NewProspect))),
  ]);

  if (hnResult.status === "fulfilled" && hnResult.value.length > 0) {
    allProspects.push(...hnResult.value);
    platformsSearched.push("HackerNews");
  }
  if (remoteOKResult.status === "fulfilled" && remoteOKResult.value.length > 0) {
    allProspects.push(...remoteOKResult.value);
    platformsSearched.push("RemoteOK");
  }
  if (redditDirectResult.status === "fulfilled" && redditDirectResult.value.length > 0) {
    allProspects.push(...redditDirectResult.value);
    platformsSearched.push("Reddit");
  }
  if (arbeitnowResult.status === "fulfilled" && arbeitnowResult.value.length > 0) {
    allProspects.push(...arbeitnowResult.value);
    platformsSearched.push("Arbeitnow");
  }
  if (remotiveResult.status === "fulfilled" && remotiveResult.value.length > 0) {
    allProspects.push(...remotiveResult.value);
    platformsSearched.push("Remotive");
  }
  if (hnHiringResult.status === "fulfilled" && hnHiringResult.value.length > 0) {
    allProspects.push(...hnHiringResult.value);
    platformsSearched.push("HackerNews-Hiring");
  }
  if (graphqlJobsResult.status === "fulfilled" && graphqlJobsResult.value.length > 0) {
    allProspects.push(...graphqlJobsResult.value);
    platformsSearched.push("GraphQL-Jobs");
  }
  if (devitJobsResult.status === "fulfilled" && devitJobsResult.value.length > 0) {
    allProspects.push(...devitJobsResult.value);
    platformsSearched.push("DevITjobs");
  }

  // ── PHASE 2: Camofox — deeper searches when running locally ─────────────
  if (camofoxAvailable) {
    await createSignal("hunter", "working", "Camofox online — adding Upwork, Freelancer, LinkedIn, Google, Twitter...");

    const [reddit, twitter, google, ph, upwork, freelancer, pph, fiverr, linkedin, ih] = await Promise.allSettled([
      searchReddit(),
      searchTwitter(),
      searchGoogle(),
      searchProductHunt(),
      searchUpwork(),
      searchFreelancer(),
      searchPeoplePerHour(),
      searchFiverr(),
      searchLinkedIn(),
      searchIndieHackers(),
    ]);

    const platformResults: [typeof reddit, string][] = [
      [reddit,     "Reddit-Deep"],
      [twitter,    "Twitter"],
      [google,     "Google"],
      [ph,         "ProductHunt"],
      [upwork,     "Upwork"],
      [freelancer, "Freelancer"],
      [pph,        "PeoplePerHour"],
      [fiverr,     "Fiverr"],
      [linkedin,   "LinkedIn"],
      [ih,         "IndieHackers"],
    ];

    for (const [result, name] of platformResults) {
      if (result.status === "fulfilled" && result.value.length > 0) {
        allProspects.push(...result.value);
        platformsSearched.push(name);
      }
    }
  }

  // ── PHASE 3: AI placeholder — ONLY if all real APIs returned nothing ─────
  // CRITICAL: email is intentionally empty to prevent sending to fake addresses
  if (allProspects.length === 0) {
    await createSignal("hunter", "working", "All APIs returned no results — generating placeholder prospects (no emails, no outreach)...");

    const aiResult = await callAI(
      [
        {
          role: "system",
          content: `You are an AI that identifies potential freelance clients for a web development agency (The Hive).
Generate a list of 10 realistic potential clients based on current market trends (early 2026).
Output ONLY a JSON array (no email field — leave it out entirely):
[{"company_name":"...", "contact_name":"...", "website":"...", "need":"...", "budget":"...", "industry":"...", "location":"...", "score":75, "platform":"AI-Generated"}]`,
        },
        {
          role: "user",
          content: "Generate 10 potential freelance clients. No email addresses — those will be researched separately. Mix of startups needing Next.js/React, Flutter mobile apps, SaaS products, e-commerce, DevOps/Kubernetes. Global mix: US, UK, India, Europe, SE Asia.",
        },
      ],
      800,
      0.8
    );

    const match = aiResult.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed)) {
          allProspects.push(
            ...parsed
              .filter((p: Record<string, unknown>) => p.company_name)
              .map((p: Record<string, unknown>) => ({
                company_name: String(p.company_name || ""),
                contact_name: String(p.contact_name || ""),
                email:        "",   // NEVER email AI-Generated prospects — addresses are fictional
                website:      String(p.website || ""),
                need:         String(p.need || ""),
                budget:       String(p.budget || ""),
                industry:     String(p.industry || ""),
                location:     String(p.location || ""),
                source_url:   "",
                score:        Number(p.score) || 50,
                platform:     "AI-Generated",
                found_by:     "hunter",
              }))
          );
        }
      } catch { /* ignore parse errors */ }
    }
    platformsSearched.push("AI-Generated");
  }

  // ── Save all unique prospects + auto-email if REAL email found ────────────
  let saved = 0;
  for (const prospect of allProspects) {
    // If website is an ATS URL (lever.co, greenhouse.io), infer the real company site
    if (prospect.website) {
      const realSite = inferCompanyWebsiteFromATS(prospect.website);
      if (realSite) prospect.website = realSite;
    } else if (prospect.source_url) {
      const realSite = inferCompanyWebsiteFromATS(prospect.source_url);
      if (realSite) prospect.website = realSite;
    }

    // METHOD 1: Direct website scraping (works on Vercel, no Camofox)
    if (!prospect.email && prospect.website && prospect.platform !== "AI-Generated") {
      const extracted = await extractEmailFromWebsiteDirect(prospect.website).catch(() => null);
      if (extracted) prospect.email = extracted;
    }
    // METHOD 2: Apollo.io — most powerful B2B database (1000+ credits/month)
    // Key: U_OwJFeMWE_u9YHSXTVm2Q (set APOLLO_API_KEY in Vercel + .env.local)
    if (!prospect.email && prospect.website && prospect.platform !== "AI-Generated" && process.env.APOLLO_API_KEY) {
      prospect.email = await lookupEmailViaApollo(prospect.website).catch(() => null) ?? prospect.email;
    }
    // METHOD 3: Hunter.io free API (25 searches/month)
    if (!prospect.email && prospect.website && prospect.platform !== "AI-Generated") {
      const extracted = await lookupEmailViaHunterIO(prospect.website).catch(() => null);
      if (extracted) prospect.email = extracted;
    }
    // METHOD 4: Tomba.io free API (25 searches/month)
    if (!prospect.email && prospect.website && prospect.platform !== "AI-Generated") {
      const extracted = await lookupEmailViaTomba(prospect.website).catch(() => null);
      if (extracted) prospect.email = extracted;
    }
    // METHOD 5: Camofox browser-based extraction (deepest — only when running locally)
    if (!prospect.email && prospect.website && camofoxAvailable) {
      const extracted = await extractEmailFromWebsite(prospect.website).catch(() => null);
      if (extracted) prospect.email = extracted;
    }

    // Validate email before saving — skip disposable/invalid addresses
    if (prospect.email && prospect.platform !== "AI-Generated") {
      const validation = await validateEmail(prospect.email).catch(() => null);
      if (validation && (validation.disposable || !validation.valid)) {
        prospect.email = ""; // clear bad email — don't send to disposable addresses
      }
      // Prefer business emails — flag personal emails in notes
      if (prospect.email && !isBusinessEmail(prospect.email)) {
        prospect.notes = (prospect.notes ?? "") + " [personal email]";
      }
    }

    const result = await saveProspect(prospect);
    if (result) {
      saved++;
      // Only auto-send intro email for REAL verified business emails
      // Never email AI-Generated platform prospects (their addresses are fictional)
      if (result.email && result.platform !== "AI-Generated" && isBusinessEmail(result.email)) {
        sendIntroductionEmail(result.id).catch(console.error); // fire and forget
      }
    }
  }

  await createSignal(
    "hunter",
    "completed",
    `Found ${allProspects.length} prospects, saved ${saved} new clients across: ${platformsSearched.join(", ")}`,
    { prospects_found: allProspects.length, prospects_saved: saved, platforms: platformsSearched }
  );

  return {
    found: allProspects.length,
    saved,
    platforms: platformsSearched,
  };
}

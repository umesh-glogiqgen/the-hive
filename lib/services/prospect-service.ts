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
} from "./camofox-search";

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

// ── AI parse raw search results into structured prospects ─────────────────────
const PARSE_PROMPT = `You are a freelance client acquisition specialist. Parse this search result and extract potential clients who need web development services.

For each prospect found, output a JSON array (ONLY JSON, no markdown):
[
  {
    "company_name": "Company or person name",
    "contact_name": "Person name if mentioned",
    "email": "email if visible",
    "website": "URL if mentioned",
    "need": "What they need exactly",
    "budget": "Budget if mentioned",
    "industry": "Their industry/niche",
    "location": "Country/city if mentioned",
    "source_url": "Direct link to the post/listing",
    "score": 0-100 (how likely they'll hire a developer, 100=actively looking)
  }
]

Only include people/companies that ACTUALLY need a website, app, or developer. Skip job postings for employment. Skip if they already have a developer. Max 5 prospects per search.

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

/** Reddit r/forhire, r/entrepreneur, r/startups — people posting "I need a dev" */
async function searchReddit(): Promise<NewProspect[]> {
  const queries = [
    "forhire need developer website",
    "entrepreneur hiring developer",
    "startups looking for web developer",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const content = await redditSearch("forhire", q);
      const found = await parsePossibleProspects(content, "Reddit");
      prospects.push(...found);
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Twitter "need a website" "looking for developer" "need web dev" */
async function searchTwitter(): Promise<NewProspect[]> {
  const queries = [
    "need a website developer",
    "looking for web developer freelance",
    "need React developer hire",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const content = await twitterSearch(q);
      const found = await parsePossibleProspects(content, "Twitter");
      prospects.push(...found);
    } catch { /* best effort */ }
  }
  return prospects;
}

/** Google — broad worldwide search for businesses needing developers */
async function searchGoogle(): Promise<NewProspect[]> {
  const queries = [
    "startup looking for freelance web developer 2026",
    "small business need website built hire developer",
    "ecommerce store need custom website developer",
    "company hiring react nextjs developer freelance",
  ];

  const prospects: NewProspect[] = [];
  for (const q of queries) {
    try {
      const content = await googleSearch(q);
      const found = await parsePossibleProspects(content, "Google");
      prospects.push(...found);
    } catch { /* best effort */ }
  }
  return prospects;
}

/** ProductHunt — recent launches that might need more dev work */
async function searchProductHunt(): Promise<NewProspect[]> {
  try {
    const content = await browseWebsite("https://www.producthunt.com/");
    const found = await parsePossibleProspects(content, "ProductHunt");
    return found;
  } catch { return []; }
}

/** Upwork — scan as a SERVICE PROVIDER, not job seeker */
async function searchUpworkAsProvider(): Promise<NewProspect[]> {
  try {
    const url = "https://www.upwork.com/nx/jobs/search/?q=react+nextjs+website&sort=recency&client_hires=1-9";
    const content = await browseWebsite(url);
    const found = await parsePossibleProspects(content, "Upwork");
    return found;
  } catch { return []; }
}

/** Freelancer.com — scan for potential clients */
async function searchFreelancer(): Promise<NewProspect[]> {
  try {
    const url = "https://www.freelancer.com/jobs/react-next-js/?languages=en";
    const content = await browseWebsite(url);
    const found = await parsePossibleProspects(content, "Freelancer");
    return found;
  } catch { return []; }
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

  if (camofoxAvailable) {
    await createSignal("hunter", "started", "Searching worldwide for freelance clients via camofox...");

    // Search all platforms in parallel
    const [reddit, twitter, google, ph, upwork, freelancer] = await Promise.allSettled([
      searchReddit(),
      searchTwitter(),
      searchGoogle(),
      searchProductHunt(),
      searchUpworkAsProvider(),
      searchFreelancer(),
    ]);

    if (reddit.status === "fulfilled" && reddit.value.length > 0) {
      allProspects.push(...reddit.value);
      platformsSearched.push("Reddit");
    }
    if (twitter.status === "fulfilled" && twitter.value.length > 0) {
      allProspects.push(...twitter.value);
      platformsSearched.push("Twitter");
    }
    if (google.status === "fulfilled" && google.value.length > 0) {
      allProspects.push(...google.value);
      platformsSearched.push("Google");
    }
    if (ph.status === "fulfilled" && ph.value.length > 0) {
      allProspects.push(...ph.value);
      platformsSearched.push("ProductHunt");
    }
    if (upwork.status === "fulfilled" && upwork.value.length > 0) {
      allProspects.push(...upwork.value);
      platformsSearched.push("Upwork");
    }
    if (freelancer.status === "fulfilled" && freelancer.value.length > 0) {
      allProspects.push(...freelancer.value);
      platformsSearched.push("Freelancer");
    }
  } else {
    // Fallback: use AI to generate realistic prospect list based on current market
    await createSignal("hunter", "working", "Camofox offline — using AI to generate prospect targets...");

    const aiResult = await callAI(
      [
        {
          role: "system",
          content: `You are an AI that identifies potential freelance clients for a web development agency (VoxYZ).
Generate a list of 10 realistic potential clients based on current market trends (early 2026).
Output ONLY a JSON array:
[{"company_name":"...", "contact_name":"...", "email":"...", "website":"...", "need":"...", "budget":"...", "industry":"...", "location":"...", "source_url":"", "score":75, "platform":"AI-Generated"}]`,
        },
        {
          role: "user",
          content: "Generate 10 potential freelance web development clients. Mix of: startups needing MVP sites, small businesses needing redesigns, e-commerce stores, SaaS products needing React frontends. Include global mix: US, UK, India, Europe, SE Asia.",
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
                email:        String(p.email || ""),
                website:      String(p.website || ""),
                need:         String(p.need || ""),
                budget:       String(p.budget || ""),
                industry:     String(p.industry || ""),
                location:     String(p.location || ""),
                source_url:   String(p.source_url || ""),
                score:        Number(p.score) || 50,
                platform:     String(p.platform || "AI-Generated"),
                found_by:     "hunter",
              }))
          );
        }
      } catch { /* ignore parse errors */ }
    }
    platformsSearched.push("AI-Generated");
  }

  // Save all unique prospects to DB
  let saved = 0;
  for (const prospect of allProspects) {
    const result = await saveProspect(prospect);
    if (result) saved++;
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

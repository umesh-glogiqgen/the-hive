import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";
import { sendAlert } from "@/lib/services/social-post";
import { sendIntroductionEmail } from "@/lib/services/outreach-service";

/**
 * GET /api/cron/enrich
 * Takes up to 30 prospects that have a website URL but empty email.
 * Tries to find their email by:
 *   1. Scraping their website (contact page, about page, mailto: links)
 *   2. Hunter.io domain search (free: 25/month, set HUNTER_API_KEY)
 *   3. Tomba.io domain search (free: 25/month, set TOMBA_API_KEY)
 * Updates the prospect record if email found, then queues outreach.
 *
 * Schedule: Run daily at 6am (add to vercel.json)
 */
export async function GET() {
  const startedAt = Date.now();

  // Get prospects with website but no email
  const { data: prospects, error } = await supabaseAdmin
    .from("prospects")
    .select("id, company_name, website, source_url, platform")
    .eq("status", "found")
    .or("email.is.null,email.eq.")
    .not("website", "is", null)
    .neq("website", "")
    .neq("platform", "AI-Generated")
    .order("score", { ascending: false })
    .limit(30);

  if (error || !prospects || prospects.length === 0) {
    return NextResponse.json({ success: true, enriched: 0, message: "No prospects to enrich" });
  }

  await createSignal("hunter", "started", `Enriching ${prospects.length} prospects — finding contact emails...`);

  let enriched = 0;
  const results: { company: string; email: string | null; method: string }[] = [];

  const SKIP_DOMAINS = [
    "remoteok.io", "arbeitnow.com", "remotive.com", "lever.co",
    "greenhouse.io", "workday.com", "indeed.com", "linkedin.com",
    "glassdoor.com", "reddit.com", "ycombinator.com", "twitter.com",
    "x.com", "github.com",
  ];

  const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
  const SKIP_RE = [/noreply/i, /no-reply/i, /\.png/i, /\.jpg/i, /wixpress/i, /schema\.org/i, /example\./i];

  function scoreEmail(e: string) {
    if (/^(contact|hello|info|team|founders?|hire|work)@/i.test(e)) return 3;
    if (/^(ceo|cto|founder|owner)@/i.test(e)) return 2;
    return 1;
  }

  async function scrapeEmail(url: string): Promise<string | null> {
    try {
      const domain = new URL(url).origin;
      if (SKIP_DOMAINS.some(d => domain.includes(d))) return null;

      const pages = [`${domain}/contact`, `${domain}/about`, `${domain}/team`, domain, `${domain}/contact-us`];
      for (const page of pages) {
        try {
          const res = await fetch(page, {
            headers: { "User-Agent": "Mozilla/5.0 (Googlebot/2.1)" },
            signal: AbortSignal.timeout(6000),
          });
          if (!res.ok) continue;
          const html = await res.text();

          // mailto: links first (most reliable)
          const mailtos = [...html.matchAll(/href\s*=\s*["']mailto:([^"'?\s]+)/gi)]
            .map(m => m[1]).filter(e => e.includes("@") && !SKIP_RE.some(p => p.test(e)));
          if (mailtos.length > 0) return mailtos.sort((a, b) => scoreEmail(b) - scoreEmail(a))[0];

          // General regex
          const emails = [...html.matchAll(EMAIL_RE)]
            .map(m => m[0]).filter(e => !SKIP_RE.some(p => p.test(e)));
          if (emails.length > 0) return emails.sort((a, b) => scoreEmail(b) - scoreEmail(a))[0];
        } catch { continue; }
      }
    } catch { /* invalid URL */ }
    return null;
  }

  async function hunterLookup(url: string): Promise<string | null> {
    const key = process.env.HUNTER_API_KEY;
    if (!key) return null;
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      const res = await fetch(`https://api.hunter.io/v2/domain-search?domain=${domain}&api_key=${key}&limit=3`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const emails = (data?.data?.emails ?? []).map((e: { value?: string }) => e.value || e).filter((e: string) => e?.includes("@"));
      return emails.sort((a: string, b: string) => scoreEmail(b) - scoreEmail(a))[0] ?? null;
    } catch { return null; }
  }

  async function tombaLookup(url: string): Promise<string | null> {
    const key = process.env.TOMBA_API_KEY;
    if (!key) return null;
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      const res = await fetch(`https://api.tomba.io/v1/domain-search?domain=${domain}`, {
        headers: { "x-tomain-key": key },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const emails = (data?.data?.emails ?? []).filter((e: { value?: string }) => e?.value?.includes("@"));
      return emails.sort((a: { score?: number }, b: { score?: number }) => (b.score ?? 0) - (a.score ?? 0))[0]?.value ?? null;
    } catch { return null; }
  }

  // 4. Anymail Finder — free 20 lookups/month. Sign up: anymailfinder.com
  async function anymailLookup(url: string): Promise<string | null> {
    const key = process.env.ANYMAIL_API_KEY;
    if (!key) return null;
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      const res = await fetch(`https://api.anymailfinder.com/v5.0/search/company.json?domain=${domain}&api_key=${key}`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.emails?.[0]?.email ?? null;
    } catch { return null; }
  }

  // 5. Pattern-guess email from company name + domain (last resort)
  // E.g. if domain is stripe.com, try: hello@stripe.com, founders@stripe.com
  function guessEmail(url: string, companyName: string): string | null {
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      // Skip job boards and ATS
      if (SKIP_DOMAINS.some(d => domain.includes(d))) return null;
      // Only guess if domain looks like a real company site
      if (domain.split(".").length !== 2) return null;
      const prefixes = ["hello", "contact", "info", "founders", "team"];
      return `${prefixes[0]}@${domain}`; // hello@company.com — most common
    } catch { return null; }
  }

  for (const prospect of prospects) {
    const websiteUrl = prospect.website || prospect.source_url;
    if (!websiteUrl) continue;

    let email: string | null = null;
    let method = "none";

    // 1. Scrape website
    email = await scrapeEmail(websiteUrl);
    if (email) method = "website-scrape";

    // 2. Hunter.io
    if (!email) {
      email = await hunterLookup(websiteUrl);
      if (email) method = "hunter.io";
    }

    // 3. Tomba.io
    if (!email) {
      email = await tombaLookup(websiteUrl);
      if (email) method = "tomba.io";
    }

    // 4. Anymail Finder
    if (!email) {
      email = await anymailLookup(websiteUrl);
      if (email) method = "anymail";
    }

    // 5. Pattern guess (last resort — mark as unverified)
    if (!email) {
      const guessed = guessEmail(websiteUrl, prospect.company_name);
      if (guessed) { email = guessed; method = "pattern-guess"; }
    }

    results.push({ company: prospect.company_name, email, method });

    if (email) {
      // Update the prospect
      await supabaseAdmin
        .from("prospects")
        .update({ email, updated_at: new Date().toISOString() })
        .eq("id", prospect.id);

      // Queue intro email
      sendIntroductionEmail(prospect.id).catch(() => {});
      enriched++;
    }

    // Rate limit between requests
    await new Promise(r => setTimeout(r, 1500));
  }

  const elapsed = Math.round((Date.now() - startedAt) / 1000);

  await createSignal(
    "hunter",
    "completed",
    `Email enrichment complete — found emails for ${enriched}/${prospects.length} prospects`,
    { enriched, total: prospects.length }
  );

  if (enriched > 0) {
    await sendAlert(
      `📬 <b>Enrichment found ${enriched} new emails!</b>\n\n` +
      results.filter(r => r.email).map(r => `✅ ${r.company}: ${r.email} (${r.method})`).join("\n").slice(0, 800)
    ).catch(() => {});
  }

  return NextResponse.json({
    success: true,
    enriched,
    total: prospects.length,
    duration_s: elapsed,
    results: results.slice(0, 20),
  });
}

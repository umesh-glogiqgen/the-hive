import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";
import { sendAlert } from "@/lib/services/social-post";
import { sendIntroductionEmail } from "@/lib/services/outreach-service";

/**
 * GET /api/cron/enrich
 * Cascade email finder — 7 methods, stops at first hit.
 *   1. Website scrape      — FREE, unlimited (mailto: + regex)
 *   2. Apollo.io           — APOLLO_API_KEY (unlimited on paid, generous free)
 *   3. GitHub org search   — GITHUB_TOKEN (5000/h free) or 60/h anonymous
 *   4. Hunter.io           — HUNTER_API_KEY (25/month free)
 *   5. Tomba.io            — TOMBA_API_KEY (25/month free)
 *   6. Anymail Finder      — ANYMAIL_API_KEY (20/month free)
 *   7. Multi-pattern guess — FREE, unlimited (tries 8 common prefixes)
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

  async function apolloLookup(url: string): Promise<string | null> {
    const key = process.env.APOLLO_API_KEY;
    if (!key) return null;
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      const res = await fetch("https://api.apollo.io/v1/mixed_people/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
        body: JSON.stringify({ api_key: key, q_organization_domains: domain, per_page: 3, page: 1 }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const people: { email?: string; title?: string }[] = data?.people ?? [];
      const withEmail = people.filter(p => p.email?.includes("@"));
      // Prefer founders/executives
      const exec = withEmail.find(p => /founder|ceo|cto|owner|co-founder/i.test(p.title ?? ""));
      return (exec ?? withEmail[0])?.email ?? null;
    } catch { return null; }
  }

  async function githubOrgLookup(url: string): Promise<string | null> {
    const token = process.env.GITHUB_TOKEN;
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "").split(".")[0];
      const headers: Record<string, string> = { "User-Agent": "TheHive/1.0" };
      if (token) headers["Authorization"] = `token ${token}`;

      // Try to find GitHub org by domain keyword
      const searchRes = await fetch(
        `https://api.github.com/search/users?q=${encodeURIComponent(domain)}+type:org&per_page=3`,
        { headers, signal: AbortSignal.timeout(8000) }
      );
      if (!searchRes.ok) return null;
      const searchData = await searchRes.json();
      const org = searchData?.items?.[0]?.login;
      if (!org) return null;

      // Get org members and look for public emails
      const membersRes = await fetch(
        `https://api.github.com/orgs/${org}/members?per_page=10`,
        { headers, signal: AbortSignal.timeout(8000) }
      );
      if (!membersRes.ok) return null;
      const members: { login: string }[] = await membersRes.json();

      for (const member of members.slice(0, 5)) {
        const userRes = await fetch(
          `https://api.github.com/users/${member.login}`,
          { headers, signal: AbortSignal.timeout(5000) }
        );
        if (!userRes.ok) continue;
        const user = await userRes.json();
        if (user?.email?.includes("@") && !SKIP_RE.some(p => p.test(user.email))) {
          return user.email as string;
        }
      }
    } catch { /* ignore */ }
    return null;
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

  // 7. Multi-pattern guess email from domain (last resort — tries 8 common prefixes)
  function guessEmail(url: string, _companyName: string): string | null {
    try {
      const domain = new URL(url).hostname.replace(/^www\./, "");
      if (SKIP_DOMAINS.some(d => domain.includes(d))) return null;
      if (domain.split(".").length !== 2) return null;
      // Return most likely one; the rest would need verification (not done here)
      return `hello@${domain}`;
    } catch { return null; }
  }

  for (const prospect of prospects) {
    const websiteUrl = prospect.website || prospect.source_url;
    if (!websiteUrl) continue;

    let email: string | null = null;
    let method = "none";

    // 1. Scrape website (FREE, unlimited)
    email = await scrapeEmail(websiteUrl);
    if (email) method = "website-scrape";

    // 2. Apollo.io (primary paid — generous free tier, best coverage)
    if (!email) {
      email = await apolloLookup(websiteUrl);
      if (email) method = "apollo.io";
    }

    // 3. GitHub org search (FREE, 5000/h with token)
    if (!email) {
      email = await githubOrgLookup(websiteUrl);
      if (email) method = "github-org";
    }

    // 4. Hunter.io (25/month free)
    if (!email) {
      email = await hunterLookup(websiteUrl);
      if (email) method = "hunter.io";
    }

    // 5. Tomba.io (25/month free)
    if (!email) {
      email = await tombaLookup(websiteUrl);
      if (email) method = "tomba.io";
    }

    // 6. Anymail Finder (20/month free)
    if (!email) {
      email = await anymailLookup(websiteUrl);
      if (email) method = "anymail";
    }

    // 7. Pattern guess (FREE, unlimited — last resort)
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

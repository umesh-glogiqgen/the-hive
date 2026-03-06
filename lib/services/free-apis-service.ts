/**
 * free-apis-service.ts
 * Integrates the best FREE public APIs from github.com/public-apis/public-apis
 * Used across The Hive for: email validation, job search, news, company data
 *
 * All APIs here require NO API key — completely free, no signup.
 */

// ─────────────────────────────────────────────────────────────────────────────
// EMAIL VALIDATION (stops bounced emails — saves outreach reputation)
// Source: EVA (eva.pingutil.com) + Kickbox open API + Disify
// ─────────────────────────────────────────────────────────────────────────────

export interface EmailValidation {
  valid: boolean;
  disposable: boolean;
  deliverable: boolean;
  reason?: string;
}

/** Validate an email address using 3 free APIs in cascade */
export async function validateEmail(email: string): Promise<EmailValidation> {
  if (!email || !email.includes("@")) return { valid: false, disposable: false, deliverable: false, reason: "invalid format" };

  // Method 1: EVA (eva.pingutil.com) — free, no key
  try {
    const res = await fetch(`https://eva.pingutil.com/email?email=${encodeURIComponent(email)}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data) {
        const d = data.data;
        return {
          valid:       d.valid_syntax ?? true,
          disposable:  d.disposable ?? false,
          deliverable: d.deliverable ?? true,
          reason:      d.disposable ? "disposable email" : undefined,
        };
      }
    }
  } catch { /* fallback */ }

  // Method 2: Disify — free, no key
  try {
    const res = await fetch(`https://www.disify.com/api/email/${encodeURIComponent(email)}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        valid:       data.format ?? true,
        disposable:  data.disposable ?? false,
        deliverable: !data.disposable,
        reason:      data.disposable ? "disposable email" : undefined,
      };
    }
  } catch { /* fallback */ }

  // Method 3: Kickbox open — free, no key
  try {
    const res = await fetch(`https://open.kickbox.com/v1/disposable/${encodeURIComponent(email.split("@")[1])}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        valid:       true,
        disposable:  data.disposable ?? false,
        deliverable: !data.disposable,
        reason:      data.disposable ? "disposable domain" : undefined,
      };
    }
  } catch { /* fallback */ }

  // Default: assume valid if all checks fail
  return { valid: true, disposable: false, deliverable: true };
}

/** Quick check — is this a real business email (not gmail/hotmail/etc) */
export function isBusinessEmail(email: string): boolean {
  const freeProviders = ["gmail.com","yahoo.com","hotmail.com","outlook.com","icloud.com",
    "protonmail.com","aol.com","mail.com","yandex.com","zoho.com","live.com"];
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return !freeProviders.includes(domain);
}

// ─────────────────────────────────────────────────────────────────────────────
// JOB SEARCH — 4 free APIs, no auth needed
// ─────────────────────────────────────────────────────────────────────────────

export interface FreeJob {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description?: string;
  salary?: string;
  platform: string;
  tags?: string[];
  postedAt?: string;
}

/** GraphQL Jobs API — tech jobs, free, no auth */
export async function fetchGraphQLJobs(skills: string[] = ["react","nextjs","typescript"]): Promise<FreeJob[]> {
  const jobs: FreeJob[] = [];
  for (const skill of skills.slice(0, 3)) {
    try {
      const res = await fetch(`https://api.graphql.jobs/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `{ jobs(input: { search: "${skill}" }) { id title company { name } cities { name country { name } } url description salaryMin salaryMax createdAt tags { name } } }`,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const items = data?.data?.jobs ?? [];
      for (const j of items.slice(0, 5)) {
        jobs.push({
          id:          `graphql-${j.id}`,
          title:       j.title ?? "",
          company:     j.company?.name ?? "",
          location:    j.cities?.[0] ? `${j.cities[0].name}, ${j.cities[0].country?.name}` : "Remote",
          url:         j.url ?? "",
          description: j.description?.slice(0, 300),
          salary:      j.salaryMin ? `$${j.salaryMin}-${j.salaryMax}/yr` : undefined,
          platform:    "GraphQL Jobs",
          tags:        j.tags?.map((t: { name: string }) => t.name) ?? [],
          postedAt:    j.createdAt,
        });
      }
    } catch { /* best effort */ }
  }
  return jobs;
}

/** Arbeitnow API — EU + Remote jobs, free, no auth */
export async function fetchArbeitnowJobs(tag = "react"): Promise<FreeJob[]> {
  try {
    const res = await fetch(
      `https://www.arbeitnow.com/api/job-board-api?tags[]=${tag}&remote=true&page=1`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data ?? []).slice(0, 10).map((j: Record<string, unknown>) => ({
      id:          `arbeitnow-${j.slug}`,
      title:       String(j.title ?? ""),
      company:     String(j.company_name ?? ""),
      location:    String(j.location ?? "Remote"),
      url:         String(j.url ?? ""),
      description: String(j.description ?? "").slice(0, 300),
      platform:    "Arbeitnow",
      tags:        Array.isArray(j.tags) ? j.tags : [],
      postedAt:    String(j.created_at ?? ""),
    }));
  } catch { return []; }
}

/** RemoteOK API — remote jobs, free, no auth */
export async function fetchRemoteOKJobs(tag = "react"): Promise<FreeJob[]> {
  try {
    const res = await fetch(`https://remoteok.com/api?tag=${tag}`, {
      headers: { "User-Agent": "TheHive/1.0 (job-search)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data) ? data.filter((j: Record<string, unknown>) => j.id && j.position) : [];
    return items.slice(0, 10).map((j: Record<string, unknown>) => ({
      id:          `remoteok-${j.id}`,
      title:       String(j.position ?? ""),
      company:     String(j.company ?? ""),
      location:    "Remote",
      url:         `https://remoteok.com/remote-jobs/${j.id}`,
      description: String(j.description ?? "").replace(/<[^>]+>/g, "").slice(0, 300),
      salary:      j.salary ? String(j.salary) : undefined,
      platform:    "RemoteOK",
      tags:        Array.isArray(j.tags) ? j.tags : [],
      postedAt:    String(j.date ?? ""),
    }));
  } catch { return []; }
}

/** DevITjobs UK — tech jobs RSS, free */
export async function fetchDevITJobs(): Promise<FreeJob[]> {
  try {
    const res = await fetch("https://devitjobs.uk/job_feed.xml", {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) ?? [];
    return items.slice(0, 10).map((item, i) => {
      const get = (tag: string) => item.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`))?.[1]
        ?? item.match(new RegExp(`<${tag}[^>]*>([^<]*)<\\/${tag}>`))?.[1] ?? "";
      return {
        id:       `devit-${i}`,
        title:    get("title"),
        company:  get("author") || "Unknown",
        location: get("location") || "UK/Remote",
        url:      get("link"),
        platform: "DevITjobs",
      };
    });
  } catch { return []; }
}

/** Search ALL 4 free job APIs in parallel for a set of skills */
export async function searchAllFreeJobs(skills = ["react","nextjs","typescript","node"]): Promise<FreeJob[]> {
  const [graphql, arbeitnow, remoteok, devit] = await Promise.allSettled([
    fetchGraphQLJobs(skills),
    fetchArbeitnowJobs(skills[0]),
    fetchRemoteOKJobs(skills[0]),
    fetchDevITJobs(),
  ]);

  const all: FreeJob[] = [
    ...(graphql.status === "fulfilled"    ? graphql.value    : []),
    ...(arbeitnow.status === "fulfilled"  ? arbeitnow.value  : []),
    ...(remoteok.status === "fulfilled"   ? remoteok.value   : []),
    ...(devit.status === "fulfilled"      ? devit.value      : []),
  ];

  // Deduplicate by title + company
  const seen = new Set<string>();
  return all.filter(j => {
    const key = `${j.title.toLowerCase()}-${j.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// NEWS — free RSS/API sources for Scout/Research team
// ─────────────────────────────────────────────────────────────────────────────

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt?: string;
}

/** Hacker News — top AI/startup stories, free, no auth */
export async function fetchHackerNewsTop(topic = "AI agents"): Promise<NewsItem[]> {
  try {
    const res = await fetch(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(topic)}&tags=story&hitsPerPage=10`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.hits ?? []).map((h: Record<string, unknown>) => ({
      title:       String(h.title ?? ""),
      url:         String(h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`),
      source:      "Hacker News",
      publishedAt: String(h.created_at ?? ""),
    }));
  } catch { return []; }
}

/** DEV.to — developer articles, free, no auth */
export async function fetchDevToArticles(tag = "ai"): Promise<NewsItem[]> {
  try {
    const res = await fetch(
      `https://dev.to/api/articles?tag=${tag}&per_page=10&top=7`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (Array.isArray(data) ? data : []).map((a: Record<string, unknown>) => ({
      title:       String(a.title ?? ""),
      url:         String(a.url ?? ""),
      source:      "DEV.to",
      publishedAt: String(a.published_at ?? ""),
    }));
  } catch { return []; }
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPANY LOOKUP — free domain/company APIs
// ─────────────────────────────────────────────────────────────────────────────

/** Check if a domain exists and is active (free, just a HEAD request) */
export async function isDomainActive(domain: string): Promise<boolean> {
  try {
    const res = await fetch(`https://${domain}`, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok || res.status < 500;
  } catch { return false; }
}

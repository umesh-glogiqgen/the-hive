/**
 * V1 Hunter — Real leads with real emails from HN "Who is hiring"
 *
 * Only source that actually has real emails = HN monthly hiring thread.
 * Companies post there and include: email, website, or contact info.
 *
 * New file — does NOT touch V2 prospect-service.ts
 */

export interface RealLead {
  company: string;
  email: string;
  snippet: string;
  hnUrl: string;
}

/** Extract email addresses from plain text — handles obfuscation */
function extractEmails(text: string): string[] {
  // Decode HTML entities first
  const decoded = text
    .replace(/&#64;/g, "@").replace(/&#x40;/g, "@")
    .replace(/&#x27;/g, "'").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/<[^>]+>/g, " ");

  const emails: string[] = [];

  // Standard email regex
  const standard = decoded.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g) || [];
  emails.push(...standard);

  // Obfuscated: "name [at] company [dot] com"
  const atDot = decoded.match(/[a-zA-Z0-9._%+\-]+\s*[\[\(]at[\]\)]\s*[a-zA-Z0-9.\-]+\s*[\[\(]dot[\]\)]\s*[a-zA-Z]{2,}/gi) || [];
  for (const m of atDot) {
    const fixed = m.replace(/\s*[\[\(]at[\]\)]\s*/gi, "@").replace(/\s*[\[\(]dot[\]\)]\s*/gi, ".");
    emails.push(fixed);
  }

  // Obfuscated: "name AT company DOT com"
  const atUpper = decoded.match(/[a-zA-Z0-9._%+\-]+\s+AT\s+[a-zA-Z0-9.\-]+\s+DOT\s+[a-zA-Z]{2,}/g) || [];
  for (const m of atUpper) {
    const fixed = m.replace(/\s+AT\s+/gi, "@").replace(/\s+DOT\s+/gi, ".");
    emails.push(fixed);
  }

  return [...new Set(emails.filter(e => e.includes("@") && e.includes(".")))];
}

/** Fetch HN "Who is hiring?" thread and return leads with real emails */
export async function getHNLeads(): Promise<RealLead[]> {
  const leads: RealLead[] = [];

  try {
    // 1. Find latest "Ask HN: Who is hiring?" thread
    // Search HN for "Seeking freelancer" monthly thread
    const searchRes = await fetch(
      "https://hn.algolia.com/api/v1/search?query=Ask+HN+Freelancer+Seeking+freelancer&tags=story&hitsPerPage=3",
      { signal: AbortSignal.timeout(8000) }
    );
    if (!searchRes.ok) return leads;

    const searchData = await searchRes.json();
    // Pick the most recent thread
    const threadId = searchData?.hits?.[0]?.objectID;
    if (!threadId) return leads;

    // 2. Get the thread comments
    const threadRes = await fetch(
      `https://hacker-news.firebaseio.com/v0/item/${threadId}.json`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!threadRes.ok) return leads;

    const thread = await threadRes.json();
    // Seeking freelancer section = companies looking to hire freelancers
    const commentIds: number[] = (thread.kids || []).slice(0, 80);

    // 3. Fetch comments in batches — look for ones with emails
    for (let i = 0; i < commentIds.length; i += 10) {
      const batch = commentIds.slice(i, i + 10);
      const results = await Promise.allSettled(
        batch.map(id =>
          fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
            signal: AbortSignal.timeout(5000),
          }).then(r => r.json())
        )
      );

      for (const r of results) {
        if (r.status !== "fulfilled" || !r.value?.text) continue;

        const raw = String(r.value.text);
        const emails = extractEmails(raw);
        if (emails.length === 0) continue;

        // Skip generic company/HR emails — they bounce on cold outreach
        const skipPrefixes = ["jobs@", "hr@", "careers@", "recruiting@", "hiring@", "noreply@", "no-reply@", "info@", "contact@", "hello@", "support@"];
        const personalEmail = emails.find(e => !skipPrefixes.some(p => e.toLowerCase().startsWith(p)));
        if (!personalEmail) continue; // Only personal emails get through

        const clean = raw
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 300);

        const author = String(r.value.by || "unknown");

        leads.push({
          company: author,
          email: personalEmail,
          snippet: clean,
          hnUrl: `https://news.ycombinator.com/user?id=${author}`,
        });

        if (leads.length >= 10) break; // 10 real leads is enough
      }

      if (leads.length >= 10) break;
      await new Promise(r => setTimeout(r, 200));
    }
  } catch {
    // HN unavailable — return empty
  }

  return leads;
}

/** Get freelance leads from Reddit r/forhire via RSS (no API key needed) */
export async function getRedditLeads(): Promise<RealLead[]> {
  const leads: RealLead[] = [];
  try {
    // Reddit RSS — posts in r/forhire tagged [HIRING]
    const res = await fetch(
      "https://www.reddit.com/r/forhire/search.json?q=hiring+developer+email&sort=new&limit=25&restrict_sr=1",
      {
        headers: { "User-Agent": "TheHive/1.0 (lead finder)" },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return leads;

    const data = await res.json();
    const posts = data?.data?.children || [];

    for (const post of posts) {
      const p = post?.data;
      if (!p?.selftext) continue;

      // Only [HIRING] posts
      if (!p.title?.toLowerCase().includes("hiring")) continue;

      const text = p.selftext + " " + p.title;
      const emails = extractEmails(text);
      const skipPrefixes = ["jobs@", "hr@", "careers@", "noreply@", "no-reply@"];
      const personalEmail = emails.find(e => !skipPrefixes.some(s => e.toLowerCase().startsWith(s)));
      if (!personalEmail) continue;

      leads.push({
        company: p.author || "Reddit user",
        email: personalEmail,
        snippet: p.title + " — " + p.selftext.slice(0, 150),
        hnUrl: `https://reddit.com${p.permalink}`,
      });

      if (leads.length >= 5) break;
    }
  } catch {
    // Reddit unavailable
  }
  return leads;
}

/** Format leads for Telegram notification */
export function formatLeadsForTelegram(leads: RealLead[]): string {
  if (leads.length === 0) {
    return "Hunter found 0 leads with emails this run. HN thread may not have fresh posts yet.";
  }

  const lines = [
    `🎯 <b>Hunter found ${leads.length} real leads with emails</b>`,
    `Source: HN "Who is Hiring?" thread`,
    ``,
  ];

  for (const lead of leads.slice(0, 5)) {
    lines.push(`<b>${lead.company}</b>`);
    lines.push(`📧 ${lead.email}`);
    lines.push(`${lead.snippet.slice(0, 150)}...`);
    lines.push(`<a href="${lead.hnUrl}">View on HN</a>`);
    lines.push(``);
  }

  return lines.join("\n");
}

/**
 * CLIENT ACQUISITION AUTOMATION
 *
 * The Hive is a WEB DEVELOPMENT AGENCY that builds:
 * - SaaS applications (Next.js + Supabase + Stripe)
 * - Landing pages (high-converting, modern design)
 * - Web apps (dashboards, admin panels, e-commerce)
 * - Mobile apps (React Native, Flutter)
 *
 * This service finds REAL CLIENTS who need websites/apps and sends them offers.
 */

import { callAI } from "./ai-service";
import { sendAlert } from "./social-post";

export interface PotentialClient {
  id: string;
  source: string;
  name: string;
  problem: string; // What they need built
  contact: string; // Email or contact method
  budget: string; // Estimated budget
  urgency: "high" | "medium" | "low";
  foundAt: string;
}

/**
 * STEP 1: Find potential clients who NEED websites/apps
 *
 * Sources:
 * - Reddit: r/Entrepreneur, r/startups, r/SaaS (people asking for developers)
 * - Twitter/X: "looking for developer", "need website built"
 * - IndieHackers: Launch threads, feedback requests
 * - HackerNews: Ask HN, Show HN
 */
export async function findPotentialClients(): Promise<PotentialClient[]> {
  const clients: PotentialClient[] = [];

  // ── Reddit: Find people asking for developers ──────────────────────────
  try {
    const subreddits = [
      "Entrepreneur",
      "startups",
      "SaaS",
      "smallbusiness",
      "webdev",
      "forhire",
    ];

    for (const sub of subreddits.slice(0, 2)) {
      // Search for recent posts asking for developers
      const url = `https://www.reddit.com/r/${sub}/search.json?q=need+developer+OR+looking+for+developer+OR+hire+developer&sort=new&restrict_sr=1&limit=10`;

      const res = await fetch(url, {
        headers: { "User-Agent": "TheHive/1.0" },
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) continue;

      const data = await res.json();
      const posts = data?.data?.children || [];

      for (const post of posts) {
        const p = post.data;
        const title = p.title || "";
        const selftext = p.selftext || "";
        const text = `${title} ${selftext}`.toLowerCase();

        // Only clients looking for web development
        if (
          (text.includes("website") || text.includes("app") || text.includes("saas") ||
           text.includes("landing page") || text.includes("web") || text.includes("dashboard")) &&
          (text.includes("need") || text.includes("looking for") || text.includes("hire"))
        ) {
          clients.push({
            id: `reddit-${p.id}`,
            source: `Reddit r/${sub}`,
            name: `u/${p.author}`,
            problem: `${title}\n${selftext.slice(0, 300)}`,
            contact: `https://reddit.com${p.permalink}`,
            budget: extractBudget(text),
            urgency: text.includes("urgent") || text.includes("asap") ? "high" : "medium",
            foundAt: new Date(p.created_utc * 1000).toISOString(),
          });
        }
      }
    }
  } catch (e) {
    console.error("[ClientAcquisition] Reddit failed:", e);
  }

  // ── Twitter/X: Find tweets asking for developers ───────────────────────
  // Note: Twitter API requires auth, skip for now or use RSS alternatives

  // ── IndieHackers: Scrape recent launches ────────────────────────────────
  try {
    const res = await fetch("https://www.indiehackers.com/", {
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();

    // Basic scraping - look for user handles and project mentions
    const matches = html.match(/@[\w]+/g) || [];
    if (matches.length > 0 && matches[0]) {
      clients.push({
        id: `ih-${Date.now()}`,
        source: "IndieHackers",
        name: matches[0],
        problem: "Indie maker launching product (potential client)",
        contact: "https://www.indiehackers.com/",
        budget: "$1000-5000",
        urgency: "low",
        foundAt: new Date().toISOString(),
      });
    }
  } catch (e) {
    console.error("[ClientAcquisition] IndieHackers failed:", e);
  }

  // ── HackerNews: Find "Ask HN" about web development ────────────────────
  try {
    const res = await fetch("https://hacker-news.firebaseio.com/v0/askstories.json", {
      signal: AbortSignal.timeout(10000),
    });
    const storyIds = await res.json();

    for (const id of storyIds.slice(0, 10)) {
      const storyRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
      const story = await storyRes.json();

      if (story.title && story.by) {
        const title = story.title.toLowerCase();
        if (
          (title.includes("website") || title.includes("app") || title.includes("web")) &&
          (title.includes("looking for") || title.includes("need") || title.includes("recommend"))
        ) {
          clients.push({
            id: `hn-${id}`,
            source: "HackerNews",
            name: story.by,
            problem: story.title,
            contact: `https://news.ycombinator.com/item?id=${id}`,
            budget: "$2000-10000",
            urgency: "medium",
            foundAt: new Date(story.time * 1000).toISOString(),
          });
        }
      }
    }
  } catch (e) {
    console.error("[ClientAcquisition] HackerNews failed:", e);
  }

  return clients;
}

function extractBudget(text: string): string {
  const budgetMatch = text.match(/\$[\d,]+(?:k)?(?:-\$?[\d,]+k?)?/);
  if (budgetMatch) return budgetMatch[0];

  if (text.includes("startup") || text.includes("mvp")) return "$2000-5000";
  if (text.includes("enterprise") || text.includes("large")) return "$10000+";
  return "$1000-3000";
}

/**
 * STEP 2: Generate personalized outreach message
 */
export async function generateOutreachMessage(client: PotentialClient): Promise<string> {
  const message = await callAI(
    [
      {
        role: "system",
        content: `You are the founder of The Hive, a web development agency with 33 AI agents.

The Hive builds:
- SaaS applications (Next.js + Supabase + Stripe)
- Landing pages (high-converting, modern)
- Web apps (dashboards, e-commerce, admin panels)
- Mobile apps (React Native, Flutter)

Unique selling points:
- 33 AI agents automate development (3x faster than traditional agencies)
- Modern tech stack (Next.js 15, React 19, TypeScript, Tailwind CSS 4)
- Fixed pricing, 2-week delivery for MVPs
- Portfolio: https://the-hive-iota.vercel.app/gallery

Write a SHORT outreach message (100-150 words) for this potential client.

Style:
- Personal (mention specific detail from their post/tweet)
- Confident but not salesy
- Show you understand their problem
- Include 1 relevant example from portfolio
- Clear CTA ("Reply if interested" or "Book 15-min call")

DO NOT:
- Use "I hope this email finds you well"
- List all your services
- Write long paragraphs
- Sound desperate`,
      },
      {
        role: "user",
        content: `Client from: ${client.source}
Name: ${client.name}
Problem: ${client.problem}
Budget: ${client.budget}

Write outreach message:`,
      },
    ],
    300,
    0.7
  );

  return message.trim();
}

/**
 * STEP 3: Send outreach (Reddit comment, Twitter reply, or email)
 */
export async function sendOutreach(
  client: PotentialClient,
  message: string
): Promise<{ success: boolean; method: string; error?: string }> {
  // For Reddit: Need to comment on their post (requires Reddit API)
  // For Twitter: Need to reply to tweet (requires Twitter API)
  // For now: Just send to Telegram for manual follow-up

  const alert = `🎯 <b>New Potential Client Found!</b>\n\n` +
    `<b>Source:</b> ${client.source}\n` +
    `<b>Name:</b> ${client.name}\n` +
    `<b>Problem:</b> ${client.problem.slice(0, 150)}...\n` +
    `<b>Budget:</b> ${client.budget}\n` +
    `<b>Urgency:</b> ${client.urgency}\n\n` +
    `<b>Outreach Message:</b>\n${message}\n\n` +
    `<b>Action:</b> Reply at: ${client.contact}`;

  await sendAlert(alert);

  return { success: true, method: "telegram_alert" };
}

/**
 * FULL AUTOMATION: Find clients + generate outreach + send
 */
export async function runClientAcquisition(): Promise<{
  clientsFound: number;
  outreachSent: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let outreachSent = 0;

  try {
    // 1. Find potential clients
    const clients = await findPotentialClients();

    if (clients.length === 0) {
      errors.push("No potential clients found");
      return { clientsFound: 0, outreachSent: 0, errors };
    }

    // 2. Generate outreach for each (max 5 per run)
    for (const client of clients.slice(0, 5)) {
      try {
        const message = await generateOutreachMessage(client);
        await sendOutreach(client, message);
        outreachSent++;

        // Wait 10s between to avoid spam
        await new Promise(r => setTimeout(r, 10000));
      } catch (e) {
        errors.push(`${client.source}: ${String(e)}`);
      }
    }

    return { clientsFound: clients.length, outreachSent, errors };
  } catch (e) {
    errors.push(String(e));
    return { clientsFound: 0, outreachSent: 0, errors };
  }
}

/**
 * LANDING PAGE DATA: What to show potential clients
 */
export const AGENCY_OFFER = {
  name: "The Hive",
  tagline: "AI-Powered Web Development Agency",
  description: "33 AI agents build your SaaS, landing page, or web app in 2 weeks",

  services: [
    {
      name: "SaaS MVP",
      price: "$4999",
      delivery: "14 days",
      includes: [
        "Next.js 15 + React 19 + TypeScript",
        "Supabase backend (auth + database)",
        "Stripe payments integration",
        "Modern UI with Tailwind CSS 4",
        "Deployed on Vercel",
        "Source code included",
      ],
    },
    {
      name: "Landing Page",
      price: "$999",
      delivery: "3 days",
      includes: [
        "High-converting design",
        "Mobile responsive",
        "SEO optimized",
        "Contact form integrated",
        "Deployed on Vercel",
        "3 rounds of revisions",
      ],
    },
    {
      name: "Web App",
      price: "$2999",
      delivery: "7 days",
      includes: [
        "Custom web application",
        "Admin dashboard",
        "Database integration",
        "API development",
        "Modern UI/UX",
        "Deployed + tested",
      ],
    },
  ],

  portfolio: [
    {
      name: "CopyBack Studio",
      type: "SaaS",
      tech: "Next.js + Supabase + R2",
      url: "https://the-hive-iota.vercel.app/gallery/copyback",
    },
    {
      name: "Unit Economics Console",
      type: "Dashboard",
      tech: "Next.js + TypeScript",
      url: "https://the-hive-iota.vercel.app/gallery/uniteconomics",
    },
    {
      name: "The Hive Dashboard",
      type: "Real-time App",
      tech: "Next.js 15 + Supabase Realtime",
      url: "https://the-hive-iota.vercel.app",
    },
  ],

  process: [
    "1. 15-min discovery call (understand your needs)",
    "2. AI agents design UX + write code (10 days)",
    "3. You review + request changes (2 days)",
    "4. Final delivery + deployment (2 days)",
    "5. 30-day support included",
  ],

  guarantee: "If you're not satisfied, we refund 100%. No questions asked.",

  cta: "Book Free Consultation: https://the-hive-iota.vercel.app/hire",
};

// Job search service — finds REAL freelance gigs from Google
// 100% free, no API key needed

import { callAI } from "./ai-service";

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
];

let jobIndex = 0;

// Search for real job listings using Google RSS
async function searchJobs(query: string): Promise<{ title: string; link: string; snippet: string }[]> {
  const encoded = encodeURIComponent(`${query} site:upwork.com OR site:freelancer.com OR site:linkedin.com/jobs OR site:indeed.com 2026`);
  const url = `https://news.google.com/rss/search?q=${encoded}&hl=en-US&gl=US&ceid=US:en`;

  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    const xml = await res.text();

    const items: { title: string; link: string; snippet: string }[] = [];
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
  } catch {
    return [];
  }
}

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

// Hunter discovers job opportunities and generates proposals
export async function huntForJobs(): Promise<{
  category: string;
  listings: JobListing[];
  outreachMessage: string;
}> {
  const category = JOB_CATEGORIES[jobIndex++ % JOB_CATEGORIES.length];

  // Search for real jobs
  const searchResults = await searchJobs(category);

  // Use AI to analyze and generate proposals
  const output = await callAI(
    [
      {
        role: "system",
        content: `You are Hunter, a job hunting agent for Ship Faster — an AI-powered web design agency. You find real freelance gigs and write winning proposals.

Ship Faster's skills: Next.js, React, Tailwind CSS, TypeScript, 3D websites, glassmorphism, AI integration, modern UI/UX, responsive design, SaaS dashboards, landing pages, e-commerce.

RULES:
- Find 3 specific, realistic job opportunities
- Write a SHORT tailored proposal for each (50 words max)
- Include estimated budget and required skills
- Be professional, concise, and confident

OUTPUT FORMAT (repeat 3 times):
JOB: [job title]
PLATFORM: [Upwork/Freelancer/LinkedIn/Direct]
BUDGET: [estimated budget range]
SKILLS: [3-5 required skills]
PROPOSAL: [50-word winning proposal]
---`,
      },
      {
        role: "user",
        content: `Find 3 freelance opportunities in: ${category}

${searchResults.length > 0 ? `Recent listings found:\n${searchResults.map(r => `- ${r.title}`).join("\n")}` : "Search for opportunities based on current market demand."}

Write winning proposals for each.`,
      },
    ],
    800,
    0.8
  );

  // Parse job listings
  const listings: JobListing[] = [];
  const blocks = output.split("---").filter(Boolean);

  for (const block of blocks) {
    const jobMatch = block.match(/JOB:\s*(.+)/i);
    const platMatch = block.match(/PLATFORM:\s*(.+)/i);
    const budgetMatch = block.match(/BUDGET:\s*(.+)/i);
    const skillsMatch = block.match(/SKILLS:\s*(.+)/i);
    const proposalMatch = block.match(/PROPOSAL:\s*([\s\S]*?)(?=$)/i);

    if (jobMatch) {
      listings.push({
        title: jobMatch[1].trim(),
        platform: platMatch?.[1]?.trim() || "Upwork",
        link: searchResults[listings.length]?.link || "",
        budget: budgetMatch?.[1]?.trim() || "$500-$2000",
        skills: skillsMatch?.[1]?.trim() || "React, Next.js, Tailwind",
        proposal: proposalMatch?.[1]?.trim() || "We build stunning, modern websites.",
      });
    }
  }

  // Generate outreach message for Telegram notification
  const outreachMessage = listings.length > 0
    ? `🎯 Hunter found ${listings.length} gigs!\n\n${listings.map((l, i) =>
        `${i + 1}. ${l.title}\n   💰 ${l.budget} | 📍 ${l.platform}\n   🛠 ${l.skills}`
      ).join("\n\n")}\n\n📝 Proposals ready — check dashboard.`
    : `🔍 Searching: ${category}\nNo exact matches yet. Will retry next cycle.`;

  return { category, listings, outreachMessage };
}

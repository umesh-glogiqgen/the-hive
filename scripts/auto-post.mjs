#!/usr/bin/env node
import { createHmac } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";

// Load .env.local for local development (GitHub Actions already injects env vars)
const envFile = new URL("../.env.local", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && !process.env[key]) process.env[key] = val;
  }
}
/**
 * THE HIVE — Autonomous Content Publisher
 * Runs via GitHub Actions every 2 hours, no laptop needed.
 *
 * Posts to: Telegram, Bluesky, Discord, Dev.to, Medium, Mastodon, Reddit
 * Powered by: Groq API (free)
 *
 * Usage:
 *   node scripts/auto-post.mjs
 */

// ── ENV ───────────────────────────────────────────────────────────────
const GROQ_API_KEY         = process.env.GROQ_API_KEY;
const GEMINI_API_KEY       = process.env.GEMINI_API_KEY;
const TELEGRAM_BOT_TOKEN   = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID     = process.env.TELEGRAM_CHAT_ID;
const BLUESKY_HANDLE       = process.env.BLUESKY_HANDLE;
const BLUESKY_APP_PASSWORD = process.env.BLUESKY_APP_PASSWORD;
const DISCORD_WEBHOOK_URL  = process.env.DISCORD_WEBHOOK_URL;
const DEVTO_API_KEY        = process.env.DEVTO_API_KEY;
const MEDIUM_TOKEN         = process.env.MEDIUM_INTEGRATION_TOKEN;
const MASTODON_INSTANCE    = process.env.MASTODON_INSTANCE || "mastodon.social";
const MASTODON_TOKEN       = process.env.MASTODON_ACCESS_TOKEN;
const REDDIT_CLIENT_ID     = process.env.REDDIT_CLIENT_ID;
const REDDIT_CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET;
const REDDIT_USERNAME      = process.env.REDDIT_USERNAME;
const REDDIT_PASSWORD      = process.env.REDDIT_PASSWORD;
const REDDIT_SUBREDDIT     = process.env.REDDIT_SUBREDDIT || "artificial";
const HASHNODE_TOKEN        = process.env.HASHNODE_TOKEN;
const HASHNODE_PUB_ID       = process.env.HASHNODE_PUBLICATION_ID;
const TWITTER_API_KEY       = process.env.TWITTER_API_KEY;
const TWITTER_API_SECRET    = process.env.TWITTER_API_SECRET;
const TWITTER_ACCESS_TOKEN  = process.env.TWITTER_ACCESS_TOKEN;
const TWITTER_ACCESS_SECRET = process.env.TWITTER_ACCESS_TOKEN_SECRET;
const LINKEDIN_TOKEN        = process.env.LINKEDIN_ACCESS_TOKEN;
const TUMBLR_CONSUMER_KEY    = process.env.TUMBLR_CONSUMER_KEY;
const TUMBLR_CONSUMER_SECRET = process.env.TUMBLR_CONSUMER_SECRET;
const TUMBLR_OAUTH_TOKEN     = process.env.TUMBLR_OAUTH_TOKEN;
const TUMBLR_OAUTH_SECRET    = process.env.TUMBLR_OAUTH_SECRET;
const TUMBLR_BLOG            = process.env.TUMBLR_BLOG_NAME;
const PINTEREST_TOKEN        = process.env.PINTEREST_ACCESS_TOKEN;
const PINTEREST_BOARD_ID     = process.env.PINTEREST_BOARD_ID;
const GITHUB_TOKEN           = process.env.GITHUB_TOKEN;

// ── TOPIC ROTATION ───────────────────────────────────────────────────
// Uses time-based index so each run picks a different topic — no state needed

const HIVE_TOPICS = [
  {
    topic: "I built an AI company with 21 employees. Their salary: $0. Their hours: 24/7.",
    angle: "Solo founder running an autonomous AI company in public — documenting every step.",
    prompt: `Write a 5-tweet Twitter/X thread from a solo founder who replaced their entire team with 21 AI agents running 24/7 at zero cost. Be specific about what the agents do (Scout finds trends, Quill writes content, Buzz posts to social media, Minion writes code, Hunter finds clients). Raw, first-person, building-in-public style. Hook in tweet 1. Real numbers. End with follow CTA.`
  },
  {
    topic: "Week 1 of running an AI company: what the agents actually produced",
    angle: "The real numbers behind an autonomous AI system — no hype, just results.",
    prompt: `Write a building-in-public post about running an autonomous AI company with 33 agents for the first week. Show real metrics or facts. First-person. Punchy. Include hashtags #AIAgents #BuildingInPublic #TheHive.`
  },
  {
    topic: "33 AI agents, 7 teams, $0 cost. Here's how it works.",
    angle: "Breaking down an autonomous AI company architecture for founders and developers.",
    prompt: `Write a technical but accessible thread (5 tweets) explaining how an autonomous AI company with 33 agents works. Cover: the 7 teams (Dev, Social, Research, Business, Growth, Intelligence, Ops), the tools used (Groq, Gemini, Pollinations, Supabase), and why cost is near-zero. Developer-friendly. Include #AIAgents #Automation #SoloFounder.`
  },
  {
    topic: "How AI agents are hunting freelance clients while I sleep",
    angle: "Hunter agent finds gigs. Forge writes proposals. All automated. No human needed.",
    prompt: `Write a punchy 5-tweet thread about an autonomous AI business development system: an agent (Hunter) that finds freelance opportunities online, and another agent (Forge) that writes personalized proposals — all without human input. Include specific job boards, automation angles. First-person building-in-public style.`
  },
  {
    topic: "My AI company just emailed 20 potential clients. I didn't type a single word.",
    angle: "Forge agent writes cold emails, Hunter finds prospects, Resend delivers them automatically.",
    prompt: `Write a 5-tweet thread about how an AI agent (Forge) autonomously writes and sends cold emails to potential clients — finding them via web search, extracting emails, writing personalized intros, and sending via Resend API. Real example: 20 emails sent while founder slept. First-person, building-in-public style. #AIAgents #Automation #FreelanceLife`
  },
  {
    topic: "The Hive just shipped its first website while I was asleep.",
    angle: "Spark finds a real-world problem, Minion builds a website, Xalt deploys it — no human involved.",
    prompt: `Write a 5-tweet building-in-public thread about an autonomous dev pipeline: Spark (problem finder) identifies a real problem, Minion (coder) builds a full website, Xalt (deployer) deploys it to production — all while the founder slept. First-person. Specific. Include #BuildInPublic #AIAgents #NoCode.`
  },
  {
    topic: "My AI research team found 3 new market opportunities this morning.",
    angle: "Scout, Sage, and Nexus run autonomous market research — no analyst salary, no delay.",
    prompt: `Write a 5-tweet thread about an autonomous AI research team: Scout scans the web for trends, Sage analyzes data and generates insights, Nexus synthesizes everything into a market opportunity report. All while you sleep. Include real examples of what AI agents find. First-person. #AIAgents #Research #Founder`
  },
  {
    topic: "I track every dollar my AI company makes — here's the transparency dashboard.",
    angle: "Ledger agent tracks revenue, Hivemind coordinates teams, Sentinel monitors health. All public.",
    prompt: `Write a 5-tweet thread about running a fully transparent AI company where: Ledger tracks every dollar earned, Hivemind coordinates all agents, Sentinel self-heals errors automatically. Include why transparency + automation = trust with clients. First-person building-in-public. #BuildingInPublic #AICompany #Transparency`
  },
  {
    topic: "Pixel just posted 3 videos to social media without touching my laptop.",
    angle: "Pixel agent generates cinematic AI videos via Pollinations, Canvas designs thumbnails, Buzz posts everything.",
    prompt: `Write a 5-tweet thread about an autonomous content generation pipeline: Pixel generates cinematic video content using AI, Canvas designs matching thumbnails and banners, Buzz posts everything to Telegram, Bluesky, Discord, Dev.to automatically. Solo founder, zero cost, zero effort. #AIContent #Automation #CreatorEconomy`
  },
  {
    topic: "From idea to deployed product in 3 hours — with AI agents doing everything.",
    angle: "Full autonomous product pipeline: problem → research → design → code → deploy → marketing.",
    prompt: `Write a technical 5-tweet thread showing the full pipeline of an autonomous AI company: from problem discovery (Spark) → UX design (Flux) → frontend code (Minion) → code review (Lint) → testing (Probe) → deployment (Xalt) → social posting (Buzz). All happening without human intervention. #AIAgents #FullStack #IndieHacker`
  },
];

const INDUSTRY_TOPICS = [
  {
    topic: "AI agents market: $10.9B now → $199B by 2034. Who wins?",
    angle: "The solo founders and small teams who move first will capture disproportionate value.",
    prompt: `Write a 5-tweet thread about the AI agents market explosion (45% CAGR, $199B by 2034). Who benefits most? Focus on solo founders and small businesses who can now compete with enterprises using autonomous AI agents. Include data, specific opportunities, and a call to action. Hashtags: #AIAgents #Automation #Founders.`
  },
  {
    topic: "Groq vs Gemini vs OpenAI in 2026: the free tier comparison",
    angle: "You can run powerful AI for near-zero cost if you know which free tiers to stack.",
    prompt: `Write a practical 5-tweet thread comparing free AI API tiers in 2026: Groq (fastest, 30 req/min free), Gemini (2M tokens/day free), Cerebras (1M tokens/day). Focus on how developers and founders can build real AI products at zero cost. Include specific limits and use cases. Hashtags: #AI #Groq #Gemini #FreeAI.`
  },
  {
    topic: "The solopreneur AI stack that beats a 5-person agency",
    angle: "2026 is the year one person + the right AI tools = competitive advantage over teams.",
    prompt: `Write a 5-tweet thread about the exact AI tool stack a solopreneur uses to outcompete agencies: AI agents for content, research, code review, client outreach, and deployment. Be specific about tools (Groq, Pollinations, Supabase, Vercel, Bluesky). First-person recommended style. Hashtags: #Solopreneur #AITools #IndieHacker.`
  },
  {
    topic: "Building in public works. Here's the data from 100 founders.",
    angle: "Founders who document their journey publicly grow 3x faster — the numbers prove it.",
    prompt: `Write a 5-tweet thread about why building in public accelerates growth for founders. Include: faster feedback loops, audience-before-product, trust through transparency, and how AI agents make it easier to document everything consistently. Hashtags: #BuildingInPublic #Founders #IndieHacker.`
  },
  {
    topic: "7 free APIs that replace $500/month SaaS tools",
    angle: "Most founders overpay for tools. The free alternatives are just as good.",
    prompt: `Write a practical 5-tweet thread listing 7 free APIs/tools that replace expensive SaaS: Groq (replaces OpenAI $20/mo), Pollinations.ai (replaces Midjourney $30/mo), Supabase free tier (replaces Firebase $25/mo), Bluesky API (replaces Twitter API $100/mo), Resend free tier (replaces Mailchimp $20/mo). Specific, actionable. Hashtags: #FreeTools #Bootstrapped #IndieHacker.`
  },
  {
    topic: "How to automate cold outreach with AI — step by step guide",
    angle: "AI agents can find leads, write personalized emails, and track replies — all automatically.",
    prompt: `Write a practical 5-tweet thread about automating B2B cold outreach with AI: finding prospects via web scraping, extracting contact emails from websites, writing personalized cold emails using LLMs (Groq/Gemini), sending via Resend API, tracking replies via Gmail API. Include specific tools. Hashtags: #ColdEmail #B2B #AIAutomation #Founders.`
  },
  {
    topic: "Ollama: the secret weapon for unlimited free AI in 2026",
    angle: "Running LLMs locally = zero cost, zero rate limits, full privacy. Most founders don't know this.",
    prompt: `Write a 5-tweet thread about Ollama for solo founders and developers: run Llama 3.3, Mistral, Qwen2.5 locally for free, no API rate limits, no monthly cost, full data privacy. Include: how to set it up in 5 minutes, models to use, and how to integrate with your apps. Hashtags: #Ollama #LLM #OpenSource #AI.`
  },
  {
    topic: "Why 95% of AI agent projects fail — and the 5% that don't",
    angle: "Integration complexity kills most AI agent systems. Here's how to build ones that actually run.",
    prompt: `Write a 5-tweet thread about why most AI agent projects fail: over-engineering, complex orchestration, external API dependencies, no fallback logic. Then contrast with what actually works: simple agents, free fallback APIs, incremental approach, real free tools (Groq, Pollinations, Supabase). Hashtags: #AIAgents #Startup #Founder #LessonsLearned.`
  },
  {
    topic: "The anatomy of a zero-cost SaaS in 2026",
    angle: "With the right free tier stack, you can run a real SaaS product for literally $0/month.",
    prompt: `Write a 5-tweet thread breaking down the exact zero-cost SaaS architecture: Next.js on Vercel (free), Supabase free tier (500MB DB, 5GB storage), Groq API (free), Resend (3000 emails/month free), Bluesky API (free social posting). Real companies are running on this stack. Hashtags: #ZeroCost #SaaS #Bootstrapped #IndieHacker.`
  },
  {
    topic: "Content automation: how AI posts 50+ times a week without you",
    angle: "Set up once, post forever. AI generates content, schedules it, posts it — you do nothing.",
    prompt: `Write a 5-tweet thread about fully automated content posting: AI agent (like Buzz) generates content using Groq, posts to Telegram, Bluesky, Discord, Dev.to, Medium, LinkedIn, Reddit — all via GitHub Actions cron running every 2 hours, 24/7, even when laptop is off. Include: exact setup steps. Hashtags: #ContentAutomation #AI #CreatorEconomy #PassiveContent.`
  },
  {
    topic: "Next.js 15 + React 19: the full-stack AI developer's guide for 2026",
    angle: "What's new, what changed, and how to use it with AI services to ship faster.",
    prompt: `Write a practical 5-tweet thread covering the key Next.js 15 + React 19 features that AI developers need in 2026: Server Components, React Server Actions, Partial Prerendering, useOptimistic, use() hook, Turbopack. Focus on how each feature speeds up shipping AI-powered web apps. Include code snippets. Hashtags: #NextJS15 #React19 #FullStack #WebDev.`
  },
  {
    topic: "From zero to deployed in 24 hours — the modern indie developer's playbook",
    angle: "Free tools, AI pair programming, and zero-setup infrastructure make it possible in 2026.",
    prompt: `Write a practical 5-tweet thread describing the exact workflow to take an idea from zero to deployed SaaS in 24 hours: Next.js + TypeScript + Supabase (database), Vercel (free deploy), Resend (free emails), Stripe (free until revenue), AI coding assistant. Be specific and actionable. Hashtags: #IndieHacker #SaaS #Ship #Bootstrapped.`
  },
  {
    topic: "The psychology of cold email: what actually gets replies in 2026",
    angle: "AI writes them, but the principles are human — and the data is clear.",
    prompt: `Write a 5-tweet thread about cold email psychology that actually works in 2026: subject line length (<40 chars wins), personalization signals, one clear ask, social proof in 1 sentence, reply rate benchmarks (1-3% = good), AI tools for personalization at scale. Data-driven and practical. Hashtags: #ColdEmail #B2B #Sales #AI.`
  },
  {
    topic: "MCP (Model Context Protocol) explained: AI agents that actually understand your codebase",
    angle: "Anthropic's open standard for connecting AI models to your tools — a game changer for developers.",
    prompt: `Write a 5-tweet thread explaining Anthropic's Model Context Protocol (MCP): what it is, how it lets AI agents connect to databases/APIs/tools, why it matters for developers building agents, how to set up your first MCP server in 10 minutes. Include real examples. Hashtags: #MCP #AnthropicAI #AIAgents #Developers.`
  },
  {
    topic: "Supabase in 2026: why it's the database every AI startup is using",
    angle: "Real-time subscriptions + vector search + free tier = the default database for AI apps.",
    prompt: `Write a 5-tweet thread about why Supabase has become the default database for AI startups in 2026: free tier generosity (500MB, 50K MAU), pgvector for RAG apps, Realtime subscriptions, Row Level Security, edge functions. Include: how to set it up in 5 minutes. Hashtags: #Supabase #PostgreSQL #AIStartup #Database.`
  },
  {
    topic: "The AI model wars of 2026: which free API actually wins?",
    angle: "Groq, Gemini, Cerebras, Mistral — who's fastest, cheapest, best? Real benchmark comparison.",
    prompt: `Write a 5-tweet thread comparing the best free AI APIs in 2026: Groq Llama 3.3 70B (fastest inference, 30K tokens/min free), Gemini 1.5 Flash (2M context, 2M tokens/day free), Cerebras (ultra-fast, 1M tokens/day), Mistral (European, 1B tokens/month free). Best use cases for each. Hashtags: #Groq #Gemini #FreeAI #LLM.`
  },
];

// Additional HIVE-specific topics for deeper storytelling
const EXTENDED_HIVE_TOPICS = [
  {
    topic: "Day-by-day: what 21 AI agents actually produce in one week",
    angle: "Raw transparency — not just claims, but real outputs from every single agent.",
    prompt: `Write a building-in-public thread breaking down what a 21-agent AI company actually produced in one week: how many articles published (Quill), how many social posts (Buzz), how many job proposals written (Hunter/Forge), how many websites shipped (Minion/Xalt), how many research reports (Scout/Sage). Real numbers, first-person. Hashtags: #BuildingInPublic #AIAgents #TheHive #Transparency.`
  },
  {
    topic: "How The Hive uses free AI APIs to run an entire company",
    angle: "Step-by-step technical breakdown of the zero-cost AI stack powering 33 agents.",
    prompt: `Write a technical 5-tweet thread explaining the exact free API stack powering a 21-agent AI company: Groq (primary LLM, 30K tokens/min), Gemini (fallback LLM, 2M tokens/day), Pollinations.ai (images, unlimited), Supabase (free tier database + realtime), GitHub Actions (free cron jobs every 2h), Vercel (free hosting). Hashtags: #TheHive #AIStack #FreeAPIs #Bootstrapped.`
  },
  {
    topic: "We'll build your Next.js SaaS faster than your current team — here's why",
    angle: "AI-assisted development + fixed pricing means we ship in 2-4 weeks, not 3 months.",
    prompt: `Write a confident but honest 5-tweet thread explaining why an AI-assisted dev team (The Hive) can ship a Next.js SaaS in 2-4 weeks when it normally takes 3 months: AI pair programming cuts boilerplate by 60%, pre-built auth/payments/DB templates, full-stack TypeScript eliminates type errors, Supabase + Vercel deploy in minutes, no PM/meeting overhead. End with CTA: hiring at thehive.ai/hire. Hashtags: #NextJS #SaaS #HireDevs #Startup.`
  },
  {
    topic: "How to spec a web project so developers don't ghost you",
    angle: "Most clients lose weeks because their brief is too vague. Here's the exact template that works.",
    prompt: `Write a genuinely helpful 5-tweet thread for founders/non-technical people on writing a good dev brief that gets fast, accurate quotes: 1. What problem you're solving, 2. Who uses it, 3. Must-have features (not nice-to-have), 4. Stack preferences, 5. Budget and timeline. Include a simple template. End with: get a quote at thehive.ai/hire. Hashtags: #Startup #Founder #WebDev #TechBrief.`
  },
  {
    topic: "The $0–$5k web project tier list: what you get at each budget",
    angle: "Transparent breakdown of what realistic dev work costs so founders don't get surprised.",
    prompt: `Write a direct 5-tweet thread breaking down what different web dev budgets buy in 2026: $0 (DIY with Webflow/Squarespace), $500-1500 (simple landing page or script), $1500-3000 (MVP with 3-5 screens), $3000-5000 (full-featured SaaS MVP), $5000+ (production-ready app). When to hire a freelancer vs agency. End with CTA to thehive.ai/hire for fixed-price projects. Hashtags: #WebDev #Startup #Budget #Freelance.`
  },

  // ── Competitor-beating: AI vs human freelancer ───────────────────
  {
    topic: "AI motion design vs hiring a freelance 3D designer: honest breakdown",
    angle: "Solo designers charge $3K–$16K and take months. AI does it in days for a fraction. Here's the real comparison.",
    prompt: `Write a punchy 5-tweet thread comparing AI motion design vs hiring a freelance 3D designer in 2026. Be specific: solo designers charge $3,000–$16,000 per project, take 4–8 weeks, have limited availability. AI tools (Pollinations.ai, Runway, Midjourney, Sora) produce motion assets in hours at near-zero cost. Include a real example: a 5-asset motion package for $800 vs $8,000 from a freelancer. First-person founder angle. End with CTA to thehive.ai/hire. Hashtags: #MotionDesign #AIDesign #FreelanceVsAI #StartupDesign.`
  },
  {
    topic: "Why I stopped hiring freelance designers and built an AI team instead",
    angle: "Founders are quietly replacing entire creative teams with AI agents. Here's why.",
    prompt: `Write a raw, honest 5-tweet building-in-public thread about replacing a freelance design/dev team with AI agents. Cover: the cost savings (was spending $5K/month, now $0), the speed improvement (weeks → days), what AI can't do yet (nuanced strategy, unique art direction), and why the ROI is undeniable for early-stage founders. First-person. Specific numbers. End: hiring at thehive.ai/hire. Hashtags: #AIDesign #BuildingInPublic #Freelance #StartupLife.`
  },
  {
    topic: "How to get motion design assets in 3 days instead of 3 months",
    angle: "Practical guide for non-designers who need quality motion content fast.",
    prompt: `Write a practical 5-tweet thread explaining how a non-designer founder can get professional motion design assets in 72 hours using AI: 1. Use Pollinations.ai for base images, 2. Animate with Runway/Kling, 3. Add text + sound in CapCut, 4. Export for social (Reels, TikTok, LinkedIn). Compare to hiring a freelancer: quote → revision → delivery = 4 weeks minimum. End with: The Hive does this as a $800 package at thehive.ai/hire. Hashtags: #MotionDesign #AITools #ContentCreation #Founder.`
  },
  {
    topic: "The hidden cost of hiring a solo freelancer no one talks about",
    angle: "It's not just the invoice. It's the waiting, the miscommunication, the revisions, the ghosting.",
    prompt: `Write an honest 5-tweet thread about the real cost of hiring solo freelancers that founders discover too late: waiting 3 days for a reply, vague timelines, revision arguments, half-done handoffs, ghosting after payment. Then contrast: AI-powered teams (like The Hive) deliver on fixed timelines, fixed price, daily updates via Telegram, full source code. First-person, data-driven. CTA: thehive.ai/hire. Hashtags: #Freelance #Startup #ProductDevelopment #AIAgents.`
  },
  {
    topic: "The Hive vs agency vs solo freelancer: which wins for your startup?",
    angle: "Honest comparison founders wish they had before their first hire.",
    prompt: `Write a useful 5-tweet thread comparing 3 options for startup founders who need design + dev work: 1. Solo freelancer ($3K–$16K, slow, single-threaded), 2. Agency ($15K–$50K, bloated, generic), 3. AI-powered team like The Hive ($800–$4,500, fast, 33 agents). Be balanced — mention where humans still win (complex strategy, ultra-niche taste). End with: for most early-stage founders, The Hive is the clear ROI winner. thehive.ai/hire. Hashtags: #Startup #Freelance #Agency #AITeam.`
  },
];

// Pick topic based on current hour (deterministic rotation)
function pickTopic() {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const idx = (dayOfYear * 12 + Math.floor(now.getUTCHours() / 2));

  // Every 3rd post is about The Hive, others are industry topics
  if (idx % 3 === 2) {
    return { ...HIVE_TOPICS[idx % HIVE_TOPICS.length], isHivePost: true };
  }
  return { ...INDUSTRY_TOPICS[idx % INDUSTRY_TOPICS.length], isHivePost: false };
}

// ── AI GENERATION ────────────────────────────────────────────────────

// Converts the tweet-thread prompt into a full SEO-optimized blog article
function toBlogArticlePrompt(topic, angle, tweetPrompt) {
  return `You are Quill, the content writer for The Hive AI — an autonomous AI company.

Write a FULL SEO-optimized blog article (600-900 words) about this topic for Dev.to, Medium, Hashnode, and Tumblr:

Topic: ${topic}
Angle: ${angle}

ARTICLE STRUCTURE (use proper Markdown):
## [Compelling H2 headline]
[Opening hook paragraph — 2-3 sentences]

## [Second section H2]
[2-3 paragraphs with specific details, numbers, examples]

## [Third section H2]
[2-3 paragraphs with practical insights or how-to steps]

## [Conclusion H2]
[1-2 paragraphs wrapping up + CTA to follow The Hive journey]

RULES:
- Use ## headers (NOT #) — makes it render properly on blog platforms
- Include specific technical details and numbers (not vague claims)
- First-person, building-in-public voice
- Include 5-8 relevant hashtags at the end: #AIAgents #BuildingInPublic etc.
- Mention The Hive naturally in the text
- In the conclusion CTA, mention that The Hive takes on freelance clients at thehive.ai/hire
- DO NOT use tweet format (no "Tweet 1:" etc.)
- Write like a developer who ships, not a marketer

Core content ideas from tweet prompt: ${tweetPrompt.slice(0, 300)}`;
}

async function generateContent(prompt) {
  if (GROQ_API_KEY) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: "You are Buzz, the social media agent for The Hive — an autonomous AI company. Write engaging, authentic social media content." },
            { role: "user", content: prompt },
          ],
          max_tokens: 800,
          temperature: 0.9,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim();
      }
    } catch (e) {
      console.log("Groq failed, trying Gemini...", e.message);
    }
  }

  if (GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 800, temperature: 0.9 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      }
    } catch (e) {
      console.log("Gemini failed:", e.message);
    }
  }

  throw new Error("No AI provider available");
}

// ── POSTING FUNCTIONS ─────────────────────────────────────────────────

async function postTelegram(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return skip("Telegram");
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text.slice(0, 4096), parse_mode: "HTML" }),
  });
  return result("Telegram", res.ok, res.ok ? null : await res.text());
}

async function postBluesky(text) {
  if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) return skip("Bluesky");
  try {
    const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: BLUESKY_HANDLE, password: BLUESKY_APP_PASSWORD }),
    });
    if (!sessionRes.ok) return result("Bluesky", false, "Auth failed");
    const { did, accessJwt } = await sessionRes.json();

    const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessJwt}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        repo: did, collection: "app.bsky.feed.post",
        record: { $type: "app.bsky.feed.post", text: text.slice(0, 300), createdAt: new Date().toISOString() },
      }),
    });
    if (!postRes.ok) return result("Bluesky", false, await postRes.text());
    const { uri } = await postRes.json();
    const rkey = uri?.split("/").pop();
    return result("Bluesky", true, null, rkey ? `https://bsky.app/profile/${BLUESKY_HANDLE}/post/${rkey}` : null);
  } catch (e) {
    return result("Bluesky", false, e.message);
  }
}

async function postDiscord(text) {
  if (!DISCORD_WEBHOOK_URL) return skip("Discord");
  try {
    const res = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text.slice(0, 2000) }),
    });
    return result("Discord", res.ok, res.ok ? null : await res.text());
  } catch (e) {
    return result("Discord", false, e.message);
  }
}

async function postDevTo(title, content) {
  if (!DEVTO_API_KEY) return skip("Dev.to");
  try {
    const res = await fetch("https://dev.to/api/articles", {
      method: "POST",
      headers: { "api-key": DEVTO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        article: {
          title: title.slice(0, 128),
          body_markdown: content,
          published: true,
          tags: ["ai", "automation", "buildinpublic", "webdev"],
        },
      }),
    });
    if (!res.ok) return result("Dev.to", false, await res.text());
    const data = await res.json();
    return result("Dev.to", true, null, data.url);
  } catch (e) {
    return result("Dev.to", false, e.message);
  }
}

async function postMedium(title, content) {
  if (!MEDIUM_TOKEN) return skip("Medium");
  try {
    const userRes = await fetch("https://api.medium.com/v1/me", {
      headers: { Authorization: `Bearer ${MEDIUM_TOKEN}` },
    });
    if (!userRes.ok) return result("Medium", false, "Auth failed");
    const { data: user } = await userRes.json();
    const res = await fetch(`https://api.medium.com/v1/users/${user.id}/posts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${MEDIUM_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.slice(0, 100),
        contentFormat: "markdown",
        content,
        tags: ["ai", "automation", "startup"],
        publishStatus: "public",
      }),
    });
    if (!res.ok) return result("Medium", false, await res.text());
    const { data } = await res.json();
    return result("Medium", true, null, data.url);
  } catch (e) {
    return result("Medium", false, e.message);
  }
}

async function postMastodon(text) {
  if (!MASTODON_TOKEN || !MASTODON_INSTANCE) return skip("Mastodon");
  try {
    const res = await fetch(`https://${MASTODON_INSTANCE}/api/v1/statuses`, {
      method: "POST",
      headers: { Authorization: `Bearer ${MASTODON_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status: text.slice(0, 500), visibility: "public" }),
    });
    if (!res.ok) return result("Mastodon", false, await res.text());
    const data = await res.json();
    return result("Mastodon", true, null, data.url);
  } catch (e) {
    return result("Mastodon", false, e.message);
  }
}

async function postReddit(title, text) {
  if (!REDDIT_CLIENT_ID || !REDDIT_CLIENT_SECRET || !REDDIT_USERNAME || !REDDIT_PASSWORD) return skip("Reddit");

  // Reddit requires a specific User-Agent format or returns 403
  const UA = `script:the-hive-bot:v1.0 (by /u/${REDDIT_USERNAME})`;

  try {
    // Step 1: Get OAuth token via password grant
    const tokenRes = await fetch("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA,
      },
      body: `grant_type=password&username=${encodeURIComponent(REDDIT_USERNAME)}&password=${encodeURIComponent(REDDIT_PASSWORD)}`,
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return result("Reddit", false, `Auth failed: ${tokenData.error || JSON.stringify(tokenData).slice(0, 100)}`);
    }
    const { access_token } = tokenData;

    // Step 2: Submit post — Reddit ALWAYS returns 200, check json.errors for real errors
    const res = await fetch("https://oauth.reddit.com/api/submit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA,
      },
      body: new URLSearchParams({
        api_type: "json",
        sr: REDDIT_SUBREDDIT,
        kind: "self",
        title: title.slice(0, 300),
        text: text.slice(0, 40000),
        resubmit: "true",
        nsfw: "false",
        spoiler: "false",
      }).toString(),
    });
    const data = await res.json();

    // Reddit wraps errors in json.errors array
    const errors = data?.json?.errors;
    if (errors && errors.length > 0) {
      return result("Reddit", false, errors.map(e => e[1] || e[0]).join("; "));
    }

    // Extract post URL from response
    const postUrl = data?.json?.data?.url;
    return result("Reddit", true, null, postUrl || null);
  } catch (e) {
    return result("Reddit", false, e.message);
  }
}

async function postHashnode(title, content) {
  if (!HASHNODE_TOKEN || !HASHNODE_PUB_ID) return skip("Hashnode");
  try {
    const res = await fetch("https://gql.hashnode.com/", {
      method: "POST",
      headers: { Authorization: HASHNODE_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `mutation PublishPost($input: PublishPostInput!) { publishPost(input: $input) { post { url } } }`,
        variables: {
          input: {
            title: title.slice(0, 250),
            contentMarkdown: content,
            publicationId: HASHNODE_PUB_ID,
            tags: [
              { name: "AI", slug: "ai" },
              { name: "Automation", slug: "automation" },
              { name: "Building in Public", slug: "building-in-public" },
            ],
          },
        },
      }),
    });
    if (!res.ok) return result("Hashnode", false, await res.text());
    const data = await res.json();
    if (data.errors) return result("Hashnode", false, data.errors[0]?.message);
    return result("Hashnode", true, null, data.data?.publishPost?.post?.url);
  } catch (e) {
    return result("Hashnode", false, e.message);
  }
}

// ── HELPERS ───────────────────────────────────────────────────────────

function skip(platform) {
  console.log(`⚪ ${platform}: not configured (skipped)`);
  return { platform, ok: false, skipped: true };
}

function result(platform, ok, error, url) {
  if (ok) {
    console.log(`✅ ${platform}${url ? `: ${url}` : ""}`);
  } else {
    console.log(`❌ ${platform}: ${error?.slice(0, 100) || "failed"}`);
  }
  return { platform, ok, url: url || null };
}

// ── IMAGE GENERATION (Pollinations.ai — free, no key needed) ─────────

// Agent-specific visual prompts — shows what each agent is actually doing
const AGENT_VISUALS = [
  // Scout scanning the web
  "a sleek AI agent named Scout scanning thousands of glowing data streams, holographic news headlines flying past, dark neon-lit room, cyberpunk, cinematic 8K",
  // Quill writing content
  "an AI agent named Quill writing articles on a glowing holographic keyboard, words flowing like light streams, dark futuristic workspace, cinematic 8K",
  // Buzz posting to social media
  "an AI agent named Buzz broadcasting content to glowing social media platforms floating in space, Telegram Discord Bluesky icons, dark background, cinematic 8K",
  // Canvas designing visuals
  "an AI agent named Canvas painting digital art on holographic screens, colors exploding into beautiful designs, dark futuristic studio, cinematic 8K",
  // Forge writing business proposals
  "an AI agent named Forge crafting business proposals on glowing screens, handshake icons, contract documents floating in air, dark cinematic 8K",
  // Hunter finding clients
  "an AI agent named Hunter scanning the internet for freelance clients, radar screen with glowing dots, dark cyberpunk office, cinematic 8K",
  // Minion writing code
  "an AI agent named Minion writing code at high speed, green code raining down, multiple holographic screens, dark matrix-style room, cinematic 8K",
  // The full Hive working together
  "21 glowing AI agents working together in a futuristic hive-shaped command center, each at their own holographic station, bees and hexagons, dark cinematic 8K",
  // Pixel generating videos
  "an AI agent named Pixel generating cinematic videos frame by frame on holographic displays, film reels made of light, dark studio, cinematic 8K",
  // The Hive dashboard
  "a futuristic AI company dashboard showing 21 autonomous agents running 24/7, live metrics, hexagonal grid, golden amber and dark theme, cinematic 8K",
];

async function generatePostImage(topic, index = 0) {
  try {
    // Pick an agent-specific visual based on rotation index
    const agentVisual = AGENT_VISUALS[index % AGENT_VISUALS.length];
    const seed = Math.floor(Math.random() * 999999);
    const encoded = encodeURIComponent(agentVisual);
    const url = `https://image.pollinations.ai/prompt/${encoded}?width=1280&height=720&model=flux&seed=${seed}&nologo=true`;
    console.log("\n🖼️  Generating agent visual via Pollinations.ai...");
    const res = await fetch(url, { signal: AbortSignal.timeout(90000) }); // 90s — Flux takes 40-60s
    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      // Pollinations sometimes sends image/* or application/octet-stream — accept both
      if (ct.includes("image") || ct.includes("octet-stream") || res.url.includes("pollinations")) {
        console.log(`✅ Image ready: ${url.slice(0, 80)}...`);
        return url;
      }
    }
  } catch (e) {
    console.log("⚠️  Image generation skipped:", e.message);
  }
  return null;
}

// ── POSTING WITH IMAGES ───────────────────────────────────────────────

async function postTelegramPhoto(text, imageUrl) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return skip("Telegram");
  try {
    if (imageUrl) {
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, photo: imageUrl, caption: text.slice(0, 1024), parse_mode: "HTML" }),
      });
      if (res.ok) return result("Telegram", true, null);
    }
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text.slice(0, 4096), parse_mode: "HTML" }),
    });
    return result("Telegram", res.ok, res.ok ? null : await res.text());
  } catch (e) { return result("Telegram", false, e.message); }
}

async function postDiscordEmbed(text, imageUrl) {
  if (!DISCORD_WEBHOOK_URL) return skip("Discord");
  try {
    const payload = imageUrl
      ? { content: text.slice(0, 2000), embeds: [{ image: { url: imageUrl }, color: 0xf59e0b }] }
      : { content: text.slice(0, 2000) };
    const res = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return result("Discord", res.ok, res.ok ? null : await res.text());
  } catch (e) { return result("Discord", false, e.message); }
}

async function postBlueskyPhoto(text, imageUrl) {
  if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) return skip("Bluesky");
  try {
    const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: BLUESKY_HANDLE, password: BLUESKY_APP_PASSWORD }),
    });
    if (!sessionRes.ok) return result("Bluesky", false, "Auth failed");
    const { did, accessJwt } = await sessionRes.json();

    let embed;
    if (imageUrl) {
      try {
        const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
        const imgBuf = await imgRes.arrayBuffer();
        const blobRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.uploadBlob", {
          method: "POST",
          headers: { "Content-Type": "image/jpeg", Authorization: `Bearer ${accessJwt}` },
          body: imgBuf,
        });
        if (blobRes.ok) {
          const { blob } = await blobRes.json();
          embed = { $type: "app.bsky.embed.images", images: [{ image: blob, alt: text.slice(0, 100) }] };
        }
      } catch { /* image optional */ }
    }

    const record = { $type: "app.bsky.feed.post", text: text.slice(0, 300), createdAt: new Date().toISOString() };
    if (embed) record.embed = embed;

    const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessJwt}`, "Content-Type": "application/json" },
      body: JSON.stringify({ repo: did, collection: "app.bsky.feed.post", record }),
    });
    if (!postRes.ok) return result("Bluesky", false, await postRes.text());
    const { uri } = await postRes.json();
    const rkey = uri?.split("/").pop();
    return result("Bluesky", true, null, rkey ? `https://bsky.app/profile/${BLUESKY_HANDLE}/post/${rkey}` : null);
  } catch (e) { return result("Bluesky", false, e.message); }
}

// ── TWITTER/X — OAuth 1.0a with image upload ──────────────────────────
// Uses crosspost-compatible manual OAuth 1.0a signing

// ── TWITTER THREAD PARSER ─────────────────────────────────────────────
// Splits AI-generated thread content into individual tweet segments.
// Handles formats: "Tweet N:", "N/", "[N]", or plain double-newline blocks.
function parseThreadTweets(content, maxChars = 270) {
  const text = content.trim();

  // "Tweet N:" format (most common from AI prompts)
  if (/^Tweet\s*\d+\s*:/im.test(text)) {
    const parts = text.split(/\n*Tweet\s*\d+\s*:\s*/i).filter(t => t.trim());
    if (parts.length >= 2) return parts.map(t => t.trim().slice(0, maxChars));
  }

  // "N/" format (Twitter convention — e.g. "1/ Hook")
  if (/^\d+\//m.test(text)) {
    const parts = text.split(/\n*\d+\/\s*/m).filter(t => t.trim());
    if (parts.length >= 2) return parts.map(t => t.trim().slice(0, maxChars));
  }

  // "[N]" format
  if (/^\[\d+\]/m.test(text)) {
    const parts = text.split(/\n*\[\d+\]\s*/m).filter(t => t.trim());
    if (parts.length >= 2) return parts.map(t => t.trim().slice(0, maxChars));
  }

  // Fallback: split on double newlines, merge short blocks, cap at 8 tweets
  const paras = text.split(/\n\n+/).filter(p => p.trim());
  if (paras.length <= 1) return [text.slice(0, maxChars)];

  const tweets = [];
  let current = "";
  for (const para of paras) {
    const line = para.trim();
    const merged = current ? current + "\n\n" + line : line;
    if (current && merged.length > maxChars) {
      tweets.push(current.slice(0, maxChars));
      current = line;
    } else {
      current = merged;
    }
  }
  if (current) tweets.push(current.slice(0, maxChars));
  return tweets.slice(0, 8);
}

async function postTwitter(text, imageUrl) {
  if (!TWITTER_API_KEY || !TWITTER_API_SECRET || !TWITTER_ACCESS_TOKEN || !TWITTER_ACCESS_SECRET) {
    return skip("Twitter/X");
  }

  // Build OAuth 1.0a signature
  function buildOAuthHeader(method, url, params = {}) {
    const oauthParams = {
      oauth_consumer_key:     TWITTER_API_KEY,
      oauth_nonce:            Math.random().toString(36).slice(2) + Date.now().toString(36),
      oauth_signature_method: "HMAC-SHA256",
      oauth_timestamp:        Math.floor(Date.now() / 1000).toString(),
      oauth_token:            TWITTER_ACCESS_TOKEN,
      oauth_version:          "1.0",
    };
    const allParams = { ...oauthParams, ...params };
    const sorted = Object.keys(allParams).sort().map(k =>
      `${encodeURIComponent(k)}=${encodeURIComponent(allParams[k])}`
    ).join("&");
    const base = `${method}&${encodeURIComponent(url)}&${encodeURIComponent(sorted)}`;
    const signingKey = `${encodeURIComponent(TWITTER_API_SECRET)}&${encodeURIComponent(TWITTER_ACCESS_SECRET)}`;
    const signature = createHmac("sha256", signingKey).update(base).digest("base64");
    oauthParams.oauth_signature = signature;
    return "OAuth " + Object.keys(oauthParams).sort().map(k =>
      `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`
    ).join(", ");
  }

  try {
    // Upload image for the first tweet
    let mediaId = null;
    if (imageUrl) {
      try {
        const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
        if (imgRes.ok) {
          const b64 = Buffer.from(await imgRes.arrayBuffer()).toString("base64");
          const uploadUrl = "https://upload.twitter.com/1.1/media/upload.json";
          const uploadRes = await fetch(uploadUrl, {
            method:  "POST",
            headers: { Authorization: buildOAuthHeader("POST", uploadUrl), "Content-Type": "application/x-www-form-urlencoded" },
            body:    `media_data=${encodeURIComponent(b64)}`,
          });
          if (uploadRes.ok) mediaId = (await uploadRes.json()).media_id_string;
        }
      } catch { /* image upload optional */ }
    }

    const tweetUrl = "https://api.twitter.com/2/tweets";
    const tweets   = parseThreadTweets(text);

    // Post first tweet (with image)
    const firstBody = { text: tweets[0] };
    if (mediaId) firstBody.media = { media_ids: [mediaId] };

    const firstRes = await fetch(tweetUrl, {
      method:  "POST",
      headers: { Authorization: buildOAuthHeader("POST", tweetUrl), "Content-Type": "application/json" },
      body:    JSON.stringify(firstBody),
    });
    if (!firstRes.ok) return result("Twitter/X", false, await firstRes.text());

    const firstId = (await firstRes.json())?.data?.id;
    if (!firstId) return result("Twitter/X", false, "No tweet ID returned");

    // Reply chain for remaining tweets
    let lastId = firstId;
    for (const tweet of tweets.slice(1)) {
      await new Promise(r => setTimeout(r, 1500)); // brief pause between replies
      const replyBody = { text: tweet, reply: { in_reply_to_tweet_id: lastId } };
      const replyRes  = await fetch(tweetUrl, {
        method:  "POST",
        headers: { Authorization: buildOAuthHeader("POST", tweetUrl), "Content-Type": "application/json" },
        body:    JSON.stringify(replyBody),
      });
      if (replyRes.ok) {
        lastId = (await replyRes.json())?.data?.id || lastId;
      }
      // Continue even if a reply fails — partial thread is better than nothing
    }

    const threadLen = tweets.length > 1 ? ` (${tweets.length}-tweet thread)` : "";
    return result("Twitter/X", true, null, `https://x.com/i/web/status/${firstId}${threadLen}`);
  } catch (e) {
    return result("Twitter/X", false, e.message);
  }
}

// ── TELEGRAPH — Instant blog post, no account needed, Google-indexed ──
// telegra.ph is owned by Telegram. Zero setup. Every post gets a public URL.

async function postTelegraph(title, content) {
  try {
    // Convert markdown-ish text to Telegraph node array
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
    const nodes = paragraphs.map(p => ({ tag: "p", children: [p.trim().slice(0, 1000)] }));

    // Step 1: Create account (anonymous, one-time per run is fine)
    const accountRes = await fetch("https://api.telegra.ph/createAccount", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ short_name: "TheHive", author_name: "The Hive AI", author_url: "https://github.com" }),
    });
    if (!accountRes.ok) return result("Telegraph", false, "Account creation failed");
    const { ok: acOk, result: acData } = await accountRes.json();
    if (!acOk) return result("Telegraph", false, "Account creation failed");

    // Step 2: Create page
    const pageRes = await fetch("https://api.telegra.ph/createPage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_token: acData.access_token,
        title: title.slice(0, 256),
        author_name: "The Hive AI",
        content: nodes.slice(0, 50),  // max 50 nodes
        return_content: false,
      }),
    });
    if (!pageRes.ok) return result("Telegraph", false, "Page creation failed");
    const { ok: pgOk, result: pgData } = await pageRes.json();
    if (!pgOk) return result("Telegraph", false, "Page creation failed");

    return result("Telegraph", true, null, `https://telegra.ph/${pgData.path}`);
  } catch (e) {
    return result("Telegraph", false, e.message);
  }
}

// ── WRITE.AS — Free blog, Google-indexed, no account needed ───────────
// write.as allows anonymous posts via API. Each post gets a public URL.

async function postWriteAs(title, content) {
  try {
    const WRITEAS_TOKEN = process.env.WRITEAS_TOKEN; // optional — for named author
    const headers = { "Content-Type": "application/json" };
    if (WRITEAS_TOKEN) headers["Authorization"] = `Token ${WRITEAS_TOKEN}`;

    const res = await fetch("https://write.as/api/posts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        body: `# ${title}\n\n${content}`,
        title: title.slice(0, 200),
        font: "serif",
        lang: "en",
        rtl: false,
      }),
    });
    if (!res.ok) return result("Write.as", false, await res.text());
    const data = await res.json();
    const slug = data?.data?.slug || data?.data?.id;
    const url = slug ? `https://write.as/${slug}` : null;
    return result("Write.as", true, null, url);
  } catch (e) {
    return result("Write.as", false, e.message);
  }
}

// ── TUMBLR — OAuth 1.0a (HMAC-SHA1) ──────────────────────────────────

async function postTumblr(title, content) {
  if (!TUMBLR_CONSUMER_KEY || !TUMBLR_CONSUMER_SECRET || !TUMBLR_OAUTH_TOKEN || !TUMBLR_OAUTH_SECRET || !TUMBLR_BLOG) {
    return skip("Tumblr");
  }

  function buildTumblrOAuth(method, url) {
    const params = {
      oauth_consumer_key:     TUMBLR_CONSUMER_KEY,
      oauth_nonce:            Math.random().toString(36).slice(2) + Date.now().toString(36),
      oauth_signature_method: "HMAC-SHA1",
      oauth_timestamp:        Math.floor(Date.now() / 1000).toString(),
      oauth_token:            TUMBLR_OAUTH_TOKEN,
      oauth_version:          "1.0",
    };
    const sorted = Object.keys(params).sort()
      .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join("&");
    const base = `${method}&${encodeURIComponent(url)}&${encodeURIComponent(sorted)}`;
    const signingKey = `${encodeURIComponent(TUMBLR_CONSUMER_SECRET)}&${encodeURIComponent(TUMBLR_OAUTH_SECRET)}`;
    const sig = createHmac("sha1", signingKey).update(base).digest("base64");
    params["oauth_signature"] = sig;
    return "OAuth " + Object.keys(params).sort()
      .map(k => `${encodeURIComponent(k)}="${encodeURIComponent(params[k])}"`)
      .join(", ");
  }

  try {
    const url = `https://api.tumblr.com/v2/blog/${TUMBLR_BLOG}/post`;
    const auth = buildTumblrOAuth("POST", url);
    const body = new URLSearchParams({
      type: "text",
      title: title.slice(0, 255),
      body: content,
      tags: "ai,automation,theHive,buildinpublic,artificialintelligence",
    });
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (!res.ok) return result("Tumblr", false, await res.text());
    const data = await res.json();
    const postId = data?.response?.id_string || data?.response?.id;
    return result("Tumblr", true, null, postId ? `https://${TUMBLR_BLOG}/post/${postId}` : null);
  } catch (e) {
    return result("Tumblr", false, e.message);
  }
}

// ── RENTRY.CO — Zero-setup markdown blog, no account needed ──────────

async function postRentry(title, content) {
  try {
    // Step 1: get CSRF token
    const initRes = await fetch("https://rentry.co", {
      headers: { "User-Agent": "TheHive/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    const setCookie = initRes.headers.get("set-cookie") || "";
    const csrfMatch = setCookie.match(/csrftoken=([^;]+)/);
    if (!csrfMatch) return result("Rentry.co", false, "No CSRF token");
    const csrfToken = csrfMatch[1];

    // Step 2: publish paste as markdown blog
    const body = `# ${title}\n\n${content}`;
    const postRes = await fetch("https://rentry.co/api", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Referer":      "https://rentry.co",
        "Cookie":       `csrftoken=${csrfToken}`,
        "User-Agent":   "TheHive/1.0",
      },
      body: new URLSearchParams({
        csrfmiddlewaretoken: csrfToken,
        edit_code: Math.random().toString(36).slice(2, 10),
        text: body.slice(0, 200000),
      }).toString(),
      signal: AbortSignal.timeout(10000),
    });
    if (!postRes.ok) return result("Rentry.co", false, await postRes.text());
    const data = await postRes.json();
    if (data.status !== "200") return result("Rentry.co", false, data.content || "Failed");
    const postUrl = data.url ? `https://rentry.co/${data.url}` : null;
    return result("Rentry.co", true, null, postUrl);
  } catch (e) {
    return result("Rentry.co", false, e.message);
  }
}

// ── PINTEREST — Visual pins (long shelf-life, Google-indexed) ─────────

async function postPinterest(title, content, imageUrl) {
  if (!PINTEREST_TOKEN || !PINTEREST_BOARD_ID) return skip("Pinterest");
  try {
    const description = `${title}\n\n${content.slice(0, 400)}\n\n${process.env.NEXT_PUBLIC_APP_URL || "thehive.ai"}`;
    const mediaUrl = imageUrl || (() => {
      const seed = Math.floor(Math.random() * 99999);
      const enc = encodeURIComponent(`${title}, AI technology, digital art, vibrant colors, 4K`);
      return `https://image.pollinations.ai/prompt/${enc}?width=1000&height=1500&seed=${seed}&model=flux&nologo=true`;
    })();
    const res = await fetch("https://api.pinterest.com/v5/pins", {
      method: "POST",
      headers: { Authorization: `Bearer ${PINTEREST_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        title:        title.slice(0, 100),
        description:  description.slice(0, 500),
        board_id:     PINTEREST_BOARD_ID,
        link:         process.env.NEXT_PUBLIC_APP_URL || "https://thehive.ai",
        media_source: { source_type: "image_url", url: mediaUrl },
      }),
    });
    if (!res.ok) return result("Pinterest", false, await res.text());
    const data = await res.json();
    return result("Pinterest", true, null, `https://www.pinterest.com/pin/${data.id}/`);
  } catch (e) {
    return result("Pinterest", false, e.message);
  }
}

// ── GITHUB GIST — Zero-setup developer content, Google-indexed ────────

async function postGist(title, content) {
  try {
    const headers = { "Content-Type": "application/json", "User-Agent": "TheHive/1.0" };
    if (GITHUB_TOKEN) headers["Authorization"] = `Bearer ${GITHUB_TOKEN}`;
    const filename = title.slice(0, 60).replace(/[^a-zA-Z0-9 ]/g, "").trim().replace(/\s+/g, "-") + ".md";
    const body = `# ${title}\n\n${content}\n\n---\n*Posted by [The Hive AI](${process.env.NEXT_PUBLIC_APP_URL || "https://thehive.ai"}) — autonomous AI content system*`;
    const res = await fetch("https://api.github.com/gists", {
      method: "POST",
      headers,
      body: JSON.stringify({ description: title.slice(0, 255), public: true, files: { [filename]: { content: body } } }),
    });
    if (!res.ok) return result("GitHub Gist", false, await res.text());
    const data = await res.json();
    return result("GitHub Gist", true, null, data.html_url);
  } catch (e) {
    return result("GitHub Gist", false, e.message);
  }
}

// ── LINKEDIN — OAuth 2.0 (UGC Posts API) ──────────────────────────────

async function postLinkedIn(text) {
  if (!LINKEDIN_TOKEN) return skip("LinkedIn");
  try {
    // Get user URN first
    const meRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${LINKEDIN_TOKEN}`, "LinkedIn-Version": "202312" },
    });
    if (!meRes.ok) return result("LinkedIn", false, "Auth failed — token may be expired (60-day limit)");
    const me = await meRes.json();
    const urn = `urn:li:person:${me.sub}`;

    const body = {
      author: urn,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: text.slice(0, 3000) },
          shareMediaCategory: "NONE",
        },
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
    };

    const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LINKEDIN_TOKEN}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202312",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return result("LinkedIn", false, await res.text());
    const data = await res.json();
    const postId = data?.id?.split(":").pop();
    return result("LinkedIn", true, null, postId ? `https://www.linkedin.com/feed/update/${data.id}/` : null);
  } catch (e) {
    return result("LinkedIn", false, e.message);
  }
}

// ── NOSTR — Decentralized social, no account needed ───────────────────
// Nostr is a censorship-resistant protocol popular with AI/crypto devs.
// Just set NOSTR_PRIVATE_KEY (64-char hex) in GitHub Secrets.
// Generate: node -e "const c=require('node:crypto');console.log(c.randomBytes(32).toString('hex'))"

async function postNostr(content) {
  const privKeyHex = process.env.NOSTR_PRIVATE_KEY;
  if (!privKeyHex) return skip("Nostr");

  try {
    // Polyfill WebSocket for Node.js 20 (Node 22 has it built-in)
    if (typeof globalThis.WebSocket === "undefined") {
      try {
        const { WebSocket } = await import("ws");
        globalThis.WebSocket = WebSocket;
      } catch { /* ws not installed — will fail at publish */ }
    }

    // Dynamic import — gracefully skip if nostr-tools not installed
    let nostrTools;
    try {
      nostrTools = await import("nostr-tools");
    } catch {
      return skip("Nostr (nostr-tools not installed)");
    }

    const { finalizeEvent } = nostrTools;
    const sk = Uint8Array.from(Buffer.from(privKeyHex.slice(0, 64), "hex"));

    const event = finalizeEvent({
      kind: 1,
      content: content.slice(0, 900),
      tags: [
        ["t", "ai"], ["t", "aiagents"],
        ["t", "buildinpublic"], ["t", "automation"], ["t", "theHive"],
      ],
      created_at: Math.floor(Date.now() / 1000),
    }, sk);

    const relays = [
      "wss://relay.damus.io",
      "wss://nos.lol",
      "wss://relay.nostr.band",
      "wss://nostr.wine",
    ];

    for (const relayUrl of relays) {
      try {
        await new Promise((resolve, reject) => {
          const ws = new globalThis.WebSocket(relayUrl);
          const timer = setTimeout(() => { ws.close(); reject(new Error("timeout")); }, 8000);
          ws.onopen    = () => ws.send(JSON.stringify(["EVENT", event]));
          ws.onmessage = (msg) => {
            const d = JSON.parse(typeof msg.data === "string" ? msg.data : msg.data.toString());
            if (d[0] === "OK" && d[1] === event.id) {
              clearTimeout(timer); ws.close();
              d[2] ? resolve() : reject(new Error(d[3] || "relay rejected"));
            }
          };
          ws.onerror = () => { clearTimeout(timer); reject(new Error("ws error")); };
        });
        return result("Nostr", true, null, `https://nostr.band/${event.id}`);
      } catch { /* try next relay */ }
    }
    return result("Nostr", false, "All relays failed");
  } catch (e) {
    return result("Nostr", false, e.message);
  }
}

// ── SAVE TO SUPABASE BLOG ─────────────────────────────────────────────

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/-$/, "");
}

async function saveBlogPost(title, content, imageUrl, platformUrls) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.log("⚪ Blog save skipped — SUPABASE env vars not set");
    return;
  }

  const slug    = slugify(title) + "-" + Date.now().toString(36); // unique suffix
  const excerpt = content.split(/\n\n+/)[1]?.trim().slice(0, 300) || content.slice(0, 300);

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/posts`, {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "apikey":        serviceKey,
        "Authorization": `Bearer ${serviceKey}`,
        "Prefer":        "return=minimal",
      },
      body: JSON.stringify({
        title,
        slug,
        content,
        excerpt,
        image_url:     imageUrl || null,
        platform_urls: platformUrls || {},
        published_at:  new Date().toISOString(),
      }),
    });

    if (res.ok) {
      console.log(`✅ Blog post saved — blog/${slug}`);
      // Ping Google to crawl the new post + updated sitemap
      await pingSearchEngines(slug);
    } else {
      const err = await res.text();
      console.log(`⚠️  Blog save failed: ${res.status} ${err.slice(0, 100)}`);
    }
  } catch (e) {
    console.log(`⚠️  Blog save error: ${e.message}`);
  }
}

async function pingSearchEngines(slug) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://thehive.ai";
  const postUrl = encodeURIComponent(`${appUrl}/blog/${slug}`);
  const sitemapUrl = encodeURIComponent(`${appUrl}/sitemap.xml`);

  // Ping Google + Bing with the new post URL and sitemap
  const pings = [
    `https://www.google.com/ping?sitemap=${sitemapUrl}`,
    `https://www.bing.com/ping?sitemap=${sitemapUrl}`,
    // IndexNow (Bing, Yandex, Naver) — instant indexing
    `https://api.indexnow.org/indexnow?url=${postUrl}&key=thehive-indexnow`,
  ];

  for (const url of pings) {
    fetch(url, { signal: AbortSignal.timeout(5000) })
      .then(r => console.log(`🔍 Pinged ${new URL(url).hostname}: ${r.status}`))
      .catch(() => {}); // best effort
  }
}

// ── MAIN ─────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🐝 THE HIVE — Auto-Post Agent");
  console.log("================================");
  console.log(`Time: ${new Date().toISOString()}`);

  const { topic, angle, prompt, isHivePost } = pickTopic();
  console.log(`\n📌 Topic: ${topic}`);
  console.log(`🏷️  Type: ${isHivePost ? "THE HIVE (building in public)" : "Industry insight"}`);

  // Generate two versions of content:
  //   1. Tweet-thread format — for short-form platforms (Telegram, Bluesky, Discord, Reddit, Mastodon)
  //   2. Blog article format — for long-form platforms (Dev.to, Medium, Hashnode, Tumblr, Telegraph, Write.as, Gist)
  console.log("\n🤖 Generating content (short-form + blog article)...");
  let content, blogContent;
  try {
    content = await generateContent(prompt);
  } catch (err) {
    console.error("❌ AI generation failed:", err.message);
    process.exit(1);
  }
  try {
    // Generate a proper SEO blog article from the same topic
    const blogPrompt = toBlogArticlePrompt(topic, angle || topic, prompt);
    blogContent = await generateContent(blogPrompt);
  } catch {
    // If blog generation fails, fall back to tweet content for all platforms
    blogContent = content;
  }

  console.log("\n📝 Short-form content generated.");
  console.log(`📰 Blog article: ${blogContent.length} chars, ${blogContent.split(/\n/).filter(l => l.startsWith("##")).length} sections`);

  // Generate agent visual — rotates through different agent scenes
  const now = new Date();
  const visualIndex = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000) * 12 + Math.floor(now.getUTCHours() / 2);
  const imageUrl = await generatePostImage(topic, visualIndex);

  // Extract first meaningful chunk for short-form platforms
  const firstPara = content.split(/\n\n+/)[0]?.trim() || content.slice(0, 280);
  const title = topic;

  console.log("\n📤 Posting to all configured platforms...\n");

  const posts = await Promise.allSettled([
    // ── Short-form (tweet/thread format) ───────────────────────────
    postTelegramPhoto(content, imageUrl),         // Full thread + image
    postBlueskyPhoto(firstPara, imageUrl),        // First paragraph + image
    postTwitter(content, imageUrl),               // Full thread (auto-split into reply chain)
    postDiscordEmbed(content, imageUrl),          // Full thread + image embed
    postMastodon(firstPara),                      // First paragraph (500 char limit)
    postLinkedIn(content.slice(0, 3000)),         // Full thread (3000 char limit)
    postReddit(title, content),                   // Full thread as self post
    postNostr(firstPara),                         // Nostr note — devs/crypto community
    // ── Long-form blogs (SEO blog article format) ──────────────────
    postDevTo(title, blogContent),                // Full article — Google-indexed fast
    postMedium(title, blogContent),               // Full article — high DA
    postHashnode(title, blogContent),             // Full article — dev audience
    postTelegraph(title, blogContent),            // Instant blog — no setup needed
    postWriteAs(title, blogContent),              // Free blog — Google-indexed
    postRentry(title, blogContent),               // Markdown blog — zero setup
    postGist(title, blogContent),                 // GitHub Gist — developer audience
    postTumblr(title, blogContent),               // Tumblr — massive creative/tech audience
    // ── Visual platforms ──────────────────────────────────────────
    postPinterest(title, blogContent, imageUrl),  // Pinterest pin — long shelf-life
  ]);

  const results = posts.map(p => p.status === "fulfilled" ? p.value : { ok: false, error: String(p.reason) });
  const sent    = results.filter(r => r.ok).length;
  const skipped = results.filter(r => r.skipped).length;
  const failed  = results.filter(r => !r.ok && !r.skipped).length;

  console.log("\n📊 Post 1 results:");
  console.log(`  ✅ Posted:  ${sent}`);
  console.log(`  ⚪ Skipped: ${skipped} (not configured)`);
  console.log(`  ❌ Failed:  ${failed}`);

  // ── SAVE TO SUPABASE BLOG ─────────────────────────────────────────
  // Collect successful platform URLs for cross-linking
  const platformUrlMap = {};
  results.forEach(r => {
    if (r.ok && r.platform && r.url) platformUrlMap[r.platform.toLowerCase()] = r.url;
  });
  await saveBlogPost(title, blogContent, imageUrl, platformUrlMap);

  // ── SECOND POST: different topic, short-form only (no duplicate blog articles) ──
  console.log("\n⏳ Waiting 45s before second post...");
  await new Promise(r => setTimeout(r, 45_000));

  const topic2Data = pickTopic2();
  console.log(`\n📌 Post 2 Topic: ${topic2Data.topic}`);
  let content2;
  try {
    content2 = await generateContent(topic2Data.prompt);
  } catch {
    console.log("⚠️  Post 2 generation failed — skipping");
    content2 = null;
  }

  if (content2) {
    const firstPara2 = content2.split(/\n\n+/)[0]?.trim() || content2.slice(0, 280);
    const imageUrl2  = await generatePostImage(topic2Data.topic, visualIndex + 1);

    const posts2 = await Promise.allSettled([
      // Short-form only for second post — avoids duplicate blog articles
      postTelegramPhoto(content2, imageUrl2),
      postBlueskyPhoto(firstPara2, imageUrl2),
      postDiscordEmbed(content2, imageUrl2),
      postNostr(firstPara2),
    ]);

    const r2     = posts2.map(p => p.status === "fulfilled" ? p.value : { ok: false });
    const sent2  = r2.filter(r => r.ok).length;
    console.log(`📊 Post 2 results: ${sent2} posted`);
  }

  if (sent === 0 && !results.find(r => r.skipped)) {
    process.exit(1);
  }

  console.log("\n✨ Done!\n");
}

// Pick a DIFFERENT topic for the second post (offset by half the total pool)
function pickTopic2() {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const allTopics = [...HIVE_TOPICS, ...INDUSTRY_TOPICS, ...EXTENDED_HIVE_TOPICS];
  const idx2 = (dayOfYear * 12 + Math.floor(now.getUTCHours() / 2) + Math.floor(allTopics.length / 2)) % allTopics.length;
  return allTopics[idx2];
}

main().catch(err => {
  console.error("FATAL:", err.message);
  process.exit(1);
});

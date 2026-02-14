# Free Tools Guide — The Hive

> Every tool here is FREE (or has a generous free tier). No credit card needed to start.

---

## AI / LLM (The Agent Brains)

You need an AI model to power agents. Since Claude is paid, use these FREE alternatives:

### Option 1: Google Gemini (RECOMMENDED)
- **Free tier:** 15 requests/minute, 1M tokens/day
- **Models:** Gemini 2.0 Flash (fast), Gemini 2.5 Pro (smart)
- **Get API key:** https://aistudio.google.com/apikey
- **NPM package:** `@google/genai`
- **Why:** Most generous free tier. Fast. Good quality.

```bash
npm install @google/genai
```

```typescript
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
  model: "gemini-2.0-flash",
  contents: "Write a blog post about AI agents",
});
console.log(response.text);
```

### Option 2: Groq (FASTEST)
- **Free tier:** 30 requests/minute, 14,400 requests/day
- **Models:** LLaMA 3.3 70B, Mixtral, Gemma
- **Get API key:** https://console.groq.com/keys
- **NPM package:** `groq-sdk`
- **Why:** Insanely fast (500 tokens/sec). Good free limits.

```bash
npm install groq-sdk
```

```typescript
import Groq from "groq-sdk";
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const response = await groq.chat.completions.create({
  model: "llama-3.3-70b-versatile",
  messages: [{ role: "user", content: "Write a blog post about AI" }],
});
```

### Option 3: Ollama (100% LOCAL, UNLIMITED)
- **Free:** Completely free, runs on your computer
- **Models:** LLaMA 3, Mistral, Phi, Gemma, etc.
- **Install:** https://ollama.com/download
- **Why:** No API limits. Private. But needs decent hardware (8GB+ RAM).

```bash
# Install Ollama, then:
ollama pull llama3.2
ollama serve  # Starts API at http://localhost:11434
```

```typescript
// Call like any OpenAI-compatible API
const response = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  body: JSON.stringify({
    model: "llama3.2",
    messages: [{ role: "user", content: "Write a blog post" }],
  }),
});
```

### Option 4: OpenRouter (MANY MODELS, some free)
- **Free models:** Some models are free (DeepSeek, some Llama variants)
- **Get key:** https://openrouter.ai/keys
- **Why:** Access to 100+ models through one API. Some free, some cheap.

### Option 5: Hugging Face Inference API
- **Free tier:** Rate-limited but free
- **Get token:** https://huggingface.co/settings/tokens
- **Why:** Access to thousands of open-source models.

---

## Database (Supabase)

### Supabase Free Tier
- **Limit:** 2 projects, 50K rows, 500MB storage, 500MB bandwidth
- **Includes:** PostgreSQL, Realtime subscriptions, Auth, Storage, Edge Functions
- **Sign up:** https://supabase.com/dashboard
- **Why:** Everything we need. Realtime for live dashboard updates.

```bash
npm install @supabase/supabase-js
```

---

## Video Generation (FREE)

### Option 1: Replicate (RECOMMENDED)
- **Free:** Some models have free predictions
- **Models:** Stable Video Diffusion, AnimateDiff, text-to-video
- **Sign up:** https://replicate.com (GitHub login, free credits on signup)
- **NPM:** `replicate`

```bash
npm install replicate
```

```typescript
import Replicate from "replicate";
const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
const output = await replicate.run("stability-ai/stable-video-diffusion", {
  input: { image: "https://example.com/image.jpg" }
});
```

### Option 2: FFmpeg (100% FREE, LOCAL)
- **What:** Video editing, conversion, composition
- **Install:** https://ffmpeg.org/download.html
- **Why:** Combine images into videos, add text overlays, transitions. Unlimited.

```bash
# Install FFmpeg, then use from Node.js:
npm install fluent-ffmpeg
```

```typescript
import ffmpeg from "fluent-ffmpeg";
ffmpeg("input.mp4")
  .outputOptions("-vf", "drawtext=text='AI Generated':fontsize=24:fontcolor=white")
  .save("output.mp4");
```

### Option 3: Remotion (FREE, React-based videos)
- **What:** Create videos using React components
- **Free:** Open source, MIT license
- **Why:** Build videos programmatically with React. Perfect for social media content.

```bash
npx create-video@latest
```

---

## Image Generation (FREE)

### Option 1: Replicate — SDXL / Flux
- **Free:** Free credits on signup
- **Models:** SDXL, Flux Schnell (very fast), Stable Diffusion
- Same API as video above

### Option 2: Hugging Face — Stable Diffusion
- **Free:** Rate-limited inference API
- **Models:** Stable Diffusion XL, DALL-E mini, etc.

### Option 3: Pollinations.ai (NO API KEY NEEDED)
- **Free:** Completely free, no signup
- **How:** Just use a URL

```typescript
// Generate image via URL — no API key!
const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent("a futuristic AI company office")}`;
// Use this URL directly in <img> tags or download it
```

---

## Social Media Posting (FREE)

### Instagram — Graph API
- **Free:** Yes, with a Facebook Developer account
- **Setup:** https://developers.facebook.com → Create App → Instagram Graph API
- **Requires:** Facebook Page + linked Instagram Business/Creator account
- **Can do:** Post photos, videos, carousels, stories, reels

```typescript
// Post to Instagram (simplified)
// Step 1: Upload media
const media = await fetch(
  `https://graph.facebook.com/v21.0/${igUserId}/media`,
  {
    method: "POST",
    body: JSON.stringify({
      image_url: "https://your-cdn.com/image.jpg",
      caption: "Posted by AI agent Buzz #TheHive",
      access_token: process.env.INSTAGRAM_TOKEN,
    }),
  }
);
// Step 2: Publish
const { id } = await media.json();
await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media_publish`, {
  method: "POST",
  body: JSON.stringify({ creation_id: id, access_token: process.env.INSTAGRAM_TOKEN }),
});
```

### Twitter/X — API v2
- **Free tier:** 1,500 tweets/month (write), 500K tweets/month (read)
- **Setup:** https://developer.x.com → Create project
- **NPM:** `twitter-api-v2`

```bash
npm install twitter-api-v2
```

### LinkedIn — API
- **Free:** Post on behalf of authenticated user
- **Setup:** https://developer.linkedin.com

---

## Web Search (FREE)

### Brave Search API
- **Free tier:** 2,000 queries/month
- **Sign up:** https://brave.com/search/api/
- **Why:** No Google needed. Clean JSON results.

### SerpAPI (alternative)
- **Free tier:** 100 searches/month
- **Sign up:** https://serpapi.com

### DuckDuckGo Instant Answer (NO API KEY)
- **Free:** Unlimited, no key needed
- **Limitation:** Instant answers only, not full search

---

## Hosting (FREE)

### Vercel (RECOMMENDED for Next.js)
- **Free tier:** 100GB bandwidth, serverless functions, custom domain
- **Deploy:** `npx vercel`
- **Why:** Best Next.js hosting. One command deploy.

### Cloudflare Pages (alternative)
- **Free tier:** Unlimited bandwidth, 500 builds/month
- **Why:** Fastest CDN. Free custom domain + SSL.

### Railway (alternative)
- **Free tier:** $5 credit/month (enough for small projects)
- **Why:** Good for background workers / cron jobs.

---

## Messaging / OpenClaw (FREE)

### OpenClaw (self-hosted, open source)
- **Free:** 100% free, self-hosted
- **Install:** `npm install -g openclaw` or Docker
- **Channels:** WhatsApp, Discord, Telegram, Slack, Signal, iMessage, etc.
- **Why:** Connect agents to 19+ messaging platforms

### Discord Bot (FREE)
- **Free:** Create bot at https://discord.com/developers
- **Why:** Agents post updates to your Discord server

---

## Other Free Tools

| Tool | What | Free? | Link |
|------|------|-------|------|
| **GitHub API** | Code repos, PRs, issues | Yes | github.com/settings/tokens |
| **Resend** | Send emails | 3,000/month free | resend.com |
| **Upstash** | Redis + message queues | 10K requests/day free | upstash.com |
| **Cron-job.org** | Scheduled tasks | Free | cron-job.org |
| **Sharp** | Image processing (Node.js) | Free (open source) | npm install sharp |
| **Puppeteer** | Web scraping / screenshots | Free (open source) | npm install puppeteer |
| **Chart.js** | Data visualization | Free (open source) | chartjs.org |

---

## Quick Setup Checklist

Get these API keys (all free, takes ~20 minutes):

1. [ ] **Gemini API key** → https://aistudio.google.com/apikey
2. [ ] **Groq API key** → https://console.groq.com/keys
3. [ ] **Supabase project** → https://supabase.com/dashboard
4. [ ] **Replicate token** → https://replicate.com/account/api-tokens
5. [ ] **Vercel account** → https://vercel.com/signup
6. [ ] **Instagram/Facebook Developer** → https://developers.facebook.com
7. [ ] **Twitter/X Developer** → https://developer.x.com
8. [ ] **Brave Search key** → https://brave.com/search/api/
9. [ ] **Discord Bot** → https://discord.com/developers
10. [ ] (Optional) **Ollama** → https://ollama.com/download

Save all keys in `the-hive/.env.local`:
```env
# AI (pick one or more)
GEMINI_API_KEY=your-key
GROQ_API_KEY=your-key

# Database
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
SUPABASE_SERVICE_ROLE_KEY=your-key

# Media
REPLICATE_API_TOKEN=your-token

# Social
INSTAGRAM_TOKEN=your-token
TWITTER_API_KEY=your-key
TWITTER_API_SECRET=your-secret
TWITTER_ACCESS_TOKEN=your-token
TWITTER_ACCESS_SECRET=your-secret

# Search
BRAVE_SEARCH_API_KEY=your-key

# Hosting
VERCEL_TOKEN=your-token
```

---

## Cost Summary

| Service | Free Limit | Enough for? |
|---------|-----------|-------------|
| Gemini | 1M tokens/day | ~50 agent tasks/day |
| Groq | 14,400 req/day | ~200 agent tasks/day |
| Supabase | 50K rows | Months of data |
| Replicate | Free credits | ~50 images/videos |
| Vercel | 100GB bandwidth | Thousands of visitors |
| Instagram API | Unlimited posts | All you need |
| Twitter API | 1,500 tweets/month | Plenty |
| Brave Search | 2,000/month | Good for research |
| Discord Bot | Unlimited | All you need |
| **TOTAL COST** | **$0/month** | **Enough to launch and test** |

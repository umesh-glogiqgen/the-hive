# Deploy The Hive to Cloudflare Pages (CORRECT WAY)

## The Problem
https://the-hive.pages.dev/ is showing wrong content (3D Gibson visualization) because Cloudflare Pages needs special setup for Next.js apps with API routes.

## Solution: Install @cloudflare/next-on-pages

### Step 1: Install Cloudflare Next.js Adapter

```bash
cd c:/Users/HP/ship-faster/the-hive
npm install --save-dev @cloudflare/next-on-pages wrangler
```

### Step 2: Add Build Script to package.json

Edit `package.json` and add this script:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "pages:build": "npx @cloudflare/next-on-pages",
    "pages:deploy": "npm run pages:build && wrangler pages deploy .vercel/output/static",
    "start": "next start",
    "lint": "next lint"
  }
}
```

### Step 3: Update Cloudflare Pages Build Settings

Go to: https://dash.cloudflare.com → Workers & Pages → the-hive → Settings → Builds & deployments

**Change these settings:**
```
Framework preset: None
Build command: npx @cloudflare/next-on-pages
Build output directory: .vercel/output/static
Root directory: / (leave empty)
Node version: 20.x
```

### Step 4: Add Environment Variables

In Cloudflare Pages → Settings → Environment variables (add to both Production and Preview):

```
NEXT_PUBLIC_SUPABASE_URL=https://oyvcvkkehkvjdmqmzcmy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (copy from .env.local)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (copy from .env.local)
GROQ_API_KEY=gsk_IEv... (copy from .env.local)
GEMINI_API_KEY=AIzaSyDw... (copy from .env.local)
TELEGRAM_BOT_TOKEN=8035125936:AAF2ubJwtk4Ckma8KiLGEPCkptIX2T1fNMo
TELEGRAM_CHAT_ID=6961537117
BLUESKY_HANDLE=kevin122-06.bsky.social
BLUESKY_APP_PASSWORD=dbij-oela-rtef-lyzl
```

### Step 5: Commit and Push Changes

```bash
git add package.json
git commit -m "chore: add Cloudflare Pages adapter"
git push origin main
```

### Step 6: Trigger New Deployment

1. Go to Cloudflare Pages → Deployments tab
2. Wait for automatic deployment (triggered by git push)
3. OR click "Retry deployment" on latest build

### Step 7: Verify Deployment

Once deployed, https://the-hive.pages.dev/ should show:
- ✅ "An AI Company That Actually Makes Money" headline
- ✅ 7 agent cards with gradient backgrounds
- ✅ VoxYZ design (organic shapes, brutal shadows, wavy underlines)
- ✅ Revenue dashboard: $3,240
- ✅ All pages work: /, /jobs, /gallery, /content, /revenue
- ✅ API routes work: /api/agents, /api/tasks, etc.

## Why This is Needed

Cloudflare Pages normally only supports static websites. Next.js with API routes needs server-side processing.

`@cloudflare/next-on-pages` converts your Next.js app to run on Cloudflare Workers, allowing:
- Server-side API routes
- Dynamic rendering
- Real-time features
- Supabase connections

## Alternative: Vercel (Easier)

If Cloudflare is too complex, you can deploy to Vercel in 30 seconds:

```bash
npm install -g vercel
cd c:/Users/HP/ship-faster/the-hive
vercel
```

Follow prompts → done! Your site will be live at `the-hive.vercel.app`

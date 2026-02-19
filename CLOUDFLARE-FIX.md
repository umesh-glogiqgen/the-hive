# Fix Cloudflare Pages Deployment

## Problem
The site at https://the-hive.pages.dev/ is showing 3D Gibson visualization instead of The Hive.

## Root Cause
Cloudflare Pages is either:
1. Deploying from wrong directory (www.voxyz.space instead of root)
2. Using wrong build settings
3. Missing Next.js configuration

## Solution

### Step 1: Check Build Settings
Go to: https://dash.cloudflare.com → Workers & Pages → the-hive → Settings → Builds & deployments

**Required Settings:**
```
Framework preset: Next.js (Static HTML Export)
Build command: npm run build
Build output directory: .next
Root directory: / (leave empty)
Node version: 20.x
```

### Step 2: Update next.config.ts
The config needs to export static HTML for Cloudflare Pages:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',  // ADD THIS LINE
  images: {
    unoptimized: true,  // ADD THIS LINE (required for static export)
  },
  devIndicators: false,
};

export default nextConfig;
```

### Step 3: Add Environment Variables
In Cloudflare Pages → Settings → Environment variables:

**Production & Preview:**
```
NEXT_PUBLIC_SUPABASE_URL=https://oyvcvkkehkvjdmqmzcmy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (from .env.local)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (from .env.local)
GROQ_API_KEY=gsk_IEv... (from .env.local)
GEMINI_API_KEY=AIzaSyDw... (from .env.local)
TELEGRAM_BOT_TOKEN=8035125936:AAF2ubJwtk4Ckma8KiLGEPCkptIX2T1fNMo
TELEGRAM_CHAT_ID=6961537117
BLUESKY_HANDLE=kevin122-06.bsky.social
BLUESKY_APP_PASSWORD=dbij-oela-rtef-lyzl
```

### Step 4: Clean Build & Redeploy
After making these changes:
1. Save all settings
2. Go to Deployments tab
3. Click "Retry deployment" on latest build
4. Wait 2-3 minutes
5. Check https://the-hive.pages.dev/

## Alternative: Use @cloudflare/next-on-pages

If static export doesn't work, you can use Cloudflare's Next.js adapter:

```bash
npm install --save-dev @cloudflare/next-on-pages
```

Then update build command to:
```
npx @cloudflare/next-on-pages
```

Output directory:
```
.vercel/output/static
```

## Verify Deployment
Once deployed, you should see:
- ✅ "An AI Company That Actually Makes Money" headline
- ✅ 7 agent cards (Quill, Canvas, Spark, Minion, Hunter, Forge, Hivemind)
- ✅ VoxYZ-style design (organic shapes, brutal shadows)
- ✅ Revenue dashboard showing $3,240

**NOT:** 3D Gibson mainframe visualization

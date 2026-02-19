# Deploy The Hive to Vercel (EASIEST WAY)

## Why Vercel?
- Made by the creators of Next.js
- Automatic configuration (no setup needed)
- Works perfectly with API routes
- Free tier includes everything you need
- Deploy in 60 seconds

## Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

## Step 2: Login to Vercel

```bash
vercel login
```

Follow prompts to login with GitHub.

## Step 3: Deploy

```bash
cd c:/Users/HP/ship-faster/the-hive
vercel
```

Answer the prompts:
```
? Set up and deploy "c:\Users\HP\ship-faster\the-hive"? [Y/n] y
? Which scope do you want to deploy to? [Your account]
? Link to existing project? [y/N] n
? What's your project's name? the-hive
? In which directory is your code located? ./
? Want to override the settings? [y/N] n
```

Vercel will automatically:
- ✅ Detect it's a Next.js app
- ✅ Configure build settings
- ✅ Deploy your site
- ✅ Give you a URL: `the-hive.vercel.app` or `the-hive-xxx.vercel.app`

## Step 4: Add Environment Variables

Go to your Vercel dashboard: https://vercel.com/dashboard

1. Click your project → Settings → Environment Variables
2. Add these variables:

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

3. Click "Save"
4. Go to Deployments tab → click "..." on latest → "Redeploy"

## Step 5: Done!

Your site is live at `https://the-hive.vercel.app`

## Auto-Deploy on Push

Once connected:
- Every `git push` → automatic deployment
- Every pull request → preview deployment
- Zero configuration needed

## Vercel vs Cloudflare

| Feature | Vercel | Cloudflare Pages |
|---------|--------|------------------|
| Next.js Support | ✅ Perfect (same company) | ⚠️ Needs adapter |
| API Routes | ✅ Works out of box | ⚠️ Needs Workers setup |
| Setup Time | 60 seconds | 30+ minutes |
| Windows Support | ✅ Perfect | ❌ Issues |
| Free Tier | ✅ 100GB bandwidth | ✅ Unlimited bandwidth |

## Cost
Both are free for your use case. Vercel free tier includes:
- 100GB bandwidth/month
- Unlimited deployments
- Automatic SSL
- Global CDN
- Preview deployments

More than enough for The Hive.

## Next Steps After Deploy

1. Test your site at `the-hive.vercel.app`
2. Add custom domain if you want (optional)
3. Share your URL!

That's it! No build configuration, no adapters, no Windows issues.

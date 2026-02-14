# Deploy The Hive to GitHub + Cloudflare Pages

## Step 1: Push to New GitHub Repository

After creating a new repo on GitHub, run these commands:

```bash
cd "c:\Users\HP\ship-faster\the-hive"

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: The Hive - 20 autonomous AI agents

- 5 teams: Content, Dev, Research, Business, Operations
- 20 specialized agents working autonomously
- Next.js 15 + Supabase + Gemini AI
- Real-time dashboard with live agent status
- Autopilot pipelines for content, development, research
- Social media posting (Telegram, Bluesky, Twitter)
- Image/video generation with Pollinations.ai
- Job hunting and proposal generation
- SEO optimization and trend research

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

# Connect to your new GitHub repo (REPLACE with your URL)
git remote add origin https://github.com/YOUR_USERNAME/the-hive.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Replace `YOUR_USERNAME/the-hive` with your actual repository URL from GitHub!**

---

## Step 2: Deploy to Cloudflare Pages

### 2.1 Connect Repository

1. Go to: https://dash.cloudflare.com/
2. Click **"Pages"** → **"Create a project"**
3. Click **"Connect to Git"**
4. Select your new repository: `the-hive`
5. Click **"Begin setup"**

### 2.2 Build Settings

| Setting | Value |
|---------|-------|
| Framework preset | Next.js |
| Build command | `npm run build` |
| Build output directory | `.next` |
| Root directory | `/` |
| Node version | `20.x` |

### 2.3 Environment Variables (CRITICAL!)

Add these environment variables in Cloudflare Pages:

```env
# AI Models (REQUIRED - copy from .env.local)
GEMINI_API_KEY=AIzaSyDwHQfVlzX54BP2Bj-FlFH1e_POHTlApxU
GROQ_API_KEY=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
CEREBRAS_API_KEY=csk-pnd6prmj9dx6cxnttckw8me44jjjrcrx4hdrj998dh6twfr9
OPENROUTER_API_KEY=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

# Database (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://oyvcvqijzsmqbsjgoiza.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_wm4rHvOIT8yzTnyiyYJB9g_HXq608bi
SUPABASE_SERVICE_ROLE_KEY=sb_secret_-s3vAKJZsd-5jeyWB0d3Xg_Y8jHcVvI

# Social Media (OPTIONAL)
TELEGRAM_BOT_TOKEN=8035125936:AAF2ubJwtk4Ckma8KiLGEPCkptIX2T1fNMo
TELEGRAM_CHAT_ID=6961537117
BLUESKY_HANDLE=kevin122-06.bsky.social
BLUESKY_APP_PASSWORD=dbij-oela-rtef-lyzl

# UI/UX (OPTIONAL)
FIGMA_API_TOKEN=figd_GIdL2oW00nczXsQsZ8aSpeeAZLK2XccoSkg1rnlW
```

**HOW TO ADD:**
- Click "Add variable" for each one
- Variable name = left side (e.g., `GEMINI_API_KEY`)
- Value = right side (e.g., `AIzaSy...`)
- Click "Save"

### 2.4 Deploy!

1. Click **"Save and Deploy"**
2. Wait 2-3 minutes
3. Your site will be live at: `https://the-hive-xyz.pages.dev`

---

## Step 3: Verify Deployment

1. Visit your live URL
2. You should see The Hive dashboard
3. Check agent status cards
4. Submit a test task
5. Watch agents work in real-time!

---

## Troubleshooting

### Build fails?
- Check Node version is set to `20.x`
- Verify all environment variables are added correctly
- Check build logs for missing dependencies

### Dashboard loads but agents don't work?
- Check Supabase environment variables
- Verify Gemini API key is valid
- Check browser console for errors

### Database errors?
- Run `supabase-setup.sql` in your Supabase SQL editor
- Check Supabase service role key is correct

---

## Cloudflare Pages Benefits

✅ **100% FREE Forever**
✅ **Unlimited bandwidth** (unlike Vercel's 100GB limit)
✅ **Unlimited requests**
✅ **500 builds/month**
✅ **Global CDN** - fastest worldwide
✅ **Free SSL + Custom domains**
✅ **Automatic deployments** on git push
✅ **Zero config** - just works with Next.js

---

## Post-Deployment

After successful deployment, you can:
- Set up a custom domain
- Enable automatic deployments (on every git push)
- Add more agents and features
- Share your live AI company with the world!

**Live URL**: `https://the-hive-xyz.pages.dev` (replace with your actual URL)

---

Built with ❤️ using Next.js 15, Supabase, Gemini AI, and 20 autonomous agents!

# 🚀 START NOW - THE HIVE v1

## QUICK START (3 STEPS)

### 1. Start Server
```bash
npm run dev
```

### 2. Open Browser
```
http://localhost:3000/simple
```

### 3. Watch Agents Work
- Auto-starts immediately
- Runs every 30 seconds
- Shows results in real-time

---

## ⚡ QUICK FIX SCRIPT

**Windows:**
```bash
cd the-hive
QUICK-FIX.bat
```

**Mac/Linux:**
```bash
cd the-hive
chmod +x QUICK-FIX.sh
./QUICK-FIX.sh
```

---

## 🔧 IF SOMETHING BREAKS

### Images not loading?
- Wait 5-10 seconds for Pollinations.ai to generate
- Refresh page
- Check browser console for errors

### No social posts?
- Check Telegram: `@your_bot_name`
- Check Bluesky: `kevin122-06.bsky.social`
- Posts happen when Quill agent runs (every 30s)

### Agents not running?
1. Check terminal for errors
2. Make sure `.env.local` exists
3. Restart dev server: `Ctrl+C` then `npm run dev`

---

## ✅ WHAT WORKS

- ✅ Scout finds AI topics (with fallback)
- ✅ Quill writes content + posts to Telegram & Bluesky
- ✅ Canvas generates AI images
- ✅ Spark creates product ideas
- ✅ Minion generates code
- ✅ Hunter finds jobs (with fallback)
- ✅ Forge creates strategies

---

## 🚀 DEPLOY TO VERCEL

```bash
# Build locally first
npm run build

# Deploy
vercel --prod

# Add env vars in Vercel dashboard:
# - GROQ_API_KEY
# - TELEGRAM_BOT_TOKEN
# - TELEGRAM_CHAT_ID
# - BLUESKY_HANDLE
# - BLUESKY_APP_PASSWORD
```

**Production URL:** `your-app.vercel.app/simple`

---

## 📱 CHECK POSTS

**Telegram:** Open your channel/chat
**Bluesky:** https://bsky.app/profile/kevin122-06.bsky.social

Posts appear as "✍️ Quill: [content] #TheHive #AI"

---

## 🆘 NEED HELP?

1. Check terminal for error messages
2. Check browser console (F12)
3. Read `V1-DEPLOYMENT.md` for details

**It's working if:**
- Page shows countdown timer
- Agents show ✅ COMPLETED
- Results accumulate every 30 seconds
- Telegram/Bluesky show new posts

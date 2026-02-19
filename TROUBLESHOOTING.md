# Troubleshooting Guide - Daemon Not Working

## Problem: Daemon shows "Starting agents..." but no results

The daemon is running but agents aren't producing output.

---

## Quick Fix Steps

### Step 1: Check Environment Variables

```bash
npm run check-env
```

This will show you which environment variables are missing.

**Required variables:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GROQ_API_KEY`

### Step 2: Create `.env.local` file

If missing, create `the-hive/.env.local`:

```bash
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.....
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.....

# Groq AI (Required for content generation)
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Telegram (Optional - for posting to Telegram)
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=-1001234567890

# Google Gemini (Optional - alternative AI)
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 3: Restart Everything

1. **Stop daemon**: `Ctrl+C` in Terminal 2
2. **Stop dev server**: `Ctrl+C` in Terminal 1
3. **Start dev server**: `npm run dev` in Terminal 1
4. **Start daemon**: `npm run daemon` in Terminal 2

### Step 4: Check Daemon Output

With the updated daemon, you should now see:

```
[Date] RUN #1 - Starting agents...
   Status: 200 OK
   Response: {
     "success": true,
     "results": { ... }
   }
✅ SUCCESS
   🔍 Scout: Found 5 topics
   ✍️  Quill: Wrote 287 words
   🎨 Canvas: Generated image
   🎯 Hunter: Found 3 jobs
📊 Stats: 1 successes, 0 errors
⏳ Next run in 30 seconds...
```

---

## Common Issues & Solutions

### Issue 1: "HTTP 500" Error

**Cause**: Environment variables not set or incorrect

**Solution**:
1. Run `npm run check-env`
2. Fix missing/incorrect variables in `.env.local`
3. Restart dev server

### Issue 2: "fetch failed" or "ECONNREFUSED"

**Cause**: Next.js dev server not running

**Solution**:
1. Make sure Terminal 1 has `npm run dev` running
2. Check http://localhost:3000 loads in browser
3. Then start daemon in Terminal 2

### Issue 3: Agent Errors (Scout, Quill, etc.)

**Scout Fails**:
- Check internet connection
- Google News RSS may be temporarily unavailable
- Agent will retry on next run

**Quill Fails**:
- **"No Scout data found"**: Wait for Scout to run successfully first
- **GROQ_API_KEY error**: Check API key is valid
- Get free key at: https://console.groq.com

**Canvas Fails**:
- **"No Quill data found"**: Wait for Quill to complete
- Pollinations.ai is free and unlimited, should work

**Hunter Fails**:
- RemoteOK API may be rate-limited
- Will retry on next run

### Issue 4: No Outputs in Database

**Check Supabase Connection**:
1. Visit your Supabase project dashboard
2. Go to Table Editor
3. Check if `agent_outputs` table exists
4. Run the schema from `supabase-outputs-schema.sql`

**Create Table**:
```sql
CREATE TABLE agent_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('content', 'image', 'code', 'job', 'analysis')),
  title TEXT NOT NULL,
  description TEXT,
  content JSONB DEFAULT '{}',
  url TEXT,
  status TEXT DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE agent_outputs;
```

### Issue 5: Daemon Hangs/Times Out

**Cause**: Network issues or API slowness

**Fix**: The updated daemon now has:
- 60-second timeout
- Better error messages
- Shows HTTP status codes

If still hanging:
1. Check internet connection
2. Try manual API call: `curl -X POST http://localhost:3000/api/engine/auto`
3. Check Next.js terminal for errors

---

## Testing Individual Components

### Test 1: API Endpoint

```bash
curl -X POST http://localhost:3000/api/engine/auto
```

Should return JSON with `success: true`

### Test 2: Supabase Connection

1. Visit http://localhost:3000/pipeline
2. Should show "Loading..." then outputs
3. If error, check Supabase keys

### Test 3: Live Page

1. Visit http://localhost:3000/live
2. Should show daemon status
3. Should fetch existing outputs

---

## Get More Help

### View Server Logs

Check Terminal 1 (dev server) for errors:
- `🤖 Starting auto-pilot engine...`
- `✅ Auto-pilot complete:`
- Any error messages

### View Daemon Logs

Check Terminal 2 (daemon) for:
- HTTP status codes
- Full JSON responses
- Individual agent errors

### View Browser Console

1. Open DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests

---

## Still Not Working?

### Manual API Test

Run this in Terminal 3:
```bash
curl -X POST http://localhost:3000/api/engine/auto -H "Content-Type: application/json" -v
```

This will show you exactly what's happening.

### Check Specific Agent

Edit `app/api/engine/auto/route.ts` to run only one agent:
```typescript
const results = {
  scout: await runScout(),
  // quill: await runQuill(), // Comment out
  // canvas: await runCanvas(), // Comment out
  // hunter: await runHunter() // Comment out
}
```

Then restart and see if Scout alone works.

---

## Success Checklist

✅ Environment variables set (`npm run check-env`)
✅ Dev server running (`npm run dev` in Terminal 1)
✅ Daemon running (`npm run daemon` in Terminal 2)
✅ Daemon shows "✅ SUCCESS" messages
✅ `/live` page shows "DAEMON RUNNING"
✅ `/pipeline` page shows outputs
✅ `/results` page shows completed work

If all checked, you're good to go! 🎉

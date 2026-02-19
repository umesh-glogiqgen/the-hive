# THE HIVE V1 - COMPLETE SETUP GUIDE

## ✅ WHAT YOU HAVE NOW

1. ✅ **`/live`** - Watch agents work in real-time (demo mode)
2. ✅ **`/pipeline`** - See real agent outputs (connects to Supabase)
3. ✅ **Flow documented** - Clear explanation of how it works
4. ✅ **Database schema** - Ready to run

---

## 🎯 THE SYSTEM

```
┌──────────────┐
│    AGENTS    │ 7 agents doing real work
└──────┬───────┘
       ↓
┌──────────────┐
│   SUPABASE   │ Stores real outputs
└──────┬───────┘
       ↓
┌──────────────┐
│  /pipeline   │ Displays outputs automatically
└──────────────┘
```

---

## 🚀 QUICK START (3 Steps)

### Step 1: Set up Supabase (5 minutes)

```bash
# 1. Go to https://supabase.com
# 2. Create new project: "the-hive"
# 3. Wait for project to be ready
```

**Get your credentials:**
- Project URL: `https://xxxxx.supabase.co`
- Anon key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- Service role key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

**Run the schema:**
1. Go to SQL Editor in Supabase dashboard
2. Copy/paste contents of `supabase-outputs-schema.sql`
3. Click "Run"
4. ✅ Table created with sample data!

---

### Step 2: Add environment variables

Create `.env.local`:
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...

# Groq AI (you have this)
GROQ_API_KEY=gsk_...

# Telegram (you have this)
TELEGRAM_BOT_TOKEN=123456789:ABC...
TELEGRAM_CHAT_ID=-100...
```

---

### Step 3: Test it!

```bash
# Start server
pnpm dev

# Visit pipeline
http://localhost:3000/pipeline
```

**You should see:**
- 5 sample outputs (from schema)
- ✍️ 1 Content
- 🎨 1 Image
- 💻 1 Code
- 🎯 1 Job
- 📈 1 Analysis

✅ **IT WORKS!** The pipeline pulls REAL data from Supabase!

---

## 📊 WHAT EACH PAGE DOES

### `/` - Home
- Landing page
- Navigation buttons
- Links to all features

### `/live` - Live Demo
- **Demo mode** (client-side simulation)
- Shows agents working
- Good for presentations
- No database needed

### `/pipeline` - Real Outputs
- **Production mode** (real database)
- Shows what agents actually build
- Pulls from Supabase
- Auto-updates in real-time

### `/dashboard` - Monitoring
- **Real-time status** (needs Supabase agents table)
- Shows agent status
- For production monitoring

---

## 🔄 THE COMPLETE FLOW

### Current State (v1.0):
```
1. Sample data in Supabase ✅
2. /pipeline displays it ✅
3. Real-time updates work ✅
```

### Next: Build Agent Engine (v1.1):
```
1. Create agent services
2. Build /api/engine/run endpoint
3. Agents create real outputs
4. /pipeline displays them automatically
```

### Final: Full Automation (v1.2):
```
1. Add cron job (runs every 30 min)
2. Agents work autonomously
3. Outputs appear automatically
4. Telegram notifications sent
```

---

## 🎯 CURRENT CAPABILITIES

### ✅ Working Now:
- Home page with navigation
- Live demo (/live)
- Pipeline page (/pipeline)
- Supabase connection
- Real-time updates
- Sample data display

### ⏳ Next Phase:
- Agent services (Scout, Quill, Canvas, etc.)
- Engine API endpoint
- Real AI generation
- Telegram posting
- Auto-pilot mode

### 🚀 Future:
- Cron job automation
- 21 agents (5 teams)
- Advanced analytics
- Product detail pages
- User accounts

---

## 📁 FILE STRUCTURE

```
the-hive/
├── app/
│   ├── page.tsx                    # Home
│   ├── live/page.tsx               # Live demo ✅
│   ├── pipeline/page.tsx           # Real outputs ✅
│   └── dashboard/page.tsx          # Monitoring
│
├── lib/
│   └── supabase/
│       └── client.ts               # Supabase connection ✅
│
├── supabase-outputs-schema.sql    # Database setup ✅
├── THE-FLOW.md                     # Flow documentation ✅
└── V1-SETUP-GUIDE.md               # This file ✅
```

---

## 🧪 TEST THE SYSTEM

### Test 1: View Sample Data
```bash
# Visit
http://localhost:3000/pipeline

# You should see:
- 5 output cards
- Different types (content, image, code, job, analysis)
- Agent names
- Timestamps
```

### Test 2: Filter by Type
```bash
# Click filter buttons
- "Content" → Shows 1 item
- "Images" → Shows 1 item
- "Code" → Shows 1 item
- "Jobs" → Shows 1 item
- "All" → Shows all 5
```

### Test 3: Real-Time Updates
```bash
# In Supabase SQL Editor, run:
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description)
VALUES ('quill', 'Quill', 'content', 'Test Post', 'This is a test');

# In browser (/pipeline):
# → New card appears automatically!
# → No refresh needed!
```

✅ **If all 3 tests pass, your system is working!**

---

## 🎯 WHAT'S NEXT?

### Phase 1: Build One Agent (Scout)
- Create `lib/services/scout-service.ts`
- Scrape Google News RSS
- Save to Supabase
- See output on /pipeline

### Phase 2: Build Engine API
- Create `app/api/engine/run/route.ts`
- Run Scout when called
- Return success/fail
- Test with Postman

### Phase 3: Add More Agents
- Quill (writer)
- Canvas (images)
- Hunter (jobs)
- See all outputs on /pipeline

### Phase 4: Automate
- Add cron job
- Runs every 30 minutes
- Agents work autonomously
- Check /pipeline for new outputs

---

## 🔧 TROUBLESHOOTING

### Pipeline shows "No outputs yet"
**Problem:** Supabase not connected
**Fix:**
1. Check `.env.local` has correct keys
2. Run `supabase-outputs-schema.sql`
3. Verify table exists in Supabase dashboard

### "Supabase client not found" error
**Problem:** Environment variables not loaded
**Fix:**
1. Restart dev server: `pnpm dev`
2. Check `.env.local` file exists
3. Verify keys are correct

### Real-time not working
**Problem:** Realtime not enabled
**Fix:**
1. Go to Supabase dashboard
2. Database → Replication
3. Verify `agent_outputs` is enabled
4. Toggle off/on if needed

---

## 📊 METRICS TO TRACK

After setup:
- ✅ Pipeline page loads
- ✅ Sample data visible
- ✅ Filters work
- ✅ Real-time updates work

After Agent Engine:
- ✅ Agents create outputs
- ✅ Appear on /pipeline automatically
- ✅ Posted to Telegram

After Automation:
- ✅ Runs every 30 minutes
- ✅ ~48 runs per day
- ✅ ~336 outputs per day

---

## ✅ SUCCESS CHECKLIST

**Setup Complete:**
- [ ] Supabase project created
- [ ] Schema ran successfully
- [ ] Environment variables added
- [ ] Dev server running
- [ ] /pipeline shows sample data

**System Working:**
- [ ] Can view all outputs
- [ ] Filters work correctly
- [ ] Real-time updates work
- [ ] No console errors

**Ready for Agents:**
- [ ] Flow documented
- [ ] Database structure clear
- [ ] API plan defined
- [ ] Ready to build services

---

## 🎉 YOU'RE READY!

Your v1 system is **live and working**:
- ✅ /live for demos
- ✅ /pipeline for real outputs
- ✅ Database connected
- ✅ Real-time updates
- ✅ Clear flow documented

**Next:** Build the agent services to create real outputs!

---

## 📚 KEY FILES TO UNDERSTAND

1. **THE-FLOW.md** - How everything connects
2. **supabase-outputs-schema.sql** - Database structure
3. **app/pipeline/page.tsx** - Displays outputs
4. **This file** - Setup instructions

**Read these 4 files and you'll understand the complete system!**

---

## 🚀 READY TO BUILD AGENTS?

See `THE-FLOW.md` for agent implementation details!

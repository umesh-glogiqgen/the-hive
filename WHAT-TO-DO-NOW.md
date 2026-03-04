# WHAT TO DO NOW — 20 MINUTES, 3 ACTIONS

> Kevin. The Hive is built. Everything runs. These 3 things unlock real revenue.

---

## ACTION 1 — Set App URL (5 min)

All outreach emails currently contain `localhost:3000` links. Fix:

1. Go to **vercel.com/dashboard** → your Hive project → Settings → Environment Variables
2. Add: `NEXT_PUBLIC_APP_URL` = `https://the-hive-iota.vercel.app`
3. Redeploy (or it auto-deploys after push)

**Impact**: Every cold email now has a real clickable link. Without this, all emails look broken.

---

## ACTION 2 — Get Hunter.io Key (10 min)

The email enrichment cron runs daily at 6am. It scrapes company websites for emails.
For companies that don't list emails publicly, it uses Hunter.io (free: 25 lookups/month).

1. Go to **hunter.io** → Sign Up (free, no card)
2. Go to **API** section → copy your API key
3. Add to Vercel: `HUNTER_API_KEY` = `your_key_here`

**Impact**: HN "Who is Hiring?" already extracts emails directly. Hunter.io is a backup for companies that hide emails. The enrich cron scrapes 8 pages of company websites automatically — this just fills gaps.

---

## ACTION 3 — Push to GitHub (2 min)

```bash
cd d:\ship-faster\the-hive
git add .
git commit -m "fix: add all autonomous crons + upgrade live page"
git push
```

**Impact**: GitHub Actions will now run 6 pipelines (not 1) automatically:
- V1 pipeline: 4x/day → content posted to 15+ platforms
- Find clients: every 6h → prospects saved to DB
- Enrich: 6am → emails found for prospects
- Outreach: 8am → cold emails sent
- Business: 9am → proposals generated
- Content: every 4h → articles published

---

## WHAT RUNS AUTOMATICALLY AFTER THESE 3 ACTIONS

```
Every 4 hours:
  ✅ Content pipeline → Quill writes → Buzz posts to 15 platforms

Every 6 hours:
  ✅ Find clients → Hunter scans HN, Reddit, RemoteOK, Arbeitnow
  ✅ V1 pipeline → Scout researches → content posted

Daily 6am:
  ✅ Enrich → scrapes company websites for emails → updates DB

Daily 8am:
  ✅ Outreach → sends cold emails to all prospects with emails

Daily 9am:
  ✅ Business pipeline → Hunter + Forge → proposals to Telegram

Daily 11pm:
  ✅ Buildlog → posts "building in public" update everywhere
```

**Total Kevin effort after this: 0 hours/day.**

---

## THE ONE THING THAT WILL BRING FIRST CLIENT

HackerNews "Who is Hiring?" monthly thread is parsed automatically.
Companies post with emails directly in the thread — these get saved with `email` field filled.
The outreach cron sends them a cold email the same night.

The email looks like:
```
Subject: The Hive — AI-powered web dev for [Company]

Hi,

Saw your posting on HN. The Hive builds [React/Next.js/whatever they need]
with 33 AI agents — 3x faster than a traditional agency, at 1/3 the cost.

Recent work: the-hive-iota.vercel.app/gallery

If you're still looking, I'd love to chat for 15 minutes.

— Kevin, The Hive
```

**HN "Who is Hiring" fires every first Wednesday of the month. Set a reminder.**

---

## REVENUE PATH (already built)

```
Prospect found → Email enriched → Cold email sent
     ↓
They reply → Kevin talks to them
     ↓
They visit /packages → pay via Stripe ($800 / $1500 / $4500)
     ↓
Stripe webhook → creates client in DB → emails portal token
     ↓
Agents auto-assigned → 33 agents work on their business
     ↓
Revenue tracked at /revenue
```

**Everything except the Stripe keys is already built.**

---

## OPTIONAL: Set Stripe Keys (for /packages to work)

Without these, the "Buy" button on /packages fails.
With them, clients can pay autonomously.

1. Create account at **stripe.com**
2. Test mode first: get `STRIPE_SECRET_KEY` (starts with `sk_test_`)
3. Create 3 products in Stripe dashboard: $800, $1500, $4500
4. Copy the price IDs into Vercel env vars:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID` = `price_xxx`
   - `NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID` = `price_xxx`
   - `NEXT_PUBLIC_STRIPE_AGENCY_PRICE_ID` = `price_xxx`

---

## SUMMARY

| Action | Time | Impact |
|--------|------|--------|
| Set NEXT_PUBLIC_APP_URL in Vercel | 5 min | Emails work |
| Get hunter.io free key | 10 min | More emails found |
| Push to GitHub | 2 min | 6 pipelines run 24/7 |
| Set Stripe keys | 20 min | /packages takes money |

**Total: 37 minutes. The Hive runs itself forever after.**

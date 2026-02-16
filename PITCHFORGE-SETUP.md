# PitchForge MVP - Setup Guide

## ✅ Implementation Complete!

All code has been written and is ready to test. Follow the steps below to configure and launch.

---

## 📁 Files Created

### Core Services (2 files)
- `lib/services/proposal-service.ts` - AI prompt engineering & proposal generation
- `lib/credits/pitch-credits.ts` - Token management system (in-memory)

### API Routes (3 files)
- `app/api/pitch/generate/route.ts` - Proposal generation endpoint
- `app/api/pitch/checkout/route.ts` - Stripe checkout session creation
- `app/api/pitch-success/route.ts` - Payment validation & token generation

### Pages (2 files)
- `app/pitch/page.tsx` - Main landing page with form UI
- `app/pitch/success/page.tsx` - Payment success handler

### Dependencies
- ✅ `stripe` package installed

---

## 🔧 Setup Instructions

### Step 1: Environment Variables

Add these to `the-hive/.env.local`:

```bash
# Stripe (Test Mode)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# AI (Already configured in The Hive)
GEMINI_API_KEY=...
GROQ_API_KEY=...
```

### Step 2: Stripe Dashboard Setup

1. **Go to**: https://dashboard.stripe.com/test/products

2. **Create Product**:
   - Name: "PitchForge Credits"
   - Description: "Credits for AI-generated freelance proposals"

3. **Create 3 Prices** for this product:

   **Price 1: Starter**
   - Amount: $5.00 USD
   - Type: One-time
   - Price ID will look like: `price_1234...`
   - Add metadata: `credits = 10`

   **Price 2: Popular**
   - Amount: $10.00 USD
   - Type: One-time
   - Add metadata: `credits = 25`

   **Price 3: Pro**
   - Amount: $20.00 USD
   - Type: One-time
   - Add metadata: `credits = 60`

4. **Update Code with Price IDs**:

   Edit `app/api/pitch/checkout/route.ts` and replace the placeholder price IDs:

   ```typescript
   const PRICE_TO_CREDITS: Record<string, number> = {
     "price_ACTUAL_STRIPE_PRICE_ID_FOR_10": 10,  // Replace with real ID
     "price_ACTUAL_STRIPE_PRICE_ID_FOR_25": 25,  // Replace with real ID
     "price_ACTUAL_STRIPE_PRICE_ID_FOR_60": 60,  // Replace with real ID
   };
   ```

   Also update `app/pitch/page.tsx` in the three checkout buttons:

   ```typescript
   onClick={() => handleCheckout("price_ACTUAL_ID_HERE")}
   ```

### Step 3: Test Without Payment First

You can test proposal generation without Stripe setup by manually adding credits to localStorage:

1. Open browser DevTools (F12)
2. Go to Console
3. Run:
   ```javascript
   localStorage.setItem("pitch_credits", JSON.stringify([
     "test-token-1",
     "test-token-2",
     "test-token-3"
   ]));
   ```
4. Refresh page - you'll see "3 credits remaining"
5. Generate proposals (each will consume one token)

---

## 🚀 Launch

```bash
cd the-hive
npm run dev
```

Navigate to: **http://localhost:3000/pitch**

---

## ✅ Testing Checklist

### Phase 1: Core Generation (No Payment)

- [ ] Page loads at `/pitch`
- [ ] Two textareas render correctly
- [ ] Character counters work
- [ ] Generate button disabled when no credits
- [ ] Generate button disabled when inputs < minimum length
- [ ] Add test tokens to localStorage
- [ ] Generate button becomes enabled
- [ ] Paste job description (50+ chars)
- [ ] Paste freelancer bio (30+ chars)
- [ ] Click "Generate Proposal"
- [ ] Loading state shows (spinner + "Generating Proposal...")
- [ ] Proposal appears in output area (under 200 words)
- [ ] Proposal sounds human (no AI clichés)
- [ ] Proposal mirrors job keywords naturally
- [ ] Credits counter decrements by 1
- [ ] Click "Copy to Clipboard"
- [ ] Button shows "✓ Copied!" briefly
- [ ] Paste elsewhere to verify copied text

### Phase 2: Credits System

- [ ] When credits = 0, pricing section appears
- [ ] Three pricing tiers display correctly
- [ ] Refresh page - credits persist from localStorage
- [ ] Generate with no credits shows error
- [ ] Generate with invalid token shows 402 error
- [ ] Credits update correctly after each generation

### Phase 3: Stripe Integration (Test Mode)

- [ ] Click "Buy Now" on any pricing tier
- [ ] Redirects to Stripe Checkout page
- [ ] Enter test card: `4242 4242 4242 4242`
- [ ] Expiry: Any future date (e.g., 12/34)
- [ ] CVC: Any 3 digits (e.g., 123)
- [ ] Click "Pay"
- [ ] Redirects to `/pitch/success`
- [ ] Success message shows
- [ ] Credits count displays correctly
- [ ] Auto-redirects to `/pitch` after 2 seconds
- [ ] Credits display updates with new total
- [ ] Generate proposal works with new credits
- [ ] Credits decrement correctly

### Edge Cases

- [ ] Rate limit: Try 4 requests in 1 minute → 4th should fail with 429
- [ ] Very long job description (>2000 chars) → Error
- [ ] Very short job description (<50 chars) → Error
- [ ] Empty inputs → Validation error
- [ ] Network error simulation → Graceful error message
- [ ] Mobile view (single column layout)
- [ ] Tablet view
- [ ] Desktop view

---

## 🎯 Success Criteria

**MVP is complete when:**

1. ✅ Code is written (DONE)
2. ⏳ Environment variables configured
3. ⏳ Stripe products/prices created
4. ⏳ Local testing passes all checklist items
5. ⏳ Deployed to Vercel
6. ⏳ First real payment processed successfully

---

## 📊 Next Steps After MVP

Once MVP is validated with real revenue:

1. **Analytics**: Add basic tracking (Google Analytics, Plausible, or Umami)
2. **User Feedback**: Add simple feedback form
3. **Proposal History**: Store proposals in Supabase (requires auth)
4. **Tone Customization**: Let users choose formal vs casual
5. **Multiple Variations**: Generate 2-3 proposal options
6. **SEO Landing Page**: Separate marketing page at `/` with demo
7. **Webhook Handling**: Handle refunds, expirations
8. **API Access**: Offer API for power users
9. **Team Accounts**: Share credits across team members
10. **Subscription Model**: Unlimited proposals for monthly fee

**But NOT yet!** First: Ship → Validate → Learn → Iterate.

---

## 🐛 Troubleshooting

### "Failed to generate proposal"
- Check that GEMINI_API_KEY or GROQ_API_KEY is set in `.env.local`
- Check console logs for specific AI provider errors
- Verify API keys are valid and have quota remaining

### "Invalid or expired credit token"
- Clear localStorage: `localStorage.clear()`
- Add test tokens manually (see Step 3 above)
- Check that tokens were generated correctly in server logs

### "STRIPE_SECRET_KEY is missing"
- Verify `.env.local` has the Stripe secret key
- Restart dev server after adding env vars
- Make sure you're in test mode (key starts with `sk_test_`)

### Checkout button does nothing
- Check browser console for errors
- Verify price IDs match Stripe Dashboard
- Check network tab for failed API requests

### Success page shows error
- Verify payment actually completed in Stripe Dashboard
- Check session metadata contains `credits` field
- Review server logs for token generation errors

---

## 💰 Revenue Tracking

Monitor in Stripe Dashboard:
- **Payments**: https://dashboard.stripe.com/test/payments
- **Customers**: https://dashboard.stripe.com/test/customers
- **Products**: https://dashboard.stripe.com/test/products

Key metrics to track:
- Conversion rate (checkouts / page views)
- Average credits purchased
- Most popular pricing tier
- Revenue per day/week/month

---

## 🚢 Deployment (Vercel)

```bash
cd the-hive
vercel --prod
```

Add environment variables in Vercel Dashboard:
1. Go to: Project Settings → Environment Variables
2. Add:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - (AI keys should already be there)

Update Stripe Checkout URLs to production domain:
- Success URL: `https://your-domain.vercel.app/pitch/success?session_id={CHECKOUT_SESSION_ID}`
- Cancel URL: `https://your-domain.vercel.app/pitch`

---

## 📝 Notes

**Architecture Decisions:**

1. **In-memory credit storage** (no database) for MVP speed
   - Pro: Zero database setup, instant launch
   - Con: Server restart clears credits (migrate to Supabase later)

2. **localStorage for tokens** (no auth)
   - Pro: No signup friction, fastest UX
   - Con: Credits lost if browser cleared (acceptable for MVP)

3. **Free AI providers** (Gemini, Groq, Cerebras)
   - Pro: Zero AI costs, better margins
   - Con: Depends on free tier limits (upgrade to OpenAI if needed)

4. **No webhooks** (synchronous validation)
   - Pro: Simpler MVP, fewer moving parts
   - Con: No refund handling (add webhooks post-MVP)

5. **Single-page app** (no dashboard/history)
   - Pro: Minimal scope, fast launch
   - Con: Limited features (iterate based on feedback)

**All decisions optimize for: Ship fast → Validate revenue → Iterate based on real data.**

---

**Ready to test?** Start the dev server and visit [http://localhost:3000/pitch](http://localhost:3000/pitch)

# GitHub Secrets Setup

These secrets power the `hive-auto-post.yml` workflow that runs every 2 hours.
Without them, the script runs but skips every platform silently.

**Where to add them:**
Go to your GitHub repo → Settings → Secrets and variables → Actions → New repository secret

---

## Required (must have — core system)

| Secret | Where to get it | Example |
|--------|----------------|---------|
| `GROQ_API_KEY` | console.groq.com → API Keys | `gsk_...` |
| `GEMINI_API_KEY` | aistudio.google.com → Get API key | `AIza...` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Settings → API | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Settings → API | `eyJ...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Settings → API | `eyJ...` |
| `NEXT_PUBLIC_APP_URL` | Your Vercel deployment URL | `https://the-hive-iota.vercel.app` |

---

## Telegram (easiest — set this first, you get instant alerts)

| Secret | How |
|--------|-----|
| `TELEGRAM_BOT_TOKEN` | Message @BotFather on Telegram → /newbot → copy token |
| `TELEGRAM_CHAT_ID` | Message @userinfobot on Telegram → copy your chat ID |

---

## Social platforms (add these one by one as you set up accounts)

### Bluesky (free, takes 2 minutes)
| Secret | How |
|--------|-----|
| `BLUESKY_HANDLE` | Your handle e.g. `thehive.bsky.social` |
| `BLUESKY_APP_PASSWORD` | bsky.app → Settings → App Passwords → Add |

### Twitter/X
| Secret | How |
|--------|-----|
| `TWITTER_API_KEY` | developer.twitter.com → Your App → Keys and Tokens |
| `TWITTER_API_SECRET` | Same page |
| `TWITTER_ACCESS_TOKEN` | Same page → Generate |
| `TWITTER_ACCESS_SECRET` | Same page |

### Discord
| Secret | How |
|--------|-----|
| `DISCORD_WEBHOOK_URL` | Discord server → Edit channel → Integrations → Webhooks → New |

### Reddit
| Secret | How |
|--------|-----|
| `REDDIT_CLIENT_ID` | reddit.com/prefs/apps → create app (script type) |
| `REDDIT_CLIENT_SECRET` | Same page |
| `REDDIT_USERNAME` | Your Reddit username |
| `REDDIT_PASSWORD` | Your Reddit password |
| `REDDIT_SUBREDDIT` | e.g. `entrepreneur` or `artificial` (no r/) |

### LinkedIn
| Secret | How |
|--------|-----|
| `LINKEDIN_ACCESS_TOKEN` | developers.linkedin.com → create app → OAuth token |

### Mastodon
| Secret | How |
|--------|-----|
| `MASTODON_INSTANCE` | Your instance e.g. `mastodon.social` |
| `MASTODON_ACCESS_TOKEN` | Instance → Preferences → Development → New Application |

---

## Blog/Article platforms (set these for SEO — free accounts)

### Dev.to (free, takes 2 min)
| Secret | How |
|--------|-----|
| `DEVTO_API_KEY` | dev.to → Settings → Account → DEV API Keys |

### Hashnode (free)
| Secret | How |
|--------|-----|
| `HASHNODE_TOKEN` | hashnode.com → Account Settings → Developer → Generate PAT |
| `HASHNODE_PUBLICATION_ID` | Auto-detected if not set (create blog at hashnode.com first) |

### Medium
| Secret | How |
|--------|-----|
| `MEDIUM_INTEGRATION_TOKEN` | medium.com → Settings → Security → Integration tokens |

---

## Email (Resend)

| Secret | How |
|--------|-----|
| `RESEND_API_KEY` | resend.com → API Keys |
| `EMAIL_FROM` | Verified sender e.g. `hello@yourdomain.com` (verify domain in Resend first) |
| `EMAIL_FROM_NAME` | Display name e.g. `Kevin @ The Hive` |
| `FOUNDER_EMAIL` | Your personal email for reply-to |

> ⚠️ Until you verify a domain in Resend, use `onboarding@resend.dev` as EMAIL_FROM.
> Client emails WILL land in spam with that. Verify your domain ASAP.

---

## Optional extras

| Secret | Platform | Notes |
|--------|----------|-------|
| `HUGGINGFACE_API_KEY` | HuggingFace | Free tier — better video gen |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID` | Instagram | Needs Business/Creator account |
| `INSTAGRAM_ACCESS_TOKEN` | Instagram | Meta for Developers |
| `PINTEREST_ACCESS_TOKEN` | Pinterest | developers.pinterest.com |
| `PINTEREST_BOARD_ID` | Pinterest | Board URL e.g. `123456/the-hive-ai` |
| `TUMBLR_CONSUMER_KEY` | Tumblr | tumblr.com/oauth/apps |
| `TUMBLR_CONSUMER_SECRET` | Tumblr | Same page |
| `TUMBLR_OAUTH_TOKEN` | Tumblr | Same page |
| `TUMBLR_OAUTH_SECRET` | Tumblr | Same page |
| `TUMBLR_BLOG_NAME` | Tumblr | e.g. `thehive-ai.tumblr.com` |
| `NOSTR_PRIVATE_KEY` | Nostr | 64-char hex key — generate at nostr.band |
| `GITHUB_TOKEN` | GitHub | Settings → Developer settings → PAT (for Gist posting) |
| `WRITEAS_TOKEN` | Write.as | Optional — posts anonymously without it |
| `NVIDIA_API_KEY` | NVIDIA NIM | build.nvidia.com → Get API Key (free credits) — Kimi K2.5, Llama 3.3 70B and more |
| `BRAVE_SEARCH_API_KEY` | Brave Search | api.search.brave.com |

---

## Quick start order (do these first)

1. `GROQ_API_KEY` — AI won't work without this
2. `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` — DB
3. `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` — you get instant alerts
4. `BLUESKY_HANDLE` + `BLUESKY_APP_PASSWORD` — easiest social platform
5. `DEVTO_API_KEY` — free SEO blog posts instantly
6. `NEXT_PUBLIC_APP_URL` — so email links don't go to localhost
7. `RESEND_API_KEY` + `EMAIL_FROM` — client confirmation emails

After setting secrets, the workflow triggers automatically every 2 hours.
You can also trigger it manually: GitHub repo → Actions → hive-auto-post → Run workflow.

---

## Also set these in Vercel (for the cron jobs)

Go to: Vercel dashboard → your project → Settings → Environment Variables

Set the same keys above. Vercel crons (`/api/cron/content`, `/api/cron/outreach`) need
them at runtime — GitHub secrets only apply to GitHub Actions.

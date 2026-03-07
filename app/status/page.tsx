"use client";

import { useEffect, useState } from "react";
export const dynamic = "force-dynamic";

interface PlatformStatus {
  platform: string;
  configured: boolean;
  label: string;
  fix?: string;
}

interface CronStatus {
  path: string;
  schedule: string;
  label: string;
}

const CRONS: CronStatus[] = [
  { path: "/api/cron/content",      schedule: "Every 2h",  label: "Content Team — post to all platforms" },
  { path: "/api/cron/find-clients", schedule: "Every 4h",  label: "Hunter — find prospects + start outreach" },
  { path: "/api/cron/enrich",       schedule: "Every 6h",  label: "Enrich — find emails (Apollo+7 methods)" },
  { path: "/api/cron/founders",     schedule: "Every 6h",  label: "Founders — scan 80+ platforms for ideas" },
  { path: "/api/cron/business",     schedule: "Every 6h",  label: "Business — find jobs + write proposals" },
  { path: "/api/cron/growth",       schedule: "Every 12h", label: "Growth — SEO + analytics + reel scripts" },
  { path: "/api/cron/intel",        schedule: "Every 24h", label: "Intelligence — competitor analysis" },
  { path: "/api/cron/ops",          schedule: "Every 30m", label: "Operations — health check + coordination" },
  { path: "/api/v1/run",            schedule: "Every 2h",  label: "V1 Pipeline — Scout→Quill→Pixel→Buzz (reliable)" },
];

export default function StatusPage() {
  const [socialStatus, setSocialStatus] = useState<Record<string, boolean> | null>(null);
  const [posting, setPosting] = useState(false);
  const [postResult, setPostResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/test-social")
      .then(r => r.json())
      .then(data => {
        const map: Record<string, boolean> = {};
        for (const p of (data.configured || [])) map[p] = true;
        for (const p of (data.missing || [])) map[p] = false;
        setSocialStatus(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const testPost = async () => {
    setPosting(true);
    setPostResult(null);
    try {
      const res = await fetch("/api/test-social", { method: "POST" });
      const data = await res.json();
      const succeeded = data.summary?.filter((s: { success: boolean }) => s.success).map((s: { platform: string }) => s.platform) || [];
      const failed = data.summary?.filter((s: { success: boolean; draft?: boolean }) => !s.success && !s.draft).map((s: { platform: string }) => s.platform) || [];
      setPostResult(`Posted to: ${succeeded.join(", ") || "none"} | Failed: ${failed.join(", ") || "none"}`);
    } catch {
      setPostResult("Error calling test endpoint");
    }
    setPosting(false);
  };

  const platforms: PlatformStatus[] = [
    { platform: "telegram",  label: "Telegram",   configured: socialStatus?.telegram  ?? false },
    { platform: "bluesky",   label: "Bluesky",    configured: socialStatus?.bluesky   ?? false },
    { platform: "twitter",   label: "Twitter/X",  configured: socialStatus?.twitter   ?? false, fix: "Set TWITTER_API_KEY + TWITTER_ACCESS_TOKEN in Vercel" },
    { platform: "discord",   label: "Discord",    configured: socialStatus?.discord   ?? false, fix: "Set DISCORD_WEBHOOK_URL in Vercel" },
    { platform: "mastodon",  label: "Mastodon",   configured: socialStatus?.mastodon  ?? false, fix: "Set MASTODON_ACCESS_TOKEN in Vercel" },
    { platform: "linkedin",  label: "LinkedIn",   configured: socialStatus?.linkedin  ?? false, fix: "Re-auth LinkedIn at developer.linkedin.com (expires every 60 days)" },
    { platform: "reddit",    label: "Reddit",     configured: socialStatus?.reddit    ?? false, fix: "Set REDDIT_CLIENT_ID + REDDIT_USERNAME in Vercel" },
    { platform: "instagram", label: "Instagram",  configured: socialStatus?.instagram ?? false, fix: "Set INSTAGRAM_BUSINESS_ACCOUNT_ID + INSTAGRAM_ACCESS_TOKEN (or use UI-TARS)" },
    { platform: "devto",     label: "Dev.to",     configured: socialStatus?.devto     ?? false, fix: "Set DEVTO_API_KEY in Vercel" },
    { platform: "medium",    label: "Medium",     configured: socialStatus?.medium    ?? false, fix: "Set MEDIUM_INTEGRATION_TOKEN in Vercel" },
    { platform: "hashnode",  label: "Hashnode",   configured: socialStatus?.hashnode  ?? false, fix: "Set HASHNODE_PUBLICATION_ID (different from HASHNODE_TOKEN)" },
  ];

  const configuredCount = platforms.filter(p => p.configured).length;

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-amber-400 mb-2">The Hive — Live Status</h1>
          <p className="text-zinc-400">Real-time view of what's working vs what needs fixing.</p>
        </div>

        {/* Quick Test Post */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-3">Post Test Message NOW</h2>
          <p className="text-zinc-400 text-sm mb-4">Sends a real post to all configured platforms immediately. Use this to verify posting works.</p>
          <button
            onClick={testPost}
            disabled={posting}
            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold px-6 py-3 rounded-lg transition-colors"
          >
            {posting ? "Posting..." : "Test Post to All Platforms"}
          </button>
          {postResult && (
            <div className="mt-4 p-3 bg-zinc-800 rounded-lg text-sm text-zinc-300 font-mono">
              {postResult}
            </div>
          )}
        </div>

        {/* Platform Status */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Social Media Platforms</h2>
            {!loading && (
              <span className="text-sm text-zinc-400">{configuredCount}/{platforms.length} configured</span>
            )}
          </div>
          {loading ? (
            <p className="text-zinc-500">Checking...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {platforms.map(p => (
                <div key={p.platform} className={`flex items-start gap-3 p-3 rounded-lg ${p.configured ? "bg-green-950/40 border border-green-800" : "bg-red-950/30 border border-red-900"}`}>
                  <span className="text-lg mt-0.5">{p.configured ? "✅" : "❌"}</span>
                  <div>
                    <div className="font-medium text-sm">{p.label}</div>
                    {!p.configured && p.fix && (
                      <div className="text-xs text-zinc-500 mt-0.5">{p.fix}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cron Schedule */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Automated Cron Jobs (running on Vercel)</h2>
          <div className="space-y-2">
            {CRONS.map(c => (
              <div key={c.path} className="flex items-center gap-3 p-3 bg-zinc-800 rounded-lg">
                <span className="text-green-400 text-xs font-mono bg-green-950 px-2 py-1 rounded">{c.schedule}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{c.label}</div>
                  <div className="text-xs text-zinc-500 font-mono">{c.path}</div>
                </div>
                <a
                  href={c.path}
                  target="_blank"
                  className="text-xs text-amber-400 hover:text-amber-300 underline"
                >
                  Trigger now
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Trigger Pipelines Now</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Content + Post", path: "/api/cron/content", color: "bg-amber-500" },
              { label: "Find Clients", path: "/api/cron/find-clients", color: "bg-pink-500" },
              { label: "Send Outreach", path: "/api/cron/outreach", color: "bg-green-600" },
              { label: "Enrich Emails", path: "/api/cron/enrich", color: "bg-blue-500" },
              { label: "V1 Pipeline", path: "/api/v1/run", color: "bg-purple-500" },
              { label: "Master (All)", path: "/api/cron/master", color: "bg-red-500" },
            ].map(({ label, path, color }) => (
              <a
                key={path}
                href={path}
                target="_blank"
                className={`${color} hover:opacity-80 text-white text-xs font-bold px-4 py-3 rounded-lg text-center transition-opacity`}
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* What Kevin Must Do */}
        <div className="bg-zinc-900 border border-amber-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-amber-400 mb-4">Kevin Must Do (to unlock everything)</h2>
          <ol className="space-y-3 text-sm">
            {[
              { done: true,  task: "Database set up — 40 agents, 25K signals, 229 posts ✅" },
              { done: false, task: "Vercel → Environment Variables → NEXT_PUBLIC_APP_URL = https://the-hive-iota.vercel.app" },
              { done: false, task: "Vercel → Environment Variables → APOLLO_API_KEY = U_OwJFeMWE_u9YHSXTVm2Q" },
              { done: false, task: "Vercel → Environment Variables → GMAIL_USER = klenin795@gmail.com + GMAIL_APP_PASSWORD (create App Password at myaccount.google.com/apppasswords)" },
              { done: false, task: "LinkedIn → developer.linkedin.com → re-auth → get new LINKEDIN_ACCESS_TOKEN" },
              { done: false, task: "Reddit → create app at reddit.com/prefs/apps → get REDDIT_CLIENT_ID + REDDIT_CLIENT_SECRET" },
              { done: false, task: "Instagram → Meta Business → get INSTAGRAM_BUSINESS_ACCOUNT_ID + INSTAGRAM_ACCESS_TOKEN" },
            ].map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className={item.done ? "text-green-400 font-bold" : "text-amber-500 font-bold"}>{i + 1}.</span>
                <span className={item.done ? "text-green-300 line-through opacity-60" : "text-zinc-300"}>{item.task}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6 p-4 bg-amber-950/40 border border-amber-800/50 rounded-lg text-sm text-amber-200">
            <p className="font-bold mb-2">📧 Email Outreach Status:</p>
            <p>2,891 emails generated. Currently previewing via Telegram (not sent to real clients yet).</p>
            <p className="mt-1 text-amber-300/70">Set GMAIL_USER + GMAIL_APP_PASSWORD → emails go directly to real clients automatically.</p>
          </div>
        </div>

      </div>
    </div>
  );
}

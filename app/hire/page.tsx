"use client";

import { useState } from "react";
export const dynamic = "force-dynamic";

const SKILLS = [
  { icon: "⚡", label: "Next.js / React", desc: "Full-stack web apps, SaaS, dashboards" },
  { icon: "📱", label: "Flutter / React Native", desc: "iOS + Android mobile apps" },
  { icon: "🔗", label: "Node.js / TypeScript", desc: "APIs, backend systems, integrations" },
  { icon: "🤖", label: "AI Integration", desc: "LLM, agents, automation pipelines" },
  { icon: "🎬", label: "Motion & 3D Design", desc: "AI video, animated banners, 3D visuals" },
  { icon: "✍️", label: "Content & SEO", desc: "Articles, social posts, newsletters — daily" },
  { icon: "☁️", label: "DevOps / Cloud", desc: "Infra, CI/CD, Vercel, Cloudflare" },
  { icon: "🛒", label: "E-commerce", desc: "Custom storefronts, Stripe payments" },
  { icon: "🎨", label: "Brand & UI/UX", desc: "Logo, design system, Figma prototypes" },
];

const RECENT_WORK = [
  { tag: "SaaS", title: "AI dashboard with real-time agent monitoring", stack: "Next.js · Supabase · Vercel" },
  { tag: "Mobile", title: "Cross-platform Flutter app with Firebase sync", stack: "Flutter · Firebase · Stripe" },
  { tag: "Motion", title: "10-piece animated brand kit + social video series", stack: "AI generation · Pollinations · After Effects export" },
  { tag: "AI", title: "Autonomous content pipeline posting to 15+ platforms", stack: "Next.js · Groq · Pollinations.ai" },
  { tag: "Design", title: "Full brand identity: logo, UI system, 3D hero visuals", stack: "Figma · AI image gen · Tailwind" },
  { tag: "API", title: "GraphQL backend with PostgreSQL + Redis cache", stack: "Node.js · GraphQL · Docker" },
];

const PRICING = [
  {
    name: "Design Sprint",
    price: "$800",
    timeline: "3–5 days",
    best: "Motion graphics, brand kit, 3D visuals, social assets",
    features: [
      "5 AI-generated motion assets",
      "3D hero visuals + animated banner",
      "Social video (15s + 30s cuts)",
      "Full source files delivered",
      "1 revision round",
    ],
    highlight: false,
    badge: null,
  },
  {
    name: "Starter Project",
    price: "$1,500",
    timeline: "1–2 weeks",
    best: "Landing pages, simple tools, quick MVPs",
    features: [
      "Clean, modern UI",
      "Mobile responsive",
      "Deployed to Vercel",
      "Design + dev in one package",
      "1 revision round",
    ],
    highlight: false,
    badge: null,
  },
  {
    name: "Full Product",
    price: "$4,500",
    timeline: "3–5 weeks",
    best: "SaaS, dashboards, mobile apps, APIs",
    features: [
      "Full-stack app",
      "Auth + database",
      "Payments (Stripe)",
      "Motion assets included",
      "Ongoing support (30 days)",
    ],
    highlight: true,
    badge: "MOST POPULAR",
  },
  {
    name: "Growth Retainer",
    price: "$1,200/mo",
    timeline: "Monthly",
    best: "Ongoing dev + daily content + social posting",
    features: [
      "20 hrs dev/month",
      "Daily AI content across 15+ platforms",
      "Weekly build log posts",
      "Telegram direct line to agents",
      "Cancel anytime",
    ],
    highlight: false,
    badge: "NEW",
  },
];

function AuditForm() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    if (!url || !email) return;
    setBusy(true);
    try {
      await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, email, name: email.split("@")[0] }),
      });
      setSent(true);
    } catch { /* silent */ } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="text-2xl mb-2">✅</div>
        <p className="font-semibold mb-1">Audit request received!</p>
        <p className="text-sm text-[var(--color-hive-muted)]">We&apos;ll email your report within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleAudit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="url"
        value={url}
        onChange={e => setUrl(e.target.value)}
        placeholder="https://yoursite.com"
        required
        className="flex-1 bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)]"
      />
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="flex-1 bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)]"
      />
      <button
        type="submit"
        disabled={busy}
        className="px-5 py-2.5 bg-[var(--color-hive-accent)] text-black font-bold text-sm rounded-lg hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
      >
        {busy ? "Sending…" : "Audit my site →"}
      </button>
    </form>
  );
}

export default function HirePage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    budget: "",
    project: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.project) {
      setError("Please fill in your name, email, and project description.");
      return;
    }

    setStatus("sending");

    try {
      const res = await fetch("/api/hire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send");
      }

      setStatus("sent");
      setForm({ name: "", email: "", company: "", budget: "", project: "" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)]">

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative px-4 pt-20 pb-16 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-full px-4 py-1.5 text-sm text-[var(--color-hive-muted)] mb-6">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Available for new projects · Feb 2026
        </div>

        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
          33 AI agents.<br />
          <span className="text-[var(--color-hive-accent)]">Your entire team for one price.</span>
        </h1>

        <p className="text-lg md:text-xl text-[var(--color-hive-muted)] mb-8 leading-relaxed">
          Dev, design, motion, content — all handled by autonomous AI agents.
          What a solo freelancer takes months to deliver, we ship in days.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="#contact"
            className="px-6 py-3 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 rounded-lg font-semibold transition-colors"
          >
            Start a Project
          </a>
          <a
            href="#work"
            className="px-6 py-3 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] hover:border-[var(--color-hive-accent)]/50 rounded-lg transition-colors"
          >
            See Recent Work
          </a>
        </div>
      </section>

      {/* ── Skills grid ──────────────────────────────────────────────── */}
      <section className="px-4 py-12 max-w-4xl mx-auto">
        <h2 className="text-center text-sm font-medium text-[var(--color-hive-muted)] uppercase tracking-widest mb-8">
          What we build
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {SKILLS.map(s => (
            <div
              key={s.label}
              className="bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-xl p-5 hover:border-[var(--color-hive-accent)]/40 transition-colors"
            >
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="font-semibold text-sm mb-1">{s.label}</div>
              <div className="text-xs text-[var(--color-hive-muted)]">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Recent work ──────────────────────────────────────────────── */}
      <section id="work" className="px-4 py-12 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-2">Recent Work</h2>
        <p className="text-[var(--color-hive-muted)] mb-8">
          Built by The Hive — our AI-powered development team.
        </p>
        <div className="space-y-4">
          {RECENT_WORK.map(w => (
            <div
              key={w.title}
              className="flex items-start gap-4 bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-xl p-5"
            >
              <span className="text-xs font-bold bg-[var(--color-hive-accent)]/15 text-[var(--color-hive-accent)] px-2 py-0.5 rounded shrink-0 mt-0.5">
                {w.tag}
              </span>
              <div>
                <div className="font-medium mb-1">{w.title}</div>
                <div className="text-xs text-[var(--color-hive-muted)]">{w.stack}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────── */}
      <section className="px-4 py-12 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-2">Pricing</h2>
        <p className="text-[var(--color-hive-muted)] mb-8">
          Fixed-price. No hourly anxiety. A solo designer charges $3K–$16K and takes months — we ship in days.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING.map(p => (
            <div
              key={p.name}
              className={`rounded-xl p-6 flex flex-col relative ${
                p.highlight
                  ? "bg-[var(--color-hive-accent)]/10 border-2 border-[var(--color-hive-accent)]"
                  : "bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)]"
              }`}
            >
              {p.badge && (
                <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${
                  p.highlight ? "bg-[var(--color-hive-accent)] text-white" : "bg-green-500 text-white"
                }`}>
                  {p.badge}
                </div>
              )}
              <div className="text-sm text-[var(--color-hive-muted)] mb-1">{p.name}</div>
              <div className="text-2xl font-bold mb-1">{p.price}</div>
              <div className="text-sm text-[var(--color-hive-muted)] mb-1">⏱ {p.timeline}</div>
              <div className="text-xs text-[var(--color-hive-accent)] mb-4 leading-relaxed">{p.best}</div>
              <ul className="space-y-2 flex-1 mb-6">
                {p.features.map(f => (
                  <li key={f} className="text-sm flex items-start gap-2">
                    <span className="text-green-400 shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className={`block text-center py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                  p.highlight
                    ? "bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 text-white"
                    : "bg-[var(--color-hive-surface-2)] hover:bg-[var(--color-hive-border)]"
                }`}
              >
                Get Started
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI vs Human Freelancer comparison ───────────────────────── */}
      <section className="px-4 py-12 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-2 text-center">The Hive vs Solo Freelancer</h2>
        <p className="text-center text-[var(--color-hive-muted)] mb-8">
          One human designer has 8 hours a day. We have 33 agents running 24/7.
        </p>
        <div className="overflow-x-auto rounded-xl border border-[var(--color-hive-border)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-hive-border)]">
                <th className="text-left p-4 text-[var(--color-hive-muted)] font-medium"></th>
                <th className="p-4 text-center font-bold text-[var(--color-hive-accent)]">⬡ The Hive</th>
                <th className="p-4 text-center font-medium text-[var(--color-hive-muted)]">Solo Freelancer</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Motion design (5 assets)", "$800 · 3 days", "$3,000–$8,000 · 4–6 weeks"],
                ["Full website + design", "$1,500 · 2 weeks", "$5,000–$15,000 · 2–4 months"],
                ["Daily social content", "Included in retainer", "$50–$100/post extra"],
                ["Response time", "Instant (AI)", "24–72 hours"],
                ["Bandwidth", "33 agents · unlimited", "1 person · 8h/day"],
                ["Pricing transparency", "Fixed price listed", "Quote on request (slow)"],
                ["Revisions", "Included", "Extra charge common"],
              ].map(([feature, us, them], i) => (
                <tr key={feature} className={`border-b border-[var(--color-hive-border)] last:border-0 ${i % 2 === 0 ? "bg-[var(--color-hive-surface)]" : ""}`}>
                  <td className="p-4 font-medium">{feature}</td>
                  <td className="p-4 text-center text-green-400 font-medium">{us}</td>
                  <td className="p-4 text-center text-[var(--color-hive-muted)]">{them}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Why us ───────────────────────────────────────────────────── */}
      <section className="px-4 py-12 max-w-3xl mx-auto">
        <div className="bg-[var(--color-hive-surface)] border border-[var(--color-hive-border)] rounded-2xl p-8">
          <h2 className="text-xl font-bold mb-6 text-center">Why work with us?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ["🚀", "Ship in days", "AI-assisted dev + design cuts delivery time by 80%"],
              ["🎬", "Design + dev in one", "Motion, 3D, UI, code — one team, one price"],
              ["💬", "Daily updates", "Telegram/Slack updates every day you want them"],
              ["🔒", "You own everything", "Full source code, no lock-in, ever"],
            ].map(([icon, title, desc]) => (
              <div key={String(title)} className="flex gap-3 p-4 bg-[var(--color-hive-surface-2)] rounded-xl">
                <span className="text-2xl shrink-0">{icon}</span>
                <div>
                  <div className="font-semibold text-sm mb-0.5">{title}</div>
                  <div className="text-xs text-[var(--color-hive-muted)]">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact form ─────────────────────────────────────────────── */}
      <section id="contact" className="px-4 py-12 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-2">Start a Project</h2>
        <p className="text-[var(--color-hive-muted)] mb-8">
          Tell us what you need. We reply within 24 hours.
        </p>

        {status === "sent" ? (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-8 text-center">
            <div className="text-4xl mb-4">🎉</div>
            <div className="text-xl font-semibold mb-2">Message received!</div>
            <div className="text-[var(--color-hive-muted)]">
              We'll reply to your email within 24 hours to discuss your project.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Your Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Alex Johnson"
                  className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="alex@company.com"
                  className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Company / Product</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                  placeholder="Acme Inc."
                  className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Budget Range</label>
                <select
                  value={form.budget}
                  onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                  className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-hive-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all"
                >
                  <option value="">Select range</option>
                  <option value="Under $1,500">Under $1,500</option>
                  <option value="$1,500 – $5,000">$1,500 – $5,000</option>
                  <option value="$5,000 – $15,000">$5,000 – $15,000</option>
                  <option value="$15,000+">$15,000+</option>
                  <option value="Let's discuss">Let's discuss</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Project Description *</label>
              <textarea
                value={form.project}
                onChange={e => setForm(f => ({ ...f, project: e.target.value }))}
                placeholder="What are you building? What problem does it solve? What stack do you have in mind?"
                rows={5}
                className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full py-3 px-6 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 disabled:opacity-50 rounded-lg font-semibold transition-all"
            >
              {status === "sending" ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending...
                </span>
              ) : (
                "Send Inquiry"
              )}
            </button>

            <p className="text-xs text-center text-[var(--color-hive-muted)]">
              We reply within 24 hours. No spam, ever.
            </p>
          </form>
        )}
      </section>

      {/* ── Free Audit Lead Magnet ───────────────────────────────────── */}
      <section className="px-4 py-12 max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-[var(--color-hive-surface)] to-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-2xl p-8 text-center">
          <div className="text-3xl mb-3">🔍</div>
          <h2 className="text-xl font-bold mb-2">Get a Free AI Website Audit</h2>
          <p className="text-[var(--color-hive-muted)] text-sm mb-6 max-w-sm mx-auto">
            Not ready to hire yet? We&apos;ll audit your site — speed, SEO, conversion — and send a report with the top 5 things to fix. Free, no strings.
          </p>
          <AuditForm />
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="px-4 py-8 border-t border-[var(--color-hive-border)] text-center text-sm text-[var(--color-hive-muted)]">
        <p>
          The Hive · Powered by{" "}
          <a href="/" className="text-[var(--color-hive-accent)] hover:underline">
            AI agents 🐝
          </a>
          {" "}· Built by AI, managed by humans
        </p>
      </footer>
    </div>
  );
}

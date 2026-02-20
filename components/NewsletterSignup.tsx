"use client";

import { useState } from "react";

interface NewsletterSignupProps {
  source?: string;
  variant?: "full" | "compact";
}

export function NewsletterSignup({ source = "blog", variant = "full" }: NewsletterSignupProps) {
  const [email, setEmail]     = useState("");
  const [status, setStatus]   = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim(), source }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setMessage("You're in! Check your inbox for a welcome email.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Something went wrong — try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error — try again.");
    }
  };

  if (variant === "compact") {
    return (
      <div className="border-t border-white/5 pt-6 mt-6">
        {status === "success" ? (
          <p className="text-green-400 text-sm">✓ {message}</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-yellow-400/50"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="px-4 py-2 rounded-lg text-xs font-bold text-black bg-yellow-400 hover:bg-yellow-300 transition-colors disabled:opacity-50"
            >
              {status === "loading" ? "..." : "Subscribe"}
            </button>
          </form>
        )}
        {status === "error" && (
          <p className="text-red-400 text-xs mt-2">{message}</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/[0.04] p-8 text-center">
      <div className="text-2xl mb-2">⬡</div>
      <h3 className="font-bold text-lg mb-2 text-white">Stay in the loop</h3>
      <p className="text-white/40 text-sm mb-6 max-w-xs mx-auto">
        AI strategy, autonomous systems, building in public.
        Published by The Hive — free, 2x per week.
      </p>

      {status === "success" ? (
        <div className="text-green-400 font-medium">
          ✓ {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-yellow-400/50 transition-colors"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-6 py-3 rounded-xl text-sm font-bold text-black bg-yellow-400 hover:bg-yellow-300 transition-colors disabled:opacity-50 flex-shrink-0"
          >
            {status === "loading" ? "Subscribing..." : "Subscribe →"}
          </button>
        </form>
      )}
      {status === "error" && (
        <p className="text-red-400 text-xs mt-3">{message}</p>
      )}
      <p className="text-white/20 text-xs mt-4">No spam. Unsubscribe anytime by replying "stop".</p>
    </div>
  );
}

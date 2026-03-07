"use client";

import { useState, useEffect } from "react";
export const dynamic = "force-dynamic";

export default function PitchForgePage() {
  const [jobDesc, setJobDesc] = useState("");
  const [bio, setBio] = useState("");
  const [proposal, setProposal] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [creditsRemaining, setCreditsRemaining] = useState(0);
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Load credits from localStorage
  const loadCredits = () => {
    try {
      const stored = localStorage.getItem("pitch_credits");
      const tokens = stored ? JSON.parse(stored) : [];
      setCreditsRemaining(Array.isArray(tokens) ? tokens.length : 0);
      return tokens;
    } catch {
      return [];
    }
  };

  useEffect(() => {
    loadCredits();
  }, []);

  const handleGenerate = async () => {
    setError("");
    setProposal("");
    setCopySuccess(false);

    // Client-side validation
    if (jobDesc.length < 50) {
      setError("Job description must be at least 50 characters.");
      return;
    }

    if (bio.length < 30) {
      setError("Freelancer bio must be at least 30 characters.");
      return;
    }

    // Get tokens from localStorage
    const tokens = loadCredits();
    if (tokens.length === 0) {
      setError("No credits remaining. Please purchase credits to continue.");
      return;
    }

    setIsGenerating(true);

    try {
      // Use first available token
      const creditToken = tokens[0];

      const response = await fetch("/api/pitch/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobDescription: jobDesc,
          freelancerBio: bio,
          creditToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to generate proposal");
        return;
      }

      // Success - remove used token from localStorage
      const remainingTokens = tokens.slice(1);
      localStorage.setItem("pitch_credits", JSON.stringify(remainingTokens));
      setCreditsRemaining(remainingTokens.length);

      setProposal(data.proposal);
    } catch (err) {
      setError("Network error. Please try again.");
      console.error("Generation error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(proposal);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleCheckout = async (priceId: string) => {
    setIsCheckingOut(true);

    try {
      const response = await fetch("/api/pitch/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create checkout session");
        return;
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      setError("Network error. Please try again.");
      console.error("Checkout error:", err);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const canGenerate = jobDesc.length >= 50 && bio.length >= 30 && !isGenerating && creditsRemaining > 0;

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            PitchForge <span className="text-[var(--color-hive-accent)]">🎯</span>
          </h1>
          <p className="text-[var(--color-hive-muted)] text-lg">
            AI Freelance Proposal Generator
          </p>
          <div className="mt-4 text-sm text-[var(--color-hive-muted)]">
            Credits remaining: <span className="text-[var(--color-hive-accent)] font-semibold">{creditsRemaining}</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="glass rounded-xl p-6 md:p-8 space-y-6">
          {/* Job Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Job Description
            </label>
            <textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the job description here... (e.g., 'Looking for a React developer to build a dashboard with real-time analytics...')"
              rows={6}
              maxLength={2000}
              className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-3 text-[var(--color-hive-text)] placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all resize-none"
            />
            <div className="text-xs text-[var(--color-hive-muted)] mt-1 text-right">
              {jobDesc.length} / 2000
            </div>
          </div>

          {/* Freelancer Bio */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Your Freelancer Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Your skills, experience, and achievements... (e.g., '5+ years building web apps with React, TypeScript, and Next.js. Built 20+ production apps...')"
              rows={4}
              maxLength={1000}
              className="w-full bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-3 text-[var(--color-hive-text)] placeholder:text-[var(--color-hive-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-hive-accent)] transition-all resize-none"
            />
            <div className="text-xs text-[var(--color-hive-muted)] mt-1 text-right">
              {bio.length} / 1000
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className={`w-full py-3 px-6 rounded-lg font-semibold transition-all ${
              canGenerate
                ? "bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 text-white"
                : "bg-[var(--color-hive-surface-2)] text-[var(--color-hive-muted)] cursor-not-allowed"
            }`}
          >
            {isGenerating ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⚙️</span>
                Generating Proposal...
              </span>
            ) : (
              "Generate Proposal 🚀"
            )}
          </button>
        </div>

        {/* Output Card */}
        {proposal && (
          <div className="glass rounded-xl p-6 md:p-8 mt-6 animate-[fade-in_0.5s_ease-out]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Generated Proposal</h2>
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-[var(--color-hive-surface-2)] hover:bg-[var(--color-hive-border)] rounded-lg text-sm transition-colors"
              >
                {copySuccess ? "✓ Copied!" : "Copy to Clipboard"}
              </button>
            </div>
            <div className="bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg px-4 py-3 whitespace-pre-wrap output-text">
              {proposal}
            </div>
            <div className="text-xs text-[var(--color-hive-muted)] mt-2">
              {proposal.split(" ").length} words
            </div>
          </div>
        )}

        {/* Pricing Section */}
        {creditsRemaining === 0 && (
          <div className="glass rounded-xl p-6 md:p-8 mt-6 animate-[fade-in_0.5s_ease-out]">
            <h2 className="text-2xl font-bold text-center mb-6">Get Credits</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Starter */}
              <div className="bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">$5</div>
                  <div className="text-[var(--color-hive-muted)] text-sm mb-4">10 Proposals</div>
                  <div className="text-xs text-[var(--color-hive-muted)] mb-4">50¢ per proposal</div>
                  <button
                    onClick={() => handleCheckout("price_10_credits")}
                    disabled={isCheckingOut}
                    className="w-full py-2 px-4 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Buy Now
                  </button>
                </div>
              </div>

              {/* Popular */}
              <div className="bg-[var(--color-hive-accent)]/10 border-2 border-[var(--color-hive-accent)] rounded-lg p-6 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[var(--color-hive-accent)] text-white text-xs font-bold px-3 py-1 rounded-full">
                  POPULAR
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">$10</div>
                  <div className="text-[var(--color-hive-muted)] text-sm mb-4">25 Proposals</div>
                  <div className="text-xs text-[var(--color-hive-muted)] mb-4">40¢ per proposal</div>
                  <button
                    onClick={() => handleCheckout("price_25_credits")}
                    disabled={isCheckingOut}
                    className="w-full py-2 px-4 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Buy Now
                  </button>
                </div>
              </div>

              {/* Pro */}
              <div className="bg-[var(--color-hive-surface-2)] border border-[var(--color-hive-border)] rounded-lg p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">$20</div>
                  <div className="text-[var(--color-hive-muted)] text-sm mb-4">60 Proposals</div>
                  <div className="text-xs text-[var(--color-hive-muted)] mb-4">33¢ per proposal</div>
                  <button
                    onClick={() => handleCheckout("price_60_credits")}
                    disabled={isCheckingOut}
                    className="w-full py-2 px-4 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-[var(--color-hive-muted)]">
          <p>Made with The Hive 🐝</p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
export const dynamic = "force-dynamic";

function PitchSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [credits, setCredits] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      setStatus("error");
      setError("No session ID provided");
      return;
    }

    // Validate payment and get tokens
    fetch(`/api/pitch-success?session_id=${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setStatus("error");
          setError(data.error);
          return;
        }

        // Store tokens in localStorage
        const existingTokens = JSON.parse(
          localStorage.getItem("pitch_credits") || "[]"
        );
        const newTokens = [...existingTokens, ...data.tokens];
        localStorage.setItem("pitch_credits", JSON.stringify(newTokens));

        setCredits(data.credits);
        setStatus("success");

        // Redirect to pitch page after 2 seconds
        setTimeout(() => {
          router.push("/pitch");
        }, 2000);
      })
      .catch((err) => {
        setStatus("error");
        setError("Failed to validate payment");
        console.error("Payment validation error:", err);
      });
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)] flex items-center justify-center p-4">
      <div className="glass rounded-xl p-8 max-w-md w-full text-center">
        {status === "loading" && (
          <>
            <div className="animate-spin text-4xl mb-4">⚙️</div>
            <h1 className="text-2xl font-bold mb-2">Processing Payment...</h1>
            <p className="text-[var(--color-hive-muted)]">
              Please wait while we validate your payment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-5xl mb-4">✓</div>
            <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-[var(--color-hive-muted)] mb-4">
              {credits} credits have been added to your account.
            </p>
            <p className="text-sm text-[var(--color-hive-accent)]">
              Redirecting to PitchForge...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-5xl mb-4">✗</div>
            <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => router.push("/pitch")}
              className="px-6 py-2 bg-[var(--color-hive-accent)] hover:bg-[var(--color-hive-accent)]/90 rounded-lg transition-colors"
            >
              Return to PitchForge
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function PitchSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)] flex items-center justify-center p-4">
        <div className="glass rounded-xl p-8 max-w-md w-full text-center">
          <div className="animate-spin text-4xl mb-4">⚙️</div>
          <h1 className="text-2xl font-bold mb-2">Loading...</h1>
        </div>
      </div>
    }>
      <PitchSuccessContent />
    </Suspense>
  );
}

export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { generateCreditTokens } from "@/lib/credits/pitch-credits";

// Initialize Stripe
const getStripe = () => {
  const apiKey = process.env.STRIPE_SECRET_KEY;

  if (!apiKey) {
    throw new Error("STRIPE_SECRET_KEY is missing");
  }

  return new Stripe(apiKey, {
    apiVersion: "2026-01-28.clover",
  });
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const stripe = getStripe();

    // Retrieve session
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    // Verify payment succeeded
    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment not completed" },
        { status: 402 }
      );
    }

    // Get credits from metadata
    const credits = parseInt(session.metadata?.credits || "0", 10);

    if (credits <= 0) {
      return NextResponse.json(
        { error: "Invalid credits amount" },
        { status: 400 }
      );
    }

    // Generate credit tokens
    const tokens = generateCreditTokens(credits);

    return NextResponse.json({
      tokens,
      credits,
    });

  } catch (error) {
    console.error("Success validation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to validate payment" },
      { status: 500 }
    );
  }
}

export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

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

// Price ID to credits mapping
const PRICE_TO_CREDITS: Record<string, number> = {
  // These will be replaced with actual Stripe price IDs after setup
  "price_10_credits": 10,
  "price_25_credits": 25,
  "price_60_credits": 60,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { priceId } = body;

    if (!priceId) {
      return NextResponse.json(
        { error: "Price ID is required" },
        { status: 400 }
      );
    }

    const credits = PRICE_TO_CREDITS[priceId];
    if (!credits) {
      return NextResponse.json(
        { error: "Invalid price ID" },
        { status: 400 }
      );
    }

    const stripe = getStripe();

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${request.nextUrl.origin}/pitch/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.nextUrl.origin}/pitch`,
      metadata: {
        credits: credits.toString(),
      },
    });

    return NextResponse.json({ url: session.url });

  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create checkout session" },
      { status: 500 }
    );
  }
}

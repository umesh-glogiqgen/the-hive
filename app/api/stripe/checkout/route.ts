// POST /api/stripe/checkout — creates Stripe checkout session for service packages
// Called from /packages page when client clicks "Get [Package]"

import { NextRequest, NextResponse } from "next/server";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

export async function POST(req: NextRequest) {
  const { packageId, packageName, price } = await req.json();

  if (!packageId || !price) {
    return NextResponse.json({ error: "Missing packageId or price" }, { status: 400 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    // Stripe not configured — send to hire page as fallback
    return NextResponse.json({
      url: `${APP_URL}/hire?package=${packageId}&price=${price}`,
      fallback: true,
    });
  }

  try {
    // Dynamic import so the app builds even without stripe installed
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(stripeKey, { apiVersion: "2026-01-28.clover" });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `The Hive — ${packageName}`,
              description: `AI-powered ${packageName} package. 33 agents working 24/7 on your business.`,
              images: [`${APP_URL}/og-image.png`],
            },
            unit_amount: price * 100, // cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${APP_URL}/packages/success?session_id={CHECKOUT_SESSION_ID}&package=${packageId}`,
      cancel_url: `${APP_URL}/packages`,
      metadata: {
        packageId,
        packageName,
        price: price.toString(),
      },
      customer_email: undefined, // Stripe will collect email
      billing_address_collection: "required",
      phone_number_collection: { enabled: false },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[Stripe] checkout error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session. Please try again." },
      { status: 500 }
    );
  }
}

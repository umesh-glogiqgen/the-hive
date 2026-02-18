export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
import { generateProposal } from "@/lib/services/proposal-service";
import { validateToken, consumeToken } from "@/lib/credits/pitch-credits";

// Input validation constants
const MAX_JOB_DESC_LENGTH = 2000;
const MAX_BIO_LENGTH = 1000;
const MIN_JOB_DESC_LENGTH = 50;
const MIN_BIO_LENGTH = 30;

// Simple rate limiting (in-memory)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 3;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const requests = rateLimitMap.get(ip) || [];

  // Remove requests outside the window
  const recentRequests = requests.filter(time => now - time < RATE_LIMIT_WINDOW_MS);

  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);

  // Cleanup old entries periodically
  if (rateLimitMap.size > 1000) {
    const cutoff = now - RATE_LIMIT_WINDOW_MS;
    for (const [key, times] of rateLimitMap.entries()) {
      if (times.every(t => t < cutoff)) {
        rateLimitMap.delete(key);
      }
    }
  }

  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { jobDescription, freelancerBio, creditToken } = body;

    // Validate required fields
    if (!jobDescription || !freelancerBio) {
      return NextResponse.json(
        { error: "Job description and freelancer bio are required." },
        { status: 400 }
      );
    }

    // Validate job description length
    if (jobDescription.length < MIN_JOB_DESC_LENGTH) {
      return NextResponse.json(
        { error: `Job description must be at least ${MIN_JOB_DESC_LENGTH} characters.` },
        { status: 400 }
      );
    }

    if (jobDescription.length > MAX_JOB_DESC_LENGTH) {
      return NextResponse.json(
        { error: `Job description must not exceed ${MAX_JOB_DESC_LENGTH} characters.` },
        { status: 400 }
      );
    }

    // Validate bio length
    if (freelancerBio.length < MIN_BIO_LENGTH) {
      return NextResponse.json(
        { error: `Freelancer bio must be at least ${MIN_BIO_LENGTH} characters.` },
        { status: 400 }
      );
    }

    if (freelancerBio.length > MAX_BIO_LENGTH) {
      return NextResponse.json(
        { error: `Freelancer bio must not exceed ${MAX_BIO_LENGTH} characters.` },
        { status: 400 }
      );
    }

    // Validate credit token
    if (!creditToken || !validateToken(creditToken)) {
      return NextResponse.json(
        { error: "Invalid or expired credit token. Please purchase credits to continue." },
        { status: 402 }
      );
    }

    // Generate proposal
    const proposal = await generateProposal(jobDescription, freelancerBio);

    // Consume credit token
    consumeToken(creditToken);

    return NextResponse.json({
      proposal,
      tokensRemaining: 0, // Client will update from localStorage
    });

  } catch (error) {
    console.error("Proposal generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate proposal" },
      { status: 500 }
    );
  }
}

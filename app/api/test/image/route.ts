/**
 * GET /api/test/image
 * Tests image generation + Supabase upload.
 * Returns the permanent Supabase URL if upload works.
 */

import { NextResponse } from "next/server";
import { generateImage } from "@/lib/services/image-gen";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const results: Record<string, unknown> = {};

  // 1. Check if images bucket exists
  try {
    const { data: buckets, error } = await supabaseAdmin.storage.listBuckets();
    if (error) {
      results.buckets_error = error.message;
    } else {
      results.buckets = buckets.map(b => `${b.name} (${b.public ? "public" : "private"})`);
      const hasImages = buckets.some(b => b.name === "images");
      if (!hasImages) {
        // Create the bucket if it doesn't exist
        const { error: createErr } = await supabaseAdmin.storage.createBucket("images", {
          public: true,
          fileSizeLimit: 5 * 1024 * 1024, // 5MB max
        });
        results.bucket_created = createErr ? `Error: ${createErr.message}` : "images bucket created (public)";
      } else {
        results.bucket_status = "images bucket exists";
      }
    }
  } catch (e) {
    results.bucket_check_error = String(e);
  }

  // 2. Generate a test image
  try {
    const url = await generateImage("futuristic AI company headquarters, neon lights, cyberpunk office, workers at computers", 512, 512);
    results.image_url = url;
    results.is_supabase = url.includes("supabase");
    results.is_pollinations = url.includes("pollinations");
    results.is_placeholder = url.includes("placehold.co");
  } catch (e) {
    results.image_error = String(e);
  }

  return NextResponse.json(results);
}

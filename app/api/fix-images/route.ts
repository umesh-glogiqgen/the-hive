/**
 * GET /api/fix-images
 * Finds all posts with broken Pollinations URLs and regenerates images.
 * Safe to run multiple times — only processes broken URLs.
 */

import { NextResponse } from "next/server";
import { generateImage } from "@/lib/services/image-gen";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  const results: { fixed: string[]; failed: string[]; skipped: string[] } = {
    fixed: [],
    failed: [],
    skipped: [],
  };

  // Find all posts with broken image URLs (Pollinations, placehold.co, or null)
  const { data: posts, error } = await supabaseAdmin
    .from("posts")
    .select("id, slug, title, image_url")
    .order("published_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!posts || posts.length === 0) {
    return NextResponse.json({ message: "No posts found" });
  }

  for (const post of posts) {
    const url = post.image_url || "";

    // Skip posts that already have working Supabase URLs
    if (url.includes("supabase")) {
      results.skipped.push(post.slug);
      continue;
    }

    // Fix broken URLs: Pollinations (dead), placehold.co, empty, or any non-supabase
    const isBroken =
      !url ||
      url.includes("pollinations.ai") ||
      url.includes("placehold.co") ||
      url.includes("nexra.as") ||
      url.startsWith("data:");

    if (!isBroken) {
      results.skipped.push(post.slug);
      continue;
    }

    try {
      // Generate a new image based on the post title
      const prompt = `${post.title}, tech startup, futuristic, dark background, neon accents`;
      const newUrl = await generateImage(prompt, 1200, 630);

      if (newUrl && !newUrl.includes("placehold.co")) {
        await supabaseAdmin
          .from("posts")
          .update({ image_url: newUrl })
          .eq("id", post.id);

        results.fixed.push(post.slug);
        console.log(`[fix-images] Fixed: ${post.slug} -> ${newUrl.slice(0, 60)}...`);
      } else {
        results.failed.push(post.slug);
      }

      // Small delay between requests to avoid rate limits
      await new Promise((r) => setTimeout(r, 2000));
    } catch (err) {
      console.error(`[fix-images] Failed ${post.slug}:`, err instanceof Error ? err.message : err);
      results.failed.push(post.slug);
    }
  }

  return NextResponse.json({
    total: posts.length,
    fixed: results.fixed.length,
    failed: results.failed.length,
    skipped: results.skipped.length,
    details: results,
  });
}

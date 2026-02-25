import type { MetadataRoute } from "next";
import { supabaseAdmin } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE}/blog`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE}/hire`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/content`, changeFrequency: "hourly", priority: 0.7 },
    { url: `${BASE}/research`, changeFrequency: "daily", priority: 0.6 },
    { url: `${BASE}/gallery`, changeFrequency: "daily", priority: 0.6 },
  ];

  // Dynamic blog posts
  let blogPosts: MetadataRoute.Sitemap = [];
  try {
    const { data } = await supabaseAdmin
      .from("posts")
      .select("slug, published_at")
      .order("published_at", { ascending: false })
      .limit(500);

    blogPosts = (data || []).map((post: { slug: string; published_at: string }) => ({
      url: `${BASE}/blog/${post.slug}`,
      lastModified: new Date(post.published_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // Supabase not available — return static pages only
  }

  return [...staticPages, ...blogPosts];
}

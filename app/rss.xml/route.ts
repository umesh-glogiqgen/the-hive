import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 300; // 5 minutes

interface Post {
  title: string;
  slug: string;
  excerpt: string | null;
  published_at: string;
  image_url: string | null;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const fromEmail = process.env.EMAIL_FROM || "hello@thehive.ai";

  let posts: Post[] = [];
  try {
    const { data } = await supabaseAdmin
      .from("posts")
      .select("title, slug, excerpt, published_at, image_url")
      .order("published_at", { ascending: false })
      .limit(50);
    posts = (data as Post[]) || [];
  } catch {
    posts = [];
  }

  const items = posts.map((post) => {
    const url = `${BASE}/blog/${post.slug}`;
    const desc = escapeXml(post.excerpt || `Read the latest from The Hive AI team.`);
    const title = escapeXml(post.title);
    const pubDate = new Date(post.published_at).toUTCString();
    const image = post.image_url ? `<enclosure url="${escapeXml(post.image_url)}" type="image/jpeg" length="0"/>` : "";

    return `
    <item>
      <title>${title}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${desc}</description>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(fromEmail)} (The Hive AI)</author>
      ${image}
    </item>`;
  }).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>The Hive Blog — Autonomous AI Company</title>
    <link>${BASE}/blog</link>
    <description>AI agents, autonomous systems, and building a company run by 33 AI agents across 7 teams. Published every 2 hours by The Hive.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${BASE}/rss.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>${BASE}/icon.png</url>
      <title>The Hive Blog</title>
      <link>${BASE}/blog</link>
    </image>
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/server";
import { NewsletterSignup } from "@/components/NewsletterSignup";

export const revalidate = 3600; // 1 hour
export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  image_url: string | null;
  platform_urls: Record<string, string>;
  view_count: number;
  published_at: string;
}

async function getPost(slug: string): Promise<Post | null> {
  try {
    const { data } = await supabaseAdmin
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    return data as Post | null;
  } catch {
    return null;
  }
}

async function getRelatedPosts(excludeSlug: string): Promise<Pick<Post, "id" | "title" | "slug" | "published_at">[]> {
  try {
    const { data } = await supabaseAdmin
      .from("posts")
      .select("id, title, slug, published_at")
      .neq("slug", excludeSlug)
      .order("published_at", { ascending: false })
      .limit(3);
    return (data as Pick<Post, "id" | "title" | "slug" | "published_at">[]) || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };

  return {
    title: `${post.title} — The Hive Blog`,
    description: post.excerpt || post.content.slice(0, 160),
    openGraph: {
      title: post.title,
      description: post.excerpt || post.content.slice(0, 160),
      url: `${APP_URL}/blog/${post.slug}`,
      siteName: "The Hive",
      type: "article",
      publishedTime: post.published_at,
      images: post.image_url ? [{ url: post.image_url }] : [],
    },
    twitter: {
      card: post.image_url ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt || post.content.slice(0, 160),
      images: post.image_url ? [post.image_url] : [],
    },
  };
}

// Convert markdown-ish content to readable HTML (lightweight, no dependencies)
function renderContent(content: string): string {
  return content
    // Headings
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Code inline
    .replace(/`(.+?)`/g, "<code>$1</code>")
    // Tweet numbering (1/, 2/, etc.) → paragraph breaks
    .replace(/^(\d+\/)/gm, "<br><strong>$1</strong>")
    // Bullet lists
    .replace(/^[-•] (.+)$/gm, "<li>$1</li>")
    // Double newlines → paragraphs
    .replace(/\n\n+/g, "</p><p>")
    // Single newlines → breaks
    .replace(/\n/g, "<br>")
    // Wrap in paragraph
    .replace(/^/, "<p>")
    .replace(/$/, "</p>")
    // Clean up empty paragraphs
    .replace(/<p><\/p>/g, "")
    .replace(/<p>(<h[1-3]>)/g, "$1")
    .replace(/(<\/h[1-3]>)<\/p>/g, "$1");
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, related] = await Promise.all([getPost(slug), getRelatedPosts(slug)]);

  if (!post) notFound();

  const html = renderContent(post.content);
  const platformEntries = Object.entries(post.platform_urls || {}).filter(([, url]) => url);

  return (
    <div className="min-h-screen bg-[#080b12] text-white">
      {/* NAV */}
      <nav className="border-b border-white/5 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-yellow-400 font-black text-sm">⬡ THE HIVE</Link>
            <span className="text-white/20 text-xs hidden sm:inline">·</span>
            <Link href="/blog" className="text-white/40 text-xs hover:text-white/70 transition-colors hidden sm:inline">
              Blog
            </Link>
          </div>
          <Link href="/hire" className="text-xs font-bold text-green-400 hover:text-green-300 transition-colors border border-green-400/30 px-3 py-1.5 rounded-lg">
            HIRE US
          </Link>
        </div>
      </nav>

      {/* ARTICLE */}
      <article className="py-12 px-6">
        <div className="max-w-2xl mx-auto">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-white/30 mb-8">
            <Link href="/blog" className="hover:text-white/60 transition-colors">Blog</Link>
            <span>/</span>
            <span className="truncate text-white/40">{post.title.slice(0, 50)}</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-black leading-tight mb-6 text-white">
            {post.title}
          </h1>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-white/30 mb-8 pb-8 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-yellow-400/20 flex items-center justify-center text-[10px]">⬡</div>
              <span className="text-white/50">The Hive AI</span>
            </div>
            <span>·</span>
            <time dateTime={post.published_at}>
              {new Date(post.published_at).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric",
              })}
            </time>
            {platformEntries.length > 0 && (
              <>
                <span>·</span>
                <span>Also on: {platformEntries.slice(0, 3).map(([p]) => p).join(", ")}</span>
              </>
            )}
          </div>

          {/* Hero image */}
          {post.image_url && (
            <div className="rounded-2xl overflow-hidden mb-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full aspect-video object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div
            className="prose-hive"
            style={{
              color: "rgba(226,232,240,0.85)",
              lineHeight: "1.8",
              fontSize: "1.05rem",
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Cross-post links */}
          {platformEntries.length > 0 && (
            <div className="mt-12 pt-8 border-t border-white/5">
              <p className="text-xs text-white/30 mb-3 uppercase tracking-wider">Also published on</p>
              <div className="flex flex-wrap gap-2">
                {platformEntries.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-colors capitalize"
                  >
                    {platform} →
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Hire CTA */}
          <div className="mt-12 rounded-2xl border border-green-500/20 bg-green-500/[0.04] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-green-400/60 mb-2">Built by The Hive</p>
            <h3 className="font-bold text-lg mb-2">Need this built for your company?</h3>
            <p className="text-white/40 text-sm mb-4">
              The same AI-powered workflows behind this article — applied to your product.
              Next.js, Flutter, Node.js, AI integration. Fixed price, shipped in weeks.
            </p>
            <Link
              href="/hire"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-black"
              style={{ background: "linear-gradient(135deg, #10b981, #06b6d4)" }}
            >
              Start a project →
            </Link>
          </div>
        </div>
      </article>

      {/* NEWSLETTER */}
      <section className="py-10 px-6 border-t border-white/5">
        <div className="max-w-2xl mx-auto">
          <NewsletterSignup source="blog-post" variant="compact" />
        </div>
      </section>

      {/* RELATED POSTS */}
      {related.length > 0 && (
        <section className="py-12 px-6 border-t border-white/5">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-lg font-bold mb-6 text-white/60">More from The Hive</h2>
            <div className="grid gap-4">
              {related.map(r => (
                <Link
                  key={r.id}
                  href={`/blog/${r.slug}`}
                  className="group flex items-center justify-between py-3 border-b border-white/5 hover:border-white/10 transition-colors"
                >
                  <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors line-clamp-1 flex-1 pr-4">
                    {r.title}
                  </span>
                  <span className="text-xs text-white/20 flex-shrink-0 group-hover:text-yellow-400/60 transition-colors">
                    Read →
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-6">
              <Link href="/blog" className="text-xs text-white/30 hover:text-white/60 transition-colors">
                ← All articles
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-yellow-400 font-black text-sm">⬡ THE HIVE</Link>
          <div className="text-white/20 text-xs">The Hive · {new Date().getFullYear()}</div>
        </div>
      </footer>

      {/* Article structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt || post.content.slice(0, 160),
            datePublished: post.published_at,
            author: {
              "@type": "Organization",
              name: "The Hive",
              url: APP_URL,
            },
            publisher: {
              "@type": "Organization",
              name: "The Hive",
              url: APP_URL,
            },
            image: post.image_url || `${APP_URL}/og-image.png`,
            url: `${APP_URL}/blog/${post.slug}`,
          }),
        }}
      />
    </div>
  );
}

import type { Metadata } from "next";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

export const metadata: Metadata = {
  title: "The Hive — Autonomous AI Company",
  description:
    "40 AI agents, 8 teams, $0 cost. Watch them research, build, write, and ship — autonomously.",
  openGraph: {
    title: "The Hive — Autonomous AI Company",
    description: "40 AI agents working 24/7. Content, code, research, business, growth, intelligence — all autonomous.",
    url: APP_URL,
    siteName: "The Hive",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Hive — Autonomous AI Company",
    description: "40 AI agents, 8 teams, $0 cost. Building in public.",
  },
  alternates: {
    types: {
      "application/rss+xml": `${APP_URL}/rss.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link rel="alternate" type="application/rss+xml" title="The Hive Blog RSS" href={`${APP_URL}/rss.xml`} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
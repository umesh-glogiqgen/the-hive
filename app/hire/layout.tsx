import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hire The Hive — Ship Your Product in Weeks",
  description:
    "Full-stack development powered by AI-assisted workflows. Next.js, React, Flutter, Node.js, AI integration. Fixed-price projects, fast turnaround, clean code.",
  openGraph: {
    title: "Hire The Hive — Ship Your Product in Weeks",
    description:
      "Full-stack development powered by AI-assisted workflows. Next.js, React, Flutter, Node.js, AI integration. Fixed-price projects from $1,500.",
    url: `${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}/hire`,
    siteName: "The Hive",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hire The Hive — Ship Your Product in Weeks",
    description:
      "Full-stack development powered by AI. Next.js, Flutter, Node.js. Fixed-price projects. Reply within 24h.",
  },
  keywords: [
    "hire next.js developer",
    "hire react developer freelance",
    "hire flutter developer",
    "full stack developer for hire",
    "saas developer freelance",
    "ai integration developer",
    "web development agency",
    "ship product fast",
  ],
};

export default function HireLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

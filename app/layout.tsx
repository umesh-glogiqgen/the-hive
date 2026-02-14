import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Hive — AI Agent Company",
  description:
    "Watch AI agents research, build, write, and ship — with zero human input.",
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
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}

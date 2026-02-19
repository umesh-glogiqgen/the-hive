import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // instrumentation.ts is enabled by default in Next.js 15 — no config needed
};

export default nextConfig;

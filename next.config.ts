import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,

  // These packages use native ESM or native bindings — don't bundle them, require from node_modules
  serverExternalPackages: [
    "@humanwhocodes/crosspost",
    "twitter-api-v2",
    "groq-sdk",
  ],
};

export default nextConfig;

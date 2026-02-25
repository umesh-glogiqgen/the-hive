import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/blog/", "/hire"],
        disallow: ["/api/", "/settings", "/hq", "/acquire", "/dashboard"],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app"}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private POS gateway stays out of the index.
        disallow: ["/os", "/en/os", "/api/"]
      }
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`
  };
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/dashboard/", "/api/", "/login"],
    },
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/projects-sitemap.xml`],
    host: SITE_URL,
  };
}

import type { MetadataRoute } from "next";
import { COMMERCE_PATHS } from "@/config/commerce-routes";
import { SITE_URL } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/dashboard/", "/api/", "/login", ...COMMERCE_PATHS],
    },
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/projects-sitemap.xml`, `${SITE_URL}/materials-sitemap.xml`],
    host: SITE_URL,
  };
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site-url";

const PUBLIC_PATHS = [
  "/",
  "/projects",
  "/individual",
  "/passport",
  "/ready",
  "/materials",
  "/prices",
  "/about",
  "/contacts",
  "/policies/privacy",
  "/policies/requisites",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((pathname) => ({
    url: new URL(pathname, SITE_URL).href,
  }));
}

import type { Metadata } from "next";

import { SITE_URL } from "@/lib/seo/site-url";

/** Public pages use explicit canonical paths; never inherit a home-page canonical. */
export function createPublicPageMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  const fullTitle = `${title} | STUDIO POLE`;
  const url = new URL(pathname, SITE_URL).href;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "STUDIO POLE",
      title: fullTitle,
      description,
      url,
      images: [{ url: `${SITE_URL}/og-image`, width: 1200, height: 630, alt: "STUDIO POLE — студия дизайна интерьеров" }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [`${SITE_URL}/og-image`],
    },
  };
}

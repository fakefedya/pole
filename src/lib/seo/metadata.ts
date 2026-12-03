import type { Metadata } from "next";

export function createPublicPageMetadata(
  title: string,
  description: string,
): Metadata {
  const fullTitle = `${title} | STUDIO POLE`;

  return {
    title: fullTitle,
    description,
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "STUDIO POLE",
      title: fullTitle,
      description,
    },
  };
}

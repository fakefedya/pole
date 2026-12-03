import { connection } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { SITE_URL } from "@/lib/seo/site-url";

const escapeXml = (value: string) =>
  value.replace(/[<>&"']/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
  });

export async function GET() {
  await connection();

  const projects = await prisma.project.findMany({
    where: {
      status: "PUBLISHED",
      coverImageId: { not: null },
      coverImage: { isNot: null },
    },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: { slug: true, updatedAt: true },
  });

  const entries = projects.map((project) => {
    const url = new URL(
      `/projects/${encodeURIComponent(project.slug)}`,
      SITE_URL,
    ).href;
    return `  <url><loc>${escapeXml(url)}</loc><lastmod>${project.updatedAt.toISOString()}</lastmod></url>`;
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}

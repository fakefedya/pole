import { listMaterialSitemapEntries } from "@/features/materials/server/queries";
import { SITE_URL } from "@/lib/seo/site-url";
import { materialPath } from "@/features/materials/lib/material-config";

export async function GET() {
  const materials = await listMaterialSitemapEntries();
  const entries = materials.map(({ slug, updatedAt }) =>
    `<url><loc>${SITE_URL}${materialPath(encodeURIComponent(slug))}</loc><lastmod>${updatedAt.toISOString()}</lastmod></url>`,
  );
  for (const path of ["/policies/offer", "/policies/payment-and-delivery"]) {
    entries.push(`<url><loc>${SITE_URL}${path}</loc></url>`);
  }
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
  ].join("\n"), {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store" },
  });
}

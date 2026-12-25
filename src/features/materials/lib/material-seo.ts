import { SITE_URL } from "@/lib/seo/site-url";
import { materialPath } from "./material-config";
import { materialPriceInRubles } from "./material-price";
import type { PublicMaterial, MaterialPreview } from "../server/queries";

export const materialMetaDescription = (description: string) => {
  const text = description.replace(/\s+/g, " ").trim();
  if (text.length <= 160) return text;
  const cut = text.slice(0, 159);
  const boundary = cut.lastIndexOf(" ");
  return `${boundary > 100 ? cut.slice(0, boundary) : cut}…`;
};

export const materialStructuredData = (material: PublicMaterial & { images: MaterialPreview[] }) => {
  const url = `${SITE_URL}${materialPath(material.slug)}`;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Материалы", item: `${SITE_URL}/materials` },
      { "@type": "ListItem", position: 3, name: material.title, item: url },
    ],
  };
  const product = material.isAvailable && material.priceMinor !== null &&
    (material.priceMinor > 0 || material.publicDocumentKey) ? {
      "@context": "https://schema.org",
      "@type": "Product",
      name: material.title,
      description: material.description,
      url,
      sku: material.slug,
      brand: { "@type": "Brand", name: "STUDIO POLE" },
      ...(material.images.length ? { image: material.images.map((image) => image.url) } : {}),
      offers: {
        "@type": "Offer", url, price: materialPriceInRubles(material.priceMinor),
        priceCurrency: "RUB", availability: "https://schema.org/InStock",
      },
    } : null;
  return { breadcrumbs, product };
};

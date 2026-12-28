import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteSection } from "@/components/layout/site-section";
import { SiteContainer } from "@/components/layout/site-container";
import { SiteReveal } from "@/components/layout/site-reveal";
import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { getPublishedMaterial } from "@/features/materials/server/queries";
import { materialPath } from "@/features/materials/lib/material-config";
import { MaterialPrice } from "@/features/materials/components/material-price";
import { MaterialPreviewGallery } from "@/features/materials/components/material-preview-gallery";
import {
  materialMetaDescription,
  materialStructuredData,
} from "@/features/materials/lib/material-seo";
import { JsonLd } from "@/components/seo/json-ld";
import { MaterialAction } from "@/features/materials/components/material-action";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const material = await getPublishedMaterial((await params).slug);
  return material
    ? createPublicPageMetadata(
        material.title,
        materialMetaDescription(material.description),
        materialPath(material.slug),
        material.images[0],
      )
    : {
        title: "Материал не найден | STUDIO POLE",
        robots: { index: false, follow: false },
      };
}

async function MaterialContent({ params }: Props) {
  const material = await getPublishedMaterial((await params).slug);
  if (!material) notFound();
  const { breadcrumbs, product } = materialStructuredData(material);

  return (
    <SiteSection aria-labelledby="material-title">
      <JsonLd data={breadcrumbs} />

      {product && <JsonLd data={product} />}

      <SiteContainer className="pb-24 lg:pb-48">
        <div className="flex flex-col gap-y-20">
          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <SiteReveal
              delayMs={100}
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6",
              )}
            >
              <Link
                href="/materials"
                className={cn(
                  "text-site-subtle flex w-fit items-center gap-x-2 pb-2 text-sm",
                  "hover:text-site-muted transition-colors duration-300",
                )}
              >
                <ArrowLeft size={14} />
                Все материалы
              </Link>
              <h1
                id="material-title"
                className={cn(
                  "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                  "lg:text-3xl",
                  "xl:text-5xl",
                )}
              >
                {material.title}
              </h1>
              <p className="text-site-muted text-lg leading-relaxed">
                {material.description}
              </p>
            </SiteReveal>

            <SiteReveal
              delayMs={150}
              className={cn("col-span-12", "lg:col-span-4 lg:col-start-10")}
            >
              <div
                className={cn(
                  "border-brand-terracota-accent bg-brand-terracota/30 flex flex-col gap-y-4 rounded-2xl border p-5",
                  "site-light:bg-[#e8e6e1] site-light:border-brand-terracota/20",
                )}
              >
                <p
                  className={cn(
                    "text-site-accent text-sm font-semibold uppercase",
                  )}
                >
                  {material.type}
                </p>
                <MaterialPrice
                  material={material}
                  className={cn("text-site-text py-0")}
                />
                <MaterialAction material={material} className="w-full" />
                <Link
                  href="/policies/payment-and-delivery"
                  className={cn(
                    "text-site-text/65 flex w-full items-center justify-center gap-x-2 text-sm",
                    "hover:text-site-text transition-colors duration-300",
                  )}
                >
                  Оплата и получение материалов
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </SiteReveal>
          </div>

          <SiteReveal delayMs={250}>
            {material.images.length > 0 && (
              <MaterialPreviewGallery images={material.images} />
            )}
          </SiteReveal>

          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <SiteReveal
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6",
              )}
            >
              <h2
                className={cn(
                  "font-display text-site-text text-xl leading-[1.2] font-semibold uppercase",
                  "lg:text-3xl",
                )}
              >
                Что входит в материал
              </h2>
            </SiteReveal>
            <SiteReveal
              className={cn("col-span-12", "lg:col-span-6 lg:col-start-8")}
            >
              <ul className="flex flex-col gap-y-4">
                {material.contents.map((item, index) => (
                  <li
                    key={index}
                    className="text-site-text flex items-center gap-x-4 font-medium"
                  >
                    <ArrowRight size={20} />
                    {item}
                  </li>
                ))}
              </ul>
            </SiteReveal>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

export default function MaterialPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-site-muted p-10">
          Загружаем материал…
        </p>
      }
    >
      <MaterialContent params={params} />
    </Suspense>
  );
}

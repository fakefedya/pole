import { Suspense } from "react";
import { ProjectDetailSkeleton } from "../../_components/studio-page-skeletons";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft } from "lucide-react";

import { SiteContainer } from "@/components/layout/site-container";
import { Button } from "@/components/ui/button";
import { getPublishedProjectBySlug } from "@/features/projects/server/public-queries";
import { cn } from "@/lib/utils";
import { CTASection } from "@/components/layout/site-cta";
import { SiteReveal } from "@/components/layout/site-reveal";
import { SITE_URL } from "@/lib/seo/site-url";
import { JsonLd } from "@/components/seo/json-ld";
import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

const ctaInformation = {
  title: "Обсудим ваш будущий интерьер?",
  subtitle:
    "Покажите, какие проекты вам близки, и расскажите о своём пространстве.",
  buttonText: "Обсудить проект",
  ctaBg: "bg-brand-charcoal",
  sectionBg: "bg-brand-milk site-light:bg-site-bg",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Проект не найден | STUDIO POLE",
      robots: { index: false },
    };
  }

  const url = `${SITE_URL}/projects/${encodeURIComponent(project.slug)}`;
  return {
    title: `${project.title} | STUDIO POLE`,
    alternates: { canonical: url },
    description:
      project.summary ?? `Дизайн интерьера ${project.title} от STUDIO POLE`,
    openGraph: {
      type: "article",
      locale: "ru_RU",
      siteName: "STUDIO POLE",
      url,
      title: project.title,
      description:
        project.summary ?? `Дизайн интерьера ${project.title} от STUDIO POLE`,
      images: project.coverUrl
        ? [
            {
              url: project.coverUrl,
              alt: project.coverImage?.alt ?? project.title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description:
        project.summary ?? `Дизайн интерьера ${project.title} от STUDIO POLE`,
      images: project.coverUrl ? [project.coverUrl] : [],
    },
  };
}

async function PublishedProject({ params }: Props) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const galleryImages = project.images.filter(
    (image) => image.id !== project.coverImageId,
  );
  const hasDescription = project.blocks.length > 0;
  const hasGallery = galleryImages.length > 0;
  const hasTags = project.tags.length > 0;

  const pageUrl = `${SITE_URL}/projects/${encodeURIComponent(project.slug)}`;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Проекты",
        item: `${SITE_URL}/projects`,
      },
      { "@type": "ListItem", position: 3, name: project.title, item: pageUrl },
    ],
  };
  const projectStructuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${pageUrl}#project`,
    url: pageUrl,
    name: project.title,
    description:
      project.summary ?? `Дизайн интерьера ${project.title} от STUDIO POLE`,
    image: project.coverUrl ?? undefined,
    creator: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "ru-RU",
  };

  return (
    <article className={cn("bg-brand-milk text-brand-charcoal site-light:bg-site-bg site-light:text-site-text")}>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={projectStructuredData} />
      <SiteContainer className={cn("mx-auto gap-12", "lg:gap-20", "xl:gap-24")}>
        <header className={cn("flex flex-col gap-8")}>
          <SiteReveal className={cn("flex min-w-0 flex-col gap-3", "sm:gap-4")}>
            <Link
              href="/projects"
              className={cn(
                "text-brand-muted site-light:text-site-muted flex w-fit items-center gap-x-2 pb-2 text-sm",
                "hover:text-brand-neutral transition-colors duration-300",
              )}
            >
              <ArrowLeft size={14} />
              Все проекты
            </Link>
            <h1
              className={cn(
                "font-display text-3xl leading-[1.15] font-bold wrap-break-word whitespace-pre-line uppercase",
                "sm:text-4xl",
                "lg:text-5xl",
                "xl:text-6xl",
              )}
            >
              {project.title}
            </h1>

            {project.summary && (
              <p
                className={cn(
                  "text-brand-muted site-light:text-site-muted max-w-full text-xl",
                  "lg:max-w-2/3 lg:text-2xl",
                )}
              >
                {project.summary}
              </p>
            )}
          </SiteReveal>

          <div className="grid grid-cols-12">
            <dl
              className={cn(
                "col-span-12 grid grid-cols-12 gap-y-2 text-sm uppercase",
                "lg:col-span-6 lg:text-base",
              )}
            >
              {project.location && (
                <SiteReveal
                  delayMs={150}
                  className={cn("col-span-12 grid grid-cols-12")}
                >
                  <dt className="col-span-6 font-medium">Локация:</dt>
                  <dd className="col-span-6">{project.location}</dd>
                </SiteReveal>
              )}
              {project.areaSqM && (
                <SiteReveal
                  delayMs={250}
                  className={cn("col-span-12 grid grid-cols-12")}
                >
                  <dt className="col-span-6 font-medium">Площадь:</dt>
                  <dd className="col-span-6">{project.areaSqM} м²</dd>
                </SiteReveal>
              )}
              {project.style && (
                <SiteReveal
                  delayMs={350}
                  className={cn("col-span-12 grid grid-cols-12")}
                >
                  <dt className="col-span-6 font-medium">Стиль:</dt>
                  <dd className="col-span-6">{project.style}</dd>
                </SiteReveal>
              )}
              {project.year && (
                <SiteReveal
                  delayMs={450}
                  className={cn("col-span-12 grid grid-cols-12")}
                >
                  <dt className="col-span-6 font-medium">Год:</dt>
                  <dd className="col-span-6">{project.year}</dd>
                </SiteReveal>
              )}
            </dl>
          </div>

          {(hasDescription || hasGallery || hasTags) && (
            <nav
              aria-label="Разделы проекта"
              className={cn(
                "flex flex-col gap-2",
                "sm:flex-row sm:flex-wrap sm:items-center",
              )}
            >
              {hasTags && (
                <SiteReveal delayMs={450}>
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        href="#project-tags"
                        className="flex items-center gap-2"
                      >
                        Особенности
                        <ArrowDown size={16} aria-hidden="true" />
                      </a>
                    }
                    className={cn(
                      "bg-brand-charcoal text-brand-milk flex h-12 w-full cursor-pointer items-center justify-center gap-2 px-5 text-sm transition-colors duration-300",
                      "sm:w-auto",
                      "hover:bg-brand-terracota focus-visible:ring-brand-terracota-accent focus-visible:ring-2",
                    )}
                  />
                </SiteReveal>
              )}
              {hasDescription && (
                <SiteReveal delayMs={500}>
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        href="#project-description"
                        className="flex items-center gap-2"
                      >
                        Описание
                        <ArrowDown size={16} aria-hidden="true" />
                      </a>
                    }
                    className={cn(
                      "bg-brand-charcoal text-brand-milk flex h-12 w-full cursor-pointer items-center justify-center gap-2 px-5 text-sm transition-colors duration-300",
                      "sm:w-auto",
                      "hover:bg-brand-terracota focus-visible:ring-brand-terracota-accent focus-visible:ring-2",
                    )}
                  />
                </SiteReveal>
              )}
              {hasGallery && (
                <SiteReveal delayMs={550}>
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        href="#project-gallery"
                        className="flex items-center gap-2"
                      >
                        Галерея
                        <ArrowDown size={16} aria-hidden="true" />
                      </a>
                    }
                    className={cn(
                      "bg-brand-charcoal text-brand-milk flex h-12 w-full cursor-pointer items-center justify-center gap-2 px-5 text-sm transition-colors duration-300",
                      "sm:w-auto",
                      "hover:bg-brand-terracota focus-visible:ring-brand-terracota-accent focus-visible:ring-2",
                    )}
                  />
                </SiteReveal>
              )}
            </nav>
          )}
        </header>

        {project.coverUrl && (
          <SiteReveal>
            <div
              className={cn(
                "bg-brand-espresso relative aspect-4/3 w-full overflow-hidden rounded-2xl",
                "sm:aspect-3/2",
                "xl:aspect-video",
              )}
            >
              <Image
                src={project.coverUrl}
                alt={project.coverImage?.alt ?? project.title}
                fill
                preload
                sizes="(max-width: 1023px) calc(100vw - 40px), (max-width: 1359px) calc(100vw - 80px), 1280px"
                className="object-cover"
              />
            </div>
          </SiteReveal>
        )}

        {hasTags && (
          <section
            id="project-tags"
            aria-labelledby="project-tags-title"
            className={cn(
              "grid scroll-mt-24 grid-cols-1 gap-y-6",
              "lg:scroll-mt-32 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0",
            )}
          >
            <SiteReveal className="lg:col-span-6">
              <h2
                id="project-tags-title"
                className={cn(
                  "font-display text-2xl font-semibold",
                  "lg:text-3xl",
                )}
              >
                Особенности
              </h2>
            </SiteReveal>
            <div className={cn("min-w-0", "lg:col-span-6 lg:col-start-8")}>
              <div className={cn("flex flex-wrap gap-2")}>
                {project.tags.map((el, index) => (
                  <SiteReveal
                    key={index}
                    delayMs={50 * (index + 1)}
                    className={cn(
                      "text-brand-charcoal/80 rounded-lg bg-[#eae4df] px-3 py-1.5 text-sm font-semibold",
                      "lg:px-5 lg:py-2.5",
                    )}
                  >
                    {el}
                  </SiteReveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {hasDescription && (
          <section
            id="project-description"
            aria-labelledby="project-description-title"
            className={cn(
              "grid scroll-mt-24 grid-cols-1 gap-y-6",
              "lg:scroll-mt-32 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0",
            )}
          >
            <SiteReveal className="lg:col-span-6">
              <h2
                id="project-description-title"
                className={cn(
                  "font-display text-2xl font-semibold",
                  "lg:text-3xl",
                )}
              >
                Описание проекта
              </h2>
            </SiteReveal>
            <div className={cn("min-w-0", "lg:col-span-6 lg:col-start-8")}>
              <div className={cn("flex flex-col gap-4", "lg:gap-5")}>
                {project.blocks.map((block, index) =>
                  block.type === "HEADING" ? (
                    <SiteReveal key={block.id} delayMs={index * 100}>
                      <h3
                        className={cn(
                          "font-display text-brand-muted site-light:text-site-muted pt-4 text-xl leading-snug first:pt-0",
                          "sm:text-2xl",
                          "lg:pt-6 lg:text-3xl",
                        )}
                      >
                        {block.body}
                      </h3>
                    </SiteReveal>
                  ) : (
                    <SiteReveal key={block.id} delayMs={index * 100}>
                      <p
                        className={cn(
                          "text-brand-muted site-light:text-site-muted text-lg leading-relaxed wrap-break-word whitespace-pre-line",
                          "lg:text-xl",
                        )}
                      >
                        {block.body}
                      </p>
                    </SiteReveal>
                  ),
                )}
              </div>
            </div>
          </section>
        )}

        {hasGallery && (
          <section
            id="project-gallery"
            aria-labelledby="project-gallery-title"
            className={cn(
              "flex scroll-mt-24 flex-col gap-8",
              "lg:scroll-mt-32",
            )}
          >
            <SiteReveal>
              <h2
                id="project-gallery-title"
                className={cn(
                  "font-display text-2xl font-semibold",
                  "lg:text-3xl",
                )}
              >
                Галерея проекта
              </h2>
            </SiteReveal>

            <div className={cn("grid grid-cols-1 gap-4", "md:grid-cols-2")}>
              {galleryImages.map((image, index) => (
                <SiteReveal
                  key={image.id}
                  delayMs={index % 2 === 0 ? 100 : 300}
                  className="h-full"
                >
                  <figure
                    className={cn(
                      "flex h-full min-w-0 items-center justify-center rounded-2xl bg-[#EAE4DF] p-3",
                      "sm:p-4",
                      "lg:p-6",
                    )}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt}
                      width={image.width}
                      height={image.height}
                      sizes="(max-width: 767px) calc(100vw - 72px), (max-width: 1023px) 42vw, (max-width: 1359px) 40vw, 580px"
                      loading="lazy"
                      className={cn(
                        "block h-auto max-h-[75svh] w-auto max-w-full object-contain",
                        "sm:max-h-[80svh]",
                        "lg:max-h-[min(90svh,920px)]",
                      )}
                    />
                  </figure>
                </SiteReveal>
              ))}
            </div>
          </section>
        )}
      </SiteContainer>
    </article>
  );
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <PublishedProject params={params} />

      <CTASection
        title={ctaInformation.title}
        subtitle={ctaInformation.subtitle}
        buttonText={ctaInformation.buttonText}
        ctaBg={ctaInformation.ctaBg}
        sectionBg={ctaInformation.sectionBg}
      />
    </Suspense>
  );
}

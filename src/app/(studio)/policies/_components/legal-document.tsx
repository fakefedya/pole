import Link from "next/link";
import type { ReactNode } from "react";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import type { InternalHref } from "@/config/site-navigation";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export type LegalSection = {
  title: string;
  paragraphs?: readonly string[];
  items?: readonly string[];
};

type Props = {
  title: string;
  lead: string;
  sections: readonly LegalSection[];
  related?: readonly { label: string; href: InternalHref }[];
  extraAction?: ReactNode;
};

export function LegalDocument({ title, lead, sections, related, extraAction }: Props) {
  return (
    <SiteSection aria-labelledby="legal-page-title">
      <SiteContainer className={cn("pb-24 lg:pb-48")}>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-3/4")}
          >
            <h1
              id="legal-page-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
                "lg:text-4xl",
                "xl:text-6xl",
              )}
            >
              {title}
            </h1>
            <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
              {lead}
            </p>
          </SiteReveal>
          <div>
            {sections.map((section, index) => (
              <section
                key={section.title}
                aria-labelledby={`legal-section-${index}`}
                className={cn(
                  "border-brand-milk/15 grid grid-cols-12 gap-x-4 gap-y-8 border-b py-8",
                  "lg:py-16",
                )}
              >
                <SiteReveal
                  delayMs={150}
                  className={cn("col-span-12 gap-x-4 gap-y-8", "lg:col-span-6")}
                >
                  <h2
                    id={`legal-section-${index}`}
                    className={cn(
                      "text-brand-milk font-display text-xl font-medium uppercase",
                    )}
                  >
                    <span className="text-brand-terracota-accent">
                      {index + 1}.
                    </span>{" "}
                    {section.title}
                  </h2>
                </SiteReveal>

                <SiteReveal
                  delayMs={250}
                  className="text-brand-neutral col-span-12 flex min-w-0 flex-col gap-x-4 gap-y-8 text-base leading-relaxed lg:col-span-6 lg:col-start-8 lg:text-lg"
                >
                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.items && (
                    <ul className="marker:text-brand-terracota-accent list-disc space-y-3 pl-5">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </SiteReveal>
              </section>
            ))}
          </div>
          {extraAction}
          {related && related.length > 0 && (
            <nav
              aria-label="Другие юридические страницы"
              className="flex flex-wrap gap-4 pt-10"
            >
              {related.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-brand-milk/20 text-brand-milk hover:border-brand-terracota-accent focus-visible:outline-brand-milk inline-flex min-h-11 items-center rounded-full border px-5 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

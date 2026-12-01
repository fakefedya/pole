import Link from "next/link";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import type { InternalHref } from "@/config/site-navigation";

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
};

export function LegalDocument({ title, lead, sections, related }: Props) {
  return (
    <SiteSection aria-labelledby="legal-page-title">
      <SiteContainer className="pb-24 lg:pb-48">
        <div className="border-brand-milk/15 flex flex-col gap-5 border-b pb-12 lg:pb-20">
          <h1
            id="legal-page-title"
            className="font-display text-brand-milk max-w-5xl text-2xl leading-[1.2] font-semibold uppercase lg:text-4xl xl:text-6xl"
          >
            {title}
          </h1>
          <p className="text-brand-neutral max-w-3xl text-lg leading-relaxed lg:text-xl">
            {lead}
          </p>
        </div>
        <div>
          {sections.map((section, index) => (
            <section
              key={section.title}
              aria-labelledby={`legal-section-${index}`}
              className="border-brand-milk/15 grid grid-cols-12 gap-x-8 gap-y-5 border-b py-10 lg:py-16"
            >
              <h2
                id={`legal-section-${index}`}
                className="font-display text-brand-milk col-span-12 text-lg leading-snug font-semibold uppercase lg:col-span-4 lg:text-xl"
              >
                {section.title}
              </h2>
              <div className="text-brand-neutral col-span-12 flex min-w-0 flex-col gap-4 text-base leading-relaxed lg:col-span-7 lg:col-start-6 lg:text-lg">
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
              </div>
            </section>
          ))}
        </div>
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
      </SiteContainer>
    </SiteSection>
  );
}

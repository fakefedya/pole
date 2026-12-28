import Image from "next/image";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";
import { Heart, MoveDown, MoveRight } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

export function PassportCaseStudy() {
  const { caseStudy } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-case-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}
          >
            <h2
              id="passport-case-title"
              className={cn(
                "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              {caseStudy.title}
            </h2>
            <p className="text-site-muted text-lg leading-relaxed">
              {caseStudy.description}
            </p>
          </SiteReveal>

          <div className="grid grid-cols-12 gap-y-8">
            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "xl:col-span-7",
              )}
            >
              <SiteReveal>
                <h3 className="text-site-text font-display text-xl font-medium">
                  {caseStudy.referencesTitle}
                </h3>
              </SiteReveal>
              <div className="grid grid-cols-12 gap-x-4 gap-y-8">
                {caseStudy.references.map((reference, index) => (
                  <SiteReveal
                    key={reference.image.objectKey}
                    delayMs={50 * (index + 1)}
                    className={cn(
                      "bg-site-surface col-span-12 rounded-2xl",
                      "md:col-span-6",
                      "xl:col-span-4",
                    )}
                  >
                    <figure>
                      <div className="relative m-2 aspect-3/4 items-center overflow-hidden rounded-xl">
                        <div className="absolute inset-0 flex size-full items-center justify-center overflow-hidden">
                          <Image
                            src={getPublicImageUrl(reference.image.objectKey)}
                            alt={reference.image.alt}
                            fill
                            className="h-auto max-w-full"
                          />
                        </div>
                      </div>

                      <figcaption className="flex flex-col gap-y-4 p-5">
                        <strong className="text-site-text font-display text-lg font-medium">
                          {reference.title}
                        </strong>
                        <p className="text-site-muted text-base lg:text-sm">
                          {reference.description}
                        </p>
                      </figcaption>
                    </figure>
                  </SiteReveal>
                ))}
              </div>
              <SiteReveal delayMs={50 * caseStudy.references.length}>
                <div
                  className={cn(
                    "text-site-text bg-brand-terracota/30 mt-4 flex items-center gap-5 rounded-2xl p-1 py-4 pr-5",
                    "site-light:bg-brand-terracota/90",
                  )}
                >
                  <Heart
                    size={20}
                    className="site-light:text-brand-milk ml-4 shrink-0"
                  />
                  <p className="site-light:text-brand-milk text-sm">
                    {caseStudy.conclusion}
                  </p>
                </div>
              </SiteReveal>
            </div>

            <div
              aria-hidden="true"
              className={cn(
                "text-brand-terracota col-span-12 flex flex-col items-center justify-center",
                "xl:col-span-1",
              )}
            >
              <SiteReveal delayMs={50 * caseStudy.references.length}>
                <MoveRight size={32} className={cn("hidden", "xl:flex")} />
                <MoveDown size={32} className={cn("flex", "xl:hidden")} />
              </SiteReveal>
            </div>

            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "xl:col-span-4",
              )}
            >
              <SiteReveal>
                <h3 className="text-site-text font-display text-xl font-medium">
                  {caseStudy.resultTitle}
                </h3>
              </SiteReveal>
              <SiteReveal
                delayMs={50 * (caseStudy.references.length + 1)}
                className="col-span-4"
              >
                <figure className="bg-site-surface rounded-2xl">
                  <div
                    className={cn(
                      "relative m-2 aspect-3/4 items-center overflow-hidden rounded-xl",
                    )}
                  >
                    <div className="absolute inset-0 flex size-full items-center justify-center overflow-hidden">
                      <Image
                        src={getPublicImageUrl(
                          caseStudy.result.image.objectKey,
                        )}
                        alt={caseStudy.result.image.alt}
                        fill
                      />
                    </div>
                  </div>
                  <figcaption className="flex flex-col gap-y-4 p-5">
                    <strong className="text-site-text font-display text-lg">
                      {caseStudy.result.title}
                    </strong>
                    <p className="text-site-muted">
                      {caseStudy.result.description}
                    </p>
                  </figcaption>
                </figure>
              </SiteReveal>
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

import Image from "next/image";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export function PassportHero() {
  const { hero } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-page-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
          >
            <h1
              id="passport-page-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
                "xl:text-6xl",
              )}
            >
              {hero.title}
            </h1>
            <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
              {hero.description}
            </p>
          </SiteReveal>
          <SiteReveal delayMs={150}>
            <div
              className={cn(
                "relative flex aspect-square items-center overflow-hidden rounded-2xl bg-[#eae4df] p-5",
                "lg:aspect-video lg:p-10",
              )}
            >
              <div className="absolute inset-0 flex size-full flex-col items-center justify-center overflow-hidden">
                <Image
                  src={getPublicImageUrl(hero.image.objectKey)}
                  alt={hero.image.alt}
                  priority
                  className="object-contain"
                  fill
                />
              </div>
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

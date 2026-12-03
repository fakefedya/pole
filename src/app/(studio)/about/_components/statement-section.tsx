import { SiteContainer } from "@/components/layout/site-container";
import { SiteReveal } from "@/components/layout/site-reveal";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";
import { cn } from "@/lib/utils";
import Image from "next/image";

const INTERIOR_IMAGE = getPublicImageUrl(
  "site/about/statement/statement-interior.jpg",
);

export function StatementSection() {
  return (
    <SiteSection>
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
          >
            <h2
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              Хороший дизайн способен изменить повседневную жизнь
            </h2>
          </SiteReveal>
          <SiteReveal>
            <div
              className={cn(
                "bg-brand-espresso relative aspect-4/3 w-full overflow-hidden rounded-2xl",
                "sm:aspect-3/2",
                "xl:aspect-4/2",
              )}
            >
              <Image
                src={INTERIOR_IMAGE}
                alt="Изображение интерьера"
                fill
                priority
                sizes="(max-width: 1023px) calc(100vw - 40px), (max-width: 1359px) calc(100vw - 80px), 1280px"
                className="object-cover"
              />
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

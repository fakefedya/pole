import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { passportInformation } from "./_components/passport-description";

import { PassportHero } from "./_components/passport-hero";
import { PassportProblems } from "./_components/passport-problems";
import { PassportDna } from "./_components/passport-dna";
import { PassportCaseStudy } from "./_components/passport-case-study";
import { PassportProcess } from "./_components/passport-process";
import { PassportAlbum } from "./_components/passport-album";
import { PassportOrder } from "./_components/passport-order";
import { PassportFaq } from "./_components/passport-faq";
import { cn } from "@/lib/utils";
import { CTASection } from "@/components/layout/site-cta";
import { SiteReveal } from "@/components/layout/site-reveal";

export const metadata = createPublicPageMetadata(
  "Паспорт интерьерного стиля",
  "Персональная концепция интерьера от STUDIO POLE: анализ предпочтений и подбор направлений для отделки, мебели, освещения и декора.",
  "/passport",
);

const ctaInformation = {
  title: "Интерьер, в котором узнаете себя",
  subtitle:
    "Создайте собственное направление — с профессиональной поддержкой и пониманием того, как соединить ваши идеи в единое пространство.",
  buttonText: "Заказать паспорт",
  ctaBg: "bg-brand-charcoal",
};

export function PassportPage() {
  return (
    <>
      <PassportHero />
      <PassportOrder />
      <PassportProblems />
      <PassportDna />
      <PassportCaseStudy />
      <PassportProcess />
      <PassportAlbum />
      <SiteSection aria-labelledby="passport-faq-title">
        <SiteContainer className={cn("pb-24", "lg:pb-48")}>
          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <SiteReveal
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6",
              )}
            >
              <h2
                id="passport-faq-title"
                className={cn(
                  "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                  "lg:text-4xl",
                )}
              >
                {passportInformation.faq.title}
              </h2>
            </SiteReveal>
            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6 lg:col-start-8",
              )}
            >
              <PassportFaq items={passportInformation.faq.items} />
            </div>
          </div>
        </SiteContainer>
      </SiteSection>

      <CTASection
        title={ctaInformation.title}
        subtitle={ctaInformation.subtitle}
        buttonText={ctaInformation.buttonText}
        ctaBg={ctaInformation.ctaBg}
      />
    </>
  );
}

export { PassportPage as default };

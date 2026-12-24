import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export function MaterialsHero() {
  const hero = {
    titleLines: ["Меньше хаоса,", "Больше ясности"],
    description:
      "Полезные материалы для самостоятельной работы с интерьером: чтобы упорядочить задачи, спланировать бюджет и собрать покупки.",
  };

  return (
    <SiteSection aria-labelledby="materials-page-title">
      <SiteContainer>
        <SiteReveal
          className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
        >
          <h1
            className={cn(
              "font-display text-brand-milk text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
              "lg:text-4xl",
              "xl:text-6xl",
            )}
            id="materials-page-title"
          >
            {hero.titleLines.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
            {hero.description}
          </p>
        </SiteReveal>
      </SiteContainer>
    </SiteSection>
  );
}

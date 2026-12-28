import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pricesInformation } from "./prices-description";
import { ArrowDown } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

export function HeroSection() {
  return (
    <SiteSection>
      <SiteContainer>
        <div className="flex flex-col gap-y-4">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
          >
            <h1
              className={cn(
                "font-display text-site-text text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
                "lg:text-4xl",
                "xl:text-6xl",
              )}
            >
              Ваш интерьер,
              <br />
              Ваш формат
            </h1>
            <p className={cn("text-site-muted text-xl", "lg:text-2xl")}>
              Индивидуальный проект, готовое решение или помощь с выбором.{" "}
              Сравните состав и стоимость — и выберите то, что нужно вам.
            </p>
          </SiteReveal>
          <div className={cn("flex flex-wrap items-center gap-2")}>
            {pricesInformation.map((el, index) => {
              const anchorLink = `#${el.id}`;

              return (
                <SiteReveal delayMs={150 * (index + 1)} key={el.label}>
                  <Button
                    className={cn(
                      "border-site-border h-12 w-fit cursor-pointer border px-5 text-sm",
                      "hover:border-brand-terracota-accent transition-colors duration-300",
                      "site-light:bg-white site-light:border-transparent site-light:hover:border-brand-terracota/20 site-light:hover:bg-white",
                    )}
                    render={
                      <a
                        className={cn(
                          "flex items-center gap-2",
                          "site-light:text-site-text",
                        )}
                        href={anchorLink}
                      >
                        {el.label} <ArrowDown size={16} />
                      </a>
                    }
                    nativeButton={false}
                  />
                </SiteReveal>
              );
            })}
          </div>
          <div className="bg-site-text/15 mt-20 block h-px w-full"></div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

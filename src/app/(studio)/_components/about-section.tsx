import { SiteContainer } from "@/components/layout/site-container";
import { SiteReveal } from "@/components/layout/site-reveal";
import { SiteSection } from "@/components/layout/site-section";
import { Button } from "@/components/ui/button";
import { getPublicImageUrl } from "@/lib/storage/public-image";
import { cn } from "@/lib/utils";
import { ArrowDown } from "lucide-react";
import Image from "next/image";

type Description = {
  title: string;
  subtitle: string;
  description: string;
};

const sectionDescription: Description = {
  title: "Авторская студия дизайна интерьера",
  subtitle: "Работаем в Санкт-Петербурге и онлайн по России.",
  description:
    "Разрабатываем индивидуальные проекты, предлагаем готовые решения и создаём понятные инструменты для самостоятельной работы с интерьером.",
};

const SignboardSrc = getPublicImageUrl("site/home/about/pole-signboard.png");

export function AboutSection() {
  return (
    <SiteSection>
      <SiteContainer>
        <div className="flex flex-col gap-8">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
          >
            <h2
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
                "lg:text-4xl",
                "xl:text-6xl",
              )}
            >
              {sectionDescription.title}
            </h2>
            <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
              {sectionDescription.subtitle}
            </p>
          </SiteReveal>

          <div className={cn("item-center flex flex-col gap-2", "sm:flex-row")}>
            <SiteReveal delayMs={100}>
              <Button
                className={cn(
                  "bg-brand-terracota-accent h-12 w-fit cursor-pointer px-5 text-sm",
                  "hover:bg-brand-terracota transition-colors duration-300",
                )}
                render={
                  <a
                    className="flex items-center gap-2"
                    href={"#featured-projects"}
                  >
                    Последние проекты
                    <ArrowDown size={16} />
                  </a>
                }
                nativeButton={false}
              />
            </SiteReveal>

            <SiteReveal delayMs={150}>
              <Button
                className={cn(
                  "bg-brand-terracota-accent h-12 w-fit cursor-pointer px-5 text-sm",
                  "hover:bg-brand-terracota transition-colors duration-300",
                )}
                render={
                  <a className="flex items-center gap-2" href={"#solutions"}>
                    Выбрать направление
                    <ArrowDown size={16} />
                  </a>
                }
                nativeButton={false}
              />
            </SiteReveal>
          </div>

          <SiteReveal>
            <div
              className={cn(
                "relative aspect-2/3 w-full overflow-hidden rounded-2xl",
                "md:aspect-square",
                "lg:aspect-video",
              )}
            >
              <Image
                src={SignboardSrc}
                alt="Надпись POLE"
                className="object-cover"
                fill
              />
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

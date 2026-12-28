import { SiteContainer } from "@/components/layout/site-container";
import { SiteReveal } from "@/components/layout/site-reveal";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";
import { cn } from "@/lib/utils";
import { Certificate, GraduationCap } from "lucide-react";
import Image from "next/image";

const POLINA_IMAGE = getPublicImageUrl("site/about/about/polina-intro.png");

type Description = {
  title: string;
  subtitle: string[];
};

const sectionDescription: Description = {
  title: "Полина Полевая",
  subtitle: [
    "Привет! Я дизайнер интерьера и основатель студии POLE.",
    "Мне всегда было интересно, как пространство влияет на повседневную жизнь человека. Почему в одном доме хочется проводить время, а в другом даже самые простые бытовые действия вызывают неудобства.",
    "Вместе с командой мы создаём интерьеры, в которых красота не существует отдельно от функциональности. Нам важно, чтобы каждое решение имело смысл, а пространство отражало характер и образ жизни своих владельцев.",
    "Работаем в Санкт-Петербурге и онлайн по России.",
  ],
};

export function HeroSection() {
  return (
    <SiteSection>
      <SiteContainer>
        <div className="flex flex-col gap-y-4">
          <div
            className={cn(
              "grid grid-cols-12 gap-x-4 gap-y-8",
              "lg:gap-x-8 lg:gap-y-4",
            )}
          >
            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6",
              )}
            >
              <SiteReveal>
                <h1
                  className={cn(
                    "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                    "lg:text-4xl",
                    "xl:text-6xl",
                  )}
                >
                  {sectionDescription.title}
                </h1>
              </SiteReveal>
              {sectionDescription.subtitle.map((el, index) => (
                <SiteReveal delayMs={index * 100} key={el}>
                  <p className={cn("text-site-muted text-xl", "lg:text-2xl")}>
                    {el}
                  </p>
                </SiteReveal>
              ))}
              <div className="mt-8 flex w-full flex-col gap-4">
                <SiteReveal delayMs={400}>
                  <div
                    className={cn(
                      "bg-site-surface flex max-w-80 items-center gap-5 rounded-lg p-1 py-3 pr-5",
                      "lg:max-w-sm",
                      "site-light:bg-[#e8e6e1]",
                    )}
                  >
                    <GraduationCap
                      size={20}
                      className="text-site-text ml-4 shrink-0"
                    />
                    <div className="flex flex-col gap-y-2 text-sm">
                      <span className="text-site-text font-bold">СПбГАСУ</span>
                      <span className="text-site-subtle font-medium">
                        Высшее образование
                      </span>
                    </div>
                  </div>
                </SiteReveal>
                <SiteReveal delayMs={500}>
                  <div
                    className={cn(
                      "bg-site-surface flex max-w-80 items-center gap-5 rounded-lg p-1 py-3 pr-5",
                      "lg:max-w-sm",
                      "site-light:bg-[#e8e6e1]",
                    )}
                  >
                    <Certificate
                      size={20}
                      className="text-site-text ml-4 shrink-0"
                    />
                    <div className="flex flex-col gap-y-2 text-sm">
                      <span className="text-site-text font-bold">
                        marso.academy
                      </span>
                      <span className="text-site-subtle font-medium">
                        Курсы повышения квалификации
                      </span>
                    </div>
                  </div>
                </SiteReveal>
              </div>
            </div>
            <div className={cn("col-span-12", "lg:col-span-6 lg:pl-20")}>
              <SiteReveal>
                <div
                  className={cn(
                    "relative flex aspect-2/3 items-center overflow-hidden rounded-2xl",
                    "md:aspect-square",
                    "lg:aspect-square",
                  )}
                >
                  <div className="absolute inset-0 flex size-full flex-col items-center justify-center overflow-hidden object-cover">
                    <Image
                      src={POLINA_IMAGE}
                      alt="Полина"
                      className="object-cover"
                      fill
                    />
                  </div>
                </div>
              </SiteReveal>
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

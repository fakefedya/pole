import { SiteContainer } from "@/components/layout/site-container";
import { SiteReveal } from "@/components/layout/site-reveal";
import { SiteSection } from "@/components/layout/site-section";
import { buttonVariants } from "@/components/ui/button";
import { getPublicImageUrl } from "@/lib/storage/public-image";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Certificate, GraduationCap, Quote } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function AuthorSection() {
  return (
    <SiteSection>
      <SiteContainer className={cn("pb-24", "lg:pb-48")}>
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
              Продуманность в каждой детали
            </h2>
          </SiteReveal>

          <SiteReveal>
            <div className="grid grid-cols-12 gap-x-4 gap-y-8 md:gap-y-16">
              <div className="relative col-span-12 flex aspect-3/2 h-auto w-full items-stretch gap-x-1 overflow-hidden rounded-2xl lg:col-span-6">
                <div className="relative flex size-full items-center overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 flex size-full flex-col items-center justify-center overflow-hidden object-cover">
                    <Image
                      src={getPublicImageUrl(
                        "site/home/author/polina-working.png",
                      )}
                      alt="Полина"
                      className="object-cover"
                      fill
                    />
                  </div>
                </div>
              </div>
              <div
                className={cn(
                  "col-span-12 flex h-full flex-col gap-4",
                  "lg:col-span-6 lg:col-start-8",
                )}
              >
                <Quote
                  size={48}
                  className="text-brand-neutral fill-brand-neutral"
                />
                <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
                  Соединяю архитектурный подход с вниманием к повседневной
                  жизни: как вы двигаетесь по дому, где храните вещи и какой
                  свет нужен вечером.
                </p>
                <div className="flex flex-col gap-1">
                  <p className="font-base text-brand-milk text-xl">
                    — Полина Полевая, основатель студии POLE
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-8">
                  <div className="flex w-full flex-col gap-4">
                    <div className="flex w-full max-w-sm items-center gap-5 rounded-lg bg-neutral-900 p-1 py-3 pr-5">
                      <GraduationCap
                        size={20}
                        className="text-brand-milk ml-4 shrink-0"
                      />
                      <div className="flex flex-col gap-y-2 text-sm">
                        <span className="text-brand-milk font-bold">
                          СПбГАСУ
                        </span>
                        <span className="text-brand-muted font-medium">
                          Высшее образование
                        </span>
                      </div>
                    </div>
                    <div className="flex w-full max-w-sm items-center gap-5 rounded-lg bg-neutral-900 p-1 py-2 pr-5">
                      <Certificate
                        size={20}
                        className="text-brand-milk ml-4 shrink-0"
                      />
                      <div className="flex flex-col gap-y-2 text-sm">
                        <span className="text-brand-milk font-bold">
                          marso.academy
                        </span>
                        <span className="text-brand-muted font-medium">
                          Курсы повышения квалификации
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/about"
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "flex h-12 w-fit items-center gap-2 px-5 text-sm",
                      "bg-brand-terracota-accent text-brand-milk",
                      "hover:bg-brand-terracota transition-colors duration-300",
                    )}
                  >
                    О подходе студии
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

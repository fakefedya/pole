import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BioLinkIcon } from "./_components/links-icons";

import {
  AnalyticsPreferences,
  YandexMetrika,
} from "@/features/analytics/components/yandex-metrika";
import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { LinksBackground } from "./_components/links-background";
import { bioLinks } from "./_components/links-data";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export const metadata = createPublicPageMetadata(
  "Ссылки студии",
  "Проекты, цены, полезные материалы и социальные сети студии дизайна интерьеров STUDIO POLE.",
  "/links",
);

export function LinksPage() {
  return (
    <>
      <Suspense fallback={null}>
        <YandexMetrika />
      </Suspense>
      <main className="bg-brand-charcoal text-brand-milk relative isolate flex min-h-dvh flex-1 flex-col items-center justify-between px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-12">
        <LinksBackground />
        <div className="relative z-10 flex w-full max-w-104 flex-1 flex-col items-center gap-4">
          <header className="flex flex-col items-center gap-y-8 text-center">
            <SiteReveal>
              <Image
                src="/brand/logo-icon.png"
                alt=""
                width={98}
                height={98}
                className="size-24 object-contain"
              />
            </SiteReveal>
            <SiteReveal delayMs={100}>
              <h1
                className={cn(
                  "font-display text-base font-semibold uppercase",
                  "sm:text-base",
                )}
              >
                Студия дизайна интерьеров
              </h1>
            </SiteReveal>
          </header>

          <nav
            aria-label="Ссылки студии"
            className="my-auto flex w-full flex-col gap-y-8"
          >
            <ul className="grid gap-4">
              {bioLinks.map((item, index) => {
                const content = (
                  <>
                    <BioLinkIcon id={item.id} />
                    <span className="min-w-0 text-left text-base font-medium">
                      {item.label}
                    </span>
                    {item.external ? (
                      <ArrowUpRight
                        aria-hidden="true"
                        size={16}
                        className="text-brand-milk/90 shrink-0"
                      />
                    ) : (
                      <ArrowRight
                        aria-hidden="true"
                        size={16}
                        className="text-brand-milk/90 shrink-0"
                      />
                    )}
                  </>
                );
                const attributes = {
                  "data-metrika-goal": "links_click",
                  "data-metrika-item": item.id,
                };

                return (
                  <li key={item.id}>
                    {item.external ? (
                      <SiteReveal
                        delayMs={50 * index + 1}
                        className="overflow-hidden rounded-full bg-neutral-600/60 backdrop-blur-lg"
                      >
                        <a
                          href={item.href}
                          {...attributes}
                          className={cn(
                            "grid w-full grid-cols-[1.25rem_minmax(0,1fr)_1rem] items-center gap-x-4 p-4",
                            "transition-colors duration-200 hover:bg-neutral-500/65",
                          )}
                        >
                          {content}
                        </a>
                      </SiteReveal>
                    ) : (
                      <SiteReveal
                        delayMs={50 * index + 1}
                        className="overflow-hidden rounded-full bg-neutral-600/60 backdrop-blur-lg"
                      >
                        <Link
                          href={item.href}
                          prefetch={false}
                          {...attributes}
                          className={cn(
                            "grid w-full grid-cols-[1.25rem_minmax(0,1fr)_1rem] items-center gap-x-4 p-4",
                            "transition-colors duration-200 hover:bg-neutral-500/65",
                          )}
                        >
                          {content}
                        </Link>
                      </SiteReveal>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex w-full shrink-0 justify-center">
              <AnalyticsPreferences iconOnly />
            </div>
          </nav>
        </div>
      </main>
    </>
  );
}

export { LinksPage as default };

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";
import { HouseHeart } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

export function PassportProblems() {
  const { problems } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-problems-title">
      <SiteContainer>
        <div className="grid grid-cols-12 gap-x-4 gap-y-8">
          <SiteReveal
            className={cn("col-span-12 flex flex-col gap-y-4", "lg:col-span-6")}
          >
            <h2
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
              id="passport-problems-title"
            >
              {problems.title}
            </h2>
            <p className="text-brand-neutral text-lg leading-relaxed">
              {problems.description}
            </p>
          </SiteReveal>
          <div
            className={cn(
              "col-span-12 flex flex-col gap-y-8",
              "lg:col-span-6 lg:col-start-8",
            )}
          >
            {problems.items.map((item, index) => (
              <SiteReveal
                delayMs={50 * (index + 1)}
                key={item.title}
                className={cn("border-brand-milk/15", "not-last:border-b")}
              >
                <article className={cn("flex flex-col gap-4 pb-8")}>
                  <h3
                    className={cn(
                      "text-brand-milk font-display text-lg font-medium",
                      "lg:text-xl",
                    )}
                  >
                    {item.title}
                  </h3>
                  <p className="text-brand-neutral text-base">
                    {item.description}
                  </p>
                </article>
              </SiteReveal>
            ))}

            <SiteReveal
              delayMs={problems.items.length * 50}
              className={cn(
                "flex w-full items-center gap-5 rounded-lg bg-neutral-900 p-1 py-3 pr-5",
              )}
            >
              <HouseHeart size={20} className="text-brand-milk ml-4 shrink-0" />
              <div className="flex flex-col gap-y-2 text-sm">
                <span className="text-brand-neutral font-medium">
                  {problems.conclusion}
                </span>
              </div>
            </SiteReveal>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

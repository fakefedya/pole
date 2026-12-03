import Link from "next/link";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { materialsInformation } from "./materials-description";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

export function MaterialsHow() {
  const { how } = materialsInformation;

  return (
    <SiteSection aria-labelledby="materials-how-title">
      <SiteContainer className={cn("pb-24", "lg:pb-48")}>
        <div className="grid grid-cols-12 gap-x-8 gap-y-8">
          <SiteReveal
            className={cn("col-span-12 flex flex-col gap-y-4", "lg:col-span-6")}
          >
            <h2
              id="materials-how-title"
              className={cn(
                "text-brand-milk font-display text-2xl font-semibold",
                "lg:text-3xl",
              )}
            >
              {how.title}
            </h2>
          </SiteReveal>
          <div className={cn("col-span-12", "lg:col-span-6 lg:col-start-8")}>
            <div className="flex flex-col gap-y-4">
              {how.paragraphs.map((paragraph, index) => (
                <SiteReveal key={paragraph} delayMs={50 * (index + 1)}>
                  <p className="text-brand-neutral text-lg leading-relaxed">
                    {paragraph}
                  </p>
                </SiteReveal>
              ))}
              <SiteReveal delayMs={50 * (how.paragraphs.length + 1)}>
                <Link
                  href={how.action.href}
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "mt-4 flex h-12 w-fit items-center gap-2 px-5 text-sm",
                    "bg-brand-terracota-accent text-brand-milk",
                    "hover:bg-brand-terracota transition-colors duration-300",
                  )}
                >
                  {how.action.label}
                  <ArrowUpRight size={16} />
                </Link>
              </SiteReveal>
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

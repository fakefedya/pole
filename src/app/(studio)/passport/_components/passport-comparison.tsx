import Link from "next/link";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";

export function PassportComparison() {
  const { comparison } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-comparison-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <div className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}>
            <h2
              id="passport-comparison-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              {comparison.title}
            </h2>
            <p className="text-brand-neutral text-lg leading-relaxed">
              {comparison.description}
            </p>
          </div>

          <div>
            {comparison.options.map((option) => (
              <article key={option.title}>
                <h3>{option.title}</h3>
                <p>{option.description}</p>
                <ul>
                  {option.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {option.action && (
                  <Link href={option.action.href}>{option.action.label}</Link>
                )}
              </article>
            ))}
          </div>
          <p>{comparison.note}</p>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

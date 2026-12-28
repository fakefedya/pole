import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export function PassportProcess() {
  const { process } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-process-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <SiteReveal
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "lg:col-span-6",
              )}
            >
              <h2
                id="passport-process-title"
                className={cn(
                  "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                  "lg:text-4xl",
                )}
              >
                {process.title}
              </h2>
            </SiteReveal>
            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-8",
                "lg:col-span-6 lg:col-start-8",
              )}
            >
              <SiteReveal delayMs={150}>
                <h3 className="text-site-text font-display text-xl">
                  Как создается паспорт
                </h3>
              </SiteReveal>
              {process.steps.map((step, index) => (
                <SiteReveal
                  key={step.number}
                  delayMs={50 * (index + 1)}
                  className={cn(
                    "border-site-border col-span-12 flex h-full flex-col gap-y-4 pb-8",
                    "not-last:border-b",
                    "lg:col-span-4",
                  )}
                >
                  <li className="flex flex-col gap-y-4">
                    <div className="flex items-center gap-x-2">
                      <span
                        className={cn(
                          "text-brand-terracota text-lg font-medium",
                          "lg:text-xl",
                        )}
                      >
                        {step.number}
                        {"."}
                      </span>
                      <h3
                        className={cn(
                          "text-site-text text-lg font-medium",
                          "lg:text-xl",
                        )}
                      >
                        {step.title}
                      </h3>
                    </div>

                    <p className="text-site-muted">{step.description}</p>
                  </li>
                </SiteReveal>
              ))}
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";

export function PassportProcess() {
  const { process } = passportInformation;

  return (
    <SiteSection aria-labelledby="passport-process-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <div className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}>
            <h2
              id="passport-process-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              {process.title}
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <div className={cn("col-span-12", "lg:col-span-3")}>
              <h3 className="text-brand-milk font-display text-lg">
                Как создается паспорт
              </h3>
            </div>

            <ol
              className={cn(
                "col-span-12 grid grid-cols-12 gap-x-4 gap-y-8",
                "lg:col-span-9",
              )}
            >
              {process.steps.map((step) => (
                <li
                  key={step.number}
                  className={cn(
                    "col-span-12 flex h-full flex-col gap-y-4",
                    "lg:col-span-4",
                  )}
                >
                  <div className="flex items-center gap-x-2">
                    <span className="text-brand-terracota text-xl font-semibold">
                      {step.number}
                      {"."}
                    </span>
                    <h3 className="text-brand-milk text-xl font-semibold">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-brand-neutral">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

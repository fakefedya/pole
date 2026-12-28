import { getPriceDefinition } from "@/features/prices/config/price-catalog";
import { individualInformation } from "./individual-description";
import { IndividualPrice, type IndividualPriceMap } from "./individual-price";
import { SiteSection } from "@/components/layout/site-section";
import { SiteContainer } from "@/components/layout/site-container";
import { cn } from "@/lib/utils";
import { SquareText } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

type Props = {
  prices: IndividualPriceMap;
};

export function IndividualSupport({ prices }: Props) {
  const { support } = individualInformation;

  return (
    <SiteSection id="support" aria-labelledby="individual-support-title">
      <SiteContainer className={cn("pb-24")}>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}
          >
            <h2
              className={cn(
                "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
              id="individual-support-title"
            >
              {support.title}
            </h2>
            <p className="text-site-muted text-lg leading-relaxed">
              {support.description}
            </p>
          </SiteReveal>
          <div>
            <div className="grid grid-cols-12 gap-4">
              {support.services.map((service, index) => (
                <SiteReveal
                  delayMs={150 * (index + 1)}
                  className={cn("col-span-12 h-full", "lg:col-span-6")}
                  key={service.code}
                >
                  <article
                    className={cn(
                      "bg-site-surface flex h-full flex-col gap-y-4 rounded-2xl p-5",
                      "lg:p-10",
                    )}
                  >
                    <h3
                      className={cn(
                        "text-site-text font-display text-xl font-semibold",
                        "lg:text-3xl",
                      )}
                    >
                      {getPriceDefinition(service.code).title}
                    </h3>
                    <div
                      className={cn("text-2xl font-semibold", "sm:text-3xl")}
                    >
                      <IndividualPrice code={service.code} prices={prices} />
                    </div>
                    {service.paragraphs.map((paragraph) => (
                      <p
                        className="text-site-muted text-lg leading-relaxed"
                        key={paragraph}
                      >
                        {paragraph}
                      </p>
                    ))}
                    <div
                      className={cn(
                        "bg-site-raised mt-auto flex items-center gap-5 rounded-lg p-1 py-4 pr-5",
                        "site-light:bg-neutral-100",
                      )}
                    >
                      <SquareText
                        size={24}
                        strokeWidth={1.4}
                        className="text-site-muted ml-4 shrink-0"
                      />
                      <div className="flex flex-col gap-y-2 text-sm">
                        {service.note.title && (
                          <span className="text-site-text font-bold">
                            {service.note.title}
                          </span>
                        )}
                        <p className={cn("text-site-muted text-sm")}>
                          {service.note.text}
                        </p>
                      </div>
                    </div>
                  </article>
                </SiteReveal>
              ))}
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

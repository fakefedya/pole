import Link from "next/link";

import { getPriceDefinition } from "@/features/prices/config/price-catalog";
import { individualInformation } from "./individual-description";
import { IndividualPrice, type IndividualPriceMap } from "./individual-price";
import { SiteSection } from "@/components/layout/site-section";
import { SiteContainer } from "@/components/layout/site-container";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ArrowUpRight, MessageCircleText } from "lucide-react";
import { IndividualDrawingsAccordion } from "./individual-drawings-accordion";
import { getPublicDocumentUrl } from "@/lib/storage/public-document";
import { SiteReveal } from "@/components/layout/site-reveal";

type Props = {
  prices: IndividualPriceMap;
};

export function IndividualServices({ prices }: Props) {
  return (
    <SiteSection aria-label="Индивидуальные услуги">
      <SiteContainer>
        <SiteReveal
          delayMs={150}
          className={cn("bg-site-surface grid grid-cols-12 gap-4 rounded-2xl")}
        >
          {individualInformation.services.map((service) => (
            <article
              className={cn(
                "border-site-border col-span-12 border-b p-5",
                "even:pl-6",
                "lg:odd:border-site-border lg:col-span-6 lg:border-b-0 lg:p-10 lg:odd:border-r lg:odd:pr-10",
              )}
              id={service.id}
              key={service.code}
            >
              <div className={cn("flex flex-col gap-y-8")}>
                <header className="border-site-border flex flex-col gap-y-4 border-b pb-8">
                  <h2
                    className={cn(
                      "text-site-text font-display text-xl font-semibold",
                      "lg:text-3xl",
                    )}
                  >
                    {getPriceDefinition(service.code).title}
                  </h2>
                  <p className="text-site-muted min-h-22 text-lg leading-relaxed">
                    {service.description}
                  </p>
                  <div className={cn("text-2xl font-semibold", "sm:text-3xl")}>
                    <IndividualPrice code={service.code} prices={prices} />
                  </div>
                  <Link
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      "flex h-12 w-fit items-center gap-2 px-5 text-sm",
                      "bg-brand-terracota-accent text-brand-milk",
                      "hover:bg-brand-terracota transition-colors duration-300",
                    )}
                    data-metrika-goal="service_order"
                    data-metrika-item={service.code}
                    href={service.action.href}
                  >
                    {service.action.label}
                    <MessageCircleText size={16} />
                  </Link>
                </header>

                <div className="flex flex-col gap-y-8">
                  <h3
                    className={cn(
                      "text-site-text text-lg font-semibold",
                      "lg:text-xl",
                    )}
                  >
                    {service.contentsTitle}
                  </h3>

                  <ul className="flex flex-col gap-y-4">
                    {service.contents.map((item) => (
                      <li
                        className={cn(
                          "text-site-muted relative pl-4 text-base",
                          "before:bg-brand-terracota-accent before:absolute before:top-1/2 before:left-0 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full",
                          "lg:text-lg",
                        )}
                        key={item}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>

                  {service.drawings && (
                    <IndividualDrawingsAccordion
                      title={service.drawings.title}
                      items={service.drawings.items}
                    />
                  )}

                  {service.album && (
                    <div
                      className={cn(
                        "border-brand-terracota-accent bg-brand-terracota/30 flex flex-col gap-y-4 rounded-2xl border p-5",
                        "site-light:bg-brand-terracota",
                      )}
                    >
                      <h3
                        className={cn(
                          "text-site-text font-display text-lg font-semibold",
                          "lg:text-2xl",
                          "site-light:text-brand-milk",
                        )}
                      >
                        {service.album.title}
                      </h3>
                      <p
                        className={cn(
                          "text-site-muted text-base leading-relaxed",
                          "lg:text-lg",
                          "site-light:text-brand-milk/80",
                        )}
                      >
                        {service.album.description}
                      </p>
                      {service.album.action && (
                        <a
                          className={cn(
                            buttonVariants({ variant: "default", size: "lg" }),
                            "flex h-12 items-center gap-2 px-5 text-sm",
                            "bg-brand-terracota-accent text-brand-milk",
                            "hover:bg-brand-terracota transition-colors duration-300",
                            "site-light:bg-brand-milk site-light:text-site-text site-light:hover:bg-brand-milk/80",
                          )}
                          data-metrika-goal="sample_open"
                          data-metrika-item={service.code}
                          href={getPublicDocumentUrl(
                            service.album.action.objectKey,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {service.album.action.label}
                          <ArrowUpRight size={16} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </SiteReveal>
      </SiteContainer>
    </SiteSection>
  );
}

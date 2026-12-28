import { cn } from "@/lib/utils";
import { SiteSection } from "@/components/layout/site-section";
import { SiteContainer } from "@/components/layout/site-container";
import {
  PRICE_CATALOG,
  formatPrice,
  type PriceCode,
} from "@/features/prices/config/price-catalog";
import { getPublishedPrices } from "@/features/prices/server/queries";
import { pricesInformation } from "./prices-description";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SquareText } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

const byDefinition = new Map(PRICE_CATALOG.map((entry) => [entry.code, entry]));

export async function PricesSections() {
  const prices = await getPublishedPrices();
  const byCode = new Map(prices.map((entry) => [entry.code, entry.amount]));

  return (
    <>
      {pricesInformation.map((section) => (
        <SiteSection id={section.id} key={section.id}>
          <SiteContainer className={cn("z-2 pt-12 pb-12", "lg:pt-32 lg:pb-10")}>
            <div className="grid grid-cols-12 gap-x-8 gap-y-8">
              <div
                className={cn(
                  "col-span-12 flex flex-col gap-y-4",
                  "lg:col-span-6",
                )}
              >
                <SiteReveal>
                  <h2
                    className={cn(
                      "text-site-text font-display text-2xl font-semibold",
                      "lg:text-3xl",
                    )}
                  >
                    {section.label}
                  </h2>
                </SiteReveal>
                <SiteReveal>
                  <p className="text-site-muted text-lg leading-relaxed">
                    {section.description}
                  </p>
                </SiteReveal>
                {"result" in section && section.result && (
                  <SiteReveal>
                    <p className="border-brand-terracota-accent text-site-muted mt-4 border-l-2 pl-5 text-base">
                      {section.result}
                    </p>
                  </SiteReveal>
                )}
                {section.link && (
                  <SiteReveal delayMs={150}>
                    <Link
                      href={section.link.href}
                      className={cn(
                        buttonVariants({ variant: "default", size: "lg" }),
                        "flex h-12 w-fit items-center gap-2 px-5 text-sm",
                        "bg-brand-terracota-accent text-brand-milk",
                        "hover:bg-brand-terracota transition-colors duration-300",
                      )}
                    >
                      {section.link.label}
                      <section.link.icon size={16} />
                    </Link>
                  </SiteReveal>
                )}
              </div>
              <div
                className={cn("col-span-12", "lg:col-span-6 lg:col-start-8")}
              >
                {section.rows.length === 0 ? (
                  <SiteReveal delayMs={150}>
                    <div
                      className={cn(
                        "bg-site-surface flex flex-col gap-y-8 rounded-2xl p-5",
                        "lg:p-10",
                      )}
                    >
                      <p className="text-site-text text-xl font-medium">
                        Цена в карточке
                      </p>
                      <div
                        className={cn(
                          "bg-site-raised mt-4 flex items-center gap-5 rounded-lg p-1 py-3 pr-5",
                          "site-light:bg-neutral-100",
                        )}
                      >
                        <SquareText
                          size={20}
                          className="text-site-text ml-4 shrink-0"
                        />
                        <p
                          className={cn("text-site-muted text-sm font-medium")}
                        >
                          Стоимость зависит от выбранного материала.
                          Ознакомиться с составом материалов можно в каталоге.
                        </p>
                      </div>
                    </div>
                  </SiteReveal>
                ) : (
                  <SiteReveal
                    delayMs={150}
                    className={cn(
                      "site-light:divide-site-border bg-site-surface flex flex-col gap-y-8 divide-y divide-white/15 rounded-2xl p-5",
                      "lg:p-10",
                    )}
                  >
                    {section.rows.map((row) => {
                      const code = row.code as PriceCode;
                      const definition = byDefinition.get(code);

                      if (!definition) return null;

                      const amount = byCode.get(code);

                      return (
                        <div
                          key={code}
                          className={cn(
                            "flex flex-col gap-y-2 pb-8",
                            "last:pb-0",
                          )}
                        >
                          <h3 className="text-site-text font-display text-xl font-medium">
                            {"heading" in row && row.heading
                              ? row.heading
                              : definition.title}
                          </h3>
                          <p
                            className={cn(
                              "text-2xl font-semibold",
                              "sm:text-3xl",
                              amount === undefined
                                ? "text-site-muted"
                                : "text-site-price",
                            )}
                          >
                            {amount === undefined
                              ? "Стоимость уточняется"
                              : formatPrice(amount, definition.unit)}
                          </p>
                          {"note" in row && row.note && (
                            <div
                              className={cn(
                                "bg-site-raised mt-4 flex items-center gap-5 rounded-lg p-1 py-3 pr-5",
                                "site-light:bg-neutral-100",
                              )}
                            >
                              <SquareText
                                size={20}

                                className="text-site-text ml-4 shrink-0"
                              />
                              <p
                                className={cn(
                                  "text-site-muted text-sm font-medium",
                                )}
                              >
                                {row.note}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </SiteReveal>
                )}
              </div>
            </div>
          </SiteContainer>
        </SiteSection>
      ))}
    </>
  );
}

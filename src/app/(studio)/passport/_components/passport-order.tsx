import { Suspense } from "react";
import Link from "next/link";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  getPriceDefinition,
} from "@/features/prices/config/price-catalog";
import { getPublishedPrices } from "@/features/prices/server/queries";

import { passportInformation } from "./passport-description";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, Book, ShoppingCart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getPublicDocumentUrl } from "@/lib/storage/public-document";
import { SiteReveal } from "@/components/layout/site-reveal";

async function PassportPrice() {
  const { order } = passportInformation;
  const published = await getPublishedPrices();
  const amount = published.find(({ code }) => code === order.priceCode)?.amount;

  return (
    <p
      className={cn(
        amount === undefined
          ? "text-brand-muted text-lg font-medium"
          : "text-3xl font-semibold text-orange-500",
      )}
    >
      {amount === undefined
        ? "Стоимость уточняется"
        : formatPrice(amount, getPriceDefinition(order.priceCode).unit)}
    </p>
  );
}

export function PassportOrder() {
  const { order } = passportInformation;

  return (
    <SiteSection id="passport-order" aria-labelledby="passport-order-title">
      <SiteContainer className={cn("pt-10", "lg:pt-10")}>
        <div className="grid grid-cols-12 gap-x-4 gap-y-8">
          <SiteReveal
            className={cn("col-span-12 flex flex-col gap-y-4", "lg:col-span-6")}
          >
            <h2
              id="passport-order-title"
              className={cn(
                "font-display text-brand-milk text-xl leading-[1.2] font-semibold uppercase",
                "lg:text-3xl",
              )}
            >
              {order.title}
            </h2>
            <p className="text-brand-neutral text-lg leading-relaxed">
              {order.description}
            </p>
            <Link
              data-metrika-goal="service_order"
              data-metrika-item={order.priceCode}
              href={order.action.href}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "flex h-12 w-fit items-center gap-2 px-5 text-sm",
                "bg-brand-terracota-accent text-brand-milk",
                "hover:bg-brand-terracota transition-colors duration-300",
              )}
            >
              {order.action.label}
              <ShoppingCart size={16} />
            </Link>
          </SiteReveal>
          <SiteReveal
            delayMs={150}
            className={cn("col-span-12", "lg:col-span-6 lg:col-start-8")}
          >
            <div className="flex flex-col gap-y-4">
              <h3 className="text-brand-milk font-display text-xl font-medium">
                {order.lead}
              </h3>

              <Suspense
                fallback={
                  <Skeleton
                    role="status"
                    aria-label="Загружаем стоимость"
                    className="h-10 w-44"
                  />
                }
              >
                <PassportPrice />
              </Suspense>

              <div
                className={cn(
                  "my-4 flex w-full items-center gap-5 rounded-lg bg-neutral-900 p-1 py-3 pr-5",
                )}
              >
                <Book size={20} className="text-brand-milk ml-4 shrink-0" />
                <div className="flex flex-col gap-y-2 text-sm">
                  <span className="text-brand-neutral font-medium">
                    {order.description}
                  </span>
                </div>
              </div>
              <ul className="flex flex-col gap-y-4">
                {order.contents.map((item) => (
                  <li
                    key={item}
                    className="text-brand-milk flex items-center gap-x-4 font-medium"
                  >
                    <ArrowRight size={20} />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="border-brand-terracota-accent bg-brand-terracota/30 mt-4 flex flex-col gap-y-4 rounded-2xl border p-5">
                <h3
                  className={cn(
                    "text-brand-milk font-display text-lg font-medium",
                    "lg:text-xl",
                  )}
                >
                  {order.sample.title}
                </h3>
                <p className="text-brand-neutral text-base leading-relaxed">
                  {order.sample.description}
                </p>

                <a
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "flex h-12 items-center gap-2 px-5 text-sm",
                    "bg-brand-terracota-accent text-brand-milk",
                    "hover:bg-brand-terracota transition-colors duration-300",
                  )}
                  data-metrika-goal="sample_open"
                  data-metrika-item={order.priceCode}
                  href={getPublicDocumentUrl(order.sample.action.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {order.sample.action.label}
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

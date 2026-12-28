import Image from "next/image";

import {
  formatPrice,
  getPriceDefinition,
} from "@/features/prices/config/price-catalog";

import { readyInformation } from "./ready-description";
import { ReadyComingSoon } from "./ready-coming-soon";
import { cn } from "@/lib/utils";
import { SquareExclamationPoint, SquareText } from "lucide-react";
import { getPublicImageUrl } from "@/lib/storage/public-image";

type Props = {
  format: (typeof readyInformation.formats)[keyof typeof readyInformation.formats];
  amount?: number;
  adaptationAmount?: number;
  titleId: string;
};

export function ReadyCatalogIntro({
  format,
  amount,
  adaptationAmount,
  titleId,
}: Props) {
  const { catalog } = format;
  const { unit } = getPriceDefinition(catalog.priceCode);
  const adaptationCode =
    "priceCodeAdaptation" in catalog ? catalog.priceCodeAdaptation : undefined;
  return (
    <section aria-labelledby={titleId}>
      <div className="flex flex-col gap-y-32">
        <div className={cn("grid grid-cols-12 gap-x-4 gap-y-8")}>
          <div
            className={cn("col-span-12 flex flex-col gap-y-4", "lg:col-span-6")}
          >
            <h2
              className={cn(
                "text-site-text font-display text-2xl font-semibold",
                "lg:text-3xl",
              )}
              id={titleId}
            >
              {catalog.title}
            </h2>
            <p className="text-site-muted text-lg leading-relaxed">
              {catalog.description}
            </p>
          </div>
          <div className={cn("col-span-12", "lg:col-span-6 lg:col-start-8")}>
            <div
              className={cn(
                "bg-site-surface flex flex-col gap-y-4 rounded-2xl p-5",
                "lg:p-10",
              )}
            >
              <p className="text-site-text text-xl font-medium">
                {catalog.includes}
              </p>
              <p
                className={cn(
                  "text-2xl font-semibold",
                  "sm:text-3xl",
                  amount === undefined ? "text-site-subtle" : "text-site-price",
                )}
              >
                {amount === undefined
                  ? "Стоимость уточняется"
                  : formatPrice(amount, unit)}
              </p>

              <div
                className={cn(
                  "bg-brand-terracota/30 mt-4 flex items-center gap-5 rounded-lg p-1 py-4 pr-5",
                  "site-light:bg-brand-terracota",
                )}
              >
                <SquareText
                  size={24}
                  strokeWidth={1.4}
                  className="text-site-text site-light:text-brand-milk ml-4 shrink-0"
                />
                <p
                  className={cn(
                    "text-site-text text-sm",
                    "lg:text-base",
                    "site-light:text-brand-milk",
                  )}
                >
                  {catalog.priceDescription}
                </p>
              </div>
              <div
                className={cn(
                  "bg-site-raised flex items-center gap-5 rounded-lg p-1 py-4 pr-5",
                  "site-light:bg-neutral-100",
                )}
              >
                <SquareExclamationPoint
                  size={24}
                  strokeWidth={1.4}
                  className="text-site-muted ml-4 shrink-0"
                />
                <div className="flex flex-col gap-2">
                  <p className={cn("text-site-muted text-sm", "lg:text-base")}>
                    {catalog.note}
                  </p>
                  {adaptationCode && (
                    <p
                      className={cn(
                        "text-site-text text-sm font-medium",
                        "lg:text-base",
                      )}
                    >
                      {adaptationAmount === undefined
                        ? "Стоимость адаптации уточняется"
                        : `Стоимость адаптации: ${formatPrice(adaptationAmount, getPriceDefinition(adaptationCode).unit)}`}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={cn("grid grid-cols-12 gap-x-4 gap-y-8")}>
          {catalog.products.map((product) => (
            <div
              key={product.id}
              className={cn(
                "col-span-12 flex flex-col gap-y-4",
                "last:hidden",
                "lg:col-span-6 lg:last:block",
              )}
            >
              <div className="bg-site-surface flex h-full flex-col overflow-hidden rounded-2xl">
                <div className="relative aspect-3/2 items-center overflow-hidden rounded-t-2xl">
                  <div className="absolute inset-0 flex size-full items-center justify-center overflow-hidden">
                    <Image
                      src={getPublicImageUrl(product.image.objectKey)}
                      alt={product.image.alt}
                      className="object-cover"
                      fill
                    />
                  </div>
                </div>
                <div className={cn("flex flex-col gap-y-4 p-5", "lg:p-10")}>
                  <h3
                    className={cn(
                      "text-site-text font-display text-2xl font-semibold",
                      "lg:text-3xl",
                    )}
                  >
                    {product.title}
                  </h3>
                  <p className="text-site-muted text-lg leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <ReadyComingSoon />
    </section>
  );
}

import Link from "next/link";

import { formatPrice } from "@/features/prices/config/price-catalog";

import type { MaterialProduct } from "./materials-description";
import { MaterialsDetailsDialog } from "./materials-details-dialog";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { getPublicDocumentUrl } from "@/lib/storage/public-document";
import { FileDown, ShoppingCart } from "lucide-react";

type Props = {
  material: MaterialProduct;
};

export function MaterialsCard({ material }: Props) {
  const price =
    material.price === null
      ? "Скоро в продаже"
      : material.price === 0
        ? "Бесплатно"
        : formatPrice(material.price, "RUB_FIXED");

  return (
    <article
      className={cn(
        "group col-span-12 flex flex-col overflow-hidden rounded-2xl bg-neutral-900",
        "lg:col-span-4",
      )}
    >
      <div
        className={cn(
          "group flex h-fit w-full flex-col items-center p-5",
          "lg:p-10",
          material.coverColor,
        )}
      >
        <div
          className={cn(
            "bg-brand-milk flex aspect-3/4 h-60 flex-col justify-between p-6",
            "group-odd:-rotate-4",
            "group-even:rotate-4",
            "transition-transform duration-300 group-hover:rotate-0",
          )}
        >
          <span className="font-display text-brand-terracota text-xl font-medium">
            POLE
          </span>
          <span className="text-brand-charcoal font-display mt-4 mb-auto leading-tight">
            {material.title}
          </span>
          <div className="flex flex-col gap-5">
            <i className="border-brand-charcoal/30 h-1 border-b"></i>
            <i className="border-brand-charcoal/30 h-1 border-b"></i>
            <i className="border-brand-charcoal/30 h-1 border-b"></i>
          </div>
        </div>
      </div>
      <div className={cn("flex h-full flex-col gap-y-4 p-5", "lg:p-10")}>
        <div className="flex gap-x-2">
          {material.id === "ergonomic-full" && (
            <span
              className={cn(
                "w-fit rounded-full border border-current/25 px-2 py-1 text-sm font-semibold uppercase",
                "text-brand-milk bg-brand-terracota lg:px-4",
              )}
            >
              Акция
            </span>
          )}
          <span
            className={cn(
              "w-fit rounded-full border border-current/25 px-2 py-1 text-sm font-semibold uppercase",
              "bg-brand-terracota/10 text-brand-terracota-accent lg:px-4",
            )}
          >
            {material.type}
          </span>
        </div>
        <h3 className="text-brand-milk text-xl font-semibold">
          {material.title}
        </h3>
        <p className="text-brand-neutral text-base">{material.description}</p>
        <p
          className={cn(
            price === "Скоро в продаже" && "text-brand-muted",
            (price === "Бесплатно" || price !== "Скоро в продаже") &&
              "text-2xl text-orange-500",
            "item-center mt-auto flex min-h-8 items-end gap-x-3 font-semibold",
          )}
        >
          {price}
          {material.id === "ergonomic-full" && (
            <span
              className={cn(
                "text-brand-terracota-accent/80 relative text-lg",
                "after:border-brand-muted after:absolute after:inset-x-0 after:top-1/2 after:-rotate-8 after:border-t-2 after:content-['']",
              )}
            >
              1580 ₽
            </span>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <MaterialsDetailsDialog material={material} />
          {material.price !== null && (
            <Link
              data-metrika-goal={
                material.price === 0 ? "material_download" : "material_order"
              }
              data-metrika-item={material.id}
              href={
                material.id === "renovation-budget"
                  ? getPublicDocumentUrl(material.href)
                  : material.href
              }
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "flex h-12 w-fit items-center gap-2 px-5 text-sm",
                "bg-brand-terracota-accent text-brand-milk",
                "hover:bg-brand-terracota transition-colors duration-300",
              )}
            >
              {price === "Бесплатно" ? "Скачать" : "Заказать"}
              {price === "Бесплатно" ? (
                <FileDown size={16} />
              ) : (
                <ShoppingCart size={16} />
              )}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

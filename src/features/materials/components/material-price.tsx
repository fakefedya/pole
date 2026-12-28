import { cn } from "@/lib/utils";
import { formatMaterialPrice, materialPriceLabel } from "../lib/material-price";
import type { PublicMaterial } from "../server/queries";

export function MaterialPrice({
  material,
  className,
}: {
  material: PublicMaterial;
  className?: string;
}) {
  const unavailable = !material.isAvailable || material.priceMinor === null;
  return (
    <p
      className={cn(
        "mt-auto flex min-h-8 items-end gap-x-3 py-4 font-semibold",
        unavailable ? "text-site-subtle" : "text-2xl text-site-price",
        className,
      )}
    >
      {materialPriceLabel(material)}
      {!unavailable && material.previousPriceMinor !== null && (
        <span className="text-site-accent/80 text-lg line-through">
          {formatMaterialPrice(material.previousPriceMinor)}
        </span>
      )}
    </p>
  );
}

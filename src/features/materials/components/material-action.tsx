import Link from "next/link";
import { FileDown, ShoppingCart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getPublicDocumentUrl } from "@/lib/storage/public-document";
import { cn } from "@/lib/utils";
import type { PublicMaterial } from "../server/queries";

export function MaterialAction({
  material,
  className,
}: {
  material: PublicMaterial;
  className?: string;
}) {
  if (!material.isAvailable || material.priceMinor === null) return null;
  const free = material.priceMinor === 0;
  if (free && !material.publicDocumentKey) return null;
  return (
    <Link
      data-metrika-goal={free ? "material_download" : "material_order"}
      data-metrika-item={material.slug}
      href={
        free && material.publicDocumentKey
          ? getPublicDocumentUrl(material.publicDocumentKey)
          : "/contacts"
      }
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "bg-brand-terracota-accent text-brand-milk flex h-12 w-fit items-center gap-2 px-5 text-sm",
        "hover:bg-brand-terracota transition-colors duration-300",
        className,
      )}
    >
      {free ? "Скачать" : "Заказать"}
      {free ? <FileDown size={16} /> : <ShoppingCart size={16} />}
    </Link>
  );
}

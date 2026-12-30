import { env } from "@/env";
import { checkoutPath } from "@/features/orders/lib/order-config";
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
  const online = !free && material.hasPrivateFile && env.YOOKASSA_ENABLED &&
    (!env.YOOKASSA_TEST_MODE || process.env.NODE_ENV !== "production");
  return (
    <Link
      data-metrika-goal={free ? "material_download" : "material_order"}
      data-metrika-item={material.slug}
      href={
        free && material.publicDocumentKey
          ? getPublicDocumentUrl(material.publicDocumentKey)
          : online ? checkoutPath(material.slug) : "/contacts"
      }
      prefetch={online ? false : undefined}
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "bg-brand-terracota-accent text-brand-milk flex h-12 w-fit items-center gap-2 px-5 text-sm",
        "hover:bg-brand-terracota transition-colors duration-300",
        className,
      )}
    >
      {free ? "Скачать" : online ? "Купить онлайн" : "Заказать"}
      {free ? <FileDown size={16} /> : <ShoppingCart size={16} />}
    </Link>
  );
}

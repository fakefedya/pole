import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MaterialCover } from "@/features/materials/components/material-cover";
import { MaterialAction } from "@/features/materials/components/material-action";
import { MaterialPrice } from "@/features/materials/components/material-price";
import { materialPath } from "@/features/materials/lib/material-config";
import type { PublicMaterial } from "@/features/materials/server/queries";
import { ArrowUpRight } from "lucide-react";

export function MaterialsCard({ material }: { material: PublicMaterial }) {
  return (
    <article className="group col-span-12 flex flex-col overflow-hidden rounded-2xl bg-neutral-900 lg:col-span-4">
      <MaterialCover title={material.title} coverColor={material.coverColor} />
      <div className="flex h-full flex-col gap-y-4 p-5 lg:p-10">
        <div className="flex flex-wrap gap-2">
          {material.isAvailable && material.previousPriceMinor !== null && (
            <span className="text-brand-milk bg-brand-terracota w-fit rounded-full border border-current/25 px-2 py-1 text-sm font-semibold uppercase lg:px-4">
              Акция
            </span>
          )}
          <span className="bg-brand-terracota/10 text-brand-terracota-accent w-fit rounded-full border border-current/25 px-2 py-1 text-sm font-semibold uppercase lg:px-4">
            {material.type}
          </span>
        </div>
        <h3 className="text-brand-milk text-xl font-semibold">
          {material.title}
        </h3>
        <p className="text-brand-neutral text-base">{material.description}</p>
        <MaterialPrice material={material} />
        <div className="flex flex-wrap gap-2">
          <Link
            href={materialPath(material.slug)}
            data-metrika-goal="material_details"
            data-metrika-item={material.slug}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "bg-brand-milk h-12 px-5",
              "hover:bg-brand-milk/80 duration-300",
            )}
          >
            Подробнее
            <ArrowUpRight size={16} />
          </Link>
          <MaterialAction material={material} />
        </div>
      </div>
    </article>
  );
}

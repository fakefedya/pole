import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";

import { MaterialsCard } from "./materials-card";
import { listPublishedMaterials } from "@/features/materials/server/queries";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export async function MaterialsCatalog() {
  const materials = await listPublishedMaterials();

  return (
    <SiteSection aria-labelledby="materials-catalog-title">
      <SiteContainer className={cn("pt-5", "lg:pt-10")}>
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            delayMs={150}
            className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}
          >
            <h2
              className={cn(
                "text-brand-milk font-display text-2xl font-medium",
                "lg:text-3xl",
              )}
              id="materials-catalog-title"
            >
              Выберите помощника под задачу
            </h2>
          </SiteReveal>

          <SiteReveal
            delayMs={250}
            className={cn("grid grid-cols-12 gap-x-4 gap-y-8")}
          >
            {materials.length === 0 && <p className="text-brand-neutral col-span-12">Материалы пока не опубликованы.</p>}
            {materials.map((material) => (
              <MaterialsCard key={material.slug} material={material} />
            ))}
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

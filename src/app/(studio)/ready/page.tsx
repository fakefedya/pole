import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { ReadySectionsSkeleton } from "../_components/studio-page-skeletons";

import { ReadyHero } from "./_components/ready-hero";
import { ReadySections } from "./_components/ready-sections";

export const metadata = createPublicPageMetadata(
  "Готовые решения для интерьера",
  "Готовые интерьерные решения STUDIO POLE: проекты квартир и подборки мебели и декора. Состав комплектов и варианты адаптации.",
  "/ready",
);

export function ReadySolutionsPage() {
  return (
    <>
      <ReadyHero />
      <Suspense fallback={<ReadySectionsSkeleton />}>
        <ReadySections />
      </Suspense>
    </>
  );
}

export { ReadySolutionsPage as default };

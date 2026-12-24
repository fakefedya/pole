import { Suspense } from "react";
import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { MaterialsHero } from "./_components/materials-hero";
import { MaterialsCatalog } from "./_components/materials-catalog";
import { MaterialsHow } from "./_components/materials-how";

export const metadata = createPublicPageMetadata(
  "Полезные материалы для ремонта и планировки",
  "Таблицы Excel, планер ремонта и альбомы по эргономике от STUDIO POLE. Помогают спланировать бюджет, покупки и удобное пространство.",
  "/materials",
);

export function MaterialsPage() {
  return (
    <>
      <MaterialsHero />
      <Suspense fallback={<p className="text-brand-neutral p-10" role="status">Загружаем материалы…</p>}>
        <MaterialsCatalog />
      </Suspense>
      <MaterialsHow />
    </>
  );
}

export { MaterialsPage as default };

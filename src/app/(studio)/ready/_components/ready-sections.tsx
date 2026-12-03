import { getPublishedPrices } from "@/features/prices/server/queries";

import { readyInformation } from "./ready-description";
import { ReadyCatalogIntro } from "./ready-catalog-intro";
import { ReadyTabs } from "./ready-tabs";
import { SiteReveal } from "@/components/layout/site-reveal";

export async function ReadySections() {
  const publishedPrices = await getPublishedPrices();
  const prices = new Map(
    publishedPrices.map(({ code, amount }) => [code, amount]),
  );

  return (
    <SiteReveal delayMs={150}>
      <ReadyTabs
        interiors={
          <ReadyCatalogIntro
            format={readyInformation.formats.interiors}
            amount={prices.get("ready-interior")}
            adaptationAmount={prices.get(
              readyInformation.formats.interiors.catalog.priceCodeAdaptation,
            )}
            titleId="ready-interiors-title"
          />
        }
        capsules={
          <ReadyCatalogIntro
            format={readyInformation.formats.capsules}
            amount={prices.get("shopping-capsule")}
            titleId="ready-capsules-title"
          />
        }
      />
    </SiteReveal>
  );
}

import { Suspense } from "react";
import { YandexMetrika } from "@/features/analytics/components/yandex-metrika";
import { SiteHeaderSkeleton } from "./_components/studio-page-skeletons";
import "lenis/dist/lenis.css";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteFooterVisibility } from "@/components/layout/site-footer-visibility";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteSmoothScroll } from "@/components/layout/site-smooth-scroll";
import { SiteMain } from "@/components/layout/site-main";
import { NoiseEffect } from "@/components/layout/site-noise-effect";
import { JsonLd } from "@/components/seo/json-ld";
import {
  organizationStructuredData,
  websiteStructuredData,
} from "@/lib/seo/structured-data";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={organizationStructuredData} />
      <JsonLd data={websiteStructuredData} />
      <Suspense fallback={null}>
        <YandexMetrika />
      </Suspense>
      <SiteSmoothScroll>
        <Suspense fallback={<SiteHeaderSkeleton />}>
          <SiteHeader />
        </Suspense>

        <SiteMain>{children}</SiteMain>

        <Suspense fallback={null}>
          <SiteFooterVisibility>
            <SiteFooter />
          </SiteFooterVisibility>
        </Suspense>
        <NoiseEffect />
      </SiteSmoothScroll>
    </>
  );
}

export { SiteLayout as default };

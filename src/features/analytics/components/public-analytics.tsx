import { Suspense } from "react";
import { AggregateTracker } from "./aggregate-tracker";
import { YandexMetrika } from "./yandex-metrika";
import { aggregateAnalyticsEnabled } from "../lib/aggregate-enabled";

export function PublicAnalytics() {
  return (
    <Suspense fallback={null}>
      {aggregateAnalyticsEnabled && <AggregateTracker />}
      <YandexMetrika />
    </Suspense>
  );
}

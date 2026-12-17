import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAggregateReport } from "../server/aggregate-queries";
import { aggregateAnalyticsEnabled } from "../lib/aggregate-enabled";
import { AggregateOverview } from "./aggregate-overview";

export function AggregateDashboardSkeleton() {
  return (
    <section aria-busy="true" className="space-y-4">
      <Skeleton className="bg-dashboard-input h-7 w-48" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton
            key={index}
            className="bg-dashboard-input h-28 rounded-xl"
          />
        ))}
      </div>
      <Skeleton className="bg-dashboard-input h-60 rounded-xl" />
    </section>
  );
}

export async function AggregateDashboard() {
  const report = await getAggregateReport().catch(() => null);

  if (!report) {
    return (
      <Card className="border-dashboard-input-border bg-brand-charcoal text-brand-milk">
        <CardHeader>
          <CardTitle>Аналитика сайта</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Статистика временно недоступна. Проверьте миграции и подключение к
          базе данных.
        </CardContent>
      </Card>
    );
  }

  return (
    <AggregateOverview report={report} enabled={aggregateAnalyticsEnabled} />
  );
}

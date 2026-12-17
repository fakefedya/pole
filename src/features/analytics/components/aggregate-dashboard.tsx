import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAggregateReport } from "../server/aggregate-queries";
import { aggregateAnalyticsEnabled } from "../lib/aggregate-enabled";
import { AggregateOverview } from "./aggregate-overview";

export function AggregateDashboardSkeleton() {
  return <section aria-busy="true" className="space-y-4"><Skeleton className="h-7 w-48 bg-dashboard-input" /><div className="grid grid-cols-2 gap-3 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-28 rounded-xl bg-dashboard-input" />)}</div><Skeleton className="h-60 rounded-xl bg-dashboard-input" /></section>;
}

export async function AggregateDashboard() {
  try {
    const report = await getAggregateReport();
    return <AggregateOverview report={report} enabled={aggregateAnalyticsEnabled} />;
  } catch {
    // Missing migration or temporarily unavailable DB must not replace the old overview.
    return <Card className="border-dashboard-input-border bg-brand-charcoal text-brand-milk"><CardHeader><CardTitle>Аналитика сайта</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">Статистика временно недоступна. Проверьте миграции и подключение к базе данных.</CardContent></Card>;
  }
}

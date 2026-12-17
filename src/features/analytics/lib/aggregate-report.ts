import { analyticsDay, dayKey } from "./aggregate-contract";

export type DailyCounter = {
  day: string;
  event: string;
  subject: string;
  source: string;
  count: number;
};
export type RankingItem = { key: string; count: number };
export type AggregatePeriod = 7 | 30 | "all";

const DAY_MS = 86_400_000;
export const PROJECT_PATH_PREFIX = "/projects/";

export const buildAggregateReport = (
  rows: readonly DailyCounter[],
  today: string,
  period: AggregatePeriod,
) => {
  const end = new Date(`${today}T00:00:00.000Z`);
  const first =
    period === "all"
      ? rows.reduce(
          (earliest, row) => (row.day < earliest ? row.day : earliest),
          today,
        )
      : dayKey(analyticsDay(end, period - 1));
  const data = rows.filter((row) => row.day >= first && row.day <= today);
  const total = (event: string, subject?: string) =>
    data.reduce(
      (sum, row) =>
        sum +
        (row.event === event &&
        (subject === undefined || row.subject === subject)
          ? row.count
          : 0),
      0,
    );
  const rank = (
    event: string,
    dimension: "subject" | "source" = "subject",
    subject?: string,
  ): RankingItem[] => {
    const sums = new Map<string, number>();
    for (const row of data) {
      if (
        row.event !== event ||
        (subject !== undefined && row.subject !== subject)
      )
        continue;
      const key = row[dimension];
      sums.set(key, (sums.get(key) ?? 0) + row.count);
    }
    return [...sums]
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  };

  // Keep the chart readable for long histories without truncating totals.
  const start = new Date(`${first}T00:00:00.000Z`);
  const dayCount = Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
  const granularity: "day" | "month" | "year" =
    dayCount > 1826 ? "year" : dayCount > 90 ? "month" : "day";
  const bucketKey = (day: string) =>
    granularity === "year"
      ? `${day.slice(0, 4)}-01-01`
      : granularity === "month"
        ? `${day.slice(0, 7)}-01`
        : day;
  const viewsByBucket = new Map<string, number>();
  for (const row of data) {
    if (row.event !== "page_view") continue;
    const key = bucketKey(row.day);
    viewsByBucket.set(key, (viewsByBucket.get(key) ?? 0) + row.count);
  }
  const cursor = new Date(`${bucketKey(first)}T00:00:00.000Z`);
  const trend: { day: string; views: number }[] = [];
  while (cursor <= end) {
    const day = dayKey(cursor);
    trend.push({ day, views: viewsByBucket.get(day) ?? 0 });
    if (granularity === "year")
      cursor.setUTCFullYear(cursor.getUTCFullYear() + 1);
    else if (granularity === "month")
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    else cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const pageRanking = rank("page_view");
  return {
    first,
    granularity,
    views: total("page_view"),
    linksViews: total("page_view", "/links"),
    linksClicks: total("links_click"),
    materialDetails: total("material_details"),
    materialOrders: total("material_order"),
    downloads: total("material_download"),
    serviceOrders: total("service_order"),
    contacts: total("contact_click"),
    samples: total("sample_open"),
    contactCta: total("contact_cta"),
    trend,
    pages: pageRanking.filter(
      (item) => !item.key.startsWith(PROJECT_PATH_PREFIX),
    ),
    projects: pageRanking.filter((item) =>
      item.key.startsWith(PROJECT_PATH_PREFIX),
    ),
    sources: rank("page_view", "source"),
    links: rank("links_click"),
    linksSources: rank("page_view", "source", "/links"),
    materials: rank("material_details"),
    services: rank("service_order"),
    contactChannels: rank("contact_click"),
    socials: rank("social_click"),
    formats: rank("ready_format"),
    downloadItems: rank("material_download"),
    orderItems: rank("material_order"),
    sampleItems: rank("sample_open"),
  };
};

export type AggregateReport = {
  today: string;
  periods: Record<AggregatePeriod, ReturnType<typeof buildAggregateReport>>;
  leads: Record<AggregatePeriod, number> | null;
  projectLabels: Record<string, string>;
};

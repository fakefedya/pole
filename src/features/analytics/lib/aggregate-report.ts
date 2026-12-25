import { analyticsDay, dayKey } from "./aggregate-contract";
import { MATERIAL_PATH_PREFIX } from "../../materials/lib/material-config";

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

export type AggregateGranularity = "day" | "month" | "year";
export type AggregateTrend = { day: string; views: number }[];

export const getReportGranularity = (first: string, today: string): AggregateGranularity => {
  const dayCount = Math.round((Date.parse(today) - Date.parse(first)) / DAY_MS) + 1;
  return dayCount > 1826 ? "year" : dayCount > 90 ? "month" : "day";
};

export const reportBucketKey = (day: string, granularity: AggregateGranularity) =>
  granularity === "year" ? `${day.slice(0, 4)}-01-01`
    : granularity === "month" ? `${day.slice(0, 7)}-01` : day;

export const fillReportTrend = (
  first: string, today: string, granularity: AggregateGranularity,
  viewsByBucket: ReadonlyMap<string, number>,
): AggregateTrend => {
  const end = new Date(`${today}T00:00:00.000Z`);
  const cursor = new Date(`${reportBucketKey(first, granularity)}T00:00:00.000Z`);
  const trend: AggregateTrend = [];
  while (cursor <= end) {
    const day = dayKey(cursor);
    trend.push({ day, views: viewsByBucket.get(day) ?? 0 });
    if (granularity === "year") cursor.setUTCFullYear(cursor.getUTCFullYear() + 1);
    else if (granularity === "month") cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    else cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return trend;
};

export const summarizeAggregateReport = (
  data: readonly Omit<DailyCounter, "day">[],
  first: string,
  granularity: AggregateGranularity,
  trend: AggregateTrend,
) => {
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

  const pageRanking = rank("page_view");
  const materials = pageRanking
    .filter(({ key }) => key.startsWith(MATERIAL_PATH_PREFIX))
    .map(({ key, count }) => ({ key: key.slice(MATERIAL_PATH_PREFIX.length), count }));
  return {
    first,
    granularity,
    views: total("page_view"),
    linksViews: total("page_view", "/links"),
    linksClicks: total("links_click"),
    materialViews: materials.reduce((sum, item) => sum + item.count, 0),
    materialOrders: total("material_order"),
    downloads: total("material_download"),
    serviceOrders: total("service_order"),
    contacts: total("contact_click"),
    samples: total("sample_open"),
    contactCta: total("contact_cta"),
    trend,
    pages: pageRanking.filter(
      ({ key }) => !key.startsWith(PROJECT_PATH_PREFIX) && !key.startsWith(MATERIAL_PATH_PREFIX),
    ),
    projects: pageRanking.filter((item) =>
      item.key.startsWith(PROJECT_PATH_PREFIX),
    ),
    sources: rank("page_view", "source"),
    links: rank("links_click"),
    linksSources: rank("page_view", "source", "/links"),
    materials,
    services: rank("service_order"),
    contactChannels: rank("contact_click"),
    socials: rank("social_click"),
    formats: rank("ready_format"),
    downloadItems: rank("material_download"),
    orderItems: rank("material_order"),
    sampleItems: rank("sample_open"),
  };
};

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
  const granularity = getReportGranularity(first, today);
  const viewsByBucket = new Map<string, number>();
  for (const row of data) {
    if (row.event !== "page_view") continue;
    const key = reportBucketKey(row.day, granularity);
    viewsByBucket.set(key, (viewsByBucket.get(key) ?? 0) + row.count);
  }
  const trend = fillReportTrend(first, today, granularity, viewsByBucket);

  return summarizeAggregateReport(data, first, granularity, trend);
};

export type SummaryRow = {
  period: string;
  first: Date;
  bucket: Date | null;
  event: string | null;
  subject: string | null;
  source: string | null;
  count: bigint | null;
};

export const reportFromSummaryRows = (rows: SummaryRow[], period: AggregatePeriod, date: string) => {
  const data = rows.filter((row) => row.period === String(period));
  const first = data[0] ? dayKey(data[0].first) : period === "all" ? date
    : dayKey(analyticsDay(new Date(`${date}T00:00:00Z`), period - 1));
  const granularity = getReportGranularity(first, date);
  const counters: Omit<DailyCounter, "day">[] = [];
  const views = new Map<string, number>();
  for (const row of data) {
    const count = Number(row.count ?? 0);
    if (!Number.isSafeInteger(count)) throw new Error("Счётчик превышает безопасный диапазон");
    if (row.bucket) views.set(dayKey(row.bucket), count);
    else if (row.event && row.subject && row.source) {
      counters.push({ event: row.event, subject: row.subject, source: row.source, count });
    }
  }
  return summarizeAggregateReport(counters, first, granularity, fillReportTrend(first, date, granularity, views));
};

export type AggregateReport = {
  today: string;
  periods: Record<AggregatePeriod, ReturnType<typeof buildAggregateReport>>;
  leads: Record<AggregatePeriod, number> | null;
  projectLabels: Record<string, string>;
  materialLabels: Record<string, string>;
};

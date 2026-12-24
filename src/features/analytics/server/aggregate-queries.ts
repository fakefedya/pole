import "server-only";
import { prisma } from "@/lib/db/prisma";
import { analyticsDay, dayKey, startOfMoscowDay } from "../lib/aggregate-contract";
import {
  PROJECT_PATH_PREFIX, type AggregateReport,
  reportFromSummaryRows, type SummaryRow,
} from "../lib/aggregate-report";
import { MATERIAL_PATH_PREFIX } from "@/features/materials/lib/material-config";

export const getAggregateReport = async (): Promise<AggregateReport> => {
  const now = new Date();
  const today = analyticsDay(now);
  const next = analyticsDay(now, -1);
  const date = dayKey(today);
  const seven = dayKey(analyticsDay(now, 6));
  const thirty = dayKey(analyticsDay(now, 29));

  // PostgreSQL отдаёт только итоги по событиям и бакетам графика, а не историю дневных строк.
  const [rows, leads] = await Promise.all([
    prisma.$queryRaw<SummaryRow[]>`
      WITH bounds AS (
        SELECT COALESCE(MIN("day"), ${date}::date) AS first
        FROM "AnalyticsDailyCounter" WHERE "day" < ${dayKey(next)}::date
      ),
      periods AS (
        SELECT '7'::text AS period, ${seven}::date AS first, 'day'::text AS granularity
        UNION ALL SELECT '30', ${thirty}::date, 'day'
        UNION ALL SELECT 'all', first,
          CASE WHEN ${date}::date - first + 1 > 1826 THEN 'year'
               WHEN ${date}::date - first + 1 > 90 THEN 'month'
               ELSE 'day' END
        FROM bounds
      ),
      expanded AS (
        SELECT p.period, p.first, c."event", c."subject", c."source", c."count",
               DATE_TRUNC(p.granularity, c."day"::timestamp)::date AS bucket
        FROM periods p
        JOIN "AnalyticsDailyCounter" c
          ON c."day" >= p.first AND c."day" < ${dayKey(next)}::date
      )
      SELECT period, first, bucket, event, subject, source,
        CASE WHEN GROUPING(bucket) = 0 THEN SUM(count) FILTER (WHERE event = 'page_view')
             ELSE SUM(count) END AS count
      FROM expanded
      GROUP BY GROUPING SETS ((period, first, event, subject, source), (period, first, bucket))
    `,
    prisma.$queryRaw<{ seven: bigint; thirty: bigint; total: bigint }[]>`
      SELECT COUNT(*) FILTER (WHERE "createdAt" >= ${startOfMoscowDay(analyticsDay(now, 6))}) AS seven,
             COUNT(*) FILTER (WHERE "createdAt" >= ${startOfMoscowDay(analyticsDay(now, 29))}) AS thirty,
             COUNT(*) AS total
      FROM "ContactLead" WHERE "createdAt" <= ${now}
    `.then(([row]) => ({ 7: Number(row.seven), 30: Number(row.thirty), all: Number(row.total) })).catch(() => null),
  ]);

  const periods = {
    7: reportFromSummaryRows(rows, 7, date),
    30: reportFromSummaryRows(rows, 30, date),
    all: reportFromSummaryRows(rows, "all", date),
  };
  const all = periods.all;
  const projectSlugs = all.projects.map(({ key }) => key.slice(PROJECT_PATH_PREFIX.length));
  const materialSlugs = [...new Set([
    ...all.pages.filter(({ key }) => key.startsWith(MATERIAL_PATH_PREFIX)).map(({ key }) => key.slice(MATERIAL_PATH_PREFIX.length)),
    ...[...all.materials, ...all.orderItems, ...all.downloadItems].map(({ key }) => key),
  ])];

  const [projects, materials] = await Promise.all([
    projectSlugs.length ? prisma.project.findMany({
      where: { slug: { in: projectSlugs } }, select: { slug: true, title: true },
    }).catch(() => []) : Promise.resolve([]),
    materialSlugs.length ? prisma.material.findMany({
      where: { slug: { in: materialSlugs } }, select: { slug: true, title: true },
    }).catch(() => []) : Promise.resolve([]),
  ]);

  return {
    periods, today: date, leads,
    projectLabels: Object.fromEntries(projects.map(({ slug, title }) => [`${PROJECT_PATH_PREFIX}${slug}`, title])),
    materialLabels: Object.fromEntries(materials.map(({ slug, title }) => [slug, title])),
  };
};

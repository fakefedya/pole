import "server-only";
import { prisma } from "@/lib/db/prisma";
import { analyticsDay, dayKey, startOfMoscowDay } from "../lib/aggregate-contract";
import { buildAggregateReport, PROJECT_PATH_PREFIX, type AggregateReport } from "../lib/aggregate-report";

// Called from the permission-gated dashboard section. No public read endpoint.
export const getAggregateReport = async (): Promise<AggregateReport> => {
  const now = new Date();
  const today = analyticsDay(now);
  const next = analyticsDay(now, -1);
  const rows = await prisma.analyticsDailyCounter.findMany({
    where: { day: { lt: next } },
    select: { day: true, event: true, subject: true, source: true, count: true },
  });
  const date = dayKey(today);
  const data = rows.map((row) => ({ ...row, day: dayKey(row.day) }));
  const periods = {
    7: buildAggregateReport(data, date, 7),
    30: buildAggregateReport(data, date, 30),
    all: buildAggregateReport(data, date, "all"),
  };
  const slugs = periods.all.projects.map(({ key }) => key.slice(PROJECT_PATH_PREFIX.length));

  // Count persisted leads, not browser events. Never select PII.
  const [leads, projects] = await Promise.all([
    Promise.all([
      prisma.contactLead.count({ where: { createdAt: { gte: startOfMoscowDay(analyticsDay(now, 6)), lte: now } } }),
      prisma.contactLead.count({ where: { createdAt: { gte: startOfMoscowDay(analyticsDay(now, 29)), lte: now } } }),
      prisma.contactLead.count({ where: { createdAt: { lte: now } } }),
    ]).then(([seven, thirty, all]) => ({ 7: seven, 30: thirty, all })).catch(() => null),
    // Include hidden projects so that historical views retain their titles.
    // A deleted or renamed slug falls back to the recorded path.
    slugs.length ? prisma.project.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, title: true },
    }).catch(() => []) : Promise.resolve([]),
  ]);
  const projectLabels = Object.fromEntries(projects.map(({ slug, title }) => [`${PROJECT_PATH_PREFIX}${slug}`, title]));
  // Only aggregated period summaries are serialized to the client.
  return { periods, today: date, leads, projectLabels };
};

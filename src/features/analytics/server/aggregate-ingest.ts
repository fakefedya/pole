import "server-only";
import { prisma } from "@/lib/db/prisma";
import { analyticsDay, dayKey, type AggregateEvent } from "../lib/aggregate-contract";

export const incrementAggregate = async (event: AggregateEvent) => {
  await prisma.$transaction(async (tx) => {
    // Bound the time spent waiting on analytics writes in the shared database.
    await tx.$queryRaw`SELECT set_config('statement_timeout', '1500ms', true)`;
    // Dynamic project slugs must be published catalog entries, not client identifiers.
    if (event.event === "page_view" && event.subject.startsWith("/projects/")) {
      const project = await tx.project.findFirst({
        where: { slug: event.subject.slice("/projects/".length), status: "PUBLISHED" },
        select: { slug: true },
      });
      if (!project) return;
    }
    await tx.$executeRaw`
      INSERT INTO "AnalyticsDailyCounter" ("day", "event", "subject", "source", "count")
      VALUES (${dayKey(analyticsDay())}::date, ${event.event}, ${event.subject}, ${event.source}, 1)
      ON CONFLICT ("day", "event", "subject", "source") DO UPDATE
      SET "count" = "AnalyticsDailyCounter"."count" + 1
      WHERE "AnalyticsDailyCounter"."count" < 2147483647
    `;
  }, { maxWait: 500, timeout: 2500 });
};

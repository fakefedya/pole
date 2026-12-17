import { env } from "@/env";
import { SITE_URL } from "@/lib/seo/site-url";
import { aggregateAnalyticsEnabled } from "@/features/analytics/lib/aggregate-enabled";
import { handleAggregateRequest } from "@/features/analytics/server/aggregate-handler";
import { acquireAggregateSlot } from "@/features/analytics/server/aggregate-limiter";
import { incrementAggregate } from "@/features/analytics/server/aggregate-ingest";

export async function POST(request: Request) {
  return handleAggregateRequest(request, {
    enabled: aggregateAnalyticsEnabled,
    origin: process.env.NODE_ENV === "development" ? new URL(env.BETTER_AUTH_URL).origin : SITE_URL,
    acquire: acquireAggregateSlot,
    increment: incrementAggregate,
  });
}

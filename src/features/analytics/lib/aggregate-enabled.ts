// Next.js inlines NEXT_PUBLIC_* in the client bundle. Rebuild to change this flag.
export const aggregateAnalyticsEnabled =
  process.env.NEXT_PUBLIC_AGGREGATE_ANALYTICS_ENABLED === "true" ||
  (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_AGGREGATE_ANALYTICS_ENABLED !== "false");

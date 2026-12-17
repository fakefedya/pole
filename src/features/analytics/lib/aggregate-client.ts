import { aggregateAnalyticsEnabled } from "./aggregate-enabled";
import { normalizePublicPath, parseAggregateEvent } from "./aggregate-contract";
import type { AggregateEvent, AggregateAction } from "./aggregate-contract";
import { SITE_URL } from "@/lib/seo/site-url";

const canSend = () =>
  aggregateAnalyticsEnabled && typeof window !== "undefined" &&
  (process.env.NODE_ENV === "development" || window.location.origin === SITE_URL) &&
  normalizePublicPath(window.location.pathname) !== null;

export const sendAggregateEvent = (event: AggregateEvent) => {
  // Best effort: no retries, cookie, storage or navigation blocking.
  try {
    if (!canSend()) return;
    const payload = parseAggregateEvent(event);
    if (!payload) return;
    void fetch("/api/analytics/aggregate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "omit",
      mode: "cors",
      referrerPolicy: "no-referrer",
      keepalive: true,
      cache: "no-store",
    }).catch(() => {});
  } catch { /* Analytics must never interrupt the interaction. */ }
};

export const trackAggregateAction = (event: AggregateAction, subject: string) => {
  sendAggregateEvent({ event, subject, source: "none" });
};

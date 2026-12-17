"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { aggregateAnalyticsEnabled } from "../lib/aggregate-enabled";
import { classifySource, MARKED_ACTIONS, normalizePublicPath } from "../lib/aggregate-contract";
import { sendAggregateEvent } from "../lib/aggregate-client";

export function AggregateTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const hasViewed = useRef(false);

  useEffect(() => {
    if (!aggregateAnalyticsEnabled) return;
    const report = () => {
      if (pathname !== window.location.pathname) return;
      const path = normalizePublicPath(pathname);
      if (!path) { lastPath.current = null; return; }
      if (document.visibilityState !== "visible" || path === lastPath.current) return;
      const source = classifySource(
        document.referrer, window.location.origin, hasViewed.current,
      );
      lastPath.current = path;
      hasViewed.current = true;
      sendAggregateEvent({ event: "page_view", subject: path, source });
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) { lastPath.current = null; report(); }
    };
    report();
    document.addEventListener("visibilitychange", report);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", report);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  useEffect(() => {
    if (!aggregateAnalyticsEnabled) return;
    const onClick = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("[data-metrika-goal]");
      const action = MARKED_ACTIONS.find((value) => value === element?.dataset.metrikaGoal);
      const subject = element?.dataset.metrikaItem;
      if (!action || !subject) return;
      sendAggregateEvent({ event: action, subject, source: "none" });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

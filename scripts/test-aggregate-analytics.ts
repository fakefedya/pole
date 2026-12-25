import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyticsDay,
  dayKey,
  startOfMoscowDay,
  classifySource,
  normalizePublicPath,
  parseAggregateEvent,
} from "../src/features/analytics/lib/aggregate-contract";
import { handleAggregateRequest } from "../src/features/analytics/server/aggregate-handler";
import { hasPermission, PERMISSION } from "../src/lib/auth/authorization";
import { buildAggregateReport } from "../src/features/analytics/lib/aggregate-report";

test("public paths and project slug; no arbitrary URLs or admin", () => {
  for (const path of ["/", "/links", "/projects/test-project", "/materials/"])
    assert.ok(normalizePublicPath(path));
  for (const path of [
    "/dashboard",
    "/api/health",
    "/links?email=a@b.com",
    "/projects/a@b.com",
    "/projects/a/b",
    "https://studiopole.ru/links",
  ])
    assert.equal(normalizePublicPath(path), null);
});
test("strict payload allowlist", () => {
  assert.deepEqual(
    parseAggregateEvent({
      event: "links_click",
      subject: "telegram",
      source: "none",
    }),
    { event: "links_click", subject: "telegram", source: "none" },
  );
  assert.ok(
    parseAggregateEvent({
      event: "page_view",
      subject: "/links",
      source: "instagram",
    }),
  );
  for (const input of [
    { event: "links_click", subject: "personal@email.test", source: "none" },
    { event: "links_click", subject: "vk", source: "none", ip: "1.2.3.4" },
    { event: "page_view", subject: "/links", source: "raw-campaign" },
    { event: "__proto__", subject: "x", source: "none" },
    { event: "lead_success", subject: "a", source: "none" },
  ])
    assert.equal(parseAggregateEvent(input), null);
});
test("source categorization uses referrer only and never emits a raw URL", () => {
  const origin = "https://studiopole.ru";
  assert.equal(classifySource("", origin, false), "direct");
  assert.equal(
    classifySource("https://instagram.com.evil.test/a", origin, false),
    "other",
  );
  assert.equal(
    classifySource("https://l.instagram.com/a", origin, false),
    "instagram",
  );
  assert.equal(
    classifySource("https://l.instagram.com/a", origin, true),
    "internal",
  );
  assert.equal(classifySource(`${origin}/links`, origin, false), "internal");
  assert.equal(
    classifySource("https://example.test/?utm_source=ig", origin, false),
    "other",
  );
  assert.equal(
    classifySource("https://t.me/channel?utm_source=ig", origin, false),
    "telegram",
  );
});
test("Moscow date boundary and report periods", () => {
  const day = analyticsDay(new Date("2026-12-16T21:00:00Z"));
  assert.equal(dayKey(day), "2026-12-17");
  assert.equal(startOfMoscowDay(day).toISOString(), "2026-12-16T21:00:00.000Z");
  const rows = [
    {
      day: "2026-12-17",
      event: "page_view",
      subject: "/links",
      source: "instagram",
      count: 4,
    },
    {
      day: "2026-12-16",
      event: "page_view",
      subject: "/links",
      source: "direct",
      count: 3,
    },
    {
      day: "2026-12-01",
      event: "page_view",
      subject: "/",
      source: "direct",
      count: 10,
    },
    {
      day: "2026-12-17",
      event: "links_click",
      subject: "vk",
      source: "none",
      count: 2,
    },
  ];
  const seven = buildAggregateReport(rows, "2026-12-17", 7);
  assert.equal(seven.views, 7);
  assert.equal(seven.linksViews, 7);
  assert.equal(seven.linksClicks, 2);
  assert.equal(seven.trend.length, 7);
  assert.equal(seven.trend[6].views, 4);
  assert.equal(seven.pages[0].count, 7);
  assert.equal(buildAggregateReport(rows, "2026-12-17", 30).views, 17);
});

test("all-time report preserves history and ranks projects across source categories", () => {
  const rows = [
    {
      day: "2026-01-15",
      event: "page_view",
      subject: "/projects/alpha",
      source: "instagram",
      count: 10,
    },
    {
      day: "2026-12-17",
      event: "page_view",
      subject: "/projects/alpha",
      source: "direct",
      count: 3,
    },
    {
      day: "2026-12-17",
      event: "page_view",
      subject: "/projects/beta",
      source: "direct",
      count: 5,
    },
    {
      day: "2026-12-17",
      event: "page_view",
      subject: "/projects",
      source: "internal",
      count: 2,
    },
    {
      day: "2026-01-01",
      event: "links_click",
      subject: "vk",
      source: "none",
      count: 1,
    },
    {
      day: "2026-12-18",
      event: "page_view",
      subject: "/projects/alpha",
      source: "direct",
      count: 100,
    },
  ];
  const all = buildAggregateReport(rows, "2026-12-17", "all");
  assert.equal(all.first, "2026-01-01");
  assert.equal(all.views, 20);
  assert.equal(all.linksClicks, 1);
  assert.equal(all.granularity, "month");
  assert.equal(all.trend.length, 12);
  assert.equal(all.trend[0].views, 10);
  assert.equal(all.trend[1].views, 0);
  assert.equal(all.trend.at(-1)?.views, 10);
  assert.equal(
    all.trend.reduce((sum, item) => sum + item.views, 0),
    all.views,
  );
  assert.deepEqual(all.projects, [
    { key: "/projects/alpha", count: 13 },
    { key: "/projects/beta", count: 5 },
  ]);
  assert.deepEqual(all.pages, [{ key: "/projects", count: 2 }]);
  const recent = buildAggregateReport(rows, "2026-12-17", 7);
  assert.equal(recent.views, 10);
  assert.equal(recent.projects[0].key, "/projects/beta");
  assert.equal(buildAggregateReport(rows, "2026-12-17", 30).views, 10);
});

test("empty all-time report and very long histories have valid chart buckets", () => {
  const empty = buildAggregateReport([], "2026-12-17", "all");
  assert.equal(empty.views, 0);
  assert.equal(empty.first, "2026-12-17");
  assert.deepEqual(empty.trend, [{ day: "2026-12-17", views: 0 }]);
  assert.deepEqual(empty.projects, []);
  const long = buildAggregateReport(
    [
      {
        day: "2020-12-31",
        event: "page_view",
        subject: "/",
        source: "direct",
        count: 3,
      },
      {
        day: "2026-12-17",
        event: "page_view",
        subject: "/",
        source: "direct",
        count: 4,
      },
    ],
    "2026-12-17",
    "all",
  );
  assert.equal(long.granularity, "year");
  assert.equal(long.trend.length, 7);
  assert.equal(
    long.trend.reduce((sum, item) => sum + item.views, 0),
    7,
  );
});

test("analytics permission is granted only to admins; existing project permissions unchanged", () => {
  assert.equal(hasPermission("admin", PERMISSION.ANALYTICS_READ), true);
  assert.equal(hasPermission("editor", PERMISSION.ANALYTICS_READ), false);
  assert.equal(hasPermission("user", PERMISSION.ANALYTICS_READ), false);
  assert.equal(hasPermission("editor", PERMISSION.PROJECT_UPDATE), true);
  assert.equal(hasPermission("editor", PERMISSION.LEADS_READ), false);
});

test("API validates requests, releases capacity and isolates failed writes", async () => {
  const origin = "https://studiopole.ru";
  let writes = 0;
  let releases = 0;
  const deps = {
    enabled: true,
    origin,
    acquire: () => () => {
      releases += 1;
    },
    increment: async () => {
      writes += 1;
    },
  };
  const body = JSON.stringify({
    event: "page_view",
    subject: "/links",
    source: "instagram",
  });
  const request = (payload = body, headers: Record<string, string> = {}) =>
    new Request(`${origin}/api/analytics/aggregate`, {
      method: "POST",
      body: payload,
      headers: {
        origin,
        "content-type": "application/json",
        "sec-fetch-site": "same-origin",
        ...headers,
      },
    });
  assert.equal(
    (await handleAggregateRequest(request(), { ...deps, enabled: false }))
      .status,
    404,
  );
  assert.equal(
    (
      await handleAggregateRequest(
        request(body, { origin: "https://other.test" }),
        deps,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await handleAggregateRequest(
        request(body, { "sec-fetch-site": "cross-site" }),
        deps,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await handleAggregateRequest(
        request(body, { "content-type": "text/plain" }),
        deps,
      )
    ).status,
    415,
  );
  assert.equal(
    (await handleAggregateRequest(request(), { ...deps, acquire: () => null }))
      .status,
    429,
  );
  assert.equal(
    (await handleAggregateRequest(request("x".repeat(513)), deps)).status,
    400,
  );
  assert.equal(
    (
      await handleAggregateRequest(
        request(
          JSON.stringify({
            event: "page_view",
            subject: "/dashboard",
            source: "direct",
          }),
        ),
        deps,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await handleAggregateRequest(request(), {
        ...deps,
        increment: async () => {
          throw new Error("DB unavailable");
        },
      })
    ).status,
    503,
  );
  assert.equal((await handleAggregateRequest(request(), deps)).status, 204);
  assert.equal(writes, 1);
  assert.equal(releases, 4);
});

test("dynamic catalog paths and actions, no commerce URLs or sensitive identifiers", () => {
  assert.equal(
    normalizePublicPath("/materials/new-guide"),
    "/materials/new-guide",
  );
  assert.equal(
    parseAggregateEvent({
      event: "material_details",
      subject: "new-guide",
      source: "none",
    }),
    null,
  );
  for (const event of ["material_order", "material_download"]) {
    assert.ok(parseAggregateEvent({ event, subject: "new-guide", source: "none" }));
  }
  assert.ok(parseAggregateEvent({
    event: "page_view", subject: "/materials/new-guide", source: "telegram",
  }));
  for (const path of [
    "/checkout",
    "/checkout?email=a@b.com",
    "/orders/123",
    "/downloads/token",
    "/materials/path/secret",
    "/materials/a@b.com",
    "/materials/test\n",
  ]) {
    assert.equal(normalizePublicPath(path), null);
  }
  assert.equal(
    parseAggregateEvent({
      event: "material_order",
      subject: "buyer@example.com",
      source: "none",
    }),
    null,
  );
  assert.equal(hasPermission("admin", PERMISSION.MATERIALS_MANAGE), true);
  assert.equal(hasPermission("editor", PERMISSION.MATERIALS_MANAGE), false);
});

test("SQL-shaped report rows preserve old totals, buckets and ranking", async () => {
  const { reportFromSummaryRows } =
    await import("../src/features/analytics/lib/aggregate-report");
  const first = new Date("2026-01-01T00:00:00Z");
  const base = {
    period: "all",
    first,
    bucket: null,
    event: null,
    subject: null,
    source: null,
  };
  const rows = [
    {
      ...base,
      event: "page_view",
      subject: "/projects/alpha",
      source: "direct",
      count: BigInt(7),
    },
    {
      ...base,
      event: "page_view",
      subject: "/materials/new-guide",
      source: "internal",
      count: BigInt(3),
    },
    {
      ...base,
      event: "material_details",
      subject: "new-guide",
      source: "none",
      count: BigInt(2),
    },
    { ...base, bucket: new Date("2026-01-01T00:00:00Z"), count: BigInt(3) },
    { ...base, bucket: new Date("2026-12-01T00:00:00Z"), count: BigInt(7) },
  ];
  const expected = buildAggregateReport(
    [
      {
        day: "2026-01-01",
        event: "page_view",
        subject: "/materials/new-guide",
        source: "internal",
        count: 3,
      },
      {
        day: "2026-12-17",
        event: "page_view",
        subject: "/projects/alpha",
        source: "direct",
        count: 7,
      },
      {
        day: "2026-12-17",
        event: "material_details",
        subject: "new-guide",
        source: "none",
        count: 2,
      },
    ],
    "2026-12-17",
    "all",
  );
  const actual = reportFromSummaryRows(rows, "all", "2026-12-17");
  assert.deepEqual(actual, expected);
  assert.equal(actual.materialViews, 3);
  assert.deepEqual(actual.materials, [{ key: "new-guide", count: 3 }]);
  assert.deepEqual(actual.pages, []);
  assert.equal(actual.views, 10);
  assert.deepEqual(
    reportFromSummaryRows([], 7, "2026-12-17"),
    buildAggregateReport([], "2026-12-17", 7),
  );
});

test("material rankings count page views across sources and periods, not legacy clicks", () => {
  const day = "2026-12-25";
  const rows = [
    { day, event: "page_view", subject: "/materials", source: "direct", count: 6 },
    { day, event: "page_view", subject: "/materials/guide", source: "internal", count: 3 },
    { day, event: "page_view", subject: "/materials/guide", source: "telegram", count: 4 },
    { day, event: "page_view", subject: "/materials/planner", source: "direct", count: 2 },
    { day: "2026-11-01", event: "page_view", subject: "/materials/guide", source: "direct", count: 5 },
    { day, event: "page_view", subject: "/projects/alpha", source: "direct", count: 1 },
    { day, event: "material_details", subject: "planner", source: "none", count: 100 },
    { day, event: "material_order", subject: "planner", source: "none", count: 8 },
    { day, event: "material_download", subject: "guide", source: "none", count: 2 },
  ];
  for (const period of [7, 30, "all"] as const) {
    const report = buildAggregateReport(rows, day, period);
    const extra = period === "all" ? 5 : 0;
    assert.equal(report.views, 16 + extra);
    assert.equal(report.materialViews, 9 + extra);
    assert.deepEqual(report.materials, [
      { key: "guide", count: 7 + extra },
      { key: "planner", count: 2 },
    ]);
    assert.deepEqual(report.pages, [{ key: "/materials", count: 6 }]);
    assert.deepEqual(report.projects, [{ key: "/projects/alpha", count: 1 }]);
    assert.deepEqual(report.orderItems, [{ key: "planner", count: 8 }]);
    assert.deepEqual(report.downloadItems, [{ key: "guide", count: 2 }]);
    assert.equal(report.trend.reduce((sum, item) => sum + item.views, 0), report.views);
  }
});

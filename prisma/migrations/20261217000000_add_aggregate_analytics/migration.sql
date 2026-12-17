CREATE TABLE "AnalyticsDailyCounter" (
    "day" DATE NOT NULL,
    "event" VARCHAR(32) NOT NULL,
    "subject" VARCHAR(180) NOT NULL,
    "source" VARCHAR(24) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "AnalyticsDailyCounter_pkey" PRIMARY KEY ("day", "event", "subject", "source"),
    CONSTRAINT "AnalyticsDailyCounter_count_check" CHECK ("count" >= 0)
);

import { createHmac } from "node:crypto";
import { env } from "@/env";
import type { Prisma } from "@/generated/prisma/client";

export const fingerprint = (value: string) =>
  createHmac("sha256", env.AUTH_SECRET).update(value).digest("hex");

// Атомарный счётчик запросов в фиксированном временном окне.
export async function countSubmission(tx: Prisma.TransactionClient, key: string, windowSeconds = 3600) {
  const rows = await tx.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "ContactLeadThrottle" ("key", "windowStart", "count")
    VALUES (${key}, CURRENT_TIMESTAMP, 1)
    ON CONFLICT ("key") DO UPDATE
    SET "count" = CASE
          WHEN "ContactLeadThrottle"."windowStart" <= CURRENT_TIMESTAMP - (${windowSeconds}::integer * INTERVAL '1 second')
          THEN 1 ELSE "ContactLeadThrottle"."count" + 1 END,
        "windowStart" = CASE
          WHEN "ContactLeadThrottle"."windowStart" <= CURRENT_TIMESTAMP - (${windowSeconds}::integer * INTERVAL '1 second')
          THEN CURRENT_TIMESTAMP ELSE "ContactLeadThrottle"."windowStart" END
    RETURNING "count";
  `;
  return rows[0]?.count ?? 999;
}

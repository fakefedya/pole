/**
 * Run every minute with a single-instance lock (example in docs/production-hardening.md):
 * bun scripts/retry-contact-mail.ts
 *
 * Handles PENDING jobs left by a process crash, FAILED jobs after backoff, and
 * SENDING jobs whose claim lease expired. At-least-once, not exactly-once.
 */
import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createSmtpTransport } from "../src/lib/email/create-smtp-transport";
import { deliverContactMailJobWithDependencies } from "../src/features/contacts/server/mail-delivery";

loadEnvConfig(process.cwd());

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};
const port = Number(required("SMTP_PORT"));
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("SMTP_PORT must be a valid port");
}
const secureText = required("SMTP_SECURE");
if (secureText !== "true" && secureText !== "false") {
  throw new Error("SMTP_SECURE must be 'true' or 'false'");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: required("DATABASE_URL") }),
});
const smtpTransport = createSmtpTransport({
  host: required("SMTP_HOST"),
  port,
  secure: secureText === "true",
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
  production: process.env.NODE_ENV === "production",
});
const from = required("SMTP_FROM");
const leadNotificationEmail = required("LEAD_NOTIFICATION_EMAIL");

async function main() {
  const now = new Date();
  const jobs = await prisma.contactMailJob.findMany({
    where: {
      attempts: { lt: 5 },
      OR: [
        { status: { in: ["PENDING", "FAILED"] }, nextAttemptAt: { lte: now } },
        { status: "SENDING", lockedUntil: { lte: now } },
      ],
    },
    orderBy: [{ nextAttemptAt: "asc" }, { id: "asc" }],
    select: { id: true },
    take: 30,
  });

  // Bounded concurrency; claims inside delivery prevent competing workers from
  // sending the same job concurrently while the lease is valid.
  let delivered = 0;
  let failed = 0;
  const concurrency = 3;
  let offset = 0;
  const work = async () => {
    while (offset < jobs.length) {
      const index = offset++;
      const job = jobs[index];
      try {
        const ok = await deliverContactMailJobWithDependencies(
          { prisma, smtpTransport, from, leadNotificationEmail },
          job.id,
        );
        if (ok) delivered++;
        else failed++;
      } catch (error) {
        failed++;
        console.error("Mail retry job error", { jobId: job.id, type: error instanceof Error ? error.name : "UNKNOWN" });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, () => work()));
  console.info(`Mail retry: selected=${jobs.length}, sent=${delivered}, skipped_or_failed=${failed}`);
  if (failed > 0) process.exitCode = 1;
}

try {
  await main();
} finally {
  smtpTransport.close();
  await prisma.$disconnect();
}

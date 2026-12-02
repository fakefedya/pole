import "server-only";

import { prisma } from "@/lib/db/prisma";
import { env } from "@/env";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { deliverContactMailJobWithDependencies } from "./mail-delivery";

/** Next.js-only entrypoint; scheduled jobs use the shared delivery function. */
export async function deliverContactMailJob(jobId: string, force = false) {
  return deliverContactMailJobWithDependencies(
    {
      prisma,
      smtpTransport,
      from: env.SMTP_FROM,
      leadNotificationEmail: env.LEAD_NOTIFICATION_EMAIL,
    },
    jobId,
    force,
  );
}

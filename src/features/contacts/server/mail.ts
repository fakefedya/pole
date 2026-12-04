import "server-only";

import { prisma } from "@/lib/db/prisma";
import { env } from "@/env";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { deliverContactMailJobWithDependencies } from "./mail-delivery";

export async function deliverContactMailJob(jobId: string, force = false) {
  return deliverContactMailJobWithDependencies(
    {
      prisma,
      smtpTransport,
      from: env.SMTP_FROM,
      leadNotificationEmail: env.LEAD_NOTIFICATION_EMAIL,
      dashboardBaseUrl: env.BETTER_AUTH_URL,
    },
    jobId,
    force,
  );
}

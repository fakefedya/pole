import type { PrismaClient } from "@/generated/prisma/client";
import type { Transporter } from "nodemailer";
import { contactMethodLabel } from "@/features/contacts/config/contact-labels";
import {
  createClientContactEmail,
  createStudioContactEmail,
} from "@/lib/email/templates/contact-lead";

export async function deliverContactMailJobWithDependencies(
  dependencies: {
    prisma: Pick<PrismaClient, "contactMailJob">;
    smtpTransport: Pick<Transporter, "sendMail">;
    from: string;
    leadNotificationEmail: string;
    dashboardBaseUrl: string;
  },
  jobId: string,
  force = false,
) {
  const { prisma, smtpTransport, from, leadNotificationEmail } = dependencies;
  const now = new Date();
  const job = await prisma.contactMailJob.findUnique({
    where: { id: jobId },
    include: { lead: { include: { category: { select: { name: true } } } } },
  });
  if (!job || job.status === "SENT" || (!force && job.attempts >= 5))
    return false;

  const allowed =
    job.status === "PENDING" ||
    (job.status === "FAILED" && (force || job.nextAttemptAt <= now)) ||
    (job.status === "SENDING" && !!job.lockedUntil && job.lockedUntil <= now);
  if (!allowed) return false;

  const updated = await prisma.contactMailJob.updateMany({
    where: { id: job.id, attempts: job.attempts, status: job.status },
    data: {
      status: "SENDING",
      attempts: { increment: 1 },
      lockedUntil: new Date(now.getTime() + 180_000),
      lastError: null,
    },
  });
  if (updated.count !== 1) return false;

  const lead = job.lead;
  const isStudio = job.recipient === "STUDIO";
  const emailLead = {
    id: lead.id,
    shortCode: lead.shortCode,
    name: lead.name,
    categoryName: lead.category.name,
    contactMethodLabel: contactMethodLabel(lead.contactMethod),
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
  };
  try {
    const email = isStudio
      ? createStudioContactEmail({
          lead: emailLead,
          dashboardBaseUrl: dependencies.dashboardBaseUrl,
        })
      : createClientContactEmail(emailLead);
    await smtpTransport.sendMail({
      from,
      to: isStudio ? leadNotificationEmail : lead.email,
      replyTo: isStudio ? lead.email : undefined,
      ...email,
    });
    await prisma.contactMailJob.updateMany({
      where: { id: job.id, status: "SENDING", attempts: job.attempts + 1 },
      data: { status: "SENT", sentAt: new Date(), lockedUntil: null },
    });
    return true;
  } catch (error) {
    // Do not expose SMTP details to the caller or persist credentials in logs.
    console.error("Contact mail delivery failed", {
      jobId: job.id,
      recipient: job.recipient,
    });
    const delayMs = Math.min(3_600_000, 60_000 * 2 ** job.attempts);
    await prisma.contactMailJob.updateMany({
      where: { id: job.id, status: "SENDING", attempts: job.attempts + 1 },
      data: {
        status: "FAILED",
        lockedUntil: null,
        lastError:
          error instanceof Error ? error.name.slice(0, 100) : "SMTP_ERROR",
        nextAttemptAt: new Date(Date.now() + delayMs),
      },
    });
    return false;
  }
}

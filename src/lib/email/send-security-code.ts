import "server-only";

import { env } from "@/env";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { createSecurityCodeEmail } from "@/lib/email/templates/security-code";

export const SECURITY_CODE_TTL_MINUTES = 5;

type SendSecurityCodeParams = { to: string; code: string };

export async function sendSecurityCode({ to, code }: SendSecurityCodeParams) {
  const email = createSecurityCodeEmail({
    code,
    validityMinutes: SECURITY_CODE_TTL_MINUTES,
  });
  await smtpTransport.sendMail({
    from: env.SMTP_FROM,
    to,
    ...email,
  });
}

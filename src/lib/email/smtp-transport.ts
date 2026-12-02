import "server-only";

import { env } from "@/env";
import { createSmtpTransport } from "./create-smtp-transport";

export const smtpTransport = createSmtpTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  user: env.SMTP_USER,
  password: env.SMTP_PASSWORD,
  production: process.env.NODE_ENV === "production",
});

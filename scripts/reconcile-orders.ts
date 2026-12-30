import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
const { env } = await import("../src/env");
const { prisma } = await import("../src/lib/db/prisma");
const { createSmtpTransport } = await import("../src/lib/email/create-smtp-transport");
const { reconcilePendingOrders } = await import("../src/features/orders/server/payment-service");
const { drainOrderMail } = await import("../src/features/orders/server/mail-delivery");

const transport = createSmtpTransport({
  host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_SECURE,
  user: env.SMTP_USER, password: env.SMTP_PASSWORD, production: process.env.NODE_ENV === "production",
});
try {
  await drainOrderMail(transport);
  await reconcilePendingOrders();
  await drainOrderMail(transport);
} finally {
  transport.close();
  await prisma.$disconnect();
}

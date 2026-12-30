import type { Transporter } from "nodemailer";
import { env } from "@/env";
import { prisma } from "@/lib/db/prisma";
import { emailActionButton, escapeEmailHtml, renderEmailHtml } from "@/lib/email/templates/email-layout";
import { legalDetails } from "@/config/legal-details";
import { orderPath } from "../lib/order-config";

export const deliverOrderMail = async (transport: Pick<Transporter, "sendMail">, id: string, force = false) => {
  const order = await prisma.materialOrder.findUnique({ where: { id } });
  if (!order || order.status !== "PAID" || order.mailStatus === "SENT") return false;
  const now = new Date();
  if (!force && order.mailAttempts >= 5) return false;
  if (order.mailStatus === "SENDING" && (!order.mailLockedUntil || order.mailLockedUntil > now)) return false;
  if (!force && order.mailNextAttemptAt > now) return false;
  const claim = await prisma.materialOrder.updateMany({
    where: { id, status: "PAID", mailStatus: order.mailStatus, mailAttempts: order.mailAttempts },
    data: { mailStatus: "SENDING", mailAttempts: { increment: 1 }, mailLockedUntil: new Date(Date.now() + 180_000) },
  });
  if (!claim.count) return false;
  const where = { id, mailStatus: "SENDING" as const, mailAttempts: order.mailAttempts + 1 };
  try {
    const url = new URL(orderPath(order.accessToken), env.BETTER_AUTH_URL).href;
    const support = env.SALES_EMAIL ?? legalDetails.contactEmail;
    const subject = "STUDIO POLE — ваш материал готов к скачиванию";
    await transport.sendMail({
      from: env.SMTP_FROM, to: order.email, replyTo: support, subject,
      messageId: `<material-order-${order.id}@studiopole.ru>`,
      text: `Оплата подтверждена: ${order.materialTitle}.\nЗаказ: ${order.id}\nСкачать: ${url}\nПоддержка: ${support}\nНе передавайте ссылку другим людям.`,
      html: renderEmailHtml({
        preheader: "Материал доступен для скачивания",
        eyebrow: "Ваш заказ",
        title: "Спасибо за покупку!",
        contentHtml: `<p>Оплата материала «${escapeEmailHtml(order.materialTitle)}» подтверждена.</p>${emailActionButton("Открыть заказ и скачать", url)}<p>Заказ: ${escapeEmailHtml(order.id)}</p>`,
        footerNote: `Не передавайте ссылку другим людям. Поддержка: ${support}`,
      }),
    });
    await prisma.materialOrder.updateMany({ where, data: { mailStatus: "SENT", mailSentAt: new Date(), mailLockedUntil: null } });
    return true;
  } catch {
    await prisma.materialOrder.updateMany({
      where, data: { mailStatus: "FAILED", mailLockedUntil: null, mailNextAttemptAt: new Date(Date.now() + Math.min(60, 2 ** order.mailAttempts) * 60_000) },
    });
    return false;
  }
};

export const drainOrderMail = async (transport: Pick<Transporter, "sendMail">) => {
  const now = new Date();
  const orders = await prisma.materialOrder.findMany({
    where: { status: "PAID", mailAttempts: { lt: 5 }, OR: [
      { mailStatus: { in: ["PENDING", "FAILED"] }, mailNextAttemptAt: { lte: now } },
      { mailStatus: "SENDING", mailLockedUntil: { lte: now } },
    ] },
    select: { id: true }, take: 20, orderBy: { mailNextAttemptAt: "asc" },
  });
  for (let offset = 0; offset < orders.length; offset += 3) {
    await Promise.allSettled(orders.slice(offset, offset + 3).map(({ id }) => deliverOrderMail(transport, id)));
  }
};

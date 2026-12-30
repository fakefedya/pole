"use server";

import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/env";
import { prisma } from "@/lib/db/prisma";
import { s3, mediaBuckets } from "@/lib/storage/s3";
import { countSubmission, fingerprint } from "@/lib/security/submission-throttle";
import { canStartCheckout, getCheckoutMaterial } from "./checkout";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { deliverOrderMail } from "./mail-delivery";
import { reconcileOrder } from "./payment-service";
import { isOrderToken, OFFER_VERSION, orderPath } from "../lib/order-config";
import { paymentAmount, safeConfirmationUrl } from "../lib/payment-contract";

export type CheckoutResult = { error?: string };

export async function startCheckout(
  slug: string, token: string, expectedRevision: number,
  _previous: CheckoutResult, form: FormData,
): Promise<CheckoutResult> {
  void _previous;
  if (!isOrderToken(token)) return { error: "Оформите заказ заново." };
  const email = z.email().max(254).safeParse(String(form.get("email") ?? "").trim());
  if (!email.success || form.get("offer") !== "on")
    return { error: "Укажите корректную почту и примите условия оферты." };
  if (!await canStartCheckout()) return { error: "Онлайн-оплата сейчас недоступна." };
  const shopId = env.YOOKASSA_SHOP_ID;
  const vatCode = env.YOOKASSA_VAT_CODE;
  const subject = env.YOOKASSA_PAYMENT_SUBJECT;
  if (!shopId || !vatCode || !subject) return { error: "Оплата не настроена." };

  let destination: string = orderPath(token);
  try {
    const existing = await prisma.materialOrder.findUnique({ where: { accessToken: token } });
    if (!existing) {
      const material = await getCheckoutMaterial(slug);
      if (!material || material.revision !== expectedRevision)
        return { error: "Материал или цена изменились. Обновите страницу." };
      const ip = process.env.NODE_ENV === "production" ? (await headers()).get("x-real-ip") ?? "" : null;
      if (ip !== null && !isIP(ip)) return { error: "Не удалось проверить запрос." };
      const normalizedEmail = email.data.toLowerCase();
      const permitted = await prisma.$transaction(async (tx) => {
        if (ip && await countSubmission(tx, fingerprint(`orders:ip:${ip}`), 60) > 6) return false;
        return await countSubmission(tx, fingerprint(`orders:email:${normalizedEmail}`)) <= 10;
      });
      if (!permitted) return { error: "Слишком много попыток. Попробуйте позже." };

      // Не принимаем деньги за отсутствующий или пустой объект.
      const file = await s3.send(new HeadObjectCommand({ Bucket: mediaBuckets.private, Key: material.privateObjectKey }), { abortSignal: AbortSignal.timeout(5000) });
      if (!file.ContentLength || file.ContentLength <= 0) return { error: "Файл временно недоступен." };
      const id = randomUUID();
      const amount = paymentAmount(material.priceMinor);
      const description = Array.from(material.title).slice(0, 128).join("");
      const requestBody = JSON.stringify({
        amount, capture: true, description,
        confirmation: { type: "redirect", return_url: new URL(orderPath(token), env.BETTER_AUTH_URL).href },
        metadata: { orderId: id },
        receipt: {
          customer: { email: normalizedEmail },
          items: [{ description, quantity: "1.00", amount, vat_code: vatCode, payment_mode: "full_payment", payment_subject: subject, measure: "piece" }],
        },
      });

      const inserted = await prisma.$transaction(async (tx) => {
        // Повторно сверяем актуальность после обращения к хранилищу.
        const current = await tx.material.findFirst({
          where: { slug, revision: expectedRevision, isPublished: true, isAvailable: true, privateObjectKey: material.privateObjectKey, priceMinor: material.priceMinor },
          select: { slug: true },
        });
        if (!current) return false;
        await tx.materialOrder.createMany({ data: [{
          id, accessToken: token, materialSlug: slug, materialTitle: material.title,
          amountMinor: material.priceMinor, fileKey: material.privateObjectKey, fileName: material.documentFileName,
          email: normalizedEmail, offerVersion: OFFER_VERSION, acceptedAt: new Date(),
          shopId, isTest: env.YOOKASSA_TEST_MODE, requestBody,
        }], skipDuplicates: true });
        return true;
      });
      if (!inserted) return { error: "Материал изменился. Обновите страницу." };
    }
    const order = await prisma.materialOrder.findUniqueOrThrow({ where: { accessToken: token } });
    if (order.materialSlug !== slug || order.email !== email.data.toLowerCase())
      return { error: "Заказ уже создан. Вернитесь в каталог и начните новый заказ." };
    if (order.status === "CREATING" || order.status === "UNKNOWN") await reconcileOrder(order);
    const latest = await prisma.materialOrder.findUniqueOrThrow({ where: { id: order.id } });
    if (latest.status === "PAID") after(async () => { await deliverOrderMail(smtpTransport, latest.id); });
    if (latest.status === "PENDING") destination = safeConfirmationUrl(latest.confirmationUrl ?? undefined) ?? destination;
  } catch {
    // Если заказ уже записан, не создаём новый при неизвестном результате запроса.
    const exists = await prisma.materialOrder.findUnique({ where: { accessToken: token }, select: { id: true, email: true } }).catch(() => null);
    if (!exists || exists.email !== email.data.toLowerCase()) return { error: "Не удалось оформить заказ. Повторите попытку на этой же странице." };
  }
  redirect(destination);
}

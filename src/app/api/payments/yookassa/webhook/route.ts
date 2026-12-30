import { isIP } from "node:net";
import { countSubmission, fingerprint } from "@/lib/security/submission-throttle";
import { after } from "next/server";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { deliverOrderMail } from "@/features/orders/server/mail-delivery";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { env } from "@/env";
import { isOrderToken, isProviderId } from "@/features/orders/lib/order-config";
import { amountMinor } from "@/features/orders/lib/payment-contract";
import { applyVerifiedPayment } from "@/features/orders/server/payment-service";
import { getPayment, getRefund, YooKassaError } from "@/features/orders/server/yookassa";

const notification = z.object({
  type: z.literal("notification"),
  event: z.string().max(64),
  object: z.object({
    id: z.string().refine(isProviderId),
    payment_id: z.string().refine(isProviderId).optional(),
    metadata: z.object({ orderId: z.string().refine(isOrderToken) }).optional(),
  }),
});

const response = (status = 200) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!env.YOOKASSA_SHOP_ID || !env.YOOKASSA_SECRET_KEY) return response(503);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 32_768) return response(413);
  const reader = request.body?.getReader();
  if (!reader) return response(400);
  let raw = "";
  let size = 0;
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32_768) return response(413);
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } catch { return response(400); }
  finally { void reader.cancel().catch(() => {}); }
  let parsed: ReturnType<typeof notification.safeParse>;
  try { parsed = notification.safeParse(JSON.parse(raw)); }
  catch { return response(400); }
  if (!parsed.success) return response(400);

  const { event, object } = parsed.data;
  const refundEvent = event === "refund.succeeded";
  if (!refundEvent && !["payment.succeeded", "payment.canceled", "payment.waiting_for_capture"].includes(event)) return response();
  try {
    const paymentId = refundEvent ? object.payment_id : object.id;
    if (!paymentId) return response(400);
    const order = await prisma.materialOrder.findUnique({ where: { paymentId } }) ??
      (!refundEvent && object.metadata?.orderId ? await prisma.materialOrder.findUnique({ where: { id: object.metadata.orderId } }) : null);
    if (!order || order.shopId !== env.YOOKASSA_SHOP_ID || (order.paymentId && order.paymentId !== paymentId)) return response();
    if (process.env.NODE_ENV === "production") {
      const ip = request.headers.get("x-real-ip") ?? "";
      if (!isIP(ip)) return response(403);
      const count = await prisma.$transaction((tx) => countSubmission(tx, fingerprint(`orders:webhook:${ip}`), 60));
      if (count > 120) return response(429);
    }
    if (refundEvent) {
      const refund = await getRefund(object.id);
      if (refund.id !== object.id || refund.payment_id !== paymentId || refund.status !== "succeeded") return response(503);
    }
    const payment = await getPayment(paymentId);
    if (payment.id !== paymentId) return response(503);
    // Состояние и сумма берутся только из ответа авторизованного API.
    if (refundEvent && (!payment.refunded_amount || !amountMinor(payment.refunded_amount))) return response(503);
    if (!await applyVerifiedPayment(order.id, payment)) return response(400);
    if (payment.status === "succeeded" && payment.paid) {
      after(async () => { await deliverOrderMail(smtpTransport, order.id); });
    }
    return response();
  } catch (error) {
    if (error instanceof YooKassaError && error.status === 404) return response(400);
    return response(503);
  }
}

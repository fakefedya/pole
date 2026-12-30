import { env } from "@/env";
import { prisma } from "@/lib/db/prisma";
import type { MaterialOrder } from "@/generated/prisma/client";
import { canApplyOutcome, canRetryCreation, matchesPayment, paymentOutcome, safeConfirmationUrl, type Payment } from "../lib/payment-contract";
import { createPayment, getPayment, YooKassaError } from "./yookassa";

const activeStatuses = ["CREATING", "PENDING", "WAITING_FOR_CAPTURE", "UNKNOWN"] as const;
const nextCheck = (attempt: number) => new Date(Date.now() + Math.min(60, 2 ** Math.min(attempt, 6)) * 60_000);
const nextPaidCheck = () => new Date(Date.now() + 24 * 3600_000);

export const applyVerifiedPayment = async (orderId: string, payment: Payment) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const order = await prisma.materialOrder.findUnique({ where: { id: orderId } });
    if (!order || order.shopId !== env.YOOKASSA_SHOP_ID || !matchesPayment(order, payment))
      return false;
    const outcome = paymentOutcome(payment, order.amountMinor);
    if (!canApplyOutcome(order, outcome)) return true;

    const confirmationUrl = safeConfirmationUrl(payment.confirmation?.confirmation_url);
    const result = await prisma.materialOrder.updateMany({
      where: { id: order.id, status: order.status, paymentId: order.paymentId, refundedMinor: order.refundedMinor, updatedAt: order.updatedAt },
      data: {
        paymentId: payment.id,
        status: outcome.status,
        refundedMinor: outcome.refundedMinor,
        receiptStatus: order.receiptStatus === "succeeded" ? "succeeded" : payment.receipt_registration ?? order.receiptStatus,
        confirmationUrl: outcome.status === "PENDING" ? confirmationUrl ?? order.confirmationUrl : null,
        paidAt: order.paidAt ?? (outcome.status === "PAID" || outcome.status === "REFUNDED" ? new Date() : null),
        lastError: outcome.status === "CANCELED" ? payment.cancellation_details?.reason ?? null :
          outcome.status === "REVIEW" ? "PAYMENT_REVIEW" : null,
        nextCheckAt: outcome.status === "PAID" &&
          (payment.receipt_registration === "succeeded" || order.receiptStatus === "succeeded" ||
           (order.paidAt && Date.now() - order.paidAt.getTime() > 48 * 3600_000))
          ? nextPaidCheck() : nextCheck(order.checkAttempts),
      },
    });
    if (result.count === 1) return true;
  }
  throw new Error("PAYMENT_UPDATE_CONFLICT");
};

export const reconcileOrder = async (order: MaterialOrder, force = false) => {
  if (order.shopId !== env.YOOKASSA_SHOP_ID || !env.YOOKASSA_SECRET_KEY) return false;
  if (order.status === "REFUNDED" || order.status === "CANCELED") return true;
  const now = new Date();
  if (!order.paymentId && !canRetryCreation(order.createdAt)) {
    await prisma.materialOrder.updateMany({
      where: { id: order.id, paymentId: null, status: { in: [...activeStatuses, "REVIEW"] } },
      data: { status: "REVIEW", lastError: "IDEMPOTENCE_WINDOW_EXPIRED" },
    });
    return false;
  }
  if (!force && order.nextCheckAt > now) return false;
  if (force && order.checkAttempts > 0 && order.updatedAt.getTime() > now.getTime() - 15_000) return false;
  // Аренда проверки препятствует параллельным запросам из cron и интерфейса.
  const claim = await prisma.materialOrder.updateMany({
    where: { id: order.id, status: order.status, checkAttempts: order.checkAttempts, nextCheckAt: order.nextCheckAt },
    data: { checkAttempts: { increment: 1 }, nextCheckAt: new Date(Date.now() + 60_000) },
  });
  if (!claim.count) return false;
  try {
    const payment = order.paymentId ? await getPayment(order.paymentId) : await createPayment(order.requestBody, order.id);
    if (!await applyVerifiedPayment(order.id, payment)) {
      await prisma.materialOrder.updateMany({
        where: { id: order.id, status: order.status, checkAttempts: order.checkAttempts + 1 },
        data: { status: order.status === "PAID" ? "PAID" : "REVIEW", lastError: "PAYMENT_MISMATCH" },
      });
      return false;
    }
    return true;
  } catch (error) {
    const code = error instanceof YooKassaError ? `HTTP_${error.status}` : "PAYMENT_REQUEST_FAILED";
    // Даже при ошибке HTTP не создаём второй платёж с новым ключом.
    const definitive = error instanceof YooKassaError && [400, 401, 403, 404].includes(error.status);
    await prisma.materialOrder.updateMany({
      where: { id: order.id, status: order.status, paymentId: order.paymentId, checkAttempts: order.checkAttempts + 1 },
      data: {
        status: order.status === "PAID" ? "PAID" : definitive ? "REVIEW" : "UNKNOWN",
        lastError: code,
        nextCheckAt: order.status === "PAID" && order.paidAt && Date.now() - order.paidAt.getTime() > 48 * 3600_000 ? nextPaidCheck() : nextCheck(order.checkAttempts + 1),
      },
    });
    return false;
  }
};

export const reconcilePendingOrders = async () => {
  if (!env.YOOKASSA_SHOP_ID || !env.YOOKASSA_SECRET_KEY) return;
  const now = new Date();
  const [active, paid] = await Promise.all([
    prisma.materialOrder.findMany({
      where: { shopId: env.YOOKASSA_SHOP_ID, status: { in: [...activeStatuses] }, nextCheckAt: { lte: now } },
      orderBy: { nextCheckAt: "asc" }, take: 15,
    }),
    prisma.materialOrder.findMany({
      where: { shopId: env.YOOKASSA_SHOP_ID, status: "PAID", nextCheckAt: { lte: now } },
      orderBy: { nextCheckAt: "asc" }, take: 5,
    }),
  ]);
  for (const order of [...active, ...paid]) {
    try { await reconcileOrder(order); }
    catch { console.error("Не удалось сверить заказ", order.id); }
  }
};

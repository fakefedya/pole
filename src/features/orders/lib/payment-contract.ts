import type { Payment } from "./payment-schema";
export type { Payment } from "./payment-schema";
import { materialPriceInput } from "@/features/materials/lib/material-price";
import { ORDER_RETRY_WINDOW_MS } from "./order-config";

export const paymentAmount = (minor: number) => ({ value: materialPriceInput(minor), currency: "RUB" as const });
export const amountMinor = (amount: { value: string; currency: string }) => {
  if (amount.currency !== "RUB" || !/^\d{1,10}\.\d{2}$/.test(amount.value)) return null;
  const [rubles, kopecks] = amount.value.split(".");
  const result = Number(rubles) * 100 + Number(kopecks);
  return Number.isSafeInteger(result) ? result : null;
};

export const safeConfirmationUrl = (input: string | undefined) => {
  if (!input) return null;
  try {
    const url = new URL(input);
    const allowed = ["yookassa.ru", "yoomoney.ru"].some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    );
    return allowed && url.protocol === "https:" && !url.username && !url.password && !url.port
      ? url.href : null;
  } catch { return null; }
};

export const canRetryCreation = (createdAt: Date, now = Date.now()) =>
  now - createdAt.getTime() < ORDER_RETRY_WINDOW_MS;

export const matchesPayment = (
  order: { id: string; amountMinor: number; paymentId: string | null; isTest: boolean },
  payment: Payment,
) => payment.metadata?.orderId === order.id &&
  amountMinor(payment.amount) === order.amountMinor &&
  payment.test === order.isTest &&
  (!order.paymentId || payment.id === order.paymentId);

export const paymentOutcome = (payment: Payment, expectedMinor: number) => {
  const refunded = payment.refunded_amount ? amountMinor(payment.refunded_amount) : 0;
  if (refunded === null || refunded > expectedMinor)
    return { status: "REVIEW", refundedMinor: 0 } as const;
  if (payment.status === "succeeded" && payment.paid) {
    return { status: refunded >= expectedMinor ? "REFUNDED" : "PAID", refundedMinor: refunded } as const;
  }
  if (payment.status === "canceled") return { status: "CANCELED", refundedMinor: 0 } as const;
  if (payment.status === "waiting_for_capture") return { status: "WAITING_FOR_CAPTURE", refundedMinor: 0 } as const;
  if (payment.status === "pending") return { status: "PENDING", refundedMinor: 0 } as const;
  return { status: "REVIEW", refundedMinor: 0 } as const;
};

export const canApplyOutcome = (
  current: { status: string; refundedMinor: number },
  next: { status: string; refundedMinor: number },
) => current.status !== "REFUNDED" &&
  (current.status !== "PAID" || ["PAID", "REFUNDED"].includes(next.status)) &&
  (current.status !== "CANCELED" || next.status === "CANCELED") &&
  next.refundedMinor >= current.refundedMinor;

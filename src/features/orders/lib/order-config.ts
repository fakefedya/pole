import type { MaterialOrderStatus, OrderMailStatus } from "@/generated/prisma/enums";

export const OFFER_VERSION = "2026-12-30";
export const ORDER_RETRY_WINDOW_MS = 23 * 60 * 60 * 1000;
export const ORDER_STATUS_LABELS: Record<MaterialOrderStatus, string> = {
  CREATING: "Создаётся",
  PENDING: "Ожидает оплаты",
  WAITING_FOR_CAPTURE: "Ожидает подтверждения",
  UNKNOWN: "Уточняется",
  PAID: "Оплачен",
  CANCELED: "Отменён",
  REVIEW: "Требует проверки",
  REFUNDED: "Возвращён",
};
export const ORDER_MAIL_LABELS: Record<OrderMailStatus, string> = {
  PENDING: "В очереди", SENDING: "Отправляется", SENT: "Отправлено", FAILED: "Ошибка",
};
export const orderPath = (token: string) => `/orders/${token}`;
export const downloadPath = (token: string) => `/downloads/${token}`;
export const checkoutPath = (slug: string) => `/checkout?material=${encodeURIComponent(slug)}`;
export const isOrderToken = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
export const isProviderId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-zA-Z0-9-]{1,64}$/.test(value);

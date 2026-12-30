"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { assertMutationPermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { smtpTransport } from "@/lib/email/smtp-transport";
import { isOrderToken, isProviderId } from "../lib/order-config";
import { applyVerifiedPayment, reconcileOrder } from "./payment-service";
import { getPayment } from "./yookassa";
import { deliverOrderMail } from "./mail-delivery";

export type OrderActionResult = { message?: string; error?: boolean };

export async function manageOrder(id: string, operation: "check" | "email" | "attach", _previous: OrderActionResult, _form: FormData): Promise<OrderActionResult> {
  void _previous;
  await assertMutationPermission(PERMISSION.ORDERS_MANAGE);
  if (!isOrderToken(id) || !["check", "email", "attach"].includes(operation)) return { message: "Некорректное действие.", error: true };
  const order = await prisma.materialOrder.findUnique({ where: { id } });
  if (!order) return { message: "Заказ не найден.", error: true };
  try {
    let ok: boolean;
    if (operation === "attach") {
      const paymentId = _form.get("paymentId");
      if (order.status !== "REVIEW" || order.paymentId || !isProviderId(paymentId)) return { message: "Введите идентификатор платежа из ЮKassa.", error: true };
      const payment = await getPayment(paymentId);
      ok = payment.id === paymentId && await applyVerifiedPayment(order.id, payment);
    } else {
      ok = operation === "check" ? await reconcileOrder(order, true) : await deliverOrderMail(smtpTransport, id, true);
    }
    revalidatePath("/dashboard/orders");
    return ok ? { message: operation === "email" ? "Письмо отправлено." : "Статус проверен." } : { message: "Действие не выполнено. Проверьте статус и повторите позже.", error: true };
  } catch {
    return { message: "Не удалось выполнить действие.", error: true };
  }
}

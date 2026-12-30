import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { amountMinor, canApplyOutcome, canRetryCreation, matchesPayment, paymentAmount, paymentOutcome, safeConfirmationUrl, type Payment } from "../src/features/orders/lib/payment-contract";
import { isOrderToken, orderPath, downloadPath } from "../src/features/orders/lib/order-config";

const id = randomUUID();
const providerId = randomUUID();
const order = { id, amountMinor: 129000, paymentId: providerId, isTest: true };
const payment: Payment = { id: providerId, status: "succeeded", paid: true, test: true, amount: paymentAmount(129000), metadata: { orderId: id } };

test("Сумма в API выражена в рублях, а в БД — в копейках", () => {
  assert.deepEqual(paymentAmount(129000), { value: "1290.00", currency: "RUB" });
  assert.equal(amountMinor(paymentAmount(129015)), 129015);
  assert.equal(amountMinor({ value: "1290.00", currency: "USD" }), null);
  assert.equal(amountMinor({ value: "1290", currency: "RUB" }), null);
});

test("Сверка идентификатора, суммы, режима и метаданных", () => {
  assert.equal(matchesPayment(order, payment), true);
  assert.equal(matchesPayment({ ...order, paymentId: null }, payment), true);
  for (const modified of [
    { ...payment, id: randomUUID() }, { ...payment, test: false },
    { ...payment, amount: paymentAmount(1) }, { ...payment, metadata: { orderId: randomUUID() } },
    { ...payment, metadata: undefined },
  ]) assert.equal(matchesPayment(order, modified), false);
});

test("Доступ только после подтверждённой оплаты, полные и частичные возвраты", () => {
  assert.equal(paymentOutcome(payment, order.amountMinor).status, "PAID");
  assert.equal(paymentOutcome({ ...payment, paid: false }, order.amountMinor).status, "REVIEW");
  assert.equal(paymentOutcome({ ...payment, status: "pending", paid: false }, order.amountMinor).status, "PENDING");
  assert.equal(paymentOutcome({ ...payment, status: "canceled", paid: false }, order.amountMinor).status, "CANCELED");
  assert.equal(paymentOutcome({ ...payment, status: "waiting_for_capture" }, order.amountMinor).status, "WAITING_FOR_CAPTURE");
  assert.deepEqual(paymentOutcome({ ...payment, refunded_amount: paymentAmount(129000) }, order.amountMinor), { status: "REFUNDED", refundedMinor: 129000 });
  assert.deepEqual(paymentOutcome({ ...payment, refunded_amount: paymentAmount(1000) }, order.amountMinor), { status: "PAID", refundedMinor: 1000 });
});

test("Поздние уведомления не отменяют подтверждение или возврат", () => {
  assert.equal(canApplyOutcome({ status: "PAID", refundedMinor: 0 }, { status: "PENDING", refundedMinor: 0 }), false);
  assert.equal(canApplyOutcome({ status: "REFUNDED", refundedMinor: 129000 }, { status: "PAID", refundedMinor: 0 }), false);
  assert.equal(canApplyOutcome({ status: "PAID", refundedMinor: 1000 }, { status: "PAID", refundedMinor: 0 }), false);
  assert.equal(canApplyOutcome({ status: "PAID", refundedMinor: 0 }, { status: "REFUNDED", refundedMinor: 129000 }), true);
  assert.equal(canApplyOutcome({ status: "UNKNOWN", refundedMinor: 0 }, { status: "PAID", refundedMinor: 0 }), true);
});

test("Повторное создание прекращается до истечения 24 часов", () => {
  const created = new Date("2026-12-30T00:00:00Z");
  assert.equal(canRetryCreation(created, created.getTime() + 22 * 3600_000), true);
  assert.equal(canRetryCreation(created, created.getTime() + 23 * 3600_000), false);
  assert.equal(canRetryCreation(created, created.getTime() + 25 * 3600_000), false);
});

test("Переход возможен только на HTTPS-страницы платёжного сервиса", () => {
  assert.ok(safeConfirmationUrl("https://yoomoney.ru/checkout/payments/v2/contract"));
  assert.ok(safeConfirmationUrl("https://pay.yookassa.ru/payment"));
  for (const invalid of ["https://yookassa.ru.evil.example/pay", "http://yookassa.ru/pay", "https://evil.test", "https://x@yookassa.ru/", "javascript:alert(1)"])
    assert.equal(safeConfirmationUrl(invalid), null);
});

test("Токен доступа отличен от ID для ЮKassa", () => {
  const token = randomUUID();
  assert.ok(isOrderToken(token));
  assert.notEqual(token, id);
  assert.equal(isOrderToken("1234"), false);
  assert.equal(orderPath(token), `/orders/${token}`);
  assert.equal(downloadPath(token), `/downloads/${token}`);
});

test("Хранение ключа, тела запроса, проверка уведомлений и доступ к приватному файлу", () => {
  const read = (path: string) => readFileSync(path, "utf8");
  assert.match(read("src/features/orders/server/payment-service.ts"), /createPayment\(order\.requestBody, order\.id\)/);
  assert.match(read("src/features/orders/server/checkout-action.ts"), /metadata: \{ orderId: id \}/);
  assert.match(read("src/features/orders/server/yookassa.ts"), /"Idempotence-Key": key/);
  assert.match(read("src/app/api/payments/yookassa/webhook/route.ts"), /await getPayment\(paymentId\)/);
  assert.match(read("src/app/(commerce)/downloads/[token]/route.ts"), /order\.status !== "PAID"/);
  assert.match(read("src/app/(commerce)/downloads/[token]/route.ts"), /transformToWebStream/);
  assert.match(read("src/lib/storage/deletion-guard.ts"), /materialOrder\.findFirst/);
  assert.match(read("deploy/cron/studio-pole"), /scripts\/reconcile-orders\.ts/);
  assert.match(read("src/features/orders/server/checkout-action.ts"), /receipt:/);
});

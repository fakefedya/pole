import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSalesDetails } from "@/config/sales-details";
import { downloadPath, checkoutPath, isOrderToken, ORDER_STATUS_LABELS } from "@/features/orders/lib/order-config";
import { safeConfirmationUrl } from "@/features/orders/lib/payment-contract";
import { formatMaterialPrice } from "@/features/materials/lib/material-price";
import { OrderRefresh } from "@/features/orders/components/order-refresh";

type Params = Promise<{ token: string }>;

async function OrderContent({ params }: { params: Params }) {
  const { token } = await params;
  if (!isOrderToken(token)) notFound();
  const order = await prisma.materialOrder.findUnique({ where: { accessToken: token }, select: {
    id: true, materialSlug: true, materialTitle: true, amountMinor: true, status: true,
    confirmationUrl: true, isTest: true, mailStatus: true, refundedMinor: true,
  } });
  if (!order) notFound();
  const { email } = await getSalesDetails();
  const confirmation = order.status === "PENDING" ? safeConfirmationUrl(order.confirmationUrl ?? undefined) : null;
  const active = ["CREATING", "PENDING", "WAITING_FOR_CAPTURE", "UNKNOWN"].includes(order.status);
  return (
    <main className="bg-site-bg text-site-text flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-site-border p-6 md:p-8">
        <p className="font-display text-xl font-semibold text-site-accent">STUDIO POLE</p>
        <h1 className="font-display text-2xl font-semibold">{ORDER_STATUS_LABELS[order.status]}</h1>
        <p>{order.materialTitle} — {formatMaterialPrice(order.amountMinor)}</p>
        <p className="break-all text-xs text-site-muted">Заказ № {order.id}{order.isTest ? " · тестовый" : ""}</p>
        {order.status === "PAID" && <>
          <p className="text-sm text-site-muted">Оплата подтверждена. Сохраните ссылку на эту страницу для повторного скачивания. {order.mailStatus === "SENT" ? "Письмо отправлено." : "Письмо готовится к отправке."}</p>
          {order.refundedMinor > 0 && <p className="text-sm">Выполнен частичный возврат.</p>}
          <a href={downloadPath(token)} className="block rounded-xl bg-brand-terracota-accent px-5 py-3 text-center font-medium text-brand-milk">Скачать материал</a>
        </>}
        {confirmation && <a rel="noreferrer" href={confirmation} className="block rounded-xl bg-brand-terracota-accent px-5 py-3 text-center font-medium text-brand-milk">Продолжить оплату</a>}
        {active && <><p className="text-sm text-site-muted">Если вы уже оплатили, не оплачивайте повторно. Подтверждение может занять несколько минут.</p><OrderRefresh /></>}
        {order.status === "CANCELED" && <Link href={checkoutPath(order.materialSlug)} prefetch={false} className="underline">Оформить новый заказ</Link>}
        {order.status === "REVIEW" && <><p>Не удалось автоматически проверить платёж. Не оплачивайте повторно, обратитесь в поддержку.</p><OrderRefresh /></>}
        {order.status === "REFUNDED" && <p>Оплата возвращена. Скачивание недоступно.</p>}
        <div className="flex flex-wrap gap-4 border-t border-site-border pt-4 text-sm text-site-muted">
          <a href={`mailto:${email}`} className="underline">Поддержка</a><Link href="/materials" className="underline">Каталог</Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderPage({ params }: { params: Params }) {
  return <Suspense fallback={<p role="status" className="p-10">Загрузка…</p>}><OrderContent params={params} /></Suspense>;
}

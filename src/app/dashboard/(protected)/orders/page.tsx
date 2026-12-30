import { Suspense } from "react";
import Link from "next/link";
import { requirePagePermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { DashboardPageSkeleton } from "@/features/dashboard/components/dashboard-page-skeleton";
import { prisma } from "@/lib/db/prisma";
import type { MaterialOrderStatus } from "@/generated/prisma/enums";
import { formatMaterialPrice } from "@/features/materials/lib/material-price";
import { ORDER_MAIL_LABELS, ORDER_STATUS_LABELS } from "@/features/orders/lib/order-config";
import { OrderDashboardAction } from "@/features/orders/components/order-dashboard-action";
import { cn } from "@/lib/utils";

type Params = Promise<{ status?: string; page?: string }>;
const pageSize = 25;

async function OrdersContent({ searchParams }: { searchParams: Params }) {
  await requirePagePermission(PERMISSION.ORDERS_MANAGE);
  const params = await searchParams;
  const status = Object.keys(ORDER_STATUS_LABELS).find((key) => key === params.status) as MaterialOrderStatus | undefined;
  const page = typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1;
  const where = status ? { status } : {};
  const [orders, total] = await prisma.$transaction([
    prisma.materialOrder.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize,
      select: { id: true, materialTitle: true, email: true, amountMinor: true, status: true, isTest: true,
        createdAt: true, paidAt: true, paymentId: true, mailStatus: true, mailAttempts: true, receiptStatus: true, lastError: true, refundedMinor: true },
    }),
    prisma.materialOrder.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const pageHref = (next: number) => `/dashboard/orders?page=${next}${status ? `&status=${status}` : ""}`;
  return <main className="mx-auto w-full max-w-7xl space-y-7">
    <DashboardPageHeader title="Заказы" description="Покупки цифровых материалов и доставка файлов" />
    <form method="get" className="flex flex-wrap items-end gap-3">
      <label className="flex min-w-48 flex-col gap-2 text-sm text-brand-milk">
        Статус
        <select name="status" defaultValue={status ?? ""} className="h-11 rounded-lg border border-dashboard-input-border bg-dashboard-input px-3">
          <option value="">Все статусы</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <button className="h-11 rounded-lg bg-brand-terracota-accent px-5 text-sm text-white">Показать</button>
      <Link href="/dashboard/orders" className="inline-flex h-11 items-center px-3 text-sm text-brand-neutral underline">Сбросить</Link>
    </form>
    <div className="overflow-x-auto rounded-xl border border-dashboard-border">
      <table className="w-full min-w-250 text-left text-sm text-brand-milk">
        <thead className="bg-dashboard-input text-brand-neutral"><tr>{["Заказ / дата", "Материал", "Почта", "Сумма", "Статус", "Чек / письмо", "Действия"].map((title) => <th key={title} className="px-4 py-3 font-medium">{title}</th>)}</tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id} className="border-t border-dashboard-border hover:bg-dashboard-input/40">
          <td className="px-4 py-4">
            <p className="font-mono text-xs break-all" title={order.id}>#{order.id.slice(0, 8)}</p>
            <p className="mt-1 text-xs text-brand-neutral">{order.createdAt.toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })}</p>
            {order.paymentId && <p className="mt-1 break-all text-xs text-brand-neutral">ЮKassa: {order.paymentId}</p>}
            {order.isTest && <p className="text-xs text-amber-300">Тест</p>}
          </td>
          <td className="px-4 py-4">{order.materialTitle}</td>
          <td className="px-4 py-4 break-all">{order.email}</td>
          <td className="px-4 py-4 whitespace-nowrap">{formatMaterialPrice(order.amountMinor)}
            {order.refundedMinor > 0 && <p className="text-xs text-brand-neutral">Возврат: {formatMaterialPrice(order.refundedMinor)}</p>}
          </td>
          <td className="px-4 py-4">
            <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-medium", order.status === "PAID" ? "border-emerald-500/30 text-emerald-300" : order.status === "REVIEW" || order.status === "UNKNOWN" ? "border-amber-500/30 text-amber-300" : "border-white/20 text-brand-neutral")}>{ORDER_STATUS_LABELS[order.status]}</span>
            {order.lastError && <p className="mt-1 text-xs text-brand-neutral">{order.lastError}</p>}
            {order.paidAt && <p className="mt-1 text-xs text-brand-neutral">{order.paidAt.toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })}</p>}
          </td>
          <td className="px-4 py-4">{order.status === "PAID" ? <>
            <p className={order.receiptStatus === "succeeded" ? "text-brand-neutral" : "text-amber-300"}>Чек: {order.receiptStatus === "succeeded" ? "зарегистрирован" : order.receiptStatus === "canceled" ? "ошибка" : "ожидается / нет данных"}</p>
            <p className="mt-1">Письмо: {ORDER_MAIL_LABELS[order.mailStatus]}</p>
          </> : "—"}</td>
          <td className="space-y-2 px-4 py-4">
            {!["CANCELED", "REFUNDED"].includes(order.status) && <OrderDashboardAction id={order.id} operation="check" />}
            {order.status === "REVIEW" && !order.paymentId && <OrderDashboardAction id={order.id} operation="attach" />}
            {order.status === "PAID" && order.mailStatus !== "SENT" && <OrderDashboardAction id={order.id} operation="email" />}
          </td>
        </tr>)}</tbody>
      </table>
      {!orders.length && <p className="p-8 text-center text-brand-neutral">Заказов не найдено.</p>}
    </div>
    <nav aria-label="Страницы заказов" className="flex items-center justify-between text-sm text-brand-neutral">
      <span>{total ? `Страница ${page} из ${pages} · всего ${total}` : "Заказов нет"}</span>
      <span className="flex gap-3">{page > 1 && <Link href={pageHref(page - 1)} className="underline">Назад</Link>}{page < pages && <Link href={pageHref(page + 1)} className="underline">Вперёд</Link>}</span>
    </nav>
  </main>;
}

export default function DashboardOrdersPage({ searchParams }: { searchParams: Params }) {
  return <Suspense fallback={<DashboardPageSkeleton variant="table" />}><OrdersContent searchParams={searchParams} /></Suspense>;
}

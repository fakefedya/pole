import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { getSalesDetails } from "@/config/sales-details";
import {
  getCheckoutMaterial,
  canStartCheckout,
} from "@/features/orders/server/checkout";
import {
  checkoutPath,
  isOrderToken,
  orderPath,
} from "@/features/orders/lib/order-config";
import { formatMaterialPrice } from "@/features/materials/lib/material-price";
import { CheckoutForm } from "@/features/orders/components/checkout-form";

type Params = Promise<{ material?: string; intent?: string }>;

async function CheckoutContent({ searchParams }: { searchParams: Params }) {
  const { material: slug, intent } = await searchParams;
  if (isOrderToken(intent)) {
    const existing = await prisma.materialOrder.findUnique({
      where: { accessToken: intent },
      select: { id: true },
    });
    if (existing) redirect(orderPath(intent));
  }
  const material =
    typeof slug === "string" && (await canStartCheckout())
      ? await getCheckoutMaterial(slug)
      : null;
  if (material && !isOrderToken(intent))
    redirect(`${checkoutPath(material.slug)}&intent=${randomUUID()}`);
  const { email } = await getSalesDetails();
  return (
    <main className="bg-site-bg text-site-text flex min-h-dvh flex-col items-center justify-center p-6">
      <div className="border-site-border w-full max-w-md space-y-6 rounded-2xl border p-6 md:p-8">
        <Link
          href={material ? `/materials/${material.slug}` : "/materials"}
          className="text-site-muted text-sm underline"
        >
          Вернуться к материалам
        </Link>
        <p className="font-display text-site-accent text-xl font-semibold">
          STUDIO POLE
        </p>
        {material && isOrderToken(intent) ? (
          <>
            <h1 className="font-display text-2xl font-semibold">
              Оформление заказа
            </h1>
            <div className="border-site-border space-y-2 border-y py-5">
              <p>{material.title}</p>
              <p className="text-2xl font-medium">
                {formatMaterialPrice(material.priceMinor)}
              </p>
            </div>
            <p className="text-site-muted text-sm">
              После оплаты на защищённой странице ЮKassa вы сможете скачать
              файл. Ссылку также отправим на указанную почту.
            </p>
            <CheckoutForm
              slug={material.slug}
              token={intent}
              revision={material.revision}
            />
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-semibold">
              Онлайн-оплата недоступна
            </h1>
            <p className="text-site-muted">
              Материал пока нельзя купить онлайн. Обратитесь в студию.
            </p>
            <Link href="/contacts" className="underline">
              Связаться с нами
            </Link>
          </>
        )}
        <a
          className="text-site-muted text-sm underline"
          href={`mailto:${email}`}
        >
          {email}
        </a>
      </div>
    </main>
  );
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Params;
}) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-10">
          Загрузка…
        </p>
      }
    >
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}

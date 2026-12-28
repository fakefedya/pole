import Link from "next/link";

export default function CheckoutPage() {
  return (
    <main className="bg-site-bg text-site-text flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center">
      <h1 className="font-display text-3xl font-semibold">Онлайн-оплата пока недоступна</h1>
      <p className="text-site-muted">До её подключения материалы можно заказать через форму обращения.</p>
      <Link href="/materials" className="text-site-text underline underline-offset-4">Вернуться к материалам</Link>
    </main>
  );
}

"use client";
import { useActionState } from "react";
import { startCheckout } from "../server/checkout-action";

export function CheckoutForm({ slug, token, revision }: { slug: string; token: string; revision: number }) {
  const [state, action, pending] = useActionState(startCheckout.bind(null, slug, token, revision), {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-sm font-medium">
        Электронная почта
        <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.ru"
          className="border-site-border bg-site-bg text-site-text rounded-xl border px-4 py-3" />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input name="offer" type="checkbox" required className="mt-1 size-4 shrink-0" />
        <span>Принимаю условия <a href="/policies/offer" target="_blank" rel="noopener noreferrer" className="underline">публичной оферты</a> и ознакомлен с <a href="/policies/privacy" target="_blank" rel="noopener noreferrer" className="underline">политикой обработки данных</a>.</span>
      </label>
      {state.error && <p role="alert" className="text-sm font-medium text-site-accent">{state.error}</p>}
      <button disabled={pending} type="submit" className="bg-brand-terracota-accent text-brand-milk rounded-xl px-5 py-3 font-medium disabled:opacity-60">
        {pending ? "Создаём платёж…" : "Перейти к оплате"}
      </button>
    </form>
  );
}

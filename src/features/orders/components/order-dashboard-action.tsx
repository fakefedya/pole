"use client";

import { useActionState } from "react";
import { manageOrder } from "../server/dashboard-actions";

export function OrderDashboardAction({ id, operation }: { id: string; operation: "check" | "email" | "attach" }) {
  const [state, action, pending] = useActionState(manageOrder.bind(null, id, operation), {});
  return <form action={action}>
    {operation === "attach" && <input name="paymentId" required maxLength={64} aria-label="ID платежа ЮKassa" placeholder="ID платежа ЮKassa" className="mb-2 w-full rounded-lg border border-dashboard-input-border bg-dashboard-input px-2 py-1 text-brand-milk text-xs" />}
    <button type="submit" disabled={pending} className="underline underline-offset-4 hover:text-brand-terracota-accent disabled:opacity-50">
      {pending ? "Подождите…" : operation === "check" ? "Проверить" : operation === "attach" ? "Сверить по ID" : "Повторить письмо"}
    </button>
    {state.message && <p role="status" className={state.error ? "text-amber-300 text-xs" : "text-brand-neutral text-xs"}>{state.message}</p>}
  </form>;
}

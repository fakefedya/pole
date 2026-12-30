"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

export function OrderRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    let checks = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      router.refresh();
      if (++checks >= 20) clearInterval(timer);
    }, 15_000);
    return () => clearInterval(timer);
  }, [router]);
  return <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())} className="text-sm underline">
    {pending ? "Обновляем…" : "Обновить статус"}
  </button>;
}

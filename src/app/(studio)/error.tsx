"use client";

import { useEffect } from "react";

import {
  SiteStatus,
  statusPrimaryActionClass,
} from "@/components/layout/site-status";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Shows a safe fallback for failed public Server Components, including Prisma queries. */
export default function StudioError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("STUDIO POLE public route error", error);
  }, [error]);

  return (
    <SiteStatus
      code="500"
      title="Страница временно недоступна"
      description="Не удалось загрузить страницу. Возможно, один из сервисов временно не отвечает. Попробуйте ещё раз немного позже."
      primaryAction={
        <button
          type="button"
          onClick={() => reset()}
          className={statusPrimaryActionClass}
        >
          Повторить попытку
        </button>
      }
    />
  );
}

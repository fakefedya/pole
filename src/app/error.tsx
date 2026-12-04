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

/** Catches errors in nested layouts not covered by their own segment boundaries. */
export default function RootError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("STUDIO POLE route error", error);
  }, [error]);

  return (
    <main>
      <SiteStatus
        code="500"
        eyebrow="Ошибка загрузки страницы"
        title="Не удалось открыть страницу"
        description="Произошла временная ошибка. Попробуйте загрузить страницу ещё раз."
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
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect } from "react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Must provide html/body; inline styles work even when the root layout fails. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("STUDIO POLE root layout error", error);
  }, [error]);

  return (
    <html lang="ru">
      <head>
        <title>Ошибка загрузки | STUDIO POLE</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#000",
          color: "#fcf7f4",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <main
          style={{
            minHeight: "100vh",
            boxSizing: "border-box",
            padding: "clamp(24px, 8vw, 96px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <p style={{ color: "#b1562a", letterSpacing: "0.2em", fontSize: 12 }}>
            STUDIO POLE / ОШИБКА
          </p>
          <h1
            style={{
              maxWidth: 850,
              fontSize: "clamp(32px, 6vw, 72px)",
              lineHeight: 1.12,
              margin: "18px 0 20px",
            }}
          >
            Страница временно недоступна
          </h1>
          <p style={{ maxWidth: 550, lineHeight: 1.7, color: "#b1adab" }}>
            Произошла ошибка загрузки. Попробуйте ещё раз или вернитесь на
            главную.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 30,
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: 48,
                border: 0,
                borderRadius: 999,
                padding: "12px 24px",
                backgroundColor: "#fcf7f4",
                color: "#232323",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Повторить попытку
            </button>
            <Link
              href="/"
              style={{
                minHeight: 48,
                boxSizing: "border-box",
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid #b1adab",
                borderRadius: 999,
                padding: "12px 24px",
                color: "#fcf7f4",
                textDecoration: "none",
                fontSize: 14,
              }}
            >
              На главную
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

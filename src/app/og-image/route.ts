import { createElement } from "react";
import { ImageResponse } from "next/og";

export function GET() {
  const card = createElement(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 76,
        backgroundColor: "#171815",
        color: "#f5f1eb",
      },
    },
    createElement(
      "div",
      { style: { fontSize: 30, letterSpacing: 5, color: "#df8b4d" } },
      "СТУДИЯ ДИЗАЙНА ИНТЕРЬЕРОВ",
    ),
    createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 20 } },
      createElement(
        "div",
        { style: { fontSize: 112, fontWeight: 800, letterSpacing: -6 } },
        "STUDIO POLE",
      ),
      createElement(
        "div",
        { style: { fontSize: 39, color: "#d2c6bb" } },
        "Интерьеры, продуманные для жизни",
      ),
    ),
    createElement(
      "div",
      { style: { fontSize: 27, color: "#df8b4d" } },
      "studiopole.ru",
    ),
  );

  return new ImageResponse(card, { width: 1200, height: 630 });
}

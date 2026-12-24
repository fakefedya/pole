import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/seo/site-url";

const boundedSans = localFont({
  src: "../fonts/bounded-variable.ttf",
  variable: "--font-bounded-sans",
  display: "swap",
});

const velaSans = localFont({
  src: "../fonts/velaSans-variable.ttf",
  variable: "--font-vela-sans",
  display: "swap",
});

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "STUDIO POLE",
  description:
    "STUDIO POLE — студия дизайна интерьеров в Санкт-Петербурге и онлайн по России.",
  applicationName: "STUDIO POLE",
};

export function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      className={cn(
        "scrollbar-track-brand-black scrollbar-thumb-brand-neutral/50",
        "antialiased",
        boundedSans.variable,
        velaSans.variable,
        "font-sans",
      )}
    >
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}

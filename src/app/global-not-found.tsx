import type { Metadata } from "next";
import { RootDocument } from "./_components/root-document";
import NotFound from "./_components/not-found";

export const metadata: Metadata = {
  title: "Страница не найдена | STUDIO POLE",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return <RootDocument siteTheme><NotFound /></RootDocument>;
}

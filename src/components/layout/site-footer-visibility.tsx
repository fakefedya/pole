"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function SiteFooterVisibility({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname === "/projects" ? null : children;
}

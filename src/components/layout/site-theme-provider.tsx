"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { siteThemeStorageKey } from "@/lib/theme/site-theme";

export function SiteThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      storageKey={siteThemeStorageKey}
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
    >
      {children}
    </ThemeProvider>
  );
}

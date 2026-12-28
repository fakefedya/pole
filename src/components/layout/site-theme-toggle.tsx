"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { getNextSiteTheme, type SiteTheme } from "@/lib/theme/site-theme";

const modes = {
  system: { label: "Как на устройстве", Icon: Monitor },
  light: { label: "Светлый", Icon: Sun },
  dark: { label: "Тёмный", Icon: Moon },
} as const;

const subscribeMounted = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function SiteThemeToggle({ className }: { className?: string }) {
  const mounted = useSyncExternalStore(
    subscribeMounted,
    getClientSnapshot,
    getServerSnapshot,
  );
  const { theme, systemTheme, setTheme } = useTheme();
  const mode: SiteTheme =
    mounted && (theme === "light" || theme === "dark") ? theme : "system";
  const next = getNextSiteTheme(
    mode,
    mounted && systemTheme === "light" ? "light" : "dark",
  );
  const { Icon, label } = modes[mode];
  const description = `Режим: ${label}. Переключить: ${modes[next].label}`;

  return (
    <button
      type="button"
      aria-label={description}
      title={description}
      disabled={!mounted}
      onClick={() => {
        const system = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
        setTheme(getNextSiteTheme(mode, system));
      }}
      className={cn(
        "text-site-text bg-site-text/5 hover:bg-site-text/10 relative z-10 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors",
        "site-light:bg-brand-milk/80 site-light:hover:bg-brand-milk",
        "focus-visible:outline-site-focus site-light:focus-visible:outline-site-field outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:cursor-default motion-reduce:transition-none",
        className,
      )}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}

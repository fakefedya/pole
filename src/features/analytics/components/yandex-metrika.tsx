"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";

import {
  getConsent,
  getServerConsent,
  preferencesEvent,
  setConsent,
  stopMetrika,
  subscribeConsent,
  trackMarkedClick,
  trackPage,
} from "../lib/metrika";
import { cn } from "@/lib/utils";

export function YandexMetrika() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    getServerConsent,
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    const openPreferences = () => setPreferencesOpen(true);
    window.addEventListener(preferencesEvent, openPreferences);
    return () => {
      window.removeEventListener(preferencesEvent, openPreferences);
      stopMetrika();
    };
  }, []);

  useEffect(() => {
    if (consent !== "granted") {
      stopMetrika();
      return;
    }
    trackPage(pathname);
  }, [consent, pathname]);

  useEffect(() => {
    if (consent !== "granted") return;
    document.addEventListener("click", trackMarkedClick, true);
    return () => document.removeEventListener("click", trackMarkedClick, true);
  }, [consent]);

  if (
    consent === "unavailable" ||
    (consent !== "unknown" && !preferencesOpen)
  ) {
    return null;
  }

  const choose = (value: "granted" | "denied") => {
    const persisted = setConsent(value);
    setPreferencesOpen(false);
    if (consent === "granted" && value === "denied" && persisted) {
      window.location.reload();
    }
  };

  return (
    <aside
      aria-label="Настройки аналитики"
      className="ym-disable-clickmap text-site-text site-light:border-site-border bg-site-surface/70 site-light:bg-site-panel/95 fixed inset-x-4 top-[calc(1rem+env(safe-area-inset-top))] z-60 max-w-lg space-y-3 rounded-2xl border border-white/15 p-4 shadow-xl backdrop-blur-lg sm:right-5 sm:left-auto"
    >
      <p className="font-display font-semibold">Яндекс Метрика</p>
      <p className="text-site-muted text-sm leading-relaxed font-medium">
        Мы используем Яндекс Метрику, включая Вебвизор, чтобы понять, какие
        проекты и услуги вам интересны.{" "}
        <Link
          href="/policies/privacy"
          className={cn(
            "text-site-text",
            "hover:text-site-text/80 transition-colors duration-300",
          )}
        >
          Подробнее
        </Link>
        .
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={cn(
            "border-site-text/40 h-fit cursor-pointer rounded-full border p-2 text-sm font-medium",
            "hover:border-site-text/80 transition-colors duration-300",
          )}
          onClick={() => choose("denied")}
        >
          Отклонить
        </button>
        <button
          type="button"
          className={cn(
            "bg-site-text text-site-action-text cursor-pointer rounded-full p-2 text-sm font-medium",
            "hover:bg-site-text/80 transition-colors duration-300",
          )}
          onClick={() => choose("granted")}
        >
          Разрешить
        </button>
      </div>
    </aside>
  );
}

type AnalyticsPreferencesProps = {
  iconOnly?: boolean;
  className?: string;
};

export function AnalyticsPreferences({
  iconOnly = false,
  className,
}: AnalyticsPreferencesProps) {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    getServerConsent,
  );

  if (consent === "unavailable") return null;

  return (
    <button
      type="button"
      aria-label="Настройки аналитики"
      title="Настройки аналитики"
      className={cn(
        "ym-disable-clickmap cursor-pointer",
        "transition-colors duration-300",
        iconOnly
          ? "text-brand-milk/80 hover:text-brand-milk flex size-11 shrink-0 items-center justify-center rounded-full bg-neutral-600/60 backdrop-blur-lg hover:bg-neutral-500/65"
          : "text-brand-milk/80 text-left text-sm",
        className,
      )}
      onClick={() => window.dispatchEvent(new Event(preferencesEvent))}
    >
      {iconOnly ? (
        <Cookie size={20} aria-hidden="true" />
      ) : (
        "Настройки аналитики"
      )}
    </button>
  );
}

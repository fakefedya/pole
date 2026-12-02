"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type SiteRevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay after entering the viewport, in milliseconds. */
  delayMs?: number;
  /** Distance moved upward when revealed, in pixels. */
  offsetPx?: number;
  /** Use `fade` when translation would interfere with a component's layout. */
  variant?: "fade-up" | "fade";
};

/**
 * Progressive enhancement: content is visible in SSR / without JavaScript.
 * Only below-the-fold elements are concealed after mount and then revealed
 * once by IntersectionObserver. Does not subscribe to scroll events or Lenis.
 */
export function SiteReveal({
  children,
  className,
  delayMs = 0,
  offsetPx = 80,
  variant = "fade-up",
}: SiteRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = element.getBoundingClientRect();
    const revealLine = window.innerHeight * 0.88;

    if (rect.top < revealLine || rect.bottom <= 0) return;

    element.dataset.siteReveal = "pending";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.siteReveal = "visible";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      // Next.js can preserve inactive route DOM (React Activity).
      // Never leave a hidden element after its effect has been disposed.
      element.dataset.siteReveal = "visible";
    };
  }, []);

  const style = {
    "--site-reveal-offset": `${variant === "fade" ? 0 : offsetPx}px`,
    "--site-reveal-delay": `${delayMs}ms`,
  } as CSSProperties;

  return (
    <div ref={ref} className={cn("site-reveal", className)} style={style}>
      {children}
    </div>
  );
}

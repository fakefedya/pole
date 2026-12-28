import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

export const statusPrimaryActionClass =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-site-text px-7 py-3 text-sm font-semibold text-site-action-text transition-colors hover:bg-site-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-site-text";

type SiteStatusProps = {
  code: "404" | "500";
  title: string;
  description: string;
  primaryAction?: ReactNode;
  showHomeLink?: boolean;
};

export function SiteStatus({
  code,
  title,
  description,
  primaryAction,
  showHomeLink = true,
}: SiteStatusProps) {
  return (
    <section
      aria-labelledby="site-status-title"
      className="bg-site-bg text-site-text relative isolate flex min-h-dvh flex-col justify-center overflow-hidden px-5 py-24 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="bg-site-text/15 pointer-events-none absolute inset-x-0 top-0 h-px"
      />
      <div className="max-w-site mx-auto flex w-full flex-col items-start">
        <p
          aria-hidden="true"
          className="font-display text-site-accent text-[clamp(7rem,26vw,22rem)] leading-[0.85] font-semibold select-none"
        >
          {code}
        </p>
        <div className="mt-8 max-w-3xl lg:mt-12">
          <h1
            id="site-status-title"
            className="font-display text-3xl leading-tight font-semibold uppercase sm:text-4xl lg:text-5xl"
          >
            {title}
          </h1>
          <p className="text-site-subtle mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
            {description}
          </p>
          {(primaryAction || showHomeLink) && (
            <div className="mt-10 flex flex-wrap items-center gap-4">
              {primaryAction}
              {showHomeLink && (
                <Link
                  href="/"
                  className="border-site-text/35 text-site-text hover:border-site-text hover:bg-site-text/10 focus-visible:outline-site-text inline-flex min-h-12 items-center justify-center rounded-full border px-7 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  На главную
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="text-site-muted/65 pointer-events-none absolute right-5 bottom-5 text-[0.7rem] tracking-[0.2em] uppercase lg:right-10 lg:bottom-10">
        <Image
          src="/brand/logo-icon.png"
          alt="STUDIO POLE"
          width={48}
          height={48}
        />
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { SiteReveal } from "@/components/layout/site-reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { approachDescription, type ApproachItem } from "./approach-description";

const sectionTitle = "Что для нас важно в интерьере";
const desktopQuery = "(min-width: 64rem)";

const sectionId = (id: string) => `approach-${id}`;
const sectionNumber = (index: number) => String(index + 1).padStart(2, "0");

const getScrollOffset = (element: HTMLElement | null) => {
  if (!element) return 32;
  const top = Number.parseFloat(window.getComputedStyle(element).top);
  return Number.isFinite(top) ? top : 32;
};

function ApproachContent({
  item,
  mobile = false,
}: {
  item: ApproachItem;
  mobile?: boolean;
}) {
  const Heading = mobile ? "h4" : "h3";

  return (
    <div className={cn("flex flex-col gap-y-8")}>
      <Heading
        className={cn(
          "text-brand-milk font-display text-lg font-medium lg:text-xl",
          !mobile && "text-xl",
        )}
      >
        {item.title}
      </Heading>
      {item.paragraphs.map((paragraph, index) => (
        <p
          key={index}
          className={cn(
            "text-base leading-relaxed",
            mobile
              ? "text-brand-muted"
              : "text-brand-neutral text-lg xl:text-xl",
          )}
        >
          {paragraph.title && (
            <strong className="text-brand-milk mb-4 block font-medium">
              {paragraph.title}
            </strong>
          )}
          {paragraph.text}
        </p>
      ))}
    </div>
  );
}

function ApproachDesktop() {
  const lenis = useLenis();
  const navigationRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(approachDescription[0].id);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const desktop = window.matchMedia(desktopQuery);
    const articles = Array.from(
      content.querySelectorAll<HTMLElement>("[data-approach-section]"),
    );
    let frameId: number | null = null;

    const updateActiveSection = () => {
      frameId = null;
      if (!desktop.matches) return;

      const line = getScrollOffset(navigationRef.current) + 8;
      let activeIndex = 0;

      for (let index = 0; index < articles.length; index += 1) {
        if (articles[index].getBoundingClientRect().top > line) break;
        activeIndex = index;
      }

      setActiveId(approachDescription[activeIndex].id);
    };

    const scheduleUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    desktop.addEventListener("change", scheduleUpdate);
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(content);
    for (const article of articles) observer.observe(article);
    scheduleUpdate();

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      desktop.removeEventListener("change", scheduleUpdate);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(sectionId(id));
    if (!target) return;

    const offset = getScrollOffset(navigationRef.current);
    const top = Math.max(
      0,
      window.scrollY + target.getBoundingClientRect().top - offset,
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (lenis) {
      lenis.scrollTo(top, { immediate: reducedMotion });
    } else {
      window.scrollTo({ top, behavior: reducedMotion ? "instant" : "smooth" });
    }
  };

  return (
    <div className="hidden grid-cols-12 items-stretch gap-x-8 lg:grid xl:gap-x-16">
      <div className="col-span-6 min-w-0">
        <div
          ref={navigationRef}
          className="top-[clamp(1.5rem,10dvh,6rem)] flex flex-col gap-y-8 [@media(min-height:560px)]:sticky"
        >
          <SiteReveal>
            <h2 className="text-brand-milk max-w-md text-lg leading-tight font-semibold lg:text-2xl">
              {sectionTitle}
            </h2>
          </SiteReveal>
          <nav
            aria-label="Разделы о студии"
            className="flex flex-col items-start gap-y-3"
          >
            {approachDescription.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-controls={sectionId(item.id)}
                aria-current={activeId === item.id ? "location" : undefined}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "font-display focus-visible:outline-brand-milk w-fit cursor-pointer rounded-sm text-left text-xl leading-tight font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none",
                  "lg:text-2xl",
                  activeId === item.id
                    ? "text-brand-milk"
                    : "text-brand-muted hover:text-brand-milk",
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <div
        ref={contentRef}
        className={cn(
          "col-span-6 flex min-w-0 flex-col gap-y-20 lg:col-start-8",
        )}
      >
        {approachDescription.map((item, index) => (
          <article
            key={item.id}
            id={sectionId(item.id)}
            aria-label={item.label}
            data-approach-section
            className="min-h-[70dvh] last:min-h-[55dvh]"
          >
            <SiteReveal variant="fade" className="flex flex-col gap-y-6">
              <ApproachContent item={item} />
            </SiteReveal>
          </article>
        ))}
      </div>
    </div>
  );
}

function ApproachMobile() {
  return (
    <div className="flex flex-col gap-y-8 lg:hidden">
      <SiteReveal>
        <h2 className="font-display text-brand-milk text-2xl font-semibold">
          {sectionTitle}
        </h2>
      </SiteReveal>
      <Accordion className="border-none" multiple={false}>
        {approachDescription.map((item, index) => (
          <SiteReveal
            delayMs={50 * (index + 1)}
            key={item.id}
            className="border-brand-milk/15! not-last:border-b"
          >
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger
                className={cn(
                  "text-brand-milk px-0 py-4 text-lg font-medium",
                  "hover:text-brand-neutral duration-300 hover:no-underline",
                )}
              >
                {item.label}
              </AccordionTrigger>
              <AccordionContent className="pb-8">
                <ApproachContent item={item} mobile />
              </AccordionContent>
            </AccordionItem>
          </SiteReveal>
        ))}
      </Accordion>
    </div>
  );
}

export function ApproachSection() {
  return (
    <SiteSection aria-label={sectionTitle}>
      <SiteContainer className={cn("pb-24", "lg:pb-10")}>
        <ApproachDesktop />
        <ApproachMobile />
      </SiteContainer>
    </SiteSection>
  );
}

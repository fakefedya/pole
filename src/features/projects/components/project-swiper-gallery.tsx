"use client";

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  A11y,
  Autoplay,
  Keyboard,
  Mousewheel,
  Pagination,
  Parallax,
} from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper/types";
import "swiper/css";
import "swiper/css/pagination";

import type { PublicProjectCard } from "@/features/projects/server/public-queries";
import { cn } from "@/lib/utils";
import { ProjectHoverLink } from "./project-hover-link";

type Props = { projects: PublicProjectCard[] };

const SLIDE_SPEED = 800;
const AUTOPLAY_DELAY = 5000;

const paginationStyles: CSSProperties & Record<`--${string}`, string> = {
  "--swiper-pagination-color": "#fff",
  "--swiper-pagination-bullet-size": "8px",
  "--swiper-pagination-bullet-inactive-color": "#fff",
  "--swiper-pagination-bullet-inactive-opacity": "0.32",
  "--swiper-pagination-bullet-vertical-gap": "8px",
  "--swiper-pagination-right": "clamp(1.25rem, 2.4vw, 2.5rem)",
};
const formatNumber = (value: number) => String(value);

const ProjectSlide = memo(function ProjectSlide({
  project,
  index,
}: {
  project: PublicProjectCard;
  index: number;
}) {
  const details = [
    project.location,
    project.style,
    project.areaSqM ? `${project.areaSqM} м²` : null,
    project.year ? String(project.year) : null,
  ].filter((value): value is string => Boolean(value));

  return (
    <article
      aria-label={`Проект ${index + 1}: ${project.title}`}
      className="bg-brand-charcoal text-brand-milk relative isolate h-full w-full overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0"
        data-swiper-parallax-scale="1.1"
      >
        <Image
          src={project.coverUrl}
          alt={project.coverAlt}
          fill
          preload={index === 0}
          loading={index === 0 ? undefined : "lazy"}
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/55 via-black/35 to-black/65"
      />

      {/* Весь слайд кликабелен; подсказка «Посмотреть проект» сохранена. */}
      <ProjectHoverLink slug={project.slug} title={project.title} />

      <div
        data-swiper-parallax="-300"
        data-swiper-parallax-opacity="0"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 px-5 pt-5",
          "lg:px-7.5 lg:pt-7.5",
        )}
      >
        <h2
          className={cn(
            "font-display text-brand-milk max-w-[95%] text-4xl font-bold uppercase",
            "lg:text-7xl",
          )}
        >
          {project.title}
        </h2>
      </div>

      {details.length > 0 && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-10 top-1/2 z-10 mx-auto max-w-2/3 -translate-y-1/2 sm:inset-x-20",
            "lg:max-w-full",
          )}
          role="group"
          aria-label="Характеристики проекта"
        >
          <div
            data-swiper-parallax="-180"
            data-swiper-parallax-opacity="0"
            className="flex flex-wrap justify-center gap-1.5"
          >
            {details.map((detail, detailIndex) => (
              <span
                key={`${detail}-${detailIndex}`}
                className={cn(
                  "text-brand-milk border-brand-milk/5 bg-brand-milk/20 rounded-full border px-3 py-1 text-xs font-medium uppercase backdrop-blur-md",
                  "lg:text-sm",
                )}
              >
                {detail}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
});

export function ProjectSwiperGallery({ projects }: Props) {
  const lastIndexRef = useRef(0);
  const [visit, setVisit] = useState({ key: 0, initialIndex: 0 });

  const rememberIndex = useCallback((index: number) => {
    lastIndexRef.current = index;
  }, []);

  useLayoutEffect(() => {
    return () => {
      const initialIndex = lastIndexRef.current;
      setVisit((previous) => ({ key: previous.key + 1, initialIndex }));
    };
  }, []);

  return (
    <ProjectSwiperInstance
      key={visit.key}
      projects={projects}
      initialIndex={Math.max(
        0,
        Math.min(visit.initialIndex, projects.length - 1),
      )}
      onActiveIndexChange={rememberIndex}
    />
  );
}

type InstanceProps = Props & {
  initialIndex: number;
  onActiveIndexChange: (index: number) => void;
};

function ProjectSwiperInstance({
  projects,
  initialIndex,
  onActiveIndexChange,
}: InstanceProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const total = projects.length;

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;

    swiper.params.speed = reduceMotion ? 0 : SLIDE_SPEED;

    if (reduceMotion) {
      swiper.autoplay?.stop();
    } else if (total > 1 && !swiper.autoplay?.running) {
      swiper.autoplay?.start();
    }
  }, [reduceMotion, total]);

  if (total === 0) {
    return (
      <section className="bg-brand-black text-brand-milk fixed inset-0 flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-display text-5xl uppercase">Проекты</h1>
          <p className="text-brand-milk/70 mt-4">
            Опубликованных проектов пока нет.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Проекты STUDIO POLE"
      className="bg-brand-black fixed inset-0 isolate z-0 h-dvh w-full overflow-hidden"
      data-lenis-prevent
    >
      <h1 className="sr-only">Проекты STUDIO POLE</h1>

      <Swiper
        modules={[Pagination, Parallax, Autoplay, Mousewheel, Keyboard, A11y]}
        direction="vertical"
        slidesPerView={1}
        initialSlide={initialIndex}
        speed={reduceMotion ? 0 : SLIDE_SPEED}
        parallax={!reduceMotion}
        loop={total > 1}
        simulateTouch={false}
        allowTouchMove={total > 1}
        mousewheel={
          total > 1 ? { sensitivity: 1, releaseOnEdges: false } : false
        }
        keyboard={{
          enabled: total > 1,
          onlyInViewport: true,
          pageUpDown: true,
        }}
        pagination={
          total > 1
            ? {
                clickable: true,
                dynamicBullets: total > 9,
                dynamicMainBullets: 5,
              }
            : false
        }
        a11y={{
          containerMessage: "Галерея проектов STUDIO POLE",
          paginationBulletMessage: "Перейти к проекту {{index}}",
          slideLabelMessage: "Проект {{index}} из {{slidesLength}}",
        }}
        autoplay={
          total > 1
            ? {
                delay: AUTOPLAY_DELAY,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        observer
        observeParents
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          setActiveIndex(swiper.realIndex);
          onActiveIndexChange(swiper.realIndex);
          if (reduceMotion) swiper.autoplay?.stop();
        }}
        onSlideChange={(swiper) => {
          setActiveIndex(swiper.realIndex);
          onActiveIndexChange(swiper.realIndex);
        }}
        onDestroy={(swiper) => {
          if (swiperRef.current === swiper) swiperRef.current = null;
        }}
        style={paginationStyles}
        className={cn(
          "h-full w-full [&_.swiper-wrapper]:ease-[cubic-bezier(0.76,0,0.24,1)]",
          "[&_.swiper-pagination]:z-40",
          "[&_.swiper-pagination-bullet]:transition-[opacity,scale]",
          "[&_.swiper-pagination-bullet]:duration-300",
          "[&_.swiper-pagination-bullet-active]:scale-[1.15]",
          "[&_.swiper-pagination-bullet-active]:bg-white!",
          "[&_.swiper-pagination-bullet]:bg-black/50!",
          "[&_.swiper-pagination-bullet]:backdrop-blur-lg",
          "motion-reduce:[&_.swiper-pagination-bullet]:transition-none",
          "motion-reduce:**:data-swiper-parallax:transform-none!",
          "motion-reduce:**:data-swiper-parallax:opacity-100!",
          "motion-reduce:**:data-swiper-parallax-scale:transform-none!",
        )}
      >
        {projects.map((project, index) => (
          <SwiperSlide key={project.id} className="h-full!">
            <ProjectSlide project={project} index={index} />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="text-brand-milk pointer-events-none absolute inset-0 z-30">
        <div
          className={cn(
            "bg-brand-black/50 absolute top-1/2 left-5 flex -translate-y-1/2 items-center gap-x-1 rounded-sm px-3 py-1 text-xs font-medium tabular-nums backdrop-blur-lg",
            "lg:left-7.5",
          )}
        >
          <span aria-live="polite">{formatNumber(activeIndex + 1)}</span>
          <span>/</span>
          <span aria-hidden="true">{formatNumber(total)}</span>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Navigation, Pagination } from "swiper/modules";
import { useReducedMotion } from "motion/react";
import type { MaterialPreview } from "../server/queries";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { cn } from "@/lib/utils";
import styles from "./material-preview-gallery.module.css";

function PreviewImage({ image }: { image: MaterialPreview }) {
  return (
    <div className="relative aspect-2/3 w-full overflow-hidden rounded-xl bg-neutral-900 sm:aspect-video">
      <Image
        src={image.url}
        alt={image.alt}
        fill
        sizes="(max-width: 1023px) 100vw, 75vw"
        className="object-contain"
        draggable={false}
      />
    </div>
  );
}

export function MaterialPreviewGallery({
  images,
}: {
  images: MaterialPreview[];
}) {
  const reducedMotion = useReducedMotion();
  if (!images.length) return null;
  return (
    <section
      aria-labelledby="material-previews-title"
      className="flex min-w-0 flex-col gap-y-8"
    >
      <h2
        id="material-previews-title"
        className={cn(
          "font-display text-brand-milk text-xl leading-[1.2] font-semibold uppercase",
          "lg:text-3xl",
        )}
      >
        Загляните внутрь
      </h2>
      {images.length === 1 ? (
        <PreviewImage image={images[0]} />
      ) : (
        <Swiper
          modules={[A11y, Keyboard, Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{
            prevSlideMessage: "Предыдущее изображение",
            nextSlideMessage: "Следующее изображение",
            paginationBulletMessage: "Перейти к изображению {{index}}",
          }}
          slidesPerView={1}
          spaceBetween={12}
          speed={reducedMotion ? 0 : 350}
          touchStartPreventDefault={false}
          touchAngle={45}
          className={cn("w-full min-w-0 touch-pan-y", styles.swiper)}
        >
          {images.map((image) => (
            <SwiperSlide key={image.id}>
              <PreviewImage image={image} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
}

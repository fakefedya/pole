"use client";

import { useRef, useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { MobileLightingSwitcher } from "./mobile-lighting-switcher";
import { SiteReveal } from "@/components/layout/site-reveal";

export type HeroSceneId = "day" | "pendants" | "chandelier" | "stone";

export type HeroScene = {
  id: HeroSceneId;
  label: string;
  src: string;
};

export type HeroHotspot = {
  id: string;
  sceneId: HeroSceneId;
  label: string;
  x: number;
  y: number;
};

type HeroLightingProps = {
  scenes: readonly HeroScene[];
  hotspots: readonly HeroHotspot[];
  children: React.ReactNode;
};

const INITIAL_SCENE = "pendants";
const INITIAL_HOTSPOT = "pendant";

export function HeroLighting({
  scenes,
  hotspots,
  children,
}: HeroLightingProps) {
  const [selectedScene, setSelectedScene] =
    useState<HeroSceneId>(INITIAL_SCENE);
  const [visibleScene, setVisibleScene] = useState<HeroSceneId>(INITIAL_SCENE);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(
    INITIAL_HOTSPOT,
  );
  const [loadAlternates, setLoadAlternates] = useState(false);
  const [failedScene, setFailedScene] = useState<HeroSceneId | null>(null);

  const requestedScene = useRef<HeroSceneId>(INITIAL_SCENE);
  const loadedScenes = useRef(new Set<HeroSceneId>());

  const selectScene = (sceneId: HeroSceneId, hotspotId: string | null) => {
    requestedScene.current = sceneId;

    setSelectedScene(sceneId);
    setSelectedHotspot(hotspotId);
    setFailedScene(null);

    if (loadedScenes.current.has(sceneId)) {
      setVisibleScene(sceneId);
    }
  };

  const handleImageLoad = (sceneId: HeroSceneId) => {
    loadedScenes.current.add(sceneId);

    if (sceneId === INITIAL_SCENE) {
      setLoadAlternates(true);
    }

    if (requestedScene.current === sceneId) {
      setVisibleScene(sceneId);
    }
  };

  const handleImageError = (sceneId: HeroSceneId) => {
    if (requestedScene.current === sceneId) {
      setFailedScene(sceneId);
    }
  };

  const displayedLabel = scenes.find(
    (scene) => scene.id === visibleScene,
  )?.label;

  return (
    <section
      aria-label="Интерактивные сценарии освещения"
      className="bg-brand-charcoal relative isolate h-dvh w-full overflow-hidden"
    >
      {/* Общая координатная плоскость для кадров и точек */}
      <div
        className={cn(
          "pointer-events-none absolute",
          "top-1/2 left-1/2",
          "aspect-4/3 w-[max(100%,133.333dvh)]",
          "-translate-x-1/2 -translate-y-1/2",
        )}
      >
        {/* Кадры размещаются точно один поверх другого */}
        {scenes.map((scene, index) => {
          if (index !== 0 && !loadAlternates) {
            return null;
          }

          return (
            <Image
              key={scene.id}
              src={scene.src}
              alt=""
              fill
              preload={index === 0}
              loading={index === 0 ? undefined : "lazy"}
              sizes="(min-aspect-ratio: 4/3) 100vw, 133.333dvh"
              onLoad={() => handleImageLoad(scene.id)}
              onError={() => handleImageError(scene.id)}
              className={cn(
                "absolute inset-0 object-cover",
                "transition-opacity duration-700 ease-in-out",
                "motion-reduce:transition-none",
                scene.id === visibleScene ? "opacity-100" : "opacity-0",
              )}
            />
          );
        })}

        {/* Точки привязаны к исходному изображению */}
        <div className="pointer-events-auto absolute inset-0 hidden lg:block">
          {hotspots.map((hotspot, index) => {
            const isSelected = hotspot.id === selectedHotspot;

            return (
              <button
                key={hotspot.id}
                type="button"
                aria-label={hotspot.label}
                aria-pressed={isSelected}
                title={hotspot.label}
                onClick={() => selectScene(hotspot.sceneId, hotspot.id)}
                style={{
                  left: `${hotspot.x}%`,
                  top: `${hotspot.y}%`,
                }}
                className={cn(
                  "absolute z-10 grid size-11",
                  "-translate-x-1/2 -translate-y-1/2",
                  "cursor-pointer place-items-center rounded-full",
                  "focus-visible:outline-2",
                  "focus-visible:outline-offset-2",
                  "focus-visible:outline-brand-milk",
                )}
              >
                <SiteReveal delayMs={index * 150}>
                  <span
                    className={cn(
                      "relative isolate grid size-8 place-items-center rounded-full",
                      "border-brand-milk/80 border bg-black/25",
                      "backdrop-blur-sm transition-colors duration-300",
                      isSelected &&
                        "border-brand-terracota-accent bg-brand-terracota-accent/80",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-1",
                        "transition-opacity duration-200 motion-reduce:opacity-0",
                        isSelected ? "opacity-0" : "opacity-100",
                      )}
                    >
                      <span className="bg-brand-milk/60 block size-full animate-[ping_2s_ease-in-out_infinite] rounded-full motion-reduce:animate-none" />
                    </span>
                    <span
                      className={cn(
                        "relative z-10 size-1.5 rounded-full",
                        isSelected ? "bg-brand-milk" : "bg-white",
                      )}
                    />
                  </span>
                </SiteReveal>
              </button>
            );
          })}
        </div>
      </div>

      {/* Переключатель освещения для мобильных */}
      <div className="absolute inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-20 flex justify-center lg:hidden">
        <MobileLightingSwitcher
          scenes={scenes}
          selectedScene={selectedScene}
          onSelectScene={(sceneId) => {
            selectScene(
              sceneId,
              hotspots.find((hotspot) => hotspot.sceneId === sceneId)?.id ??
                null,
            );
          }}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        Текущий режим: {displayedLabel}
      </p>

      {failedScene && (
        <p
          role="alert"
          className={cn(
            "absolute right-4 bottom-44 left-4 z-20 lg:bottom-24",
            "text-center text-sm text-white",
          )}
        >
          Не удалось загрузить выбранный сценарий освещения.
        </p>
      )}
      {children}
    </section>
  );
}

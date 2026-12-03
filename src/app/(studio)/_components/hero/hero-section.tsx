import Image from "next/image";

import { HeroLighting } from "./hero-lighting";
import { hotspots, scenes } from "./hero-scenes";
import { cn } from "cn";
import { SiteReveal } from "@/components/layout/site-reveal";

export function HeroSection() {
  return (
    <HeroLighting scenes={scenes} hotspots={hotspots}>
      <h1 className="sr-only">STUDIO POLE — студия дизайна интерьеров</h1>
      <div
        className={cn(
          "absolute top-5 left-5 z-5 block",
          "lg:top-7.5 lg:left-7.5",
        )}
      >
        <SiteReveal>
          <Image
            src="/brand/logo-icon.png"
            alt="STUDIO POLE"
            width={64}
            height={64}
          />
        </SiteReveal>
      </div>
    </HeroLighting>
  );
}

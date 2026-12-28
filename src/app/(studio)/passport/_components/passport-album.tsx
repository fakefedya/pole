import Image from "next/image";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";

import { passportInformation } from "./passport-description";
import { PassportImageDialog } from "./passport-image-dialog";
import { cn } from "@/lib/utils";
import { Paintbrush, Wand } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

export function PassportAlbum() {
  const { album } = passportInformation;
  const previewUrl = getPublicImageUrl(album.preview.image.objectKey);

  return (
    <SiteSection aria-labelledby="passport-album-title">
      <SiteContainer className={cn("pb-24", "lg:pb-10")}>
        <div className="grid grid-cols-12 gap-x-4 gap-y-8">
          <SiteReveal
            className={cn("col-span-12 flex flex-col gap-y-4", "lg:col-span-6")}
          >
            <h2
              id="passport-album-title"
              className={cn(
                "font-display text-site-text text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              {album.title}
            </h2>
          </SiteReveal>
          <div
            className={cn(
              "col-span-12 flex flex-col gap-y-8",
              "lg:col-span-6 lg:col-start-8",
            )}
          >
            <SiteReveal delayMs={150}>
              <p className="text-site-muted text-lg leading-relaxed">
                {album.description}
              </p>
            </SiteReveal>
            <SiteReveal delayMs={200} className="flex flex-col gap-y-4">
              <figure
                className={cn(
                  "relative flex aspect-square w-full items-center overflow-hidden rounded-2xl bg-white",
                  "lg:aspect-3/2",
                )}
              >
                <PassportImageDialog
                  preview={album.preview}
                  imageUrl={previewUrl}
                >
                  <div className="absolute inset-0 flex size-full cursor-pointer flex-col items-center justify-center overflow-hidden">
                    <Image
                      src={previewUrl}
                      alt={album.preview.image.alt}
                      className="h-auto max-w-full object-contain"
                      fill
                    />
                  </div>
                </PassportImageDialog>
              </figure>
              <span className="text-site-subtle text-sm font-medium">
                {album.caption}
              </span>
            </SiteReveal>

            <ul className="flex flex-col gap-y-4">
              {album.points.map((point, index) => (
                <SiteReveal
                  key={point.title}
                  delayMs={50 * (index + 1)}
                  className={cn(
                    "border-site-border flex flex-col gap-y-2",
                    "not-last:border-b not-last:pb-8",
                  )}
                >
                  <li className="flex flex-col gap-y-4">
                    <strong className="text-site-text font-display text-lg font-medium">
                      {point.title}
                    </strong>
                    <p className={cn("text-site-muted")}>{point.description}</p>
                  </li>
                </SiteReveal>
              ))}
            </ul>

            <div className="flex flex-col gap-y-4">
              <SiteReveal delayMs={50 * (album.points.length + 1)}>
                <div
                  className={cn(
                    "bg-site-surface flex w-full items-center gap-5 rounded-lg p-1 py-3 pr-5",
                    "site-light:bg-[#e8e6e1]",
                  )}
                >
                  <Paintbrush
                    size={20}
                    className="text-site-text ml-4 shrink-0"
                  />
                  <div className="flex flex-col gap-y-2 text-sm">
                    <span className="text-site-subtle font-medium">
                      {album.lead}
                    </span>
                  </div>
                </div>
              </SiteReveal>
              <SiteReveal delayMs={50 * (album.points.length + 2)}>
                <div
                  className={cn(
                    "bg-site-surface flex w-full items-center gap-5 rounded-lg p-1 py-3 pr-5",
                    "site-light:bg-[#e8e6e1]",
                  )}
                >
                  <Wand size={20} className="text-site-text ml-4 shrink-0" />
                  <div className="flex flex-col gap-y-2 text-sm">
                    <span className="text-site-subtle font-medium">
                      {album.conclusion}
                    </span>
                  </div>
                </div>
              </SiteReveal>
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

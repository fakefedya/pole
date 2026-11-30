import Image from "next/image";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { getPublicImageUrl } from "@/lib/storage/public-image";

import { passportInformation } from "./passport-description";
import { PassportImageDialog } from "./passport-image-dialog";
import { cn } from "@/lib/utils";
import { Paintbrush, Wand } from "lucide-react";

export function PassportAlbum() {
  const { album } = passportInformation;
  const previewUrl = getPublicImageUrl(album.preview.image.objectKey);

  return (
    <SiteSection aria-labelledby="passport-album-title">
      <SiteContainer>
        <div className="flex flex-col gap-y-8">
          <div className={cn("flex w-full flex-col gap-y-4", "lg:max-w-2/3")}>
            <h2
              id="passport-album-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase",
                "lg:text-4xl",
              )}
            >
              {album.title}
            </h2>
            <p className="text-brand-neutral text-lg leading-relaxed">
              {album.description}
            </p>
          </div>

          <div className="grid grid-cols-12 gap-x-4 gap-y-8">
            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-8",
                "lg:col-span-6",
              )}
            >
              <figure
                className={cn(
                  "relative flex aspect-square w-full items-center overflow-hidden rounded-lg bg-white",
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
                <figcaption className="absolute bottom-4 left-1/2 h-fit w-fit -translate-x-1/2">
                  <span
                    className={cn(
                      "text-brand-milk border-brand-milk/5 bg-brand-terracota rounded-full border px-2 py-1 text-sm font-medium uppercase opacity-100 backdrop-blur-md",
                    )}
                  >
                    {" "}
                    {album.caption}
                  </span>
                </figcaption>
              </figure>
            </div>

            <div
              className={cn(
                "col-span-12 flex flex-col gap-y-8",
                "lg:col-span-6 lg:col-start-8",
              )}
            >
              <ul className="flex flex-col gap-y-8">
                {album.points.map((point) => (
                  <li key={point.title} className="flex flex-col gap-y-4">
                    <strong className="text-brand-milk font-display text-lg font-medium">
                      {point.title}
                    </strong>
                    <p className={cn("text-brand-neutral")}>
                      {point.description}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-y-4">
                <div
                  className={cn(
                    "flex w-full items-center gap-5 rounded-md bg-neutral-900 p-1 py-3 pr-5",
                  )}
                >
                  <Paintbrush
                    size={20}
                    className="text-brand-milk ml-4 shrink-0"
                  />
                  <div className="flex flex-col gap-y-2 text-sm">
                    <span className="text-brand-muted font-medium">
                      {album.lead}
                    </span>
                  </div>
                </div>
                <div
                  className={cn(
                    "flex w-full items-center gap-5 rounded-md bg-neutral-900 p-1 py-3 pr-5",
                  )}
                >
                  <Wand size={20} className="text-brand-milk ml-4 shrink-0" />
                  <div className="flex flex-col gap-y-2 text-sm">
                    <span className="text-brand-muted font-medium">
                      {album.conclusion}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

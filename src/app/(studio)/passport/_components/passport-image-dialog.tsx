"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import type { PassportPreview } from "./passport-description";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  preview: PassportPreview;
  imageUrl: string;
  children?: ReactNode;
};

export function PassportImageDialog({ preview, imageUrl, children }: Props) {
  const [open, setOpen] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    if (!open || !lenis) return;

    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      <DialogTrigger type="button" aria-label={preview.label}>
        {children ?? preview.label}
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        data-lenis-prevent=""
        className={cn("max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-5xl")}
      >
        <DialogHeader>
          <DialogTitle className="text-brand-charcoal font-display text-xl font-medium">
            {preview.title}
          </DialogTitle>
          <DialogDescription>{preview.description}</DialogDescription>
        </DialogHeader>
        <Image
          src={imageUrl}
          alt={preview.image.alt}
          width={preview.image.width}
          height={preview.image.height}
          className="h-auto max-w-full"
        />
        <DialogClose
          className={cn(
            "bg-brand-charcoal/10 absolute top-5 right-5 cursor-pointer rounded-full p-2",
            "hover:bg-brand-charcoal/20 transition-colors duration-300",
            "lg:top-7.5 lg:right-7.5 lg:p-4",
          )}
          type="button"
        >
          <X size={20} className="shrink-0" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

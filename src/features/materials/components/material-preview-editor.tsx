"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, CheckCircle2, ImagePlus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DashboardInputField } from "@/features/dashboard/components/dashboard-form-controls";
import { cn } from "@/lib/utils";
import { IMAGE_ACCEPT, IMAGE_UPLOAD_LIMIT } from "@/lib/storage/image-config";
import { MATERIAL_PREVIEW_ALT_LIMIT, MATERIAL_PREVIEW_LIMIT, isMaterialPreviewAlt } from "../lib/material-config";
import type { updateMaterialPreviewAction } from "../server/actions";
import type { AdminMaterial, MaterialPreview } from "../server/queries";
import { materialOutlineClass, materialPanelClass, materialPrimaryClass } from "./material-dashboard-styles";

type PreviewOperation = Parameters<typeof updateMaterialPreviewAction>[0]["operation"];
type PreviewMutation = (imageId: string, operation: PreviewOperation) => void;

function PreviewTile({ image, index, total, isCover, busy, onUpdate }: {
  image: MaterialPreview;
  index: number;
  total: number;
  isCover: boolean;
  busy: boolean;
  onUpdate: PreviewMutation;
}) {
  const [alt, setAlt] = useState(image.alt);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <article className={cn(
      "overflow-hidden rounded-lg border bg-dashboard-input p-3",
      isCover ? "border-brand-terracota ring-2 ring-brand-terracota/70" : "border-dashboard-border",
    )}>
      <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-dashboard-background">
        <Image src={image.url} alt={image.alt} fill sizes="(max-width: 700px) 100vw, 360px" className="object-contain" />
        {isCover && (
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-linear-to-b from-black/80 to-transparent p-3">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-terracota px-3 py-1.5 text-xs font-semibold text-brand-milk">
              <Star className="size-3.5 fill-current" aria-hidden="true" /> Обложка превью
            </span>
            <CheckCircle2 className="size-5 text-brand-milk" aria-label="Текущая обложка" />
          </div>
        )}
      </div>
      <form className="mt-3 space-y-3" onSubmit={(event) => {
        event.preventDefault();
        if (!busy && isMaterialPreviewAlt(alt.trim()) && alt.trim() !== image.alt) onUpdate(image.id, { kind: "alt", alt });
      }}>
        <DashboardInputField id={`preview-alt-${image.id}`} label="Описание изображения (alt)" value={alt}
          onChange={(event) => setAlt(event.target.value)} disabled={busy} maxLength={MATERIAL_PREVIEW_ALT_LIMIT} required />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" variant="outline" className={materialOutlineClass}
            disabled={busy || !isMaterialPreviewAlt(alt.trim()) || alt.trim() === image.alt}>Сохранить alt</Button>
          <Button type="button" size="sm" variant="outline" className={cn(materialOutlineClass, isCover && "border-brand-terracota text-brand-milk")}
            aria-pressed={isCover} disabled={busy || isCover} onClick={() => onUpdate(image.id, { kind: "cover" })}>
            <Star className={cn("size-4", isCover && "fill-current")} aria-hidden="true" />
            {isCover ? "Выбрана" : "Сделать обложкой"}
          </Button>
          <Button type="button" size="icon-sm" variant="outline" className={materialOutlineClass} aria-label="Переместить выше"
            disabled={busy || index === 0} onClick={() => onUpdate(image.id, { kind: "move", direction: -1 })}><ArrowUp className="size-4" /></Button>
          <Button type="button" size="icon-sm" variant="outline" className={materialOutlineClass} aria-label="Переместить ниже"
            disabled={busy || index >= total - 1} onClick={() => onUpdate(image.id, { kind: "move", direction: 1 })}><ArrowDown className="size-4" /></Button>
          <Button type="button" size="icon-sm" variant="destructive" className="rounded-md text-red-400" aria-label="Удалить превью"
            disabled={busy} onClick={() => setDeleteOpen(true)}><Trash2 className="size-4" /></Button>
        </div>
      </form>
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className={cn("dark", materialPanelClass)}>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить изображение?</AlertDialogTitle>
            <AlertDialogDescription>
              {isCover ? "Если в галерее останутся изображения, первое из них станет новой обложкой. Иначе галерея останется пустой."
                : "Изображение будет удалено из галереи и поставлено в очередь очистки S3."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={materialOutlineClass} disabled={busy}>Отмена</AlertDialogCancel>
            <AlertDialogAction variant="destructive" className="rounded-md text-red-400" disabled={busy} onClick={() => {
              setDeleteOpen(false);
              onUpdate(image.id, { kind: "remove" });
            }}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}

export function MaterialPreviewEditor({ material, busy, uploadStatus, onUpload, onUpdate }: {
  material: AdminMaterial;
  busy: boolean;
  uploadStatus: string;
  onUpload: (files: File[]) => void;
  onUpdate: PreviewMutation;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const selectedCover = material.images.find((image) => image.id === material.coverImageId);
  const remaining = MATERIAL_PREVIEW_LIMIT - material.images.length;

  const selectFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!busy && files.length) onUpload(files);
  };

  return (
    <section className={cn(materialPanelClass, "space-y-5 p-5")} aria-label="Галерея превью">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-brand-milk">Галерея превью · {material.images.length}/{MATERIAL_PREVIEW_LIMIT}</h2>
          <p className="mt-1 text-sm text-muted-foreground">JPG, PNG, WebP, AVIF · до {IMAGE_UPLOAD_LIMIT / 1024 / 1024} МБ на изображение</p>
        </div>
        <input ref={picker} type="file" accept={IMAGE_ACCEPT} multiple className="sr-only" aria-label="Выберите изображения"
          onChange={selectFiles} disabled={busy || remaining <= 0} />
        <Button type="button" className={materialPrimaryClass} disabled={busy || remaining <= 0} onClick={() => picker.current?.click()}>
          <ImagePlus className="size-4" aria-hidden="true" /> {uploadStatus ? "Загружаем…" : "Добавить изображения"}
        </Button>
      </div>
      <div className={cn("flex items-center gap-4 rounded-lg border p-3",
        selectedCover ? "border-brand-terracota/70 bg-brand-terracota/10" : "border-dashed border-dashboard-border")}>
        <div className="relative flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-md bg-dashboard-input">
          {selectedCover ? <Image src={selectedCover.url} alt={selectedCover.alt} fill sizes="112px" className="object-contain" />
            : <Star className="size-6 text-muted-foreground" aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-milk">
            {selectedCover && <CheckCircle2 className="size-4 text-brand-terracota-accent" aria-hidden="true" />}
            {selectedCover ? "Текущая обложка превью" : "Обложка не выбрана"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {selectedCover ? "Первый слайд публичной галереи, миниатюра в таблице и изображение для соцсетей."
              : "Первое загруженное изображение автоматически станет обложкой."}
          </p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Описание создаётся из имени файла и доступно для редактирования. Превью публичны, даже если материал скрыт. Не загружайте полный платный документ или персональные данные.</p>
      {uploadStatus && <p role="status" className="break-all text-sm text-brand-milk">{uploadStatus}</p>}
      {material.images.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {material.images.map((image, index) => <PreviewTile key={image.id} image={image} index={index} total={material.images.length}
            isCover={material.coverImageId === image.id} busy={busy} onUpdate={onUpdate} />)}
        </div>
      ) : <p className="rounded-lg border border-dashed border-dashboard-border p-8 text-center text-muted-foreground">Пока нет изображений. Выберите один или несколько файлов.</p>}
    </section>
  );
}

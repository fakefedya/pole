"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { DashboardInputField, DashboardTextareaField, DashboardSelectField, DashboardCheckboxField } from "@/features/dashboard/components/dashboard-form-controls";
import { cn } from "@/lib/utils";
import { dashboardMaterialEditPath, materialPath, MATERIAL_COVERS, materialFileNeedsDetach } from "../lib/material-config";
import { materialPriceInput, materialPricePattern, materialPriceToMinor } from "../lib/material-price";
import { saveMaterialAction } from "../server/actions";
import type { AdminMaterial } from "../server/queries";
import { materialOutlineClass, materialPanelClass, materialPrimaryClass } from "./material-dashboard-styles";
import { MaterialMediaManager } from "./material-media-manager";

const coverOptions = MATERIAL_COVERS.map((value, index) => ({ value, label: `Цвет ${index + 1}` }));

export function MaterialEditor({ material }: { material?: AdminMaterial }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [mediaBusy, setMediaBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [price, setPrice] = useState(materialPriceInput(material?.priceMinor));
  const [cover, setCover] = useState(material?.coverColor ?? MATERIAL_COVERS[0]);
  const [published, setPublished] = useState(material?.isPublished ?? false);
  const [available, setAvailable] = useState(material?.isAvailable ?? false);
  const busy = pending || mediaBusy;
  const nextPrice = materialPricePattern.test(price.trim()) ? materialPriceToMinor(price.trim()) : null;
  const detaches = Boolean(material && material.documentFileName && materialFileNeedsDetach(material.priceMinor, nextPrice));
  const needsFreeFile = nextPrice === 0 && (!material?.publicDocumentUrl || detaches);
  const availabilityBlocked = nextPrice === null || needsFreeFile;

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    if (detaches) {
      if (!window.confirm("Тип материала изменится. Прежний файл будет отвязан; ранее скачанные бесплатные копии останутся у пользователей. Продолжить?")) return;
      values.set("confirmFileChange", "on");
    }
    setError("");
    startTransition(async () => {
      try {
        const result = await saveMaterialAction(values);
        if (result.error) { setError(result.error); return; }
        toast.success("Материал сохранён");
        if (!material) router.replace(dashboardMaterialEditPath(String(values.get("slug"))));
        else router.refresh();
      } catch {
        setError("Не удалось сохранить материал.");
      }
    });
  };

  return (
    <main className="mx-auto w-full max-w-5xl space-y-7">
      <Link href="/dashboard/materials" className="text-muted-foreground flex w-fit items-center gap-2 text-sm hover:text-brand-milk"><ArrowLeft className="size-4" /> Все материалы</Link>
      <DashboardPageHeader title={material ? material.title : "Новый материал"} description={material ? "Редактирование карточки и файлов" : "Создание карточки материала"} action={material?.isPublished ? (
        <Link href={materialPath(material.slug)} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), materialOutlineClass)}><ExternalLink className="size-4" /> На сайте</Link>
      ) : undefined} />
      <Card className={materialPanelClass}>
        <CardHeader><CardTitle>Основная информация</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={save} onChange={() => setDirty(true)} className="space-y-5">
            <input type="hidden" name="revision" value={material?.revision ?? -1} />
            <input type="hidden" name="coverColor" value={cover} />
            <input type="hidden" name="isPublished" value={published ? "on" : ""} />
            <input type="hidden" name="isAvailable" value={available && !availabilityBlocked ? "on" : ""} />
            <fieldset disabled={busy} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <DashboardInputField id="material-title" name="title" label="Название" required maxLength={180} defaultValue={material?.title} />
                <DashboardInputField id="material-slug" name="slug" label="Адрес (slug)" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={material?.slug} readOnly={!!material} />
                <DashboardInputField id="material-type" name="type" label="Формат" required maxLength={100} defaultValue={material?.type} />
                <DashboardSelectField id="material-cover" label="Цвет обложки" value={cover} options={coverOptions} onValueChange={(value) => { setCover(value); setDirty(true); }} disabled={busy} />
                <DashboardInputField id="material-price" name="price" label="Цена, ₽" description="0 — бесплатно, пустое поле — скоро в продаже" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} />
                <DashboardInputField id="material-previous-price" name="previousPrice" label="Старая цена, ₽" inputMode="decimal" defaultValue={materialPriceInput(material?.previousPriceMinor)} />
                <DashboardInputField id="material-order" name="sortOrder" label="Порядок" type="number" min={0} max={10000} required defaultValue={material?.sortOrder ?? 0} />
              </div>
              <DashboardTextareaField id="material-description" name="description" label="Описание" rows={4} maxLength={6000} required defaultValue={material?.description} />
              <DashboardTextareaField id="material-contents" name="contents" label="Состав" description="Один пункт на строку" rows={5} maxLength={12000} required defaultValue={material?.contents.join("\n")} />
              <div className="grid gap-3 md:grid-cols-2">
                <DashboardCheckboxField id="material-published" label="Показывать на сайте" checked={published} onCheckedChange={(value) => { setPublished(value); setDirty(true); }} disabled={busy} />
                <DashboardCheckboxField id="material-available" label="Доступен для заказа или скачивания" checked={available && !availabilityBlocked} onCheckedChange={(value) => { setAvailable(value); setDirty(true); }} disabled={busy || availabilityBlocked} description={needsFreeFile ? "Сначала сохраните карточку и загрузите бесплатный файл." : nextPrice === null ? "Укажите цену материала." : undefined} />
              </div>
              {detaches && <p className="text-sm text-amber-400">При смене типа материала потребуется заново загрузить файл. Ранее опубликованные бесплатные копии нельзя отозвать у пользователей.</p>}
            </fieldset>
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={busy} className={materialPrimaryClass}>{pending ? "Сохраняем…" : "Сохранить"}</Button>
              {dirty && <span className="text-muted-foreground text-xs">Есть несохранённые изменения</span>}
            </div>
          </form>
        </CardContent>
      </Card>
      {material ? <MaterialMediaManager material={material} disabled={pending || dirty} onBusyChange={setMediaBusy} /> : <p className="text-muted-foreground text-sm">После создания карточки можно загрузить файл и изображения для сайта.</p>}
    </main>
  );
}

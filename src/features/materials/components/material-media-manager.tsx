"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardInputField } from "@/features/dashboard/components/dashboard-form-controls";
import { DOCUMENT_ACCEPT, getDocumentExtension } from "@/lib/storage/document-config";
import { isMaterialUploadFilename, materialDocumentBucket, MATERIAL_UPLOAD_LIMIT } from "../lib/material-config";
import { getNextMaterialUploadRevision, materialPreviewAltFromFilename, validateMaterialPreviewBatch, uploadMaterialPreviewBatch } from "../lib/material-gallery";
import { updateMaterialPreviewAction } from "../server/actions";
import type { AdminMaterial } from "../server/queries";
import { MaterialPreviewEditor } from "./material-preview-editor";
import { materialOutlineClass, materialPanelClass } from "./material-dashboard-styles";

const documentUploadStatus = "Загрузка документа…";

const uploadFile = async (slug: string, revision: number, file: File, kind: "document" | "preview", alt?: string) => {
  const response = await fetch("/api/dashboard/materials/upload", {
    method: "POST", credentials: "same-origin", cache: "no-store",
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Material-Slug": slug,
      "X-Material-Revision": String(revision),
      "X-Material-Upload-Kind": kind,
      "X-File-Name": encodeURIComponent(file.name),
      ...(alt ? { "X-Preview-Alt": encodeURIComponent(alt) } : {}),
    },
    body: file,
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "Ошибка загрузки файла.";
    throw new Error(error);
  }
  const next = getNextMaterialUploadRevision(revision, result);
  if (next === null) throw new Error("Сервер не подтвердил новую ревизию. Проверьте галерею перед повторной загрузкой.");
  return next;
};

export function MaterialMediaManager({ material, disabled, onBusyChange }: {
  material: AdminMaterial; disabled: boolean; onBusyChange: (busy: boolean) => void;
}) {
  const router = useRouter();
  const lock = useRef(false);
  const [pending, startTransition] = useTransition();
  const [working, setWorking] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [error, setError] = useState("");
  const busy = pending || working || disabled;
  const bucket = materialDocumentBucket(material.priceMinor);

  const reportError = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const run = (task: () => Promise<void>, success: string) => {
    if (busy || lock.current) return;
    lock.current = true;
    setError("");
    setWorking(true);
    onBusyChange(true);
    startTransition(async () => {
      try {
        await task();
        toast.success(success);
      } catch (error) {
        reportError(error instanceof Error ? error.message : "Ошибка запроса. Повторите позже.");
      } finally {
        // При частичном или неопределённом результате заново читаем актуальную галерею.
        router.refresh();
        lock.current = false;
        setWorking(false);
        setUploadStatus("");
        onBusyChange(false);
      }
    });
  };

  const uploadDocument = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const file = new FormData(event.currentTarget).get("file");
    if (!(file instanceof File) || !file.size || file.size > MATERIAL_UPLOAD_LIMIT ||
        !isMaterialUploadFilename(file.name) || !getDocumentExtension(file.name)) {
      reportError("Выберите файл допустимого формата и размера."); return;
    }
    run(async () => {
      setUploadStatus(documentUploadStatus);
      await uploadFile(material.slug, material.revision, file, "document");
    }, "Файл сохранён");
  };

  const uploadPreviews = (files: File[]) => {
    if (busy || lock.current || !files.length) return;
    const invalid = validateMaterialPreviewBatch(files, material.images.length);
    if (invalid) { reportError(invalid); return; }
    run(async () => {
      await uploadMaterialPreviewBatch(files, material.revision, (file, revision, index) => {
        setUploadStatus(`Загрузка ${index + 1} из ${files.length}: ${file.name}`);
        return uploadFile(material.slug, revision, file, "preview", materialPreviewAltFromFilename(file.name, material.title));
      });
    }, `Добавлено изображений: ${files.length}`);
  };

  const updatePreview = (imageId: string, operation: Parameters<typeof updateMaterialPreviewAction>[0]["operation"]) => {
    run(async () => {
      const result = await updateMaterialPreviewAction({ slug: material.slug, revision: material.revision, imageId, operation });
      if (result.error) throw new Error(result.error);
    }, operation.kind === "cover" ? "Обложка обновлена" : "Галерея обновлена");
  };

  return (
    <div className="space-y-5">
      {disabled && <p className="text-muted-foreground text-sm">Сохраните изменения карточки, чтобы управлять файлами.</p>}
      <Card className={materialPanelClass}>
        <CardHeader><CardTitle>Файл материала</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{bucket === "public" ? "Публичное хранилище · свободное скачивание" : bucket === "private" ? "Приватное хранилище · выдача после подтверждённой оплаты в будущей интеграции" : "Укажите цену, чтобы выбрать хранилище."}</p>
          <p className="text-sm break-all text-brand-milk">{material.documentFileName ?? "Файл не загружен"}{material.documentFileBytes != null && ` · ${(material.documentFileBytes / 1024 / 1024).toFixed(2)} МБ`}</p>
          {material.publicDocumentUrl && <a className="text-sm text-brand-milk underline underline-offset-4" href={material.publicDocumentUrl} target="_blank" rel="noopener noreferrer">Проверить скачивание</a>}
          {bucket === "public" && !material.isAvailable && material.publicDocumentUrl && <p className="text-sm text-amber-400">Файл загружен. Включите доступность в карточке, чтобы появилась кнопка скачивания.</p>}
          {bucket && <form onSubmit={uploadDocument} className="space-y-3">
            <DashboardInputField id="material-file" label="Документ" name="file" type="file" accept={DOCUMENT_ACCEPT} required disabled={busy} description={`${DOCUMENT_ACCEPT.replaceAll(",", ", ")} — до ${MATERIAL_UPLOAD_LIMIT / 1024 / 1024} МБ. Несколько файлов можно объединить в ZIP.`} />
            <Button type="submit" variant="outline" className={materialOutlineClass} disabled={busy}>{working && uploadStatus === documentUploadStatus ? "Загрузка…" : material.documentFileName ? "Заменить файл" : "Загрузить файл"}</Button>
          </form>}
        </CardContent>
      </Card>
      <MaterialPreviewEditor material={material} busy={busy} uploadStatus={uploadStatus === documentUploadStatus ? "" : uploadStatus}
        onUpload={uploadPreviews} onUpdate={updatePreview} />
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

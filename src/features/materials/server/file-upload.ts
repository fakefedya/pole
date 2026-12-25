import "server-only";
import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/db/prisma";
import { s3, mediaBuckets } from "@/lib/storage/s3";
import { DOCUMENT_TYPES, getDocumentExtension } from "@/lib/storage/document-config";
import { validDocumentSignature } from "../lib/document-signature";
import { materialDocumentBucket, isManagedMaterialDocument, materialStoragePrefix, MATERIAL_PREVIEW_LIMIT } from "../lib/material-config";
import { processUploadImage } from "@/lib/storage/image-processing";
import { deleteQueuedStorageObject } from "@/lib/storage/deletion-jobs";

let uploading = false;
export const acquireMaterialUpload = () => {
  if (uploading) return null;
  uploading = true;
  return () => { uploading = false; };
};

export const readMaterialFile = async (request: Request, length: number, limit: number) => {
  if (!request.body || !Number.isSafeInteger(length) || length < 1 || length > limit) throw new Error("INVALID_SIZE");
  const buffer = Buffer.alloc(length);
  const reader = request.body.getReader();
  let offset = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("UPLOAD_TIMEOUT")), 120_000);
    });
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), deadline]);
      if (done) break;
      if (offset + value.byteLength > length) throw new Error("INVALID_SIZE");
      buffer.set(value, offset);
      offset += value.byteLength;
    }
    if (offset !== length) throw new Error("INVALID_SIZE");
    return buffer;
  } finally {
    clearTimeout(timer);
    void reader.cancel().catch(() => {});
  }
};

const conflict = "Материал уже изменён. Обновите страницу и повторите загрузку.";

const queueFailedUpload = async (bucket: string, objectKey: string) => {
  try {
    await prisma.storageDeletionJob.createMany({ data: [{ bucket, objectKey }], skipDuplicates: true });
    await deleteQueuedStorageObject(bucket, objectKey);
  } catch {
    // При недоступной БД объект остаётся непривязанным; ключ записываем для ручной очистки.
    console.error("Не удалось поставить объект в очередь очистки", bucket, objectKey);
  }
};

const put = async (bucket: string, key: string, body: Buffer, contentType: string, documentName?: string) => {
  await s3.send(new PutObjectCommand({
    Bucket: bucket, Key: key, Body: body, ContentType: contentType, ContentLength: body.byteLength,
    CacheControl: documentName ? (bucket === mediaBuckets.public ? "no-store" : "private, no-store") : "public, max-age=31536000, immutable",
    ...(documentName ? { ContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(documentName).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}` } : {}),
  }), { abortSignal: AbortSignal.timeout(120_000) });
};

export const attachMaterialFile = async (slug: string, revision: number, name: string, bytes: Buffer) => {
  if (mediaBuckets.private === mediaBuckets.public) throw new Error("Приватный бакет совпадает с публичным");
  const current = await prisma.material.findFirst({
    where: { slug, revision }, select: { priceMinor: true, publicDocumentKey: true },
  });
  if (!current) return conflict;
  const target = materialDocumentBucket(current.priceMinor);
  if (!target) return "Сначала укажите цену материала.";
  const ext = getDocumentExtension(name);
  if (!ext || !validDocumentSignature(bytes, ext)) return "Некорректный формат файла.";
  const bucket = mediaBuckets[target];
  const key = `${materialStoragePrefix(slug)}documents/${randomUUID()}.${ext}`;
  let retiredKey: string | null = null;
  try {
    await put(bucket, key, bytes, DOCUMENT_TYPES[ext], name);
    await prisma.$transaction(async (tx) => {
      const updated = await tx.material.updateMany({
        where: { slug, revision },
        data: {
          publicDocumentKey: target === "public" ? key : null,
          privateObjectKey: target === "private" ? key : null,
          documentFileName: name, documentFileBytes: bytes.byteLength, revision: { increment: 1 },
        },
      });
      if (!updated.count) throw new Error(conflict);
      if (current.publicDocumentKey && isManagedMaterialDocument(slug, current.publicDocumentKey)) {
        retiredKey = current.publicDocumentKey;
        await tx.storageDeletionJob.createMany({ data: [{ bucket: mediaBuckets.public, objectKey: retiredKey }], skipDuplicates: true });
      }
    });
  } catch (error) {
    await queueFailedUpload(bucket, key);
    if (error instanceof Error && error.message === conflict) return conflict;
    throw error;
  }
  if (retiredKey) await deleteQueuedStorageObject(mediaBuckets.public, retiredKey);
  // Прежние приватные версии сохраняем для будущих заказов.
  return null;
};

export const attachMaterialPreview = async (slug: string, revision: number, alt: string, input: Buffer) => {
  if (mediaBuckets.private === mediaBuckets.public) throw new Error("Приватный бакет совпадает с публичным");
  const processed = await processUploadImage(input).catch(() => null);
  if (!processed) return "Некорректное изображение. Допустимы JPG, PNG, WebP и AVIF, от 100 × 100 пикселей.";
  if (processed.data.byteLength > 8 * 1024 * 1024) return "Изображение слишком большое после обработки.";
  const key = `${materialStoragePrefix(slug)}previews/${randomUUID()}.webp`;
  const bucket = mediaBuckets.public;
  try {
    await put(bucket, key, processed.data, "image/webp");
    await prisma.$transaction(async (tx) => {
      const updated = await tx.material.updateMany({
        where: { slug, revision }, data: { revision: { increment: 1 } },
      });
      if (!updated.count) throw new Error(conflict);
      const tail = await tx.materialImage.aggregate({
        where: { materialSlug: slug }, _count: { _all: true }, _max: { sortOrder: true },
      });
      if (tail._count._all >= MATERIAL_PREVIEW_LIMIT) throw new Error("LIMIT");
      const image = await tx.materialImage.create({ data: {
        materialSlug: slug, objectKey: key, alt, width: processed.info.width, height: processed.info.height,
        sortOrder: (tail._max.sortOrder ?? -1) + 1,
      }, select: { id: true } });
      // Ревизия уже увеличена внутри этой транзакции.
      await tx.material.updateMany({
        where: { slug, coverImageId: null }, data: { coverImageId: image.id },
      });
    });
  } catch (error) {
    await queueFailedUpload(bucket, key);
    if (error instanceof Error && error.message === conflict) return conflict;
    if (error instanceof Error && error.message === "LIMIT") return `Максимум ${MATERIAL_PREVIEW_LIMIT} превью.`;
    throw error;
  }
  return null;
};

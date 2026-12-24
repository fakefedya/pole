import { env } from "@/env";
import { prisma } from "@/lib/db/prisma";
import { PERMISSION } from "@/lib/auth/authorization";
import { assertMutationPermission } from "@/features/auth/server/access";
import { getDocumentExtension } from "@/lib/storage/document-config";
import { IMAGE_UPLOAD_LIMIT } from "@/lib/storage/image-config";
import { isMaterialSlug, MATERIAL_UPLOAD_LIMIT, MATERIAL_PREVIEW_LIMIT, isMaterialPreviewAlt, isMaterialUploadFilename } from "@/features/materials/lib/material-config";
import { acquireMaterialUpload, attachMaterialFile, attachMaterialPreview, readMaterialFile } from "@/features/materials/server/file-upload";
import { invalidateMaterial } from "@/features/materials/server/invalidation";

const reply = (status: number, error?: string, revision?: number) =>
  Response.json({ error: error ?? null, ...(revision !== undefined ? { revision } : {}) }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(env.BETTER_AUTH_URL).origin ||
      (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin")) {
    return reply(403, "Недопустимый источник запроса.");
  }
  try {
    await assertMutationPermission(PERMISSION.MATERIALS_MANAGE);
  } catch {
    return reply(403, "Недостаточно прав.");
  }
  const slug = request.headers.get("x-material-slug") ?? "";
  const rawRevision = request.headers.get("x-material-revision") ?? "";
  const revision = Number(rawRevision);
  const kind = request.headers.get("x-material-upload-kind") ?? "document";
  let name: string;
  let alt: string;
  try {
    name = decodeURIComponent(request.headers.get("x-file-name") ?? "").trim();
    alt = decodeURIComponent(request.headers.get("x-preview-alt") ?? "").trim();
  } catch {
    return reply(400, "Недопустимое имя файла или описание.");
  }
  if (!isMaterialSlug(slug) || !/^\d{1,10}$/.test(rawRevision) || !Number.isInteger(revision) ||
      revision >= 2147483647 || !isMaterialUploadFilename(name) ||
      (kind !== "document" && kind !== "preview") || request.headers.get("content-type") !== "application/octet-stream") {
    return reply(400, "Недопустимые параметры загрузки.");
  }
  if (kind === "document" && !getDocumentExtension(name)) return reply(415, "Недопустимый формат файла.");
  if (kind === "preview" && !isMaterialPreviewAlt(alt)) {
    return reply(400, "Укажите текстовое описание превью.");
  }
  const limit = kind === "preview" ? IMAGE_UPLOAD_LIMIT : MATERIAL_UPLOAD_LIMIT;
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 1 || length > limit) return reply(413, "Недопустимый размер файла.");
  const release = acquireMaterialUpload();
  if (!release) return reply(429, "Дождитесь завершения предыдущей загрузки.");
  try {
    const material = await prisma.material.findFirst({
      where: { slug, revision }, select: { priceMinor: true, _count: { select: { images: true } } },
    });
    if (!material) return reply(409, "Материал не найден или уже изменён.");
    if (kind === "document" && material.priceMinor === null) return reply(422, "Сначала укажите цену материала.");
    if (kind === "preview" && material._count.images >= MATERIAL_PREVIEW_LIMIT) return reply(409, `Максимум ${MATERIAL_PREVIEW_LIMIT} превью.`);
    const bytes = await readMaterialFile(request, length, limit).catch(() => null);
    if (!bytes) return reply(400, "Не удалось прочитать файл.");
    const error = kind === "preview"
      ? await attachMaterialPreview(slug, revision, alt, bytes)
      : await attachMaterialFile(slug, revision, name, bytes);
    if (error) return reply(422, error);
    invalidateMaterial(slug, true);
    return reply(200, undefined, revision + 1);
  } catch {
    return reply(503, "Не удалось сохранить файл. Повторите позже.");
  } finally {
    release();
  }
}

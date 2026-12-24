"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { assertMutationPermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { mediaBuckets } from "@/lib/storage/s3";
import { deleteQueuedStorageObject } from "@/lib/storage/deletion-jobs";
import {
  isMaterialSlug,
  isManagedMaterialDocument,
  MATERIAL_COVERS,
  materialFileNeedsDetach,
  isMaterialPreviewAlt,
} from "../lib/material-config";
import {
  materialPricePattern,
  materialPriceToMinor,
} from "../lib/material-price";
import { invalidateMaterial } from "./invalidation";

const money = z
  .string()
  .trim()
  .regex(materialPricePattern)
  .transform(materialPriceToMinor);
const optionalMoney = z.union([z.literal("").transform(() => null), money]);
const fields = z.object({
  slug: z.string().refine(isMaterialSlug),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(6000),
  type: z.string().trim().min(1).max(100),
  contents: z
    .string()
    .max(12000)
    .transform((value) =>
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .refine(
      (value) =>
        value.length > 0 &&
        value.length <= 60 &&
        value.every((line) => line.length <= 500),
    ),
  coverColor: z.enum(MATERIAL_COVERS),
  priceMinor: optionalMoney,
  previousPriceMinor: optionalMoney,
  sortOrder: z
    .string()
    .regex(/^\d{1,5}$/)
    .transform(Number)
    .pipe(z.number().int().min(0).max(10000)),
  isPublished: z.boolean(),
  isAvailable: z.boolean(),
  revision: z
    .string()
    .regex(/^(?:-1|\d{1,10})$/)
    .transform(Number)
    .pipe(z.number().int().min(-1).max(2147483646)),
});

const canManage = async () => {
  try {
    await assertMutationPermission(PERMISSION.MATERIALS_MANAGE);
    return true;
  } catch {
    return false;
  }
};
const conflict = "Материал уже изменён. Обновите страницу и повторите.";
const errorResult = (error: string) => ({ error });
type MutationResult = { error?: string; saved?: boolean };

export async function saveMaterialAction(
  form: FormData,
): Promise<MutationResult> {
  if (!(await canManage())) return errorResult("Недостаточно прав.");
  const parsed = fields.safeParse({
    slug: form.get("slug"),
    title: form.get("title"),
    description: form.get("description"),
    type: form.get("type"),
    contents: form.get("contents"),
    coverColor: form.get("coverColor"),
    priceMinor: form.get("price"),
    previousPriceMinor: form.get("previousPrice"),
    sortOrder: form.get("sortOrder"),
    isPublished: form.get("isPublished") === "on",
    isAvailable: form.get("isAvailable") === "on",
    revision: form.get("revision"),
  });
  if (!parsed.success)
    return errorResult("Проверьте адрес, текст, цены и порядок.");
  const { revision, slug, ...data } = parsed.data;
  if (data.isAvailable && data.priceMinor === null)
    return errorResult("Укажите цену для доступного материала.");
  if (
    data.previousPriceMinor !== null &&
    (data.priceMinor === null || data.previousPriceMinor <= data.priceMinor)
  ) {
    return errorResult("Прежняя цена должна быть выше текущей.");
  }
  let retiredKey: string | null = null;
  try {
    const result = await prisma.$transaction(async (tx) => {
      if (revision === -1) {
        if (data.isAvailable && data.priceMinor === 0)
          return errorResult(
            "Сначала создайте материал и загрузите бесплатный файл.",
          );
        await tx.material.create({ data: { slug, ...data } });
        return { saved: true };
      }
      const current = await tx.material.findUnique({
        where: { slug },
        select: {
          revision: true,
          priceMinor: true,
          publicDocumentKey: true,
          privateObjectKey: true,
        },
      });
      if (!current || current.revision !== revision)
        return errorResult(conflict);
      const detach = materialFileNeedsDetach(
        current.priceMinor,
        data.priceMinor,
      );
      if (
        detach &&
        (current.publicDocumentKey || current.privateObjectKey) &&
        form.get("confirmFileChange") !== "on"
      ) {
        return errorResult(
          "Подтвердите смену типа материала: прежний файл будет отвязан. Загрузите новый файл после сохранения.",
        );
      }
      if (
        data.isAvailable &&
        data.priceMinor === 0 &&
        (detach || !current.publicDocumentKey)
      ) {
        return errorResult(
          "Сначала отключите доступность, сохраните цену 0 и загрузите бесплатный файл.",
        );
      }
      const updated = await tx.material.updateMany({
        where: { slug, revision },
        data: {
          ...data,
          ...(detach
            ? {
                publicDocumentKey: null,
                privateObjectKey: null,
                documentFileName: null,
                documentFileBytes: null,
              }
            : {}),
          revision: { increment: 1 },
        },
      });
      if (!updated.count) return errorResult(conflict);
      if (
        detach &&
        current.publicDocumentKey &&
        isManagedMaterialDocument(slug, current.publicDocumentKey)
      ) {
        retiredKey = current.publicDocumentKey;
        await tx.storageDeletionJob.createMany({
          data: [{ bucket: mediaBuckets.public, objectKey: retiredKey }],
          skipDuplicates: true,
        });
      }
      return { saved: true };
    });
    if ("error" in result) return result;
  } catch {
    return errorResult(
      "Не удалось сохранить материал. Проверьте уникальность адреса и доступность базы данных.",
    );
  }
  invalidateMaterial(slug);
  if (retiredKey)
    await deleteQueuedStorageObject(mediaBuckets.public, retiredKey);
  return { saved: true };
}

const previewOperation = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("remove") }),
  z.object({ kind: z.literal("cover") }),
  z.object({
    kind: z.literal("move"),
    direction: z.union([z.literal(-1), z.literal(1)]),
  }),
  z.object({
    kind: z.literal("alt"),
    alt: z.string().trim().refine(isMaterialPreviewAlt),
  }),
]);
const previewMutation = z.object({
  slug: z.string().refine(isMaterialSlug),
  revision: z.number().int().min(0).max(2147483646),
  imageId: z.string().min(1).max(128),
  operation: previewOperation,
});

export async function updateMaterialPreviewAction(
  input: z.input<typeof previewMutation>,
): Promise<MutationResult> {
  if (!(await canManage())) return errorResult("Недостаточно прав.");
  const parsed = previewMutation.safeParse(input);
  if (!parsed.success)
    return errorResult("Некорректные параметры изображения.");
  const { slug, revision, imageId, operation } = parsed.data;
  let retiredKey: string | null = null;
  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.material.updateMany({
        where: { slug, revision },
        data: { revision: { increment: 1 } },
      });
      if (!updated.count) throw new Error(conflict);
      const images = await tx.materialImage.findMany({
        where: { materialSlug: slug },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });
      const index = images.findIndex((image) => image.id === imageId);
      const image = images[index];
      if (!image) throw new Error(conflict);
      if (operation.kind === "cover") {
        await tx.material.update({ where: { slug }, data: { coverImageId: image.id } });
      } else if (operation.kind === "alt") {
        await tx.materialImage.update({
          where: { id: image.id },
          data: { alt: operation.alt },
        });
      } else {
        if (operation.kind === "remove") {
          const current = await tx.material.findUniqueOrThrow({ where: { slug }, select: { coverImageId: true } });
          const remaining = images.filter((entry) => entry.id !== image.id);
          if (!current.coverImageId || current.coverImageId === image.id) {
            await tx.material.update({ where: { slug }, data: { coverImageId: remaining[0]?.id ?? null } });
          }
          await tx.materialImage.delete({ where: { id: image.id } });
          retiredKey = image.objectKey;
          await tx.storageDeletionJob.createMany({
            data: [{ bucket: mediaBuckets.public, objectKey: image.objectKey }],
            skipDuplicates: true,
          });
          images.splice(index, 1);
        } else {
          const next = index + operation.direction;
          if (!images[next]) throw new Error(conflict);
          [images[index], images[next]] = [images[next], images[index]];
        }
        for (const [sortOrder, entry] of images.entries()) {
          if (entry.sortOrder !== sortOrder)
            await tx.materialImage.update({
              where: { id: entry.id },
              data: { sortOrder },
            });
        }
      }
    });
  } catch (error) {
    return errorResult(
      error instanceof Error && error.message === conflict
        ? conflict
        : "Не удалось изменить превью.",
    );
  }
  invalidateMaterial(slug);
  if (retiredKey)
    await deleteQueuedStorageObject(mediaBuckets.public, retiredKey);
  return { saved: true };
}

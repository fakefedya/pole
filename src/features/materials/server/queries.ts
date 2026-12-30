import "server-only";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getPublicImageUrl } from "@/lib/storage/public-image";
import { getPublicDocumentUrl } from "@/lib/storage/public-document";
import { isMaterialSlug, MATERIALS_CACHE_TAG } from "../lib/material-config";
import { getMaterialPreviewCover, materialPreviewsCoverFirst } from "../lib/material-gallery";

const publicSelect = {
  slug: true, title: true, description: true, type: true,
  coverColor: true, priceMinor: true, previousPriceMinor: true,
  isAvailable: true, publicDocumentKey: true, privateObjectKey: true, documentFileName: true,
} as const;
const imagesSelect = {
  orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  select: { id: true, objectKey: true, alt: true, width: true, height: true },
};
const toPreview = ({ objectKey, ...image }: { objectKey: string; id: string; alt: string; width: number; height: number }) =>
  ({ ...image, url: getPublicImageUrl(objectKey) });
export type MaterialPreview = ReturnType<typeof toPreview>;

const listCached = async () => {
  "use cache";
  cacheTag(MATERIALS_CACHE_TAG);
  cacheLife("hours");
  const rows = await prisma.material.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    select: publicSelect,
  });
  return rows.map(({ privateObjectKey, documentFileName, ...material }) => ({ ...material, hasPrivateFile: Boolean(privateObjectKey && documentFileName) }));
};

export const listPublishedMaterials = async () => {
  await connection();
  return listCached();
};

export const getPublishedMaterial = async (slug: string) => {
  "use cache";
  cacheTag(MATERIALS_CACHE_TAG);
  cacheLife("hours");
  if (!isMaterialSlug(slug)) return null;
  const material = await prisma.material.findFirst({
    where: { slug, isPublished: true },
    select: { ...publicSelect, contents: true, coverImageId: true, images: imagesSelect },
  });
  if (!material) return null;
  const { coverImageId, images, privateObjectKey, documentFileName, ...data } = material;
  return { ...data, hasPrivateFile: Boolean(privateObjectKey && documentFileName), images: materialPreviewsCoverFirst(images, coverImageId).map(toPreview) };
};

export type PublicMaterial = Awaited<ReturnType<typeof listPublishedMaterials>>[number];

export const listAdminMaterials = async () => {
  const materials = await prisma.material.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    select: { slug: true, title: true, type: true, priceMinor: true, isPublished: true, isAvailable: true,
      documentFileName: true, sortOrder: true, updatedAt: true,
      coverImage: { select: { objectKey: true, materialSlug: true } },
      images: { ...imagesSelect, take: 1 }, _count: { select: { images: true } } },
  });
  return materials.map(({ images, coverImage, _count, updatedAt, ...material }) => ({
    ...material, id: material.slug, imageCount: _count.images,
    coverUrl: coverImage?.materialSlug === material.slug
      ? getPublicImageUrl(coverImage.objectKey)
      : images[0] ? getPublicImageUrl(images[0].objectKey) : null,
    updatedAt: updatedAt.toISOString(),
  }));
};
export type AdminMaterialRow = Awaited<ReturnType<typeof listAdminMaterials>>[number];

export const getAdminMaterial = async (slug: string) => {
  if (!isMaterialSlug(slug)) return null;
  const material = await prisma.material.findUnique({
    where: { slug }, omit: { privateObjectKey: true }, include: { images: imagesSelect },
  });
  if (!material) return null;
  const { publicDocumentKey, coverImageId, images, ...data } = material;
  return { ...data, coverImageId: getMaterialPreviewCover(images, coverImageId)?.id ?? null,
    publicDocumentUrl: publicDocumentKey ? getPublicDocumentUrl(publicDocumentKey) : null,
    images: images.map(toPreview) };
};
export type AdminMaterial = NonNullable<Awaited<ReturnType<typeof getAdminMaterial>>>;

export const listMaterialSitemapEntries = async () => {
  await connection();
  return listSitemapCached();
};

const listSitemapCached = async () => {
  "use cache";
  cacheTag(MATERIALS_CACHE_TAG);
  cacheLife("hours");
  return prisma.material.findMany({
    where: { isPublished: true },
    orderBy: { slug: "asc" },
    select: { slug: true, updatedAt: true },
  });
};

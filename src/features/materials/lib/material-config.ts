export const MATERIAL_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isMaterialSlug = (slug: string) => slug.length <= 120 && slug.match(MATERIAL_SLUG)?.[0] === slug;
export const MATERIAL_PATH_PREFIX = "/materials/";
export const materialPath = (slug: string) => `${MATERIAL_PATH_PREFIX}${slug}` as const;

export const MATERIAL_COVERS = [
  "bg-brand-materials-1", "bg-brand-materials-2", "bg-brand-materials-3",
  "bg-brand-materials-4", "bg-brand-materials-5",
] as const;
export const isMaterialUploadFilename = (name: string) => {
  const value = name.trim();
  return value.length > 0 && value.length <= 200 && !/[\x00-\x1f\x7f/\\]/.test(value);
};
export const MATERIAL_UPLOAD_LIMIT = 64 * 1024 * 1024;
export const MATERIALS_CACHE_TAG = "published-materials";

export const MATERIAL_PREVIEW_LIMIT = 12;
export const MATERIAL_PREVIEW_ALT_LIMIT = 240;
export const isMaterialPreviewAlt = (alt: string) => alt.trim().length > 0 && alt.length <= MATERIAL_PREVIEW_ALT_LIMIT && !/[\x00-\x1f\x7f]/.test(alt);
export const dashboardMaterialEditPath = (slug: string) => `/dashboard/materials/${slug}/edit` as const;
export const materialDocumentBucket = (priceMinor: number | null) =>
  priceMinor === null ? null : priceMinor === 0 ? "public" : "private";
export const materialFileNeedsDetach = (priceMinor: number | null, nextPriceMinor: number | null) =>
  (priceMinor === 0) !== (nextPriceMinor === 0);
export const materialStoragePrefix = (slug: string) => `products/materials/${slug}/`;
export const isManagedMaterialDocument = (slug: string, key: string) =>
  key.startsWith(`${materialStoragePrefix(slug)}documents/`);

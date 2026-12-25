import "server-only";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { dashboardMaterialEditPath, materialPath, MATERIALS_CACHE_TAG } from "../lib/material-config";

export const invalidateMaterial = (slug: string, fromUpload = false) => {
  if (fromUpload) revalidateTag(MATERIALS_CACHE_TAG, { expire: 0 });
  else updateTag(MATERIALS_CACHE_TAG);
  revalidatePath("/materials");
  revalidatePath(materialPath(slug));
  revalidatePath("/materials-sitemap.xml");
  revalidatePath("/dashboard/materials");
  revalidatePath(dashboardMaterialEditPath(slug));
};

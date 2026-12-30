import "server-only";
import { env } from "@/env";
import { prisma } from "@/lib/db/prisma";
import { assertMutationPermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { isManagedMaterialDocument, isMaterialSlug, isMaterialUploadFilename } from "@/features/materials/lib/material-config";

export const canStartCheckout = async () => {
  if (!env.YOOKASSA_ENABLED) return false;
  if (!env.YOOKASSA_TEST_MODE || process.env.NODE_ENV !== "production") return true;
  try {
    await assertMutationPermission(PERMISSION.ORDERS_MANAGE);
    return true;
  } catch { return false; }
};

export const getCheckoutMaterial = async (slug: string) => {
  if (!isMaterialSlug(slug)) return null;
  const material = await prisma.material.findFirst({
    where: { slug, isPublished: true, isAvailable: true, priceMinor: { gt: 0 }, privateObjectKey: { not: null } },
    select: { slug: true, title: true, priceMinor: true, revision: true, privateObjectKey: true, documentFileName: true },
  });
  if (!material || !material.priceMinor || !material.privateObjectKey || !material.documentFileName ||
      !isManagedMaterialDocument(slug, material.privateObjectKey) || !isMaterialUploadFilename(material.documentFileName))
    return null;
  return { ...material, priceMinor: material.priceMinor, privateObjectKey: material.privateObjectKey, documentFileName: material.documentFileName };
};

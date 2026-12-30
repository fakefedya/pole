import type { PrismaClient } from "../../generated/prisma/client";

export const isStorageObjectReferenced = async (
  prisma: PrismaClient, bucket: string, key: string, publicBucket: string, privateBucket: string,
) => {
  if (bucket === publicBucket) {
    const [promoting, project, document, preview] = await Promise.all([
      prisma.stagedProjectUpload.findFirst({ where: { finalKey: key, status: "PROMOTING" }, select: { id: true } }),
      prisma.projectImage.findUnique({ where: { objectKey: key }, select: { id: true } }),
      prisma.material.findFirst({ where: { publicDocumentKey: key }, select: { slug: true } }),
      prisma.materialImage.findUnique({ where: { objectKey: key }, select: { id: true } }),
    ]);
    return Boolean(promoting || project || document || preview);
  }
  if (bucket === privateBucket) {
    const [material, order] = await Promise.all([
      prisma.material.findFirst({ where: { privateObjectKey: key }, select: { slug: true } }),
      prisma.materialOrder.findFirst({ where: { fileKey: key }, select: { id: true } }),
    ]);
    return Boolean(material || order);
  }
  return true;
};

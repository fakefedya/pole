import "server-only";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/db/prisma";
import { s3, mediaBuckets } from "@/lib/storage/s3";
import { isStorageObjectReferenced } from "./deletion-guard";

export const deleteQueuedStorageObject = async (bucket: string, objectKey: string) => {
  try {
    if (await isStorageObjectReferenced(prisma, bucket, objectKey, mediaBuckets.public, mediaBuckets.private)) {
      // Привязанная приватная версия не должна удаляться после последующей замены.
      if (bucket === mediaBuckets.private) await prisma.storageDeletionJob.deleteMany({ where: { bucket, objectKey } });
      return;
    }
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }), {
      abortSignal: AbortSignal.timeout(10_000),
    });
    await prisma.storageDeletionJob.deleteMany({ where: { bucket, objectKey } });
  } catch (error) {
    console.error("Задание удаления осталось в очереди", bucket, error);
  }
};

export async function drainMediaDeletionJobs(limit = 50): Promise<void> {
  const jobs = await prisma.storageDeletionJob.findMany({ orderBy: { createdAt: "asc" }, take: limit });
  for (const job of jobs) await deleteQueuedStorageObject(job.bucket, job.objectKey);
}

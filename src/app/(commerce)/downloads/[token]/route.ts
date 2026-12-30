import { GetObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/db/prisma";
import { mediaBuckets, s3 } from "@/lib/storage/s3";
import { isOrderToken } from "@/features/orders/lib/order-config";
import {
  isManagedMaterialDocument,
  isMaterialUploadFilename,
} from "@/features/materials/lib/material-config";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};
const unavailable = () =>
  new Response("Файл недоступен", { status: 404, headers });

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  if (!isOrderToken(token) || mediaBuckets.private === mediaBuckets.public)
    return unavailable();
  const order = await prisma.materialOrder.findUnique({
    where: { accessToken: token },
    select: { status: true, fileKey: true, fileName: true, materialSlug: true },
  });
  if (
    !order ||
    order.status !== "PAID" ||
    !isManagedMaterialDocument(order.materialSlug, order.fileKey) ||
    !isMaterialUploadFilename(order.fileName)
  )
    return unavailable();
  try {
    const object = await s3.send(
      new GetObjectCommand({
        Bucket: mediaBuckets.private,
        Key: order.fileKey,
      }),
      { abortSignal: request.signal },
    );
    if (!object.Body) return unavailable();
    const name = encodeURIComponent(order.fileName).replace(
      /['()*]/g,
      (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
    );
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        ...headers,
        "Content-Type": "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `attachment; filename*=UTF-8''${name}`,
        ...(object.ContentLength !== undefined
          ? { "Content-Length": String(object.ContentLength) }
          : {}),
      },
    });
  } catch {
    return new Response(
      "Хранилище временно недоступно. Повторите попытку позже.",
      { status: 503, headers },
    );
  }
}

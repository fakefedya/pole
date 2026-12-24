import "server-only";

import { getPublicMediaBaseUrl } from "@/lib/storage/public-media-config";

import { isPublicDocumentKey } from "./document-config";

export const getPublicDocumentUrl = (objectKey: string): string => {
  if (!isPublicDocumentKey(objectKey)) {
    throw new Error("Invalid public document object key");
  }

  return `${getPublicMediaBaseUrl()}/${objectKey}`;
};

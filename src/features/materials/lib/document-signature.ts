import type { DocumentExtension } from "../../../lib/storage/document-config";

export const validDocumentSignature = (bytes: Uint8Array, extension: DocumentExtension) => {
  const starts = (signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  if (extension === "pdf") return starts([0x25, 0x50, 0x44, 0x46, 0x2d]);
  if (extension === "xls") return starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  return starts([0x50, 0x4b, 0x03, 0x04]) || (extension === "zip" && starts([0x50, 0x4b, 0x05, 0x06]));
};

export const DOCUMENT_TYPES = {
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  zip: "application/zip",
} as const;

export type DocumentExtension = keyof typeof DOCUMENT_TYPES;
export const DOCUMENT_ACCEPT = Object.keys(DOCUMENT_TYPES).map((ext) => `.${ext}`).join(",");
export const publicDocumentKeyPattern = new RegExp(
  `^(?:site|portfolio|products)/(?:[a-z0-9-]+/)*[a-zA-Z0-9-]+[.](?:${Object.keys(DOCUMENT_TYPES).join("|")})$`,
);

export const isPublicDocumentKey = (key: string) =>
  key.length <= 240 && key.match(publicDocumentKeyPattern)?.[0] === key;

export const getDocumentExtension = (name: string): DocumentExtension | null => {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  return ext && Object.hasOwn(DOCUMENT_TYPES, ext) ? ext as DocumentExtension : null;
};

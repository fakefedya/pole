export const IMAGE_UPLOAD_LIMIT = 12 * 1024 * 1024;
export const IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
export const IMAGE_ACCEPT = [...IMAGE_MIMES].join(",");

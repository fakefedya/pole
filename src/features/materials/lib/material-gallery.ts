import { IMAGE_MIMES, IMAGE_UPLOAD_LIMIT } from "../../../lib/storage/image-config";
import { isMaterialUploadFilename, MATERIAL_PREVIEW_ALT_LIMIT, MATERIAL_PREVIEW_LIMIT } from "./material-config";

export const getMaterialPreviewCover = <T extends { id: string }>(
  images: readonly T[], coverImageId: string | null,
): T | undefined => images.find((image) => image.id === coverImageId) ?? images[0];

export const materialPreviewsCoverFirst = <T extends { id: string }>(
  images: readonly T[], coverImageId: string | null,
): T[] => {
  const cover = getMaterialPreviewCover(images, coverImageId);
  return cover ? [cover, ...images.filter((image) => image.id !== cover.id)] : [];
};

export const materialPreviewAltFromFilename = (name: string, title: string) => {
  const label = name.replace(/\.[^.]+$/, "").replace(/[\x00-\x1f\x7f]/g, " ").trim();
  return (label.length >= 2 ? label : `${title.replace(/[\x00-\x1f\x7f]/g, " ").trim()} — превью`).slice(0, MATERIAL_PREVIEW_ALT_LIMIT).trim();
};

export const validateMaterialPreviewBatch = (
  files: readonly Pick<File, "name" | "size" | "type">[], existingCount: number,
) => {
  if (existingCount + files.length > MATERIAL_PREVIEW_LIMIT)
    return `Максимум ${MATERIAL_PREVIEW_LIMIT} превью. Доступно мест: ${Math.max(0, MATERIAL_PREVIEW_LIMIT - existingCount)}.`;
  for (const file of files) {
    if (!isMaterialUploadFilename(file.name)) return "Недопустимое имя файла.";
    if (!IMAGE_MIMES.has(file.type)) return `«${file.name}»: допустимы JPG, PNG, WebP и AVIF.`;
    if (file.size < 1 || file.size > IMAGE_UPLOAD_LIMIT)
      return `«${file.name}»: размер должен быть от 1 байта до ${IMAGE_UPLOAD_LIMIT / 1024 / 1024} МБ.`;
  }
  return null;
};

export const getNextMaterialUploadRevision = (current: number, response: unknown) =>
  typeof response === "object" && response !== null && "revision" in response &&
    response.revision === current + 1 ? current + 1 : null;

export const uploadMaterialPreviewBatch = async <T>(
  files: readonly T[], initialRevision: number,
  upload: (file: T, revision: number, index: number) => Promise<number>,
) => {
  let revision = initialRevision;
  for (const [index, file] of files.entries()) {
    try {
      revision = await upload(file, revision, index);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка сети.";
      throw new Error(`Подтверждено ${index} из ${files.length}. ${message} Проверьте галерею и добавьте оставшиеся файлы.`);
    }
  }
  return revision;
};

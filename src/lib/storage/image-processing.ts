import "server-only";
import sharp from "sharp";

export const processUploadImage = async (input: Buffer) => {
  const image = sharp(input, { limitInputPixels: 32_000_000, animated: false });
  const { format, compression } = await image.metadata();
  if (format !== "jpeg" && format !== "png" && format !== "webp" &&
      !(format === "heif" && compression === "av1")) throw new Error("IMAGE_FORMAT");
  const processed = await image.rotate().resize({
    width: 2600, height: 2600, fit: "inside", withoutEnlargement: true,
  }).webp({ quality: 84, effort: 4 }).toBuffer({ resolveWithObject: true });
  const { width, height } = processed.info;
  if (!width || !height || width < 100 || height < 100) throw new Error("DIMENSIONS");
  return processed;
};

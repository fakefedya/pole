ALTER TABLE "Material" DROP CONSTRAINT "Material_file_check";
ALTER TABLE "Material" DROP CONSTRAINT "Material_available_check";

ALTER TABLE "Material" RENAME COLUMN "privateFileName" TO "documentFileName";
ALTER TABLE "Material" RENAME COLUMN "privateFileBytes" TO "documentFileBytes";

-- Не переносим содержимое приватного хранилища в публичное автоматически.
-- Прежние объекты сохраняются в S3, ошибочные привязки удаляются.
UPDATE "Material"
SET "privateObjectKey" = NULL,
    "documentFileName" = CASE WHEN "publicDocumentKey" IS NOT NULL
      THEN left(regexp_replace("publicDocumentKey", '^.*/', ''), 200) ELSE NULL END,
    "documentFileBytes" = NULL,
    "isAvailable" = "isAvailable" AND "publicDocumentKey" IS NOT NULL,
    "revision" = "revision" + 1,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "priceMinor" = 0;

ALTER TABLE "Material" ADD CONSTRAINT "Material_available_check"
  CHECK (NOT "isAvailable" OR ("priceMinor" IS NOT NULL AND
    ("priceMinor" > 0 OR "publicDocumentKey" IS NOT NULL)));
ALTER TABLE "Material" ADD CONSTRAINT "Material_private_key_check"
  CHECK ("privateObjectKey" IS NULL OR "priceMinor" IS DISTINCT FROM 0);
ALTER TABLE "Material" ADD CONSTRAINT "Material_file_check"
  CHECK (
    ("privateObjectKey" IS NULL AND "publicDocumentKey" IS NULL AND "documentFileName" IS NULL AND "documentFileBytes" IS NULL)
    OR ("privateObjectKey" IS NOT NULL AND "publicDocumentKey" IS NULL AND "documentFileName" IS NOT NULL AND "documentFileBytes" IS NOT NULL AND "documentFileBytes" > 0)
    OR ("publicDocumentKey" IS NOT NULL AND "privateObjectKey" IS NULL AND "documentFileName" IS NOT NULL AND ("documentFileBytes" IS NULL OR "documentFileBytes" > 0))
  );

CREATE INDEX "Material_publicDocumentKey_idx" ON "Material"("publicDocumentKey");
CREATE INDEX "Material_privateObjectKey_idx" ON "Material"("privateObjectKey");

CREATE TABLE "MaterialImage" (
  "id" TEXT NOT NULL,
  "materialSlug" VARCHAR(120) NOT NULL,
  "objectKey" VARCHAR(240) NOT NULL,
  "alt" VARCHAR(240) NOT NULL,
  "width" INTEGER NOT NULL,
  "height" INTEGER NOT NULL,
  "sortOrder" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MaterialImage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MaterialImage_dimensions_check" CHECK ("width" >= 100 AND "height" >= 100),
  CONSTRAINT "MaterialImage_order_check" CHECK ("sortOrder" >= 0),
  CONSTRAINT "MaterialImage_materialSlug_fkey" FOREIGN KEY ("materialSlug")
    REFERENCES "Material"("slug") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "MaterialImage_objectKey_key" ON "MaterialImage"("objectKey");
CREATE INDEX "MaterialImage_materialSlug_sortOrder_id_idx" ON "MaterialImage"("materialSlug", "sortOrder", "id");

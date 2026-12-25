ALTER TABLE "Material" ADD COLUMN "coverImageId" TEXT;

-- Сохраняем прежний вид галерей: первое превью становится обложкой.
UPDATE "Material" AS m
SET "coverImageId" = (
  SELECT i."id"
  FROM "MaterialImage" AS i
  WHERE i."materialSlug" = m."slug"
  ORDER BY i."sortOrder", i."id"
  LIMIT 1
);

CREATE UNIQUE INDEX "Material_coverImageId_key" ON "Material"("coverImageId");
ALTER TABLE "Material"
  ADD CONSTRAINT "Material_coverImageId_fkey"
  FOREIGN KEY ("coverImageId") REFERENCES "MaterialImage"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Add an independent order for the public /projects gallery.
-- Preserve the exact existing order of projects that can appear in the gallery.
BEGIN;

ALTER TABLE "Project" ADD COLUMN "portfolioOrder" INTEGER;

WITH numbered AS (
  SELECT p."id", ROW_NUMBER() OVER (ORDER BY p."publishedAt" DESC, p."id" ASC)::integer AS position
  FROM "Project" AS p
  WHERE p."status" = 'PUBLISHED'
    AND EXISTS (SELECT 1 FROM "ProjectImage" AS i WHERE i."id" = p."coverImageId")
)
UPDATE "Project" AS p
SET "portfolioOrder" = numbered.position
FROM numbered
WHERE p."id" = numbered."id";

CREATE INDEX "Project_status_portfolioOrder_idx" ON "Project"("status", "portfolioOrder");

COMMIT;

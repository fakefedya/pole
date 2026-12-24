import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getMaterialPreviewCover,
  materialPreviewsCoverFirst,
  materialPreviewAltFromFilename,
  validateMaterialPreviewBatch,
  getNextMaterialUploadRevision,
  uploadMaterialPreviewBatch,
} from "../src/features/materials/lib/material-gallery";
import { isMaterialUploadFilename, isMaterialPreviewAlt, MATERIAL_PREVIEW_LIMIT } from "../src/features/materials/lib/material-config";
import { IMAGE_UPLOAD_LIMIT } from "../src/lib/storage/image-config";

test("Обложка независима от порядка; галерея сначала показывает её", () => {
  const images = [{ id: "one" }, { id: "two" }, { id: "three" }];
  assert.equal(getMaterialPreviewCover(images, "three")?.id, "three");
  assert.deepEqual(materialPreviewsCoverFirst(images, "three").map((image) => image.id), ["three", "one", "two"]);
  assert.deepEqual(images.map((image) => image.id), ["one", "two", "three"]);
  assert.equal(getMaterialPreviewCover(images, "foreign-image")?.id, "one");
  assert.equal(getMaterialPreviewCover(images.slice(1), "one")?.id, "two");
  assert.equal(getMaterialPreviewCover([], null), undefined);
  assert.deepEqual(materialPreviewsCoverFirst([], null), []);
});

test("Исходное описание превью из имени файла и безопасная замена при пустом имени", () => {
  assert.equal(materialPreviewAltFromFilename("Разворот планера.webp", "Планер"), "Разворот планера");
  assert.equal(materialPreviewAltFromFilename("x.jpg", "Планер"), "Планер — превью");
  assert.ok(isMaterialPreviewAlt(materialPreviewAltFromFilename("x.jpg", "Планер\nремонта")));
  assert.ok(isMaterialPreviewAlt(materialPreviewAltFromFilename("x".repeat(300) + ".webp", "Планер")));
  assert.equal(isMaterialUploadFilename("../test.webp"), false);
  assert.equal(isMaterialUploadFilename("test\nimage.webp"), false);
});

test("Пакет проверяется целиком до начала загрузки", () => {
  const file = { name: "preview.webp", size: IMAGE_UPLOAD_LIMIT, type: "image/webp" };
  assert.equal(validateMaterialPreviewBatch([file, file], MATERIAL_PREVIEW_LIMIT - 2), null);
  assert.ok(validateMaterialPreviewBatch([file, file], MATERIAL_PREVIEW_LIMIT - 1));
  assert.ok(validateMaterialPreviewBatch([file, { ...file, size: IMAGE_UPLOAD_LIMIT + 1 }], 0));
  assert.ok(validateMaterialPreviewBatch([{ ...file, size: 0 }], 0));
  assert.ok(validateMaterialPreviewBatch([{ ...file, type: "image/svg+xml" }], 0));
  assert.ok(validateMaterialPreviewBatch([{ ...file, name: "bad/name.png" }], 0));
});

test("Следующая ревизия берётся только из подтверждённого ответа", () => {
  assert.equal(getNextMaterialUploadRevision(3, { revision: 4 }), 4);
  for (const value of [null, {}, { revision: 3 }, { revision: 5 }, { revision: "4" }])
    assert.equal(getNextMaterialUploadRevision(3, value), null);
});

test("Последовательная загрузка передаёт новую ревизию каждому запросу", async () => {
  const calls: [string, number][] = [];
  let active = 0;
  const revision = await uploadMaterialPreviewBatch(["one", "two", "three"], 10, async (file, revision) => {
    assert.equal(active++, 0);
    calls.push([file, revision]);
    await Promise.resolve();
    active--;
    return revision + 1;
  });
  assert.equal(revision, 13);
  assert.deepEqual(calls, [["one", 10], ["two", 11], ["three", 12]]);
});

test("При ошибке второй загрузки третья не запускается", async () => {
  const calls: string[] = [];
  await assert.rejects(uploadMaterialPreviewBatch(["one", "two", "three"], 0, async (file, revision) => {
    calls.push(file);
    if (file === "two") throw new Error("Конфликт ревизии");
    return revision + 1;
  }), /Подтверждено 1 из 3.*Конфликт ревизии/);
  assert.deepEqual(calls, ["one", "two"]);
});

test("Сервер проверяет принадлежность превью и сохраняет отдельную обложку", () => {
  const actions = readFileSync("src/features/materials/server/actions.ts", "utf8");
  const queries = readFileSync("src/features/materials/server/queries.ts", "utf8");
  const route = readFileSync("src/app/api/dashboard/materials/upload/route.ts", "utf8");
  const schema = readFileSync("prisma/models/material.prisma", "utf8");
  assert.match(actions, /where: \{ materialSlug: slug \}/);
  assert.match(actions, /if \(!image\) throw new Error\(conflict\)/);
  assert.match(actions, /coverImageId: image.id/);
  assert.match(actions, /coverImageId: remaining\[0\]\?\.id \?\? null/);
  assert.match(queries, /materialPreviewsCoverFirst\(images, coverImageId\)/);
  assert.match(route, /reply\(200, undefined, revision \+ 1\)/);
  assert.match(schema, /coverImageId\s+String\?\s+@unique/);
});

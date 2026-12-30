import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formatMaterialPrice, materialPriceInput, materialPriceInRubles, materialPriceLabel, materialPriceToMinor, materialPricePattern } from "../src/features/materials/lib/material-price";
import { materialDocumentBucket, materialFileNeedsDetach, materialStoragePrefix, isManagedMaterialDocument } from "../src/features/materials/lib/material-config";
import { materialMetaDescription, materialStructuredData } from "../src/features/materials/lib/material-seo";
import { DOCUMENT_TYPES, isPublicDocumentKey } from "../src/lib/storage/document-config";

test("Рубли в форме и копейки в БД не смешиваются", () => {
  assert.equal(materialPriceToMinor("1290"), 129000);
  assert.equal(materialPriceToMinor("1290,15"), 129015);
  assert.equal(materialPriceInRubles(129000), 1290);
  assert.equal(formatMaterialPrice(129000).replace(/\s/g, " "), "1 290 ₽");
  assert.equal(formatMaterialPrice(129015).replace(/\s/g, " "), "1 290,15 ₽");
  assert.equal(formatMaterialPrice(158000).replace(/\s/g, " "), "1 580 ₽");
  assert.equal(materialPriceInput(129000), "1290.00");
  assert.equal(materialPriceInput(null), "");
  assert.equal(materialPriceLabel({ isAvailable: true, priceMinor: 0 }), "Бесплатно");
  assert.equal(materialPriceLabel({ isAvailable: false, priceMinor: 129000 }), "Скоро в продаже");
  for (const invalid of ["-1", "1.001", "1e3", "10000000"]) assert.equal(materialPricePattern.test(invalid), false);
});

test("Хранилище зависит от сохранённой цены; смена бесплатного режима отвязывает файл", () => {
  assert.equal(materialDocumentBucket(null), null);
  assert.equal(materialDocumentBucket(0), "public");
  assert.equal(materialDocumentBucket(129000), "private");
  for (const [from, to, result] of [[0, 100, true], [100, 0, true], [null, 0, true], [0, null, true], [100, 200, false], [100, null, false], [0, 0, false]] as const) {
    assert.equal(materialFileNeedsDetach(from, to), result);
  }
  assert.ok(isManagedMaterialDocument("planer", "products/materials/planer/documents/uuid.pdf"));
  assert.equal(isManagedMaterialDocument("planer", "site/materials/catalog/legacy.pdf"), false);
  assert.equal(isManagedMaterialDocument("planer", "products/materials/other/documents/uuid.pdf"), false);
});

test("Caddy выдаёт публичные документы и превью, но не приватные объекты", () => {
  const caddy = readFileSync("deploy/caddy/Caddyfile", "utf8");
  const publicPattern = new RegExp(caddy.match(/path_regexp publicKey (.+)/)![1]);
  const previewPattern = new RegExp(caddy.match(/path_regexp materialPreview (.+)/)![1]);
  const prefix = materialStoragePrefix("repair-planer");
  for (const ext of Object.keys(DOCUMENT_TYPES)) {
    const key = `${prefix}documents/uuid.${ext}`;
    assert.ok(isPublicDocumentKey(key));
    assert.ok(publicPattern.test(`/pole-public/${key}`));
    assert.equal(publicPattern.test(`/pole-private/${key}`), false);
    assert.equal(previewPattern.test(`/pole-public/${key}`), false);
  }
  const preview = `${prefix}previews/uuid.webp`;
  assert.ok(publicPattern.test(`/pole-public/${preview}`));
  assert.ok(previewPattern.test(`/pole-public/${preview}`));
  assert.equal(previewPattern.test(`/pole-private/${preview}`), false);
  assert.equal(previewPattern.test("/pole-public/portfolio/uuid.webp"), false);
  assert.match(caddy, /header @materialPreview -X-Robots-Tag/);
});

test("Разметка совпадает с видимой ценой и доступностью", () => {
  const material = {
    slug: "repair-planer", title: "Планер ремонта", description: "Описание материала",
    type: "PDF", coverColor: "bg-brand-materials-1", priceMinor: 129000, previousPriceMinor: 158000,
    isAvailable: true, publicDocumentKey: null, hasPrivateFile: true,
    images: [{ id: "image", url: "https://s3.studiopole.ru/pole-public/products/materials/repair-planer/previews/uuid.webp", alt: "Пример", width: 1200, height: 900 }],
  };
  const seo = materialStructuredData(material);
  assert.equal(seo.product?.offers.price, 1290);
  assert.equal(seo.product?.offers.priceCurrency, "RUB");
  assert.deepEqual(seo.product?.image, [material.images[0].url]);
  assert.equal(seo.breadcrumbs.itemListElement[2].item, "https://studiopole.ru/materials/repair-planer");
  assert.equal(materialStructuredData({ ...material, isAvailable: false }).product, null);
  assert.equal(materialStructuredData({ ...material, priceMinor: 0 }).product, null);
  assert.equal(materialStructuredData({ ...material, priceMinor: 0, publicDocumentKey: "site/materials/catalog/free.pdf" }).product?.offers.price, 0);
  assert.ok(materialMetaDescription("Планер для ремонта ".repeat(30)).length <= 160);
});

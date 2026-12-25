import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DOCUMENT_TYPES, getDocumentExtension, isPublicDocumentKey } from "../src/lib/storage/document-config";
import { validDocumentSignature } from "../src/features/materials/lib/document-signature";
import { buildContentSecurityPolicy, privatePagePaths } from "../src/config/security-policy";
import { isMaterialSlug } from "../src/features/materials/lib/material-config";
import { materialPriceLabel } from "../src/features/materials/lib/material-price";

test("Caddy и конфигурация разрешают одинаковые расширения документов", () => {
  const caddy = readFileSync("deploy/caddy/Caddyfile", "utf8");
  const pattern = caddy.match(/path_regexp publicKey (.+)/)?.[1];
  assert.ok(pattern);
  const caddyPattern = new RegExp(pattern);
  for (const ext of Object.keys(DOCUMENT_TYPES)) {
    const key = `site/materials/catalog/test.${ext}`;
    assert.ok(isPublicDocumentKey(key));
    assert.ok(caddyPattern.test(`/pole-public/${key}`));
    assert.equal(caddyPattern.test(`/pole-private/${key}`), false);
  }
  for (const key of ["site/materials/test.exe", "../secret.pdf", "site/test.zip\n", "site/a/b.pdf?token=x"]) {
    assert.equal(isPublicDocumentKey(key), false);
  }
  assert.equal(getDocumentExtension("Планер.PDF"), "pdf");
  assert.equal(getDocumentExtension("pdf"), null);
});

test("граница приватного контура и производственная CSP", () => {
  const publicPolicy = buildContentSecurityPolicy("https://s3.studiopole.ru", true, false);
  const privatePolicy = buildContentSecurityPolicy("https://s3.studiopole.ru", false, false);
  assert.ok(publicPolicy.includes("https://mc.yandex.ru"));
  assert.ok(privatePolicy.includes("frame-src 'none'"));
  assert.ok(privatePolicy.includes("object-src 'none'"));
  assert.ok(privatePolicy.includes("default-src 'self'"));
  for (const marker of ["yandex", "webvisor", "yastatic", "'unsafe-eval'"]) assert.equal(privatePolicy.includes(marker), false);
  for (const path of ["/checkout", "/orders", "/downloads", "/dashboard"]) assert.ok(privatePagePaths.includes(path));
});

test("проверка сигнатур и адресов", () => {
  assert.ok(validDocumentSignature(Buffer.from("%PDF-1.7"), "pdf"));
  assert.ok(validDocumentSignature(Buffer.from([0x50, 0x4b, 3, 4]), "xlsx"));
  assert.ok(validDocumentSignature(Buffer.from([0x50, 0x4b, 3, 4]), "zip"));
  assert.ok(validDocumentSignature(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), "xls"));
  assert.equal(validDocumentSignature(Buffer.from("<html>"), "pdf"), false);
  assert.equal(isMaterialSlug("new-material"), true);
  assert.equal(isMaterialSlug("new-material\n"), false);
  assert.equal(isMaterialSlug("../secret"), false);
  assert.equal(materialPriceLabel({ isAvailable: false, priceMinor: 129000 }), "Скоро в продаже");
  assert.equal(materialPriceLabel({ isAvailable: true, priceMinor: 0 }), "Бесплатно");
});

test("платёжный layout и общий документ не импортируют трекеры", () => {
  for (const path of ["src/app/(commerce)/layout.tsx", "src/app/_components/root-document.tsx", "src/app/dashboard/layout.tsx"]) {
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /PublicAnalytics|YandexMetrika|AggregateTracker/);
  }
  assert.match(readFileSync("src/app/(studio)/layout.tsx", "utf8"), /PublicAnalytics/);
  assert.match(readFileSync("src/app/links/layout.tsx", "utf8"), /PublicAnalytics/);
  assert.equal(readFileSync("deploy/caddy/Caddyfile", "utf8").includes("private, no-store"), true);
});

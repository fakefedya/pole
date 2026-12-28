import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { getNextSiteTheme, siteThemeStorageKey } from "../src/lib/theme/site-theme";

const read = (file: string) => readFileSync(file, "utf8");

test("Первое нажатие меняет системную тему, затем можно вернуть автоматический режим", () => {
  for (const system of ["light", "dark"] as const) {
    const opposite = system === "light" ? "dark" : "light";
    assert.equal(getNextSiteTheme("system", system), opposite);
    assert.equal(getNextSiteTheme(opposite, system), system);
    assert.equal(getNextSiteTheme(system, system), "system");
  }
  assert.equal(getNextSiteTheme("light", "dark"), "dark");
});

test("Провайдер использует системный режим и отдельный ключ настроек", () => {
  const provider = read("src/components/layout/site-theme-provider.tsx");
  assert.match(provider, /attribute="data-theme"/);
  assert.match(provider, /defaultTheme="system"/);
  assert.match(provider, /enableSystem/);
  assert.match(provider, /storageKey=\{siteThemeStorageKey\}/);
  assert.equal(siteThemeStorageKey, "pole-site-theme");
  const root = read("src/app/_components/root-document.tsx");
  assert.match(root, /siteTheme = false/);
  assert.match(root, /suppressHydrationWarning=\{siteTheme\}/);
  for (const path of ["(studio)", "(commerce)", "links"]) {
    assert.match(read(`src/app/${path}/layout.tsx`), /<RootDocument siteTheme>/);
  }
  assert.doesNotMatch(read("src/app/dashboard/layout.tsx"), /<RootDocument siteTheme/);
});

test("Семантические токены не меняют исходные цвета тёмного сайта", () => {
  const css = read("src/app/globals.css");
  const base = css.split('html[data-site-theme][data-theme="light"] {')[0];
  assert.match(base, /--site-bg: var\(--color-brand-black\)/);
  assert.match(base, /--site-text: var\(--color-brand-milk\)/);
  assert.match(base, /--site-muted: var\(--color-brand-neutral\)/);
  assert.match(base, /--site-subtle: var\(--color-brand-muted\)/);
  assert.match(base, /--site-surface: var\(--color-neutral-900\)/);
  assert.match(base, /--site-raised: var\(--color-neutral-800\)/);
  assert.match(base, /--site-panel: var\(--color-brand-charcoal\)/);
  const light = css.split('html[data-site-theme][data-theme="light"] {')[1];
  assert.match(light, /--site-bg: var\(--color-brand-neutral-100\)/);
  assert.match(light, /--site-text: var\(--color-brand-neutral-800\)/);
  assert.match(light, /--site-muted: var\(--color-brand-neutral-500\)/);
  assert.match(light, /--site-border: var\(--color-brand-neutral-300\)/);
  assert.match(light, /--site-focus: var\(--color-brand-green\)/);
  assert.match(light, /color-scheme: light/);
});

test("Контраст основного текста, вторичного текста и цены в светлой теме", () => {
  const css = read("src/app/globals.css");
  const hex = (name: string) => {
    const match = css.match(new RegExp(`--${name}: #([0-9a-f]{6});`, "i"));
    assert.ok(match, name);
    return match[1];
  };
  const luminance = (color: string) => {
    const linear = [0, 2, 4].map((offset) => {
      const value = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const ratio = (a: string, b: string) => {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  for (const surface of ["color-brand-neutral-100", "site-surface", "site-raised", "site-panel"]) {
    for (const text of ["color-brand-neutral-800", "color-brand-neutral-500", "color-brand-terracota", "site-field"]) {
      assert.ok(ratio(hex(surface), hex(text)) >= 4.5, `${text} / ${surface}`);
    }
  }
});

test("Одна кнопка в обоих меню, отдельная от выбора активного маршрута", () => {
  const desktop = read("src/components/layout/desktop-navigation.tsx");
  const mobile = read("src/components/layout/mobile-navigation.tsx");
  assert.match(desktop, /<\/NavigationMenu>\s*<SiteThemeToggle/);
  assert.match(mobile, /<\/Accordion>\s*<div[\s\S]*?<span>Режим<\/span>\s*<SiteThemeToggle/);
});

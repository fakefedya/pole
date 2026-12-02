/**
 * Baseline browser measurements for STUDIO POLE (not a load test).
 * Optional dependency: bun add -d playwright && bunx playwright install chromium
 * Run against a production build: node scripts/measure-ui.mjs http://127.0.0.1:3000
 * Optional authenticated dashboard: POLE_STORAGE_STATE=/path/to/state.json node scripts/measure-ui.mjs ...
 * Do not commit auth storage-state files or session cookies.
 */
import fs from 'node:fs/promises';

const baseUrl = process.argv[2];
if (!baseUrl || !/^https?:\/\//.test(baseUrl)) {
  throw new Error('Pass a local/staging base URL: node scripts/measure-ui.mjs http://127.0.0.1:3000');
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  throw new Error('Playwright not installed: bun add -d playwright && bunx playwright install chromium');
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  ...(process.env.POLE_STORAGE_STATE
    ? { storageState: process.env.POLE_STORAGE_STATE }
    : {}),
});

async function profile(path, { disableNoise = false, swiperChanges = false } = {}) {
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__polePerf = { longTaskMs: 0, longTaskCount: 0, cls: 0, lcp: null };
    if ('PerformanceObserver' in window) {
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__polePerf.longTaskCount++;
            window.__polePerf.longTaskMs += entry.duration;
          }
        }).observe({ type: 'longtask', buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__polePerf.cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length) window.__polePerf.lcp = entries.at(-1).startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    }
  });

  const start = performance.now();
  const response = await page.goto(new URL(path, baseUrl).href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  if (disableNoise) {
    await page.evaluate(() => {
      const noise = document.querySelector('[data-site-noise]');
      if (noise) noise.style.display = 'none';
    });
  }
  if (swiperChanges) {
    await page.evaluate(() => document.querySelector('.swiper')?.swiper?.autoplay?.stop());
    for (let i = 0; i < 4; i++) {
      await page.mouse.move(900, 400);
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(950);
    }
  }
  const timing = await page.evaluate(async () => {
    const perf = window.__polePerf ?? {};
    const nav = performance.getEntriesByType('navigation')[0];
    const frameTimes = [];
    await new Promise((resolve) => {
      let previous = null;
      let started = null;
      const frame = (stamp) => {
        if (started === null) started = stamp;
        if (previous !== null) frameTimes.push(stamp - previous);
        previous = stamp;
        if (stamp - started < 2000) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
    frameTimes.sort((a, b) => a - b);
    return {
      navigationMs: nav?.duration ?? null,
      lcpMs: perf.lcp ?? null,
      cls: perf.cls ?? 0,
      longTaskCount: perf.longTaskCount ?? 0,
      longTaskMs: perf.longTaskMs ?? 0,
      frameP95Ms: frameTimes[Math.floor(frameTimes.length * 0.95)] ?? null,
      heapUsedBytes: performance.memory?.usedJSHeapSize ?? null,
      slideCount: document.querySelectorAll('.swiper-slide').length,
      noisePresent: Boolean(document.querySelector('[data-site-noise]')),
    };
  });
  const result = { path, disableNoise, status: response?.status() ?? null, elapsedMs: Math.round(performance.now() - start), ...timing };
  await page.close();
  return result;
}

try {
  const reports = [
    await profile('/'),
    await profile('/projects', { swiperChanges: true }),
    await profile('/projects', { disableNoise: true, swiperChanges: true }),
  ];
  if (process.env.POLE_STORAGE_STATE) {
    reports.push(await profile('/dashboard/projects'));
    reports.push(await profile('/dashboard/users'));
  }
  console.log(JSON.stringify({ measuredAt: new Date().toISOString(), url: baseUrl, reports }, null, 2));
  await fs.mkdir('reports', { recursive: true });
  await fs.writeFile('reports/ui-profile.json', JSON.stringify({ measuredAt: new Date().toISOString(), url: baseUrl, reports }, null, 2));
} finally {
  await browser.close();
}

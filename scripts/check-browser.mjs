// Exercise the built HTML in CI, serving only local assets. No live data or preview server.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';

const base = (process.env.SITE_BASE_PATH || '/').replace(/\/?$/, '/');
const origin = 'https://statistics.test';
const root = resolve('dist') + sep;
const types = { '.html':'text/html', '.css':'text/css', '.js':'application/javascript', '.svg':'image/svg+xml' };
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = url.pathname.slice(base.length);
    const file = resolve(root, path, url.pathname.endsWith('/') ? 'index.html' : '');
    if (!url.pathname.startsWith(base) || !file.startsWith(root)) return route.abort();
    const body = await readFile(file).catch(() => null);
    if (!body) {
      errors.push('Missing local resource ' + url.pathname);
      return route.fulfill({ status:404 });
    }
    await route.fulfill({ body, contentType: types[extname(file)] || 'text/csv' });
  });
  for (const locale of ['', 'ru/']) {
    const go = path => page.goto(origin + base + locale + path);
    for (const path of ['', 'catalog/', 'catalog/siat-quarterly-gdp-ytd/', 'regions/', 'sports/', 'sports/para-doniyor-saliev/', 'sources/']) {
      await go(path);
      await page.locator('.theme-toggle').waitFor();
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 820 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 1, `${locale}${path} at ${width}px overflows by ${overflow}px`);
      }
    }
    await go('');
    await page.locator('#home-search').fill('курс USD');
    await page.locator('#home-search').press('Enter');
    await page.locator('[data-filter=search]').waitFor();
    assert.ok(await page.locator('[data-entry=cbu-usd]').isVisible());
    await page.locator('[data-filter=search]').fill('инфляция');
    await page.locator('[data-filter=year]').selectOption('2025');
    await page.locator('[data-entry=siat-inflation] a').click();
    await page.locator('[data-compare-year]').selectOption('2024');
    assert.ok(await page.locator('[data-difference]').isVisible());
    assert.equal(new URL(await page.locator('[data-catalog-back]').getAttribute('href')).searchParams.get('q'), 'инфляция');
    await page.locator('#observation').press('Home');
    assert.ok((await page.locator('.chart-reader output').textContent()).includes('2025'));
    await go('regions/?indicator=average-wage&year=2025&compare=2024');
    await page.locator('[data-current=comparison]').waitFor();
    assert.equal(await page.locator('tbody tr small').count(),14);
    await go('sports/');
    await page.locator('[data-filter=q]').fill('4x100');
    assert.equal(await page.locator('[data-athlete]:visible').count(), 4);
    assert.equal(await page.locator('[data-total]').textContent(), '1');
  }
  assert.deepEqual(errors, []);
  console.log('Verified mobile and desktop layouts, offline fallback, search, charts, regional and team results.');
} finally {
  await browser.close();
}

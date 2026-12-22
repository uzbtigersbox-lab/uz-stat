// Exercise the built HTML in CI, serving only local assets. No live data or preview server.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';

const base = (process.env.SITE_BASE_PATH || '/').replace(/\/?$/, '/');
const origin = 'https://statistics.test';
const root = resolve('dist') + sep;
const types = { '.html':'text/html', '.css':'text/css', '.js':'application/javascript', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.png':'image/png', '.woff2':'font/woff2' };
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });

// The service worker needs a real address, so this part uses a local server and then turns it off.
async function checkOffline() {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = resolve(root, pathname.slice(base.length), pathname.endsWith('/') ? 'index.html' : '');
    const body = pathname.startsWith(base) && file.startsWith(root) ? await readFile(file).catch(() => null) : null;
    response.writeHead(body ? 200 : 404, { 'Content-Type':types[extname(file)] || 'application/json' }).end(body);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const context = await browser.newContext();
  try {
    const page = await context.newPage(), home = `http://127.0.0.1:${server.address().port}${base}ru/`;
    page.setDefaultTimeout(6000);
    await page.route(url => url.hostname !== '127.0.0.1', route => route.abort());
    await page.goto(home);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.goto(home + 'money/');
    await page.waitForFunction(async () => (await (await caches.open('pages-v1')).keys()).length > 0);
    server.closeAllConnections();
    await new Promise(done => server.close(done));
    await page.goto(home + 'money/?from=home');
    await page.locator('[data-salary]:enabled').fill('10000000');
    assert.equal((await page.locator('[data-net]').textContent()).replace(/\D/g, ''), '8800000');
    await page.goto(home + 'visitors/');
    assert.ok(await page.locator('h1').textContent().then(text => text.includes('Нет подключения')));
    assert.equal(await page.locator('li a').getAttribute('href'), base + 'ru/money/');
  } finally {
    await context.close();
    server.close();
  }
}
try {
  // Each language has its own page and storage, so the three can run at the same time.
  await Promise.all(['', 'ru/', 'en/'].map(async locale => {
    const page = await browser.newPage({ viewport: { width: 360, height: 780 }, serviceWorkers:'block' });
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
    const en = locale === 'en/';
    const go = path => page.goto(origin + base + locale + path);
    const follow = async open => {
      const from = page.url();
      await open();
      await page.waitForURL(url => url.href !== from, { waitUntil:'load' });
    };
    for (const path of ['', 'people/', 'catalog/', 'catalog/siat-quarterly-gdp-ytd/', 'catalog/siat-quarterly-population/', 'catalog/siat-trade-turnover/', 'regions/?indicator=trade-turnover', 'regions/', 'topics/wages/', 'topics/prices/', 'topics/population/', 'me/', 'money/', 'visitors/', 'draw/', 'versus/?a=navoi&b=surkhandarya', 'countries/', 'countries/?indicator=remittances&s=rus.tur.chn', 'compare/', 'compare/?s=siat-average-wage.cbu-usd.siat-exports.siat-births', 'catalog/cbu-usd/', 'regions/tashkent-city/', 'regions/karakalpakstan/', 'catalog/wdi-account/', 'catalog/cbu-usd/', 'privacy/', 'sports/', 'sports/para-doniyor-saliev/', 'sources/']) {
      await go(path);
      await page.locator('.theme-toggle').waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1024, 1280, 1600]) {
        await page.setViewportSize({ width, height: 820 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (!path) {
          const aligned = await page.evaluate(() => {
            const cards = [...document.querySelectorAll('.kpi')];
            const columns = innerWidth > 1040 ? 4 : 2;
            return cards.every((card, i) => {
              const first = cards[i - i % columns];
              return ['.card-value', '.kpi-meta'].every(selector =>
                Math.abs(card.querySelector(selector).getBoundingClientRect().top -
                         first.querySelector(selector).getBoundingClientRect().top) < 2);
            });
          });
          assert.ok(aligned, `${locale} cards at ${width}px`);
        }
        assert.ok(overflow <= 1, `${locale}${path} at ${width}px overflows by ${overflow}px`);
      }
    }
    await go('');
    await page.setViewportSize({width:390,height:825});
    await page.locator('.menu-toggle').click();
    assert.equal(await page.locator('.section-links a:visible').count(),12);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('.section-links').isHidden());
    await page.locator('.languages summary').click();
    assert.equal(await page.locator('.languages a:visible').count(),3);
    await page.keyboard.press('Escape');
    await page.locator('.theme-toggle').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('.theme-toggle').click();
    assert.equal(await page.locator('.kpi').count(),4);
    assert.equal(await page.locator('[data-fx]').count(),5);
    assert.equal(await page.locator('[data-breakdown]').count(),2);
    for (const group of await page.locator('[data-breakdown]').all()) {
      const shares = await group.locator('strong').allTextContents();
      assert.equal(shares.reduce((sum,value) => sum + Math.round(parseFloat(value.replace(',','.')) * 100),0), 10000);
    }
    assert.equal(await page.locator('.portrait-link i').count(),100);
    await follow(() => page.locator('.portrait-link').click());
    assert.equal(await page.locator('.portrait-pair i').count(),200);
    await page.locator('[data-topic=internet]').click();
    const years = page.locator('.portrait-pair select');
    await years.last().selectOption('2020');
    await years.first().selectOption('2010');
    assert.equal(await page.locator('.portrait-diff h2 span').textContent(),'2010 → 2020');
    await page.reload();
    await page.locator('[data-topic=internet][aria-pressed=true]').waitFor();
    assert.equal(await years.last().inputValue(),'2020');
    for (const button of await page.locator('.portrait-topics button').all()) {
      await button.click();
      for (const legend of await page.locator('.portrait-legend').all()) {
        const values = await legend.locator('strong').allTextContents();
        assert.equal(values.reduce((sum,v) => sum + Number(v),0),100);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),0);
      assert.match(await page.locator('[data-export]').getAttribute('href'),/^blob:/);
    }
    await page.locator('[data-topic=residence]').click();
    await page.locator('[data-region]').selectOption('tashkent-city');
    assert.deepEqual(await page.locator('[data-side="1"] strong').allTextContents(),['100','0']);
    assert.equal(new URL(page.url()).searchParams.get('region'), 'tashkent-city');
    await page.locator('[data-topic=poverty]').click();
    assert.equal(await page.locator('[data-region]').inputValue(),'tashkent-city');
    assert.match(await page.locator('.related-data a').first().getAttribute('href'),/regions.*poverty-rate.*tashkent-city/);
    await go('');
    await page.locator('[data-map-metric]').selectOption('average-wage');
    await page.locator('[data-area-select]').selectOption('navoi');
    const value = await page.locator('[data-map-value]').textContent();
    const rank = await page.locator('[data-map-rank]').textContent();
    assert.match(rank, /14/);
    await page.locator('[data-area=karakalpakstan]').hover();
    assert.ok(await page.locator('.map-tip').isVisible());
    assert.equal(await page.locator('[data-area-select]').inputValue(), 'navoi');
    assert.equal(await page.locator('[data-map-value]').textContent(), value);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('.map-tip').isHidden());
    await follow(() => page.locator('[data-compare-regions]').click());
    assert.equal(await page.locator('[data-filter=indicator]').inputValue(),'average-wage');
    assert.equal(await page.locator('[data-area-select]').inputValue(),'navoi');
    assert.equal(await page.locator('[data-map-value]').textContent(),value);
    assert.equal(await page.locator('.region-table tr.selected').getAttribute('data-record'),'navoi');
    await page.locator('[data-area=fergana]').press('Enter');
    assert.equal(await page.locator('[data-area-select]').inputValue(),'fergana');
    await page.setViewportSize({width:1280,height:820});
    await go('');
    const {indicators} = JSON.parse(await page.locator('[data-home-snapshot]').textContent());
    const population = indicators.find(entry => entry.id === 'siat-quarterly-population');
    const count = async selector => Number((await page.locator(selector).textContent()).replace(/[\s,]/g,''));
    assert.equal(await count('#population strong'), Math.round(population.series.at(-1).value * 1000));
    assert.match(await page.locator('[data-map-unit]').textContent(), en ? /people · 1 January/ : locale ? /человек · 1 января/ : /kishi · \d+-yil 1-yanvar/);
    await follow(() => page.locator('#population').click());
    await page.locator('[data-history-year]').selectOption('2025');
    await page.locator('[data-compare-year]').selectOption('2024');
    const december = year => population.series.find(point => point.period === year + '-12').value;
    assert.equal(await count('[data-latest-value]'), Math.round(december(2025) * 1000));
    assert.equal(await page.locator('[data-current-period]').getAttribute('datetime'), '2026-01-01');
    const difference = (await page.locator('[data-difference]').textContent()).replace(/[\s,]/g,'');
    assert.equal(difference, '+' + Math.round((december(2025) - december(2024)) * 1000) + (en ? 'people' : locale ? 'человек' : 'kishi'));
    await go('');
    await page.locator('#home-search').fill(en ? 'USD exchange' : 'курс USD');
    await follow(() => page.locator('#home-search').press('Enter'));
    await page.locator('[data-filter=search]').waitFor();
    assert.ok(await page.locator('[data-entry=cbu-usd]').isVisible());
    await page.locator('[data-filter=search]').fill(en ? 'inflation' : 'инфляция');
    await page.locator('[data-filter=year]').selectOption('2025');
    await follow(() => page.locator('[data-entry=siat-inflation] a').click());
    await page.locator('[data-compare-year]').selectOption('2024');
    assert.ok(await page.locator('[data-difference]').isVisible());
    assert.equal(new URL(await page.locator('[data-catalog-back]').getAttribute('href')).searchParams.get('q'), en ? 'inflation' : 'инфляция');
    await page.locator('#observation').press('Home');
    assert.ok((await page.locator('.chart-reader output').textContent()).includes('2025'));
    await page.locator('.trend').click({ position: {x: 260, y: 74} });
    assert.ok(Number(await page.locator('#observation').inputValue()) > 0);
    await go('catalog/wdi-primary-enrolment/');
    await page.locator('[data-history-year]').waitFor();
    if (await page.locator('[data-release]').getAttribute('datetime') === '2026-12-16') {
      assert.match(await page.locator('[data-gaps]').innerText(), /2000–2001/);
      assert.equal(await page.locator('[data-history-year] option[value="2000"], [data-history-year] option[value="2001"]').count(),0);
      assert.equal(await page.locator('[data-latest-value]').innerText(),en ? '98.67' : '98,67');
      await page.locator('[data-history-year]').selectOption('2025');
      assert.ok(await page.locator('[data-gaps]').isHidden());
      await page.locator('[data-history-year]').selectOption('');
      assert.ok(await page.locator('[data-gaps]').isVisible());
    }
    await go('catalog/siat-quarterly-gdp-ytd/');
    const allRows = await page.locator('.catalog-history tbody tr').count();
    const lastIndex = () => page.locator('#observation').getAttribute('max').then(Number);
    const matchingIndex = await lastIndex();
    assert.ok(matchingIndex > 0 && matchingIndex < allRows - 1);
    await page.locator('#observation').press('Home');
    const current = page.locator('.catalog-history tr[aria-current=true] time');
    assert.ok((await page.locator('.chart-reader output').textContent()).includes(await current.textContent()));
    await page.locator('[data-mode=all]').click();
    assert.equal(await lastIndex(), allRows - 1);
    await page.locator('[data-mode=matching]').click();
    assert.equal(await lastIndex(), matchingIndex);
    assert.equal(await page.locator('.catalog-history tbody tr').count(), allRows);
    await page.locator('[data-history-year]').selectOption('2025');
    assert.ok(await page.locator('[data-modes]').isHidden());
    await go('regions/?indicator=average-wage&year=2025&compare=2024');
    await page.locator('[data-current=comparison]').waitFor();
    assert.equal(await page.locator('tbody tr small').count(),14);
    await page.locator('[data-area-select]').selectOption('navoi');
    await page.locator('.languages summary').click();
    await follow(() => page.locator(en ? '.languages a[lang=ru]' : '.languages a[lang=en]').click());
    await page.locator('[data-current=comparison]').waitFor();
    assert.equal(await page.locator('[data-area-select]').inputValue(),'navoi');
    assert.equal(await page.locator('[data-filter=indicator]').inputValue(),'average-wage');
    await go('catalog/siat-trade-turnover/?year=2025&compare=2024');
    const trade = JSON.parse(await page.locator('[data-snapshot]').textContent());
    const dollars = year => Math.round(trade.series.find(point => point.period === year).value * 1e6);
    assert.ok((await page.locator('[data-unit]').innerText()).includes(en ? 'billion' : locale ? 'млрд' : 'mlrd'));
    await page.locator('[data-full-numbers]').check();
    assert.equal(await count('[data-latest-value]'), dollars('2025'));
    assert.ok((await page.locator('[data-difference]').textContent()).replace(/[\s,]/g,'').includes(String(dollars('2025') - dollars('2024'))));
    await page.locator('.languages summary').click();
    await follow(() => page.locator(en ? '.languages a[lang=ru]' : '.languages a[lang=en]').click());
    await page.locator('[data-comparison-values]').waitFor();
    assert.equal(await page.locator('[data-history-year]').inputValue(), '2025');
    assert.equal(await page.locator('[data-compare-year]').inputValue(), '2024');
    assert.equal(await count('[data-latest-value]'), dollars('2025'));
    await page.locator('[data-full-numbers]').uncheck();
    assert.ok(await count('[data-latest-value]') < 100000);
    await go('catalog/?year=2025');
    const tradeRow = '[data-entry=siat-trade-turnover] [data-value]';
    await page.locator('[data-full-numbers]').check();
    assert.equal(await count(tradeRow), dollars('2025'));
    await go('regions/?indicator=trade-turnover&year=2025');
    await page.locator('[data-full-numbers]').check();
    assert.ok(await count('.region-cell span:last-child >> nth=0') > 1e8);
    await go('catalog/');
    const firstRow = page.locator('[data-entry]:visible').first();
    for (const [query, id, approximate] of en ? [['teacher salary','siat-wage-education',false],['inflaton','siat-inflation',true]]
      : [['зарплата учителей','siat-wage-education',false],['инфлция','siat-inflation',true],['kambagʻallik','siat-poverty-rate',false]]) {
      await page.locator('[data-filter=search]').fill(query);
      assert.equal(await firstRow.getAttribute('data-entry'), id);
      assert.equal(await page.locator('[data-approximate]').isVisible(), approximate);
    }
    await page.locator('[data-filter=search]').fill('космодром');
    assert.ok(await page.locator('[data-nothing]').isVisible());
    await page.locator('[data-filter=search]').fill('Samarkand');
    await page.locator('[data-place=samarkand]').click();
    assert.equal(await page.locator('.profile-table tbody tr').count(), 21);
    assert.equal(await page.locator('.profile-cards a').count(), 4);
    await follow(() => page.locator('.profile-cards a').nth(1).click());
    await page.locator('[data-area-select]').waitFor();
    assert.equal(await page.locator('[data-area-select]').inputValue(), 'samarkand');
    assert.match(await page.locator('[data-profile]').getAttribute('href'), /regions\/samarkand\/$/);
    await go('catalog/siat-gdp/');
    assert.equal(await page.locator('[data-facts] > div').count(), 4);
    await page.locator('[data-full-numbers]').check();
    assert.match((await page.locator('[data-facts]').innerText()).replace(/[\s,]/g,''), /2126818600000000/);
    await go('catalog/calc-natural-increase/');
    assert.equal(await page.locator('[data-related]').count(),2);
    // Suggestions in the home page search
    await go('');
    await page.locator('#home-search').pressSequentially(en ? 'infl' : 'инфл');
    await page.locator('#search-suggestions li').first().waitFor();
    await page.locator('#home-search').press('Escape');
    assert.ok(await page.locator('#search-suggestions').isHidden());
    await page.locator('#home-search').press('End');
    await page.locator('#home-search').pressSequentially(en ? 'a' : 'я');
    await page.locator('#search-suggestions li').first().waitFor();
    await page.locator('#home-search').press('ArrowDown');
    assert.equal(await page.locator('#search-suggestions [aria-selected=true]').count(), 1);
    await follow(() => page.locator('#home-search').press('Enter'));
    await page.waitForURL('**/catalog/siat-inflation/');
    // Currency converter
    await go('catalog/cbu-usd/');
    const usd = JSON.parse(await page.locator('[data-rates]').textContent()).USD.value;
    const converted = () => page.locator('[data-result] strong').textContent().then(text => Number(en ? text.replaceAll(',', '') : text.replace(/\s/g, '').replace(',', '.')));
    await page.locator('[data-amount]').fill('250');
    assert.ok(Math.abs(await converted() - 250 * usd) < .01);
    await page.locator('[data-swap]').click();
    await page.locator('[data-amount]').fill('1 000 000');
    assert.ok(Math.abs(await converted() - 1e6 / usd) < .01);
    await page.locator('[data-amount]').fill('abc');
    assert.equal(await page.locator('[data-amount]').getAttribute('aria-invalid'), 'true');
    // Chart period and image
    const allPoints = Number(await page.locator('#observation').getAttribute('max'));
    await page.locator('[data-range="1"]').click();
    assert.ok(Number(await page.locator('#observation').getAttribute('max')) < allPoints);
    await page.locator('.trend').hover({ position:{ x:200, y:80 } });
    assert.ok(await page.locator('.chart-tip').isVisible());
    const [image] = await Promise.all([page.waitForEvent('download'), page.locator('[data-save-chart]').click()]);
    assert.match(image.suggestedFilename(), /^cbu-usd-(ru|uz|en)\.png$/);
    // Catalogue groups
    await go('catalog/');
    const listed = () => page.locator('[data-entry]:visible').count();
    const short = await listed();
    assert.ok(short < 80);
    await page.locator('[data-group=population] [data-more]').click();
    assert.equal(await page.locator('[data-group=population] [data-entry]:visible').count(), 18);
    await page.locator('[data-category=wages]').click();
    assert.equal(await listed(), 19);
    assert.equal(new URL(page.url()).searchParams.get('topic'), 'wages');
    await page.locator('[data-category=""]').click();
    assert.equal(await listed(), short + 13);
    // Topic page
    await go('topics/wages/');
    assert.equal(await page.locator('[data-bar]').count(), 20);
    assert.equal(await page.locator('[data-card]').count(), 4);
    // Comparison
    await go('compare/');
    await page.locator('[data-remove]').first().waitFor();
    assert.equal(await page.locator('[data-legend] li').count(), 2);
    await page.locator('[data-add] select').selectOption('cbu-usd');
    assert.equal(await page.locator('[data-legend] li').count(), 3);
    assert.equal(new URL(page.url()).searchParams.get('s'), 'siat-exports.siat-imports.cbu-usd');
    await page.locator('[data-remove=siat-exports]').click();
    // Colours stay with their series after another one is removed.
    assert.deepEqual(await page.locator('[data-legend] i').allTextContents(), ['2', '3']);
    await page.reload();
    await page.locator('[data-remove=cbu-usd]').waitFor();
    assert.equal(await page.locator('.compare-plot polyline').count(), 2);
    await page.locator('[data-add] select').selectOption('siat-trade-balance');
    assert.ok(await page.locator('[data-drawing]').isHidden());
    await page.locator('[data-preset]').first().click();
    assert.ok(await page.locator('[data-drawing]').isVisible());
    assert.ok(await page.locator('.compare-table tbody tr').count() > 5);
    // Countries
    await go('countries/');
    await page.locator('[data-indicator]').selectOption('fertility');
    assert.equal(await page.locator('[data-bar]').count(), 11);
    assert.equal(await page.locator('[data-bar]').first().getAttribute('data-bar'), 'afg');
    await page.locator('[data-country=wld]').click();
    await page.locator('[data-country=kgz]').click();
    await page.locator('[data-country=tur]').click();
    assert.equal(await page.locator('.compare-plot polyline').count(), 4);
    await page.reload();
    await page.locator('[data-country=tur][aria-pressed=true]').waitFor();
    assert.equal(await page.locator('[data-indicator]').inputValue(), 'fertility');
    assert.ok(await page.locator('[data-country=rus]').isDisabled());
    // The menu keeps extra pages under one button on wide screens
    await go('');
    await page.locator('.more-links summary').click();
    assert.equal(await page.locator('.more-links a:visible').count(), 5);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.more-links a:visible').count(), 0);
    // Suggestions stay above the live panel
    await page.locator('#home-search').pressSequentially(en ? 'wage' : 'зарплата');
    const option = page.locator('.home-search [role=option]').last();
    await option.waitFor();
    assert.ok(await option.evaluate(element => {
      const box = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }));
    const digits = async selector => Number((await page.locator(selector).first().textContent()).replace(/\D/g, ''));
    assert.ok(await digits('[data-people]') > 39_000_000);
    // You in numbers. The choice is kept after "#" and survives a reload.
    await page.locator('[data-birth] select').selectOption('2010');
    await page.locator('[data-birth] button').click();
    await page.locator('[data-actions]').waitFor();
    assert.equal(await digits('[data-card=births] strong'), 634810);
    await page.locator('[data-region]').selectOption('samarkand');
    assert.equal(new URL(page.url()).hash, '#2010.samarkand');
    await page.reload();
    await page.locator('[data-region-panel]').waitFor();
    assert.equal(await page.locator('[data-year]').textContent(), '2010');
    await page.locator('[data-step="-1"]').click();
    assert.equal(await page.locator('[data-year]').textContent(), '2009');
    assert.equal(await page.locator('.pyramid-plot .own').getAttribute('data-age'), '3');
    const picture = page.waitForEvent('download');
    await page.locator('[data-card-save]').click();
    assert.equal((await picture).suggestedFilename(), 'uzstatistika-2009.png');
    // My money
    await go('money/');
    await page.locator('[data-samples]').waitFor();
    await page.locator('[data-sample=""]').click();
    assert.equal(await page.locator('[data-own-rate]').textContent(), '—');
    await page.locator('[data-spend=food]').fill('1 000 000');
    assert.equal(await page.locator('[data-extra] li').count(), 1);
    await page.locator('[data-salary]').fill('10000000');
    assert.equal(await digits('[data-net]'), 8_800_000);
    await page.locator('[data-kind]').selectOption('net');
    assert.equal(await digits('[data-net]'), 10_000_000);
    await page.locator('[data-region]').selectOption('navoi');
    await page.locator('[data-sector]').selectOption('finance');
    assert.equal(await page.locator('[data-wages] li').count(), 4);
    await page.locator('[data-previous]').fill('9000000');
    assert.ok(await page.locator('[data-real]').isVisible());
    await page.locator('[data-from]').selectOption('2020');
    assert.equal(await page.locator('[data-power] li').count(), 6);
    assert.equal(page.url(), origin + base + locale + 'money/');
    // Visitors
    await go('visitors/');
    await page.locator('[data-price]:enabled').fill('25 000');
    assert.equal(await page.locator('[data-words]').textContent(), 'yigirma besh ming soʻm');
    await page.locator('[data-country]').selectOption('jpn');
    assert.equal(await page.locator('[data-duel] > div').count(), 8);
    assert.ok(await page.locator('[data-next-holiday]').isVisible());
    // Draw the chart with a mouse, then with the keyboard
    await go('draw/');
    const area = await page.locator('[data-drawing]').boundingBox();
    await page.mouse.move(area.x + area.width * .5, area.y + area.height / 2);
    await page.mouse.down();
    await page.mouse.move(area.x + area.width - 4, area.y + area.height / 3, { steps:5 });
    await page.mouse.up();
    for (let round = 0; round < 6; round++) {
      if (round) {
        await page.locator('[data-keys]').focus();
        for (let year = 0; year < 50; year++) await page.keyboard.press('ArrowRight');
      }
      await page.locator('[data-check]').click();
      assert.match(await page.locator('[data-score]').textContent(), /^\d{1,3}$/);
      await page.locator('[data-next]').click();
    }
    assert.ok(await page.locator('[data-final]').isVisible());
    assert.equal(await page.locator('[data-summary] li').count(), 6);
    await page.locator('[data-again]').click();
    assert.ok(await page.locator('[data-check]').isDisabled());
    // A choice made before the page script arrives still counts.
    let release;
    const held = new Promise(done => { release = done; });
    const scripts = url => url.pathname.startsWith(base + '_astro/') && url.pathname.endsWith('.js');
    const wait = async route => { await held; await route.fallback(); };
    await page.route(scripts, wait);
    await page.goto(origin + base + locale + 'versus/', { waitUntil:'commit' });
    await page.locator('[data-side=a]').selectOption('navoi');
    await page.locator('[data-swap]').click();
    assert.equal(new URL(page.url()).search, '');
    release();
    await page.waitForLoadState();
    await page.unroute(scripts, wait);
    assert.equal(new URL(page.url()).searchParams.get('b'), 'navoi');
    // Two regions. Choosing the region of the other side swaps them.
    await go('versus/?a=navoi&b=surkhandarya');
    assert.equal(await page.locator('[data-row]').count(), 14);
    assert.equal((await page.locator('[data-score]').textContent()).replace(/\s/g, ''), '9:0');
    await page.locator('[data-side=a]').selectOption('surkhandarya');
    assert.equal(new URL(page.url()).search, '?a=surkhandarya&b=navoi');
    assert.equal((await page.locator('[data-score]').textContent()).replace(/\s/g, ''), '0:9');
    assert.match(await page.locator('[data-link=b]').getAttribute('href'), /regions\/navoi\/$/);
    await go('versus/?a=nowhere&b=constructor');
    assert.equal(await page.locator('[data-side=a]').inputValue(), 'tashkent-city');
    await go('sports/');
    await page.locator('[data-filter=q]').fill('4x100');
    assert.equal(await page.locator('[data-athlete]:visible').count(), 4);
    assert.equal(await page.locator('[data-total]').textContent(), '1');
    assert.deepEqual(errors, []);
  }));
  await checkOffline();
  console.log('Verified mobile and desktop layouts, offline fallback, search, charts, personal pages, regional and team results.');
} finally {
  await browser.close();
}

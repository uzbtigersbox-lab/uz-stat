import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { hasPreview, previews, previewSvg, textWidth, wrap } from '../src/preview.mjs';
import { catalog, regional } from '../src/snapshots.mjs';
import { versusData, versusHtml, versusRows, versusScore } from '../src/versus.mjs';

test('every link preview has complete text that fits the picture', () => {
  assert.equal(new Set(previews.map(({ lang, page }) => `${lang}/${page}`)).size, previews.length);
  for (const entry of catalog.entries) assert.ok(hasPreview(`catalog/${entry.id}`), entry.id);
  for (const { lang, page, make } of previews) {
    const svg = previewSvg(make());
    assert.doesNotMatch(svg, /undefined|NaN|null|Infinity/, `${lang} ${page}`);
    for (const [, y, size, content] of svg.matchAll(/<text x="72" y="([\d.]+)"[^>]*font-size="(\d+)"[^>]*>([^<]*)/g)) {
      assert.ok(Number(y) < 612, `${lang} ${page} is too tall: ${content}`);
      if (lang === 'en') assert.doesNotMatch(content, /[А-Яа-я]/);
      assert.ok(textWidth(content.replace(/&#\d+;/g, 'x'), Number(size)) <= 1070, `${lang} ${page}: ${content}`);
    }
  }
});

test('long names wrap between words', () => {
  assert.deepEqual(wrap('one two three', 10, 45), ['one two', 'three']);
  assert.deepEqual(wrap('indivisible', 10, 5), ['indivisible']);
});

test('two regions are compared by the same values as in the source', () => {
  const data = versusData(regional.indicators, catalog.entries);
  const latest = id => regional.indicators.find(item => item.id === id).series.at(-1).values;
  assert.equal(data['average-wage'].values.navoi, latest('average-wage').navoi);
  assert.equal(data['urban-share'].values.navoi, Math.round(latest('urban-population').navoi / latest('population').navoi * 1000) / 10);
  // Births per thousand residents of the country stay close to the published total.
  assert.ok(data['births-rate'].values.uzb > 20 && data['births-rate'].values.uzb < 26);
  for (const [id, { values }] of Object.entries(data)) assert.equal(Object.values(values).filter(Number.isFinite).length, 15, id);
  for (const lang of ['uz', 'ru', 'en']) {
    for (const { id } of regional.regions) {
      const other = id === 'navoi' ? 'fergana' : 'navoi';
      const rows = versusRows(data, id, other, lang), html = versusHtml(rows, { a:id, b:other }, lang);
      assert.doesNotMatch(html, /undefined|NaN|null|Infinity/);
      if (lang === 'en') assert.doesNotMatch(html, /[А-Яа-я]/);
      const forward = versusScore(rows), back = versusScore(versusRows(data, other, id, lang));
      assert.deepEqual([forward.a, forward.b], [back.b, back.a]);
      assert.ok(forward.a + forward.b <= forward.total);
    }
  }
});

test('lower unemployment and poverty count as better', () => {
  const data = versusData(regional.indicators, catalog.entries);
  const rows = versusRows(data, 'navoi', 'surkhandarya', 'en').flatMap(group => group.rows);
  for (const id of ['unemployment', 'poverty-rate']) {
    const row = rows.find(item => item.id === id);
    assert.equal(row.winner, row.a.value < row.b.value ? 'a' : 'b');
  }
  assert.equal(rows.find(item => item.id === 'population').winner, '');
});

test('the service worker keeps working code', () => {
  const source = readFileSync(new URL('../src/service-worker.js', import.meta.url), 'utf8');
  assert.doesNotThrow(() => new Function('self', 'caches', source));
});

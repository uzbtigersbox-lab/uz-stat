import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../data/catalog.json' with { type: 'json' };
import regional from '../data/regions.json' with { type: 'json' };
import { applyPublishedEntries, catalogCopy, isPeriod, normalizeSearch, searchTerms, selectionCsv } from '../src/catalog.mjs';
import { applyRegionalSnapshot, compareRegions, regionalComparisonCsv } from '../src/regions.mjs';
import { annualChange } from '../src/year-comparison.mjs';
import { definitions } from '../scripts/catalog-siat-definitions.mjs';

const get = id => catalog.entries.find(item => item.id === id);
test('every SIAT definition has an export and both translations', () => {
  for (const def of definitions) assert.ok(get('siat-' + def.id), def.id);
  for (const entry of catalog.entries) {
    for (const lang of ['uz','ru']) {
      assert.ok(entry.title[lang] && entry.unit[lang] && catalogCopy[lang].categories[entry.category], entry.id);
    }
    assert.ok(isPeriod(entry.retrieved_at, 10));
    assert.ok(entry.series.length);
    assert.ok(entry.series.every((point, i) => isPeriod(point.period) && Number.isFinite(point.value)
      && (!i || point.period > entry.series[i - 1].period)), entry.id);
  }
});

test('search includes aliases, currencies, categories and both languages', () => {
  for (const [id, query] of [['siat-inflation','инфляция'], ['cbu-usd','курс USD'],
    ['siat-transport-inflation','инфляция транспорт'], ['siat-wage-health', 'зарплаты здравоохранение']]) {
    const entry = get(id);
    assert.ok(normalizeSearch(query).split(' ').every(word => searchTerms(entry).includes(word)), query);
    const csv = selectionCsv([{ entry, point: entry.series.at(-1) }], 'ru');
    assert.ok(csv[1].includes(entry.source.url));
  }
});

test('broken feeds cannot erase history, while an annual summary can roll forward', () => {
  const old = get('siat-inflation');
  for (const series of [old.series.slice(-1), [null], [], [...old.series, { period:'2099-13', value:7 }]]) {
    assert.equal(applyPublishedEntries([old], [{ ...old, series }])[0], old);
  }
  const index = { ...old, series:[{ period:'2025-02', value:1 }] };
  const latest = { ...index, series:[{ period:'2025-03', value:2 }] };
  assert.equal(applyPublishedEntries([index], [latest], {annualIndex:true})[0].series[0].value, 2);
  assert.equal(applyPublishedEntries([index], [latest])[0], index);
  assert.equal(annualChange({ ...index, series: [...index.series, { period:'2026-03', value:2 }] }, 'ru'), '');
  assert.equal(annualChange({ ...index, series: [...index.series, { period:'2026-02', value:2 }] }, 'ru'), '+1 п. п.');
});

test('regional comparisons preserve all territories and reject missing years', () => {
  for (const metric of regional.indicators) {
    assert.ok(get('siat-' + metric.id));
    const last = metric.series.at(-1);
    const first = metric.series[0];
    const rows = compareRegions(regional.regions, last.values, 'ru', 'change', first.values);
    assert.equal(rows.length, 14);
    assert.ok(rows.every((row,i) => Number.isFinite(row.difference) && (!i || row.difference <= rows[i-1].difference)));
    assert.equal(regionalComparisonCsv(rows, metric, last.period, first.period, 'ru').length, 15);
    const truncated = { indicators: [{ ...metric, series: [last] }] };
    const updated = applyRegionalSnapshot(regional, truncated);
    assert.equal(updated.find(item => item.id === metric.id), metric);
  }
});

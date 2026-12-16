import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, regional } from '../src/snapshots.mjs';
import { applyPublishedEntries, catalogCopy, isPeriod, normalizeSearch, searchTerms, selectionCsv } from '../src/catalog.mjs';
import { applyRegionalSnapshot, compareRegions, regionalComparisonCsv } from '../src/regions.mjs';
import { amount, magnitude, displayUnit, observationDate, observationLabel } from '../src/display.mjs';
import { annualChange } from '../src/year-comparison.mjs';
import { definitions } from '../scripts/catalog-siat-definitions.mjs';
import { currencies, features, rate, sparkline, summary } from '../src/overview.mjs';
import paths from '../src/region-paths.json' with {type:'json'};

const get = id => catalog.entries.find(item => item.id === id);
test('every SIAT definition has an export and three translations', () => {
  for (const def of definitions) assert.ok(get('siat-' + def.id), def.id);
  for (const entry of catalog.entries) {
    for (const lang of ['uz','ru','en']) {
      assert.ok(entry.title[lang] && entry.unit[lang] && catalogCopy[lang].categories[entry.category], entry.id);
    }
    assert.ok(isPeriod(entry.retrieved_at, 10));
    assert.ok(entry.series.length);
    assert.ok(entry.series.every((point, i) => isPeriod(point.period) && Number.isFinite(point.value)
      && (!i || point.period > entry.series[i - 1].period)), entry.id);
  }
});

test('search includes aliases, currencies, categories and all three languages', () => {
  for (const [id, query] of [['siat-quarterly-population', 'жителей'], ['siat-trade-turnover', 'total trade'], ['cbu-usd','USD exchange'], ['siat-inflation','инфляция'], ['cbu-usd','курс USD'],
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

test('homepage charts use comparable periods and valid units', () => {
  for (const { id, key } of features) {
    const entry = get(id);
    const scale = { population:1000, gdp:1e9, wage:1, inflation:1 }[key];
    const {value, path} = summary(entry, 'ru');
    assert.ok(path.startsWith('M0 ') && !/NaN|Infinity/.test(path));
    assert.ok(Math.abs(Number(value.replace(/\s/g,'').replace(',','.')) - entry.series.at(-1).value * scale) < .0051);
  }
  const rows = [{period:'2025-09',value:2},{period:'2025-12',value:10},{period:'2026-09',value:3}];
  assert.equal(sparkline({cumulative:true,series:rows}),sparkline({series:[rows[0],rows[2]]}));
  for (const code of currencies) {
    const entry = get('cbu-' + code.toLowerCase());
    assert.equal(rate(entry,'uz').date,entry.series.at(-1).period);
  }
  assert.deepEqual(Object.keys(paths).sort(),regional.regions.map(r => r.id).sort());
});

test('population uses dated full counts throughout the UI and raw units in CSV', () => {
  const entry = { ...get('siat-quarterly-population'), series:[
    {period:'2025-09', value:38843.1}, {period:'2026-09', value:39535.2},
  ] };
  const point = entry.series.at(-1);
  const spaces = value => value.replace(/\s/g, ' ');
  for (const lang of ['ru','uz']) {
    const card = summary(entry,lang);
    assert.equal(spaces(card.value), '39 535 200');
    assert.equal(card.value, amount(entry, point.value, lang));
    assert.equal(spaces(card.context), '+692 100 ' + displayUnit(entry,lang));
    assert.equal(card.date, '2026-10-01');
    assert.equal(card.period, lang === 'ru' ? '1 октября 2026' : '2026-yil 1-oktabr');
  }
  assert.match(selectionCsv([{entry,point}], 'ru')[1], /,2026-09,39535\.2,"тыс\. чел\."/);
  assert.equal(observationDate(entry, '2025-12'), '2026-01-01');
  assert.equal(observationLabel({id:'population'}, '2026', 'ru'), '1 января 2026');
  assert.equal(observationLabel(get('siat-quarterly-gdp-ytd'), '2026-09', 'ru'), 'январь – сентябрь 2026');
  assert.equal(spaces(amount(get('siat-average-wage'), 12345, 'ru')), '12 345');
  assert.equal(spaces(amount(get('siat-gdp-per-capita'), 12345.6, 'ru')), '12 345 600');
  assert.equal(amount(entry, 0, 'ru'), '0');
});

test('large values are expanded consistently, including negative balances and comparisons', () => {
  const trade = get('siat-trade-turnover');
  const spaces = value => value.replace(/\s/g,' ');
  assert.equal(spaces(amount(trade, 82763.5, 'ru')), '82 763 500 000');
  assert.equal(spaces(magnitude(trade, 82763.5, 'ru')), '82 миллиарда 763 миллиона 500 тысяч');
  assert.equal(spaces(magnitude(trade, 82763.5, 'en')), '82 billion 763 million 500 thousand');
  assert.equal(spaces(magnitude(trade, 82763.5, 'uz')), '82 milliard 763 million 500 ming');
  assert.equal(amount(trade, 82763.5 - 67238.4, 'en', true), '+15,525,100,000');
  assert.equal(amount(get('siat-trade-balance'), -14267.7, 'en'), '-14,267,700,000');
  assert.equal(amount(get('siat-quarterly-gdp-ytd'), 1755485.8, 'en'), '1,755,485,800,000,000');
  assert.equal(amount(get('siat-physicians'), 13.5, 'en'), '13.5');
  assert.equal(observationLabel(get('siat-quarterly-population'), '2025-12', 'en'), '1 January 2026');
  assert.equal(observationLabel(get('siat-quarterly-gdp-ytd'), '2026-09', 'en'), 'January–September 2026');
  for (const area of regional.regions) assert.ok(area.name.en);
  for (const metric of regional.indicators) assert.ok(metric.description.en && metric.unit.en && metric.title.en);
  for (const entry of catalog.entries) assert.ok(entry.source.name.en && (!entry.notes || entry.notes.en));
});

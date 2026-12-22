import countryData from '../data/countries.json' with { type:'json' };
import { applyCountries, countries, countryIndicators, countryRanking, countryYears, validCountryValues } from '../src/countries.mjs';
import { readAmount, convert } from '../src/converter.mjs';
import { topicBars, topicPages } from '../src/topics.mjs';
import { comparable, compareModel, compareSvg, presets } from '../src/compare.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, regional } from '../src/snapshots.mjs';
import { applyPublishedEntries, catalogCopy, isPeriod, latestObservationsByYear, normalizeSearch, searchTerms, selectionCsv } from '../src/catalog.mjs';
import { applyRegionalSnapshot, compareRegions, regionalComparisonCsv } from '../src/regions.mjs';
import { amount, numberParts, displayUnit, observationDate, observationLabel } from '../src/display.mjs';
import { annualChange } from '../src/year-comparison.mjs';
import { definitions } from '../scripts/catalog-siat-definitions.mjs';
import { currencies, features, rate, sparkline, summary } from '../src/overview.mjs';
import { comparableTrend, chartGeometry } from '../src/trend.mjs';
import { findRegions, searchCatalog } from '../src/search.mjs';
import { headline, keyFacts, pageDescription, pageTitle } from '../src/insights.mjs';
import { regionProfile } from '../src/regions.mjs';
import { miniTrend, recentPoints, scaleTicks, trendRanges } from '../src/trend.mjs';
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

test('year-to-date trends compare the same months and leave missing years blank', () => {
  const entry = { ...get('siat-quarterly-gdp-ytd'), series:[
    {period:'2022-09', value:30}, {period:'2022-12', value:40},
    {period:'2023-09', value:35}, {period:'2025-09', value:46},
  ] };
  const trend = comparableTrend(entry);
  assert.deepEqual(trend.series.map(point => point.period), ['2022-09','2023-09','2025-09']);
  assert.deepEqual(chartGeometry(trend, 'ru').groups.map(group => group.length), [2,1]);
  assert.deepEqual(chartGeometry(entry, 'ru').groups.map(group => group.length), [2,1,1]);
  const singleYear = { ...entry, series:entry.series.slice(0,2) };
  assert.equal(comparableTrend(singleYear), singleYear);
  const regular = { ...entry, cumulative:false };
  assert.equal(comparableTrend(regular), regular);
});

test('homepage charts use comparable periods and valid units', () => {
  for (const { id, key } of features) {
    const entry = get(id);
    const scale = { population:1000, gdp:1e9, wage:1, inflation:1 }[key];
    const {value, path} = summary(entry, 'ru');
    assert.ok(path.startsWith('M0 ') && !/NaN|Infinity/.test(path));
    if (key === 'gdp') {
      assert.equal(value, numberParts(entry, entry.series.at(-1).value, 'ru').number);
      assert.match(summary(entry, 'ru').unit, /сумов/);
      continue;
    }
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
  assert.equal(spaces(amount(trade, 82763.5, 'ru')), '82,76 млрд');
  assert.equal(spaces(amount(trade, 82763.5, 'en')), '82.76 billion');
  assert.equal(spaces(amount(trade, 82763.5, 'uz')), '82,76 mlrd');
  assert.equal(spaces(amount({...trade,fullNumbers:true}, 82763.5, 'ru')), '82 763 500 000');
  assert.equal(amount({...trade,fullNumbers:true}, 82763.5 - 67238.4, 'en', true), '+15,525,100,000');
  assert.equal(spaces(amount(get('siat-trade-balance'), -14267.7, 'en')), '-14.27 billion');
  assert.equal(spaces(amount(get('siat-quarterly-gdp-ytd'), 1755485.8, 'en')), '1,755.49 trillion');
  assert.equal(spaces(amount(get('siat-quarterly-gdp-ytd'), 1755485.8, 'ru')), '1 755,49 трлн');
  assert.equal(amount({...get('siat-quarterly-gdp-ytd'),fullNumbers:true}, 1755485.8, 'en'), '1,755,485,800,000,000');
  assert.equal(amount(get('siat-physicians'), 13.5, 'en'), '13.5');
  assert.equal(observationLabel(get('siat-quarterly-population'), '2025-12', 'en'), '1 January 2026');
  assert.equal(observationLabel(get('siat-quarterly-gdp-ytd'), '2026-09', 'en'), 'January–September 2026');
  for (const area of regional.regions) assert.ok(area.name.en);
  for (const metric of regional.indicators) assert.ok(metric.description.en && metric.unit.en && metric.title.en);
  for (const entry of catalog.entries) assert.ok(entry.source.name.en && (!entry.notes || entry.notes.en));
});

test('derived indicators match only common periods and complementary shares sum to 100', () => {
  const calculated = catalog.entries.filter(entry => entry.inputs);
  assert.equal(calculated.length, 8);
  for (const entry of calculated) {
    const [first, second] = entry.inputs.map(input => get(input.id));
    assert.equal(first.unit.ru, second.unit.ru);
    for (const point of entry.series) {
      const a = first.series.find(row => row.period === point.period).value;
      const b = second.series.find(row => row.period === point.period).value;
      const expected = entry.unit.ru === '%' ? 100 * a / (a + b) : a - b;
      assert.ok(Math.abs(expected - point.value) < 1e-7, entry.id + ' ' + point.period);
    }
  }
  for (const [a,b] of [['urban-share','rural-share'],['exports-share','imports-share'],
    ['monthly-exports-share-ytd','monthly-imports-share-ytd']]) {
    const pair = [a,b].map(id => get('calc-' + id));
    for (const {period,value} of pair[0].series) {
      assert.ok(Math.abs(value + pair[1].series.find(row => row.period === period).value - 100) < 1e-7);
    }
  }
});

const searchable = catalog.entries.map(entry => ({ id:entry.id, title:entry.title, searchText:searchTerms(entry) }));
const first = (query, lang = 'ru') => searchCatalog(searchable, query, lang).entries[0]?.id;

test('search understands word forms, synonyms, typos and Uzbek Cyrillic', () => {
  for (const [lang, query, id] of [
    ['ru','бедность','siat-poverty-rate'], ['ru','врачи','siat-physicians'], ['ru','зарплата учителей','siat-wage-education'],
    ['ru','туризм','siat-inbound-tourist-trips'], ['ru','рождаемость','wdi-fertility'], ['ru','миграция','wdi-net-migration'],
    ['ru','ВВП','siat-quarterly-gdp-ytd'], ['ru','доллар','cbu-usd'], ['ru','инфлция','siat-inflation'], ['ru','инфляция в Узбекистане 2025','siat-inflation'],
    ['uz','oʻqituvchilar maoshi','siat-wage-education'], ['uz','kambagʻallik','siat-poverty-rate'], ['uz','иш ҳақи','siat-average-wage'],
    ['en','teacher salary','siat-wage-education'], ['en','inflaton','siat-inflation'], ['en','poverty','siat-poverty-rate'],
  ]) assert.equal(first(query, lang), id, query);
  assert.equal(searchCatalog(searchable, 'инфлция', 'ru').approximate, true);
  assert.equal(searchCatalog(searchable, 'инфляция', 'ru').approximate, false);
  assert.equal(searchCatalog(searchable, '', 'ru').entries.length, catalog.entries.length);
  assert.equal(searchCatalog(searchable, 'космодром', 'ru').entries.length, 0);
  assert.deepEqual(findRegions('население Самарканда'), ['samarkand']);
  assert.deepEqual(findRegions('инфляция'), []);
  for (const region of regional.regions) for (const lang of ['ru','uz','en']) {
    assert.ok(findRegions(region.name[lang]).includes(region.id), region.name[lang]);
  }
});

test('every indicator has a unique title, a description, an explanation and consistent facts', () => {
  for (const lang of ['ru','uz','en']) {
    const titles = catalog.entries.map(entry => pageTitle(entry, lang));
    assert.equal(new Set(titles).size, titles.length);
    for (const entry of catalog.entries) {
      assert.match(pageTitle(entry, lang) + pageDescription(entry, lang), /Узбекистан|Oʻzbekiston|Uzbek|сум|soʻm/, entry.id);
      assert.ok(entry.notes?.[lang], entry.id);
      const text = JSON.stringify([keyFacts(entry, lang), pageDescription(entry, lang), headline(entry, lang)]);
      assert.doesNotMatch(text, /NaN|undefined|Infinity|\.\./, entry.id);
    }
  }
  const gdp = keyFacts(get('siat-quarterly-gdp-ytd'), 'ru');
  assert.equal(gdp[0].value, annualChange(get('siat-quarterly-gdp-ytd'), 'ru'));
});

test('chart gridlines are round, evenly spaced and cover the data', () => {
  for (const entry of catalog.entries) {
    const values = entry.series.map(point => point.value);
    const low = Math.min(...values), high = Math.max(...values);
    const ticks = scaleTicks(low, high);
    assert.ok(ticks[0] >= high - 1e-6 && ticks.at(-1) <= low + 1e-6 && ticks.length <= 6, entry.id + ' ' + ticks);
    for (const lang of ['ru','uz','en']) {
      const { groups, left, right, top, bottom } = chartGeometry(comparableTrend(entry), lang);
      assert.ok(groups.flat().every(([x, y]) => x >= left - .01 && x <= right + .01 && y >= top - .01 && y <= bottom + .01), entry.id);
      for (const width of [280, 620, 900]) {
        const chart = chartGeometry(comparableTrend(entry), lang, width);
        assert.ok(chart.right - chart.left > width * .55, entry.id);
        assert.ok(chart.years.every((tick, i) => !i || tick.x - chart.years[i - 1].x > 38), entry.id);
      }
    }
  }
});

test('region profiles match the ranking and national shares', () => {
  for (const { id } of regional.regions) {
    const rows = regionProfile(id, regional.indicators, catalog.entries);
    assert.equal(rows.length, regional.indicators.length);
    assert.ok(rows.every(row => row.rank >= 1 && row.rank <= 14 && Number.isFinite(row.value)));
  }
  const shares = regional.regions.map(({ id }) => regionProfile(id, regional.indicators, catalog.entries).find(row => row.metric.id === 'population').share);
  assert.ok(Math.abs(shares.reduce((sum, value) => sum + value) - 100) < .01);
});

test('currency converter reads local number formats and converts through soums', () => {
  for (const [text, value] of [['1 000,50', 1000.5], ['1,000.50', 1000.5], ['1.000,5', 1000.5], ['100', 100], ['12,5', 12.5], ['1,000', 1000], ['0', 0]]) assert.equal(readAmount(text), value, text);
  for (const text of ['', 'abc', '-5', '1e9', '1.2.3']) assert.equal(readAmount(text), null, text);
  const rates = { USD:{ value:12000 }, RUB:{ value:150 } };
  assert.equal(convert(100, 'USD', 'UZS', rates), 1_200_000);
  assert.equal(convert(1, 'USD', 'RUB', rates), 80);
  assert.equal(convert(12000, 'UZS', 'USD', rates), 1);
});

test('topic pages cover every category with existing series', () => {
  assert.deepEqual(Object.keys(topicPages).sort(), [...new Set(catalog.entries.map(entry => entry.category))].sort());
  const ids = new Set(catalog.entries.map(entry => entry.id));
  for (const [id, topic] of Object.entries(topicPages)) {
    assert.equal(new Set(topic.lead).size, 4, id);
    assert.ok(topic.lead.every(key => ids.has(key)), id);
    for (const lang of ['ru', 'uz', 'en']) {
      assert.ok(topic.intro[lang]);
      if (!topic.chart) continue;
      const bars = topicBars(topic.chart, catalog.entries, lang);
      assert.equal(bars.rows.length, topic.chart.ids.length + (topic.chart.total ? 1 : 0), id);
      assert.ok(bars.rows.every(row => row.name && row.width >= 0 && row.width <= 100), id);
    }
  }
  const wages = topicBars(topicPages.wages.chart, catalog.entries, 'en').rows;
  assert.equal(wages.length, 20);
  assert.ok(wages.every((row, i) => !i || row.value <= wages[i - 1].value));
});

test('comparison uses real values for one unit and an index for different units', () => {
  const annual = id => { const entry = catalog.entries.find(item => item.id === id); return { ...entry, series:latestObservationsByYear(entry.series) }; };
  const trade = compareModel([annual('siat-exports'), annual('siat-imports')]);
  assert.equal(trade.mode, 'value');
  assert.equal(compareModel([annual('siat-exports'), annual('siat-imports')], { mode:'index' }).mode, 'index');
  const mixed = compareModel([annual('siat-average-wage'), annual('cbu-usd')]);
  assert.equal(mixed.mode, 'index');
  for (const { points } of mixed.lines) assert.equal(points.find(point => point.year === mixed.base).plotted, 100);
  // A balance below zero has no meaningful index against another unit.
  const balance = compareModel([annual('siat-trade-balance'), annual('cbu-usd')]);
  assert.equal(balance.reason, 'no-base');
  assert.equal(balance.lines.length, 0);
  assert.equal(compareModel([{ unit:{ ru:'%' }, series:[{ period:'1990', value:1 }] }, { unit:{ ru:'%' }, series:[{ period:'2020', value:1 }] }]).reason, 'no-common');
  const ids = new Set(catalog.entries.filter(comparable).map(entry => entry.id));
  for (const preset of presets) {
    assert.ok(preset.ids.every(id => ids.has(id)), preset.id);
    for (const lang of ['ru', 'uz', 'en']) for (const width of [290, 900]) {
      const { svg, plot } = compareSvg(compareModel(preset.ids.map(annual)), preset.ids.map((_, i) => i + 1), lang, width);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, preset.id);
      assert.ok(plot.right > plot.left + width * .6, preset.id);
    }
  }
});

test('chart periods and small trend lines stay within the data', () => {
  for (const entry of catalog.entries) {
    assert.doesNotMatch(miniTrend(entry), /NaN|Infinity/, entry.id);
    const ranges = trendRanges(entry.series);
    assert.equal(ranges.at(-1), 0);
    for (const years of ranges.slice(0, -1)) {
      const points = recentPoints(entry.series, years);
      assert.ok(points.length > 2 && points.length < entry.series.length, entry.id);
      assert.equal(points.at(-1), entry.series.at(-1));
    }
  }
});

test('country comparison is complete and rejects damaged updates', () => {
  assert.deepEqual(countryData.indicators.map(item => item.id), countryIndicators.map(item => item.id));
  for (const { id, values } of countryData.indicators) {
    assert.ok(validCountryValues(values), id);
    const years = countryYears(values);
    assert.ok(years.length > 10 && years[0] >= 2023, id);
    const { rows, place, total } = countryRanking(countryIndicators.find(item => item.id === id), values, years[0]);
    assert.equal(rows.length, countries.length);
    assert.ok(place >= 1 && place <= total && total >= 7, id);
  }
  // The catalogue takes the same series from the same release.
  const gdp = countryData.indicators.find(item => item.id === 'gdp-usd').values.uzb.find(([year]) => year === 2024)[1];
  const own = get('wdi-gdp-per-capita-usd').series.find(point => point.period === '2024').value;
  assert.ok(Math.abs(gdp / own - 1) < .02);
  assert.equal(applyCountries(countryData, null), countryData);
  assert.equal(applyCountries(countryData, { ...countryData, source_updated_at:'2020-01-01' }), countryData);
  const broken = structuredClone(countryData);
  broken.indicators[0].values.uzb = broken.indicators[0].values.uzb.slice(0, 3);
  assert.equal(applyCountries(countryData, broken).indicators[0], countryData.indicators[0]);
});

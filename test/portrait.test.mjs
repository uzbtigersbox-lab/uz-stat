import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, regional } from '../src/snapshots.mjs';
import { topics, portraitSeries, choosePeriods, areaSeries } from '../src/portrait.mjs';
import { readFile } from 'node:fs/promises';
import { annualGaps, applyPublishedEntries } from '../src/catalog.mjs';
import { batchSize, indicators, loadWdiCatalog } from '../scripts/catalog-wdi.mjs';
import extract from '../data/raw/catalog/wdi-uzb-20261217.json' with { type:'json' };

test('World Bank catalogue preserves country, units and observations from the release archive', () => {
  const wdi = catalog.entries.filter(entry => entry.source.id === 'wdi');
  assert.equal(extract.country,'UZB');
  assert.equal(indicators.length, new Set(indicators.map(item => item.code)).size);
  assert.equal(wdi.length,indicators.length);
  for (const def of indicators) {
    const entry = wdi.find(item => item.id === def.id);
    assert.ok(entry.source.url.includes('/' + def.code + '?locations=UZ'));
    assert.equal(entry.unit.ru, def.unit.ru);
    const release = extract.indicators[def.code];
    if (!release) continue;
    // In the 16 Dec 2026 release the Bank explicitly withdrew two observations.
    const available = new Set(entry.series.map(point => point.period));
    for (const year of Object.keys(release.values)) {
      if (def.code === 'SE.PRM.ENRR' && ['2000','2001'].includes(year)) continue;
      assert.ok(available.has(year),def.code+' '+year);
    }
  }
});

test('all WDI observations and release dates agree with the archived API responses', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    const first = url.pathname.split('/').at(-1).split(';')[0];
    const batch = 1 + Math.floor(indicators.findIndex(item => item.code === first) / batchSize);
    const file = 'wdi-' + batch + '-' + url.searchParams.get('page') + '.json';
    return new Response(await readFile(new URL('../data/raw/catalog/' + file, import.meta.url)));
  });
  const replay = await loadWdiCatalog({strict:true});
  for (const row of replay) {
    const saved = catalog.entries.find(entry => entry.id === row.id);
    assert.equal(saved.source_updated_at,row.source_updated_at);
    assert.deepEqual(saved.series,row.series,row.id);
  }
});

test('later retrieval cannot replace a newer WDI release with the superseded CSV', () => {
  const entry = catalog.entries.find(e => e.id === 'wdi-primary-enrolment');
  const series = Object.entries(extract.indicators['SE.PRM.ENRR'].values).map(([period,value]) => ({period,value}));
  for (const source_updated_at of [undefined, '2026-11-11', 'bad-date']) {
    const stale = {...entry, source_updated_at, series, retrieved_at:'2099-01-01'};
    for (const annualIndex of [false,true]) {
      assert.equal(applyPublishedEntries([entry],[stale],{annualIndex})[0], entry);
    }
  }
  const next = {...entry, source_updated_at:'2099-01-01', retrieved_at:'2099-01-02'};
  assert.equal(applyPublishedEntries([entry],[next])[0].source_updated_at, next.source_updated_at);
  if (entry.source_updated_at === '2026-12-16') {
    assert.equal(entry.series.find(p => p.period === '2025').value,98.6687815);
    assert.match(annualGaps(entry.series),/2000–2001/);
  }
});

test('annual gaps show only missing years inside the series', () => {
  const rows = periods => periods.map(period => ({period}));
  assert.equal(annualGaps(rows(['1999','2002','2003','2005'])), '2000–2001, 2004');
  assert.equal(annualGaps(rows(['2024-11','2025-03'])), '');
  assert.equal(annualGaps(rows(['2025'])), '');
});

test('WDI keeps the previous batch when the provider fails and refreshes other batches', async t => {
  const previous = catalog.entries.filter(entry => entry.source.id === 'wdi');
  t.mock.method(globalThis,'fetch',async url => {
    const codes = url.pathname.split('/').at(-1).split(';');
    if (codes.includes(indicators[0].code)) return new Response(null,{status:503});
    const rows = codes.flatMap(id => {
      const def = indicators.find(item => item.code === id);
      return previous.find(entry => entry.id === def.id).series.map(({period,value}) =>
        ({countryiso3code:'UZB',date:period,indicator:{id},value}));
    });
    const lastupdated = codes.includes(indicators[batchSize].code) ? '2026-11-11' :
      previous.find(entry => entry.id === indicators.find(item => item.code === codes[0]).id).source_updated_at;
    return Response.json([{pages:1,page:1,lastupdated},rows]);
  });
  const refreshed = await loadWdiCatalog({previous});
  assert.equal(refreshed.length,previous.length);
  assert.equal(refreshed.filter(item => item.retrieved_at).length,2 * batchSize);
  assert.equal(refreshed[0],previous.find(entry => entry.id === indicators[0].id));
});

function checkRows(rows) {
  assert.ok(rows.length >= 2);
  for (const row of rows) {
    assert.equal(row.counts.reduce((sum,n) => sum+n,0),100);
    assert.ok(row.counts.every((n,i) => Number.isInteger(n) && n >= 0 && Math.abs(n-row.shares[i]) < 1.01));
  }
  for (const [a,b] of [[undefined,undefined],['0','no'],[rows.at(-1).year,rows[0].year]]) {
    const {first,last} = choosePeriods(rows,a,b);
    assert.ok(first.year < last.year);
  }
}

test('all portrait topics and regional views have 100 people and comparable years', () => {
  for (const topic of topics) {
    const series = portraitSeries(topic,catalog.entries);
    checkRows(series);
    for (const row of series) {
      topic.ids.forEach((id,i) => assert.equal(row.shares[i],
        catalog.entries.find(entry => entry.id === id).series.find(p => p.period === row.year).value));
    }
    if (['poverty','residence'].includes(topic.id)) {
      for (const {id} of regional.regions) checkRows(areaSeries(topic,regional.indicators,id));
    }
  }
});

test('missing and inconsistent years are excluded, rounding uses largest remainders', () => {
  const topic = topics.find(item => item.id === 'age');
  const entries = topic.ids.map((id, i) => ({id,series:[
    {period:'2020',value:[10,20,30][i]},
    {period:'2021',value:[33.2,33.4,33.4][i]},
    ...(i ? [{period:'2022',value:50}] : []),
  ]}));
  const rows = portraitSeries(topic,entries);
  assert.deepEqual(rows.map(row => row.year),['2021']);
  assert.deepEqual(rows[0].counts,[33,34,33]);
});

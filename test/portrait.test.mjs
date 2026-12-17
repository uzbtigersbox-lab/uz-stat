import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, regional } from '../src/snapshots.mjs';
import { topics, portraitSeries, choosePeriods, areaSeries } from '../src/portrait.mjs';
import { indicators, loadWdiCatalog } from '../scripts/catalog-wdi.mjs';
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
    // WDI can publish revisions on the day of the extract. Never lose a year.
    const available = new Set(entry.series.map(point => point.period));
    for (const year of Object.keys(release.values)) assert.ok(available.has(year),def.code+' '+year);
    if (entry.source.extract) {
      assert.deepEqual(entry.series,Object.entries(release.values).map(([period,value]) => ({period,value})));
    }
  }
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
    return Response.json([{pages:1,page:1},rows]);
  });
  const refreshed = await loadWdiCatalog({previous});
  assert.equal(refreshed.length,previous.length);
  assert.equal(refreshed.filter(item => item.retrieved_at).length,5);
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

import assert from 'node:assert/strict';
import test from 'node:test';
import { athleteSource, athletes, editions, results, teammates } from '../src/sports-data.mjs';
import { medalCounts, searchName } from '../src/sports.mjs';
import { eventName, resultDetail } from '../src/sports-events.mjs';

test('Uzbekistan medal standings through the 2026 Winter Games', () => {
  const archive = results.filter(row => row.year <= 2026);
  for (const [game, games, people, gold, silver, bronze] of [
    ['olympic', 17, 43, 19, 8, 23],
    ['paralympic', 9, 49, 26, 21, 30],
  ]) {
    const medals = archive.filter(row => row.game === game);
    assert.equal(editions.filter(row => row.game === game && row.year <= 2026).length, games);
    assert.equal(new Set(medals.map(row => row.id)).size, people);
    assert.deepEqual(medalCounts(medals, true), { gold, silver, bronze });
  }
  assert.equal(new Set(archive.filter(row => row.medal === 'gold').map(row => row.id)).size, 37);
});

test('the Rio relay counts for four recipients and one team', () => {
  const relay = results.filter(row => row.team === 'para-rio-2016-mens-4x100m-t11-13');
  assert.equal(medalCounts(relay).bronze, 4);
  assert.equal(medalCounts(relay, true).bronze, 1);
  for (const row of relay) {
    assert.equal(teammates(row).length, 3);
    assert.ok(teammates(row).every(member => member.id !== row.id));
    assert.equal(row.mark, '0:43.47');
  }
});

test('distinct namesakes and medal reallocations are preserved', () => {
  const wrestlers = athletes.filter(person => person.name === 'Magomed Ibragimov');
  assert.deepEqual(wrestlers.map(person => person.id).sort(), ['oly-108063', 'oly-136630']);
  assert.deepEqual(results.filter(row => row.id === 'oly-95185').map(row => row.year), [2004, 2000]);
  assert.equal(results.find(row => row.id === 'oly-121234' && row.year === 2012).medal, 'bronze');
});

test('all events have three translations and preserve classes and weight limits', () => {
  for (const row of results) {
    for (const lang of ['ru', 'uz', 'en']) {
      assert.ok(eventName(row.event, lang));
      assert.ok(resultDetail(row, lang));
    }
  }
  assert.equal(searchName("Og'ir"), searchName('Ogʻir'));
  assert.match(eventName("Women's +65kg K44", 'ru'), /Свыше 65 кг K44/);
  assert.match(eventName("Men's -73 kg J2", 'uz'), /73 kg gacha J2/);
  assert.match(eventName("Women's 100 m Butterfly S13", 'ru'), /баттерфляем S13/);
});

test('IPC bouts with shared event URLs have both profiles and a verified date', () => {
  const bouts = results.filter(row => row.year <= 2026 && row.opponent_source);
  assert.equal(bouts.length, 5);
  for (const row of bouts) {
    assert.match(row.opponent_source, /^https:\/\/www\.paralympic\.org\/athletes\/[a-z0-9-]+$/);
    assert.notEqual(athleteSource(row.id), row.opponent_source);
  }
  assert.deepEqual(bouts.map(row => [row.id, row.date, row.opponent_code]).sort(), [
    ['para-asadbek-toshtemirov', '2024-08-31', 'MEX'],
    ['para-davurkhon-karomatov', '2024-09-07', 'GEO'],
    ['para-gulruh-rahimova', '2016-09-10', 'HUN'],
    ['para-sharif-khalilov-0', '2021-08-29', 'BRA'],
    ['para-shirin-sharipov', '2016-09-10', 'AZE'],
  ]);
});

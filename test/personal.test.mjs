import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/snapshots.mjs';
import { drawSvg, roundData, rounds, score } from '../src/draw.mjs';
import { applyLife, guestCountries, validLife, youngerShare } from '../src/life.mjs';
import { populationClock, secondsToday, yearlyPace } from '../src/live.mjs';
import { firstBirthYear, lifeStory, moneyInYear, personalInflation, purchasingPower, realChange, salaryParts, spendingGroups } from '../src/personal.mjs';
import { milestonesHtml, storyCards, storyHtml } from '../src/story.mjs';
import { holidays, nextHoliday, uzbekCyrillic, uzbekNumber } from '../src/uzbek.mjs';

const life = JSON.parse(readFileSync(new URL('../data/life.json', import.meta.url)));
const entries = Object.fromEntries(catalog.entries.map(entry => [entry.id, entry]));
const close = (value, expected, margin = 1e-6) => assert.ok(Math.abs(value - expected) <= margin, `${value} is not ${expected}`);

test('population by age is complete and a broken download never replaces it', () => {
  assert.ok(validLife(life));
  assert.equal(life.people[0].year, firstBirthYear);
  const damaged = structuredClone(life);
  damaged.people.at(-1).women[3] *= 2;
  assert.equal(validLife(damaged), false);
  assert.equal(applyLife(life, damaged), life);
  const shorter = { ...life, cpi:life.cpi.slice(0, -1) };
  assert.equal(applyLife(life, shorter), life);
  assert.equal(applyLife(life, null), life);
  const newer = { ...life, retrieved_at:'2030-01-01' };
  assert.equal(applyLife(life, newer), newer);
  // Land areas that are easy to check
  close(life.world.uzb.area[1], 440_000, 10_000);
  close(life.world.deu.area[1], 349_000, 2_000);
  close(life.world.can.area[1], 8_800_000, 200_000);
  assert.equal(Object.keys(life.world).length, guestCountries.length + 1);
});

test('the share of younger residents follows the age groups', () => {
  const even = { year:2025, women:Array(17).fill(1), men:Array(17).fill(1) };
  close(youngerShare(even, 2020), 100 / 17);
  close(youngerShare(even, 2015), 200 / 17);
  close(youngerShare(even, 2025), 0);
  let previous = 101;
  for (let year = firstBirthYear; year <= 2025; year++) {
    const share = youngerShare(life.people.at(-1), year);
    assert.ok(share < previous && share >= 0);
    previous = share;
  }
});

test('every birth year has a complete story in three languages', () => {
  for (let year = firstBirthYear; year <= life.people.at(-1).year; year++) {
    const story = lifeStory(life, entries, year);
    assert.equal(story.birthsExact, year >= 2010);
    for (const lang of ['uz', 'ru', 'en']) {
      const html = storyHtml(story, lang) + milestonesHtml(story, lang);
      assert.doesNotMatch(html, /undefined|NaN|null|Infinity/, `${year} ${lang}`);
      assert.ok(storyCards(story, lang).length >= (year === life.people.at(-1).year ? 1 : 3));
      if (lang === 'en') assert.doesNotMatch(html, /[А-Яа-я]/);
    }
  }
  assert.equal(lifeStory(life, entries, 2010).births, 634810);
});

test('money calculations', () => {
  const same = personalInflation({ food:110, transport:220 }, { food:10, transport:10 });
  close(same.rate, 10);
  close(same.before, 300);
  // Shares are weighted by last year's cost, not by today's.
  close(personalInflation({ food:200, transport:100 }, { food:100, transport:0 }).rate, 50);
  assert.equal(personalInflation({}, {}).rate, null);
  for (const id of spendingGroups) assert.ok(entries[`siat-${id}-inflation`], id);
  assert.deepEqual(salaryParts(1000), { gross:1000, tax:120, net:880 });
  close(salaryParts(880, true).gross, 1000);
  close(realChange(110, 100, 10), 0);
  close(moneyInYear(100, 2010, 2010, life.cpi), 100);
  close(moneyInYear(moneyInYear(100, 2012, 2020, life.cpi), 2020, 2012, life.cpi), 100);
  assert.equal(moneyInYear(100, 1990, 2020, life.cpi), null);
  close(purchasingPower(500, 2015, life.cpi)[0].value, 500);
});

test('live estimates continue published figures', () => {
  const clock = populationClock([{ period:'2024-09', value:1000 }, { period:'2025-09', value:1365 }]);
  close(clock.perDay, 1000);
  assert.equal(new Date(clock.start).toISOString(), '2025-09-30T19:00:00.000Z');
  close(clock.at(clock.start + 86_400_000), 1_366_000, .01);
  assert.equal(clock.at(clock.start - 1), 1_365_000);
  close(yearlyPace([{ period:'2025', value:365 }]).perDay, 1);
  close(yearlyPace([{ period:'2024', value:366 }]).perDay, 1);
  assert.equal(secondsToday(Date.parse('2026-01-01T19:00:00Z')), 0);
});

test('Uzbek numbers, spelling and holidays', () => {
  assert.equal(uzbekNumber(0), 'nol');
  assert.equal(uzbekNumber(1000), 'ming');
  assert.equal(uzbekNumber(25_000), 'yigirma besh ming');
  assert.equal(uzbekNumber(1_001_015), 'bir million bir ming oʻn besh');
  assert.equal(uzbekNumber(347), 'uch yuz qirq yetti');
  assert.equal(uzbekNumber(1.5), '');
  assert.equal(uzbekCyrillic('Yoʻq, ellik toʻqqiz yetti choy'), 'Йўқ, эллик тўққиз етти чой');
  assert.deepEqual([nextHoliday('2026-12-22').date, nextHoliday('2026-12-22').days], ['2027-01-01', 10]);
  assert.equal(nextHoliday('2027-03-21').days, 0);
  assert.equal(holidays.length, 7);
});

test('the drawing game scores lines and hides the answer', () => {
  for (const round of rounds) {
    const data = roundData(round, entries[round.id].series);
    const actual = data.points.slice(data.known + 1).map(point => point.value);
    assert.ok(data.known > 0 && actual.length > 4, round.id);
    assert.ok(Math.max(...data.points.map(point => point.value)) < round.max, round.id);
    assert.equal(score(data.points, data.known, actual), 100);
    assert.equal(score(data.points, data.known, actual.map(() => round.max * 5)), 0);
    const { svg } = drawSvg(round, data, actual.map(() => null), 'en');
    assert.doesNotMatch(svg, /class="actual"|NaN|undefined/);
    assert.match(drawSvg(round, data, actual, 'en', { reveal:true }).svg, /class="actual"/);
  }
});

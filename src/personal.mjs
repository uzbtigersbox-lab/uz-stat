// Calculations behind the personal pages. Nothing entered by a visitor leaves the browser.
import { pointAt, youngerShare } from './life.mjs';

export const firstBirthYear = 1960;

// The newest years arrive at different times, so the latest value up to two years older may stand in.
const near = (series, year) => series.findLast(point => point[0] <= year && point[0] >= year - 2) ?? null;
const pairs = entry => (entry?.series ?? []).map(point => [Number(point.period), point.value]);
const at = (entry, year) => entry?.series.find(point => point.period === String(year))?.value ?? null;

// `entries` holds catalogue series by id. National births are exact from 2010, earlier years are estimates.
export function lifeStory(life, entries, birthYear) {
  const now = life.people.at(-1);
  const start = life.people.find(row => row.year === birthYear);
  const exact = at(entries['siat-births'], birthYear);
  const births = exact ?? pointAt(life.births, birthYear);
  const age = now.year - birthYear;
  const group = Math.min(16, Math.floor(age / 5));
  const [lifeYear, lifeNow] = life.life.at(-1), [fertilityYear, fertilityNow] = life.fertility.at(-1);
  const steps = [...new Set([0, 7, 18, age])].filter(value => value <= age).sort((a, b) => a - b);
  return {
    birthYear, age, group, year:now.year,
    births, birthsExact:exact !== null, birthSeconds:Math.round((birthYear % 4 ? 365 : 366) * 86400 / births),
    younger:youngerShare(now, birthYear), peers:(now.women[group] + now.men[group]) * 1e3,
    populationThen:start.total * 1e3, populationNow:now.total * 1e3, growth:now.total / start.total,
    lifeThen:pointAt(life.life, birthYear), lifeYear, lifeNow,
    fertilityThen:pointAt(life.fertility, birthYear), fertilityYear, fertilityNow,
    milestones:steps.map(value => {
      const year = birthYear + value;
      return {
        age:value, year, population:life.people.find(row => row.year === year).total * 1e3,
        life:near(life.life, year), fertility:near(life.fertility, year), internet:near(pairs(entries['wdi-internet-users']), year),
      };
    }),
  };
}

export const spendingGroups = ['food', 'utilities', 'transport', 'clothing', 'household', 'health', 'education', 'communications', 'hospitality', 'recreation', 'alcohol-tobacco', 'finance', 'other'];

// Today's spending and the annual price change of each group give the cost of the same basket a year ago.
export function personalInflation(spending, rates) {
  const rows = Object.entries(spending).filter(([id, value]) => value > 0 && Number.isFinite(rates[id])).map(([id, now]) => {
    const before = now / (1 + rates[id] / 100);
    return { id, now, before, extra:now - before, rate:rates[id] };
  });
  const now = rows.reduce((sum, row) => sum + row.now, 0), before = rows.reduce((sum, row) => sum + row.before, 0);
  return { now, before, extra:now - before, rate:before ? (now / before - 1) * 100 : null, rows:rows.sort((a, b) => b.extra - a.extra) };
}

// A flat 12% personal income tax on wages of residents.
export const incomeTax = .12;
export const minimumWage = { value:1_360_000, since:'2026-09-01' };

export function salaryParts(value, takeHome = false) {
  const gross = takeHome ? value / (1 - incomeTax) : value;
  return { gross, tax:gross * incomeTax, net:gross * (1 - incomeTax) };
}

export const realChange = (now, before, inflation) => (now / before / (1 + inflation / 100) - 1) * 100;

export function moneyInYear(amount, from, to, cpi) {
  const start = pointAt(cpi, from), end = pointAt(cpi, to);
  return start && end ? amount * end / start : null;
}

// Purchasing power of a sum kept in cash from the first year on.
export function purchasingPower(amount, from, cpi) {
  const start = pointAt(cpi, from);
  return cpi.filter(([year]) => year >= from).map(([year, value]) => ({ year, value:amount * start / value }));
}

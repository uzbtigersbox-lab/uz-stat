import olympic from '../data/sports/olympics.json' with { type: 'json' };
import paralympic from '../data/sports/paralympics.json' with { type: 'json' };
import { editionKey, medalCounts, medalTypes } from './sports.mjs';
import { isPeriod } from './catalog.mjs';

const archives = [olympic, paralympic];
const editionMap = new Map();
const athleteMap = new Map();
const seen = new Set();
const teams = new Map();

function isSource(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

for (const archive of archives) {
  if (!['olympic', 'paralympic'].includes(archive.game) || !isPeriod(archive.checked_at, 10)) {
    throw new Error('Invalid medal archive');
  }
  const years = new Map();
  for (const row of archive.editions) {
    const edition = { ...row, game: archive.game };
    const key = editionKey(edition);
    if (editionMap.has(key) || !Number.isInteger(row.year) || !['summer', 'winter'].includes(row.season) ||
        !row.city?.uz || !row.city?.ru || !isSource(row.source) ||
        !medalTypes.every(type => Number.isInteger(row.totals?.[type]) && row.totals[type] >= 0)) {
      throw new Error(`Invalid medal edition ${key}`);
    }
    editionMap.set(key, edition);
    years.set(key, []);
  }
  for (const row of archive.results) {
    const result = { ...row, game: archive.game };
    const editionResults = years.get(editionKey(result));
    const key = JSON.stringify([row.id, editionKey(result), row.sport, row.event]);
    const idPattern = archive.game === 'olympic' ? /^oly-\d+$/ : /^para-[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!editionResults || seen.has(key) || !idPattern.test(row.id) ||
        !row.name || !row.name_ru || !row.sport || !row.event || !medalTypes.includes(row.medal) || !isSource(row.source)) {
      throw new Error(`Invalid or duplicate medal row ${key}`);
    }
    const yearHeld = row.year === 2020 ? 2021 : row.year;
    if (!isPeriod(row.date, 10) || Number(row.date.slice(0, 4)) !== yearHeld ||
        (!row.mark && !row.opponent) ||
        (row.opponent_source !== undefined && (!row.opponent || !isSource(row.opponent_source))) ||
        Boolean(row.mark) !== Boolean(row.unit) || Boolean(row.opponent) !== Boolean(row.opponent_code) ||
        (row.mark && (!['m', 'kg', 'time', 'points'].includes(row.unit) ||
          !(row.unit === 'time' ? /^\d+:[0-5]\d\.\d{2}$/ : /^\d+(\.\d+)?$/).test(row.mark))) ||
        (row.opponent && (row.mark || !/^[A-Z]{3}$/.test(row.opponent_code)))) {
      throw new Error(`Invalid event details for ${key}`);
    }
    if (row.team) {
      if (!teams.has(row.team)) teams.set(row.team, []);
      teams.get(row.team).push(result);
    }
    seen.add(key);
    editionResults.push(result);
    if (!athleteMap.has(row.id)) athleteMap.set(row.id, { id: row.id, name: row.name, name_ru: row.name_ru, results: [] });
    const athlete = athleteMap.get(row.id);
    if (athlete.name !== row.name || athlete.name_ru !== row.name_ru) throw new Error(`Conflicting athlete names for ${row.id}`);
    athlete.results.push(result);
  }
  for (const [key, rows] of years) {
    const calculated = medalCounts(rows, true);
    const { totals } = editionMap.get(key);
    if (medalTypes.some(type => calculated[type] !== totals[type])) {
      throw new Error(`Unreconciled medal counts for ${key}: ${JSON.stringify(calculated)} vs ${JSON.stringify(totals)}`);
    }
  }
}

for (const [id, members] of teams) {
  const keys = ['game', 'year', 'season', 'sport', 'event', 'medal', 'date', 'mark', 'unit'];
  if (members.length < 2 || members.some(member => keys.some(key => member[key] !== members[0][key]))) {
    throw new Error(`Inconsistent team result for ${id}`);
  }
}

export function athleteSource(id) {
  return id.startsWith('oly-')
    ? `https://www.olympedia.org/athletes/${id.slice(4)}`
    : `https://www.paralympic.org/athletes/${id.slice(5)}`;
}

export function teammates(row) {
  return (teams.get(row.team) ?? []).filter(member => member.id !== row.id);
}

const hostCities = {
  1994:'Lillehammer', 1996:'Atlanta', 1998:'Nagano', 2000:'Sydney', 2002:'Salt Lake City', 2004:'Athens',
  2006:'Turin', 2008:'Beijing', 2010:'Vancouver', 2012:'London', 2014:'Sochi', 2016:'Rio de Janeiro',
  2018:'PyeongChang', 2020:'Tokyo', 2022:'Beijing', 2024:'Paris', 2026:'Milan and Cortina d’Ampezzo',
};
export const editions = [...editionMap.values()].map(row => ({
  ...row, city:{ ...row.city, en:hostCities[row.year] },
})).sort((a, b) => b.year - a.year);
export const athletes = [...athleteMap.values()].map(athlete => ({
  ...athlete, results: athlete.results.sort((a, b) => b.year - a.year || medalTypes.indexOf(a.medal) - medalTypes.indexOf(b.medal)),
}));
export const results = athletes.flatMap(athlete => athlete.results);
export const checkedAt = archives.map(archive => archive.checked_at).sort()[0];
